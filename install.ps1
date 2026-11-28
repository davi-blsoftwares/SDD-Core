$ErrorActionPreference = "Stop"
$destinos = @(
    "$env:USERPROFILE\.agents\skills",
    "$env:USERPROFILE\.claude\skills",
    "$env:USERPROFILE\.codex\skills"
)

foreach ($base in $destinos) {
    New-Item -ItemType Directory -Force -Path $base | Out-Null

    # Remove skills legadas sdd-core-* para evitar duplicidade
    Get-ChildItem -Path $base -Filter "sdd-core-*" -Directory -ErrorAction SilentlyContinue |
        Remove-Item -Recurse -Force

    # Instala/atualiza de forma idempotente (evita pastas aninhadas duplicadas)
    Get-ChildItem ".\skills\sdd-*" -Directory | ForEach-Object {
        $target = Join-Path $base $_.Name
        if (Test-Path $target) {
            Remove-Item -Path $target -Recurse -Force
        }
        Copy-Item -Path $_.FullName -Destination $target -Recurse -Force
    }
}

Write-Host "Skills SDD (sdd-app, sdd-plan, sdd-review, sdd-exec, sdd-archive) instaladas/atualizadas com sucesso!" -ForegroundColor Green
