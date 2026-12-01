#Requires -Version 5.1
$ErrorActionPreference = "Stop"

$repoSkills = Join-Path $PSScriptRoot "skills"
$geminiSkills = Join-Path $env:USERPROFILE ".gemini\config\skills"
$claudeDir = Join-Path $env:USERPROFILE ".claude"
$claudeSkills = Join-Path $claudeDir "skills"

# 1. Instalar/atualizar skills SDD em ~/.gemini/config/skills
New-Item -ItemType Directory -Force -Path $geminiSkills | Out-Null

# Remove eventuais skills legadas sdd-core-*
Get-ChildItem -Path $geminiSkills -Filter "sdd-core-*" -Directory -ErrorAction SilentlyContinue |
    Remove-Item -Recurse -Force

$installed = @()
Get-ChildItem -Path $repoSkills -Filter "sdd-*" -Directory | ForEach-Object {
    $target = Join-Path $geminiSkills $_.Name
    if (Test-Path -LiteralPath $target) {
        Remove-Item -LiteralPath $target -Recurse -Force
    }
    Copy-Item -LiteralPath $_.FullName -Destination $target -Recurse -Force
    $installed += $_.Name
}

Write-Host "Skills SDD instaladas em '$geminiSkills': $($installed -join ', ')" -ForegroundColor Green

# 2. Sincronizar ~/.claude/skills via Junction apontando para ~/.gemini/config/skills
New-Item -ItemType Directory -Force -Path $claudeDir | Out-Null

$normalizedGemini = [System.IO.Path]::GetFullPath($geminiSkills).TrimEnd('\')

if (Test-Path -LiteralPath $claudeSkills) {
    $item = Get-Item -LiteralPath $claudeSkills -Force
    $isReparse = ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0

    if ($isReparse) {
        $rawTarget = if ($item.Target -is [array]) { $item.Target[0] } else { [string]$item.Target }
        $normalizedTarget = if ($rawTarget) { [System.IO.Path]::GetFullPath($rawTarget).TrimEnd('\') } else { "" }

        if ($normalizedTarget -ieq $normalizedGemini) {
            Write-Host "Junction do Claude Code ja esta sincronizada: '$claudeSkills' -> '$geminiSkills'" -ForegroundColor Cyan
            return
        }

        Write-Host "Atualizando Junction existente em '$claudeSkills' (apontava para '$rawTarget')..." -ForegroundColor Yellow
        [System.IO.Directory]::Delete($claudeSkills)
    }
    else {
        $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
        $backupName = "skills.bak_$timestamp"
        try {
            Rename-Item -LiteralPath $claudeSkills -NewName $backupName -ErrorAction Stop
            Write-Host "Pasta fisica existente movida para backup: '$(Join-Path $claudeDir $backupName)'" -ForegroundColor Yellow
        }
        catch {
            Write-Error "Nao foi possivel mover '$claudeSkills' para '$backupName' (pasta provavelmente bloqueada pelo Claude Desktop/Claude Code ou watcher ativo). Feche o Claude e execute 'pwsh -File .\install.ps1' novamente. Detalhe: $($_.Exception.Message)"
            exit 1
        }
    }
}

New-Item -ItemType Junction -Path $claudeSkills -Target $geminiSkills | Out-Null
Write-Host "Junction criada com sucesso: '$claudeSkills' -> '$geminiSkills'" -ForegroundColor Green
