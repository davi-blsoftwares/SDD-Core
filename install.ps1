#Requires -Version 5.1
param(
    [switch]$All
)

$ErrorActionPreference = "Stop"

$repoSkills = Join-Path $PSScriptRoot "skills"
$geminiSkills = Join-Path $env:USERPROFILE ".gemini\config\skills"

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

# 2. Sincronizar destinos via Junction apontando para ~/.gemini/config/skills
function Sync-SkillsJunction {
    param(
        [string]$Label,
        [string]$LinkPath,
        [string]$TargetPath
    )

    $parentDir = Split-Path -Path $LinkPath -Parent
    New-Item -ItemType Directory -Force -Path $parentDir | Out-Null
    $normalizedTargetPath = [System.IO.Path]::GetFullPath($TargetPath).TrimEnd('\')

    if (Test-Path -LiteralPath $LinkPath) {
        $item = Get-Item -LiteralPath $LinkPath -Force
        $isReparse = ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0

        if ($isReparse) {
            $rawTarget = if ($item.Target -is [array]) { $item.Target[0] } else { [string]$item.Target }
            $normalizedExisting = if ($rawTarget) { [System.IO.Path]::GetFullPath($rawTarget).TrimEnd('\') } else { "" }

            if ($normalizedExisting -ieq $normalizedTargetPath) {
                Write-Host "Junction ($Label) ja esta sincronizada: '$LinkPath' -> '$TargetPath'" -ForegroundColor Cyan
                return $true
            }

            Write-Host "Atualizando Junction ($Label) em '$LinkPath' (apontava para '$rawTarget')..." -ForegroundColor Yellow
            [System.IO.Directory]::Delete($LinkPath)
        }
        else {
            $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
            $backupName = "skills.bak_$timestamp"
            try {
                Rename-Item -LiteralPath $LinkPath -NewName $backupName -ErrorAction Stop
                Write-Host "Pasta fisica ($Label) movida para backup: '$(Join-Path $parentDir $backupName)'" -ForegroundColor Yellow
            }
            catch {
                Write-Warning "Nao foi possivel mover '$LinkPath' ($Label) para '$backupName' (pasta bloqueada por processo ativo). Feche o $Label e execute 'pwsh -File .\install.ps1' novamente. Detalhe: $($_.Exception.Message)"
                return $false
            }
        }
    }

    New-Item -ItemType Junction -Path $LinkPath -Target $TargetPath | Out-Null
    Write-Host "Junction ($Label) criada com sucesso: '$LinkPath' -> '$TargetPath'" -ForegroundColor Green
    return $true
}

$alwaysTargets = @(
    @{ Label = "Universal (.agents)"; Path = (Join-Path $env:USERPROFILE ".agents\skills") },
    @{ Label = "Claude Code";       Path = (Join-Path $env:USERPROFILE ".claude\skills") },
    @{ Label = "Codex";             Path = (Join-Path $env:USERPROFILE ".codex\skills") }
)

$optionalTargets = @(
    @{ Label = "Cursor";         Parent = (Join-Path $env:USERPROFILE ".cursor");            Path = (Join-Path $env:USERPROFILE ".cursor\skills") },
    @{ Label = "GitHub Copilot"; Parent = (Join-Path $env:USERPROFILE ".copilot");           Path = (Join-Path $env:USERPROFILE ".copilot\skills") },
    @{ Label = "OpenCode";       Parent = (Join-Path $env:USERPROFILE ".config\opencode");   Path = (Join-Path $env:USERPROFILE ".config\opencode\skills") },
    @{ Label = "Windsurf";       Parent = (Join-Path $env:USERPROFILE ".codeium\windsurf");  Path = (Join-Path $env:USERPROFILE ".codeium\windsurf\skills") }
)

$hasError = $false
foreach ($t in $alwaysTargets) {
    if (-not (Sync-SkillsJunction -Label $t.Label -LinkPath $t.Path -TargetPath $geminiSkills)) {
        $hasError = $true
    }
}

foreach ($t in $optionalTargets) {
    if ($All -or (Test-Path -LiteralPath $t.Parent)) {
        if (-not (Sync-SkillsJunction -Label $t.Label -LinkPath $t.Path -TargetPath $geminiSkills)) {
            $hasError = $true
        }
    }
}

if ($hasError) {
    exit 1
}
