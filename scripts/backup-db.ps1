param(
  [string]$OutputDir = "backups",
  [string]$Container = "jimur-conect-postgres",
  [string]$Db = "jimur_conect",
  [string]$User = "jimur"
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
$file = Join-Path $OutputDir "jimur-conect-$ts.sql"
Write-Host "A criar backup em $file ..."
docker exec $Container pg_dump -U $User -d $Db > $file
Write-Host "Backup concluído: $file"
