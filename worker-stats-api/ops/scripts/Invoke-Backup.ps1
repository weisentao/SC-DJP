[CmdletBinding()]
param(
  [Parameter(Mandatory = $false)]
  [string]$BackupRoot = "D:\worker-stats\backup\local",

  [Parameter(Mandatory = $false)]
  [string]$NasBackupRoot = "\\NAS01\worker-stats-backup",

  [Parameter(Mandatory = $false)]
  [string[]]$SourcePaths = @(
    "D:\worker-stats\data\jsondb",
    "D:\worker-stats\data\uploads",
    "D:\worker-stats\data\exports"
  ),

  [Parameter(Mandatory = $false)]
  [int]$RetentionDays = 183,

  [Parameter(Mandatory = $false)]
  [string]$LogFile = "D:\worker-stats\logs\backup\backup.log"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Log {
  param(
    [string]$Level,
    [string]$Message
  )

  $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  $line = "[$timestamp] [$Level] $Message"
  Write-Host $line
  Add-Content -Path $LogFile -Value $line -Encoding UTF8
}

function Ensure-Directory {
  param([string]$Path)

  if (-not (Test-Path -LiteralPath $Path)) {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
  }
}

function Copy-SourceToStage {
  param(
    [string]$Source,
    [string]$StageRoot
  )

  if (-not (Test-Path -LiteralPath $Source)) {
    Write-Log -Level "WARN" -Message "Source path not found, skip: $Source"
    return
  }

  $leaf = Split-Path -Path $Source -Leaf
  $target = Join-Path -Path $StageRoot -ChildPath $leaf
  Ensure-Directory -Path $target

  # Copy recursively while preserving folder structure.
  Copy-Item -Path (Join-Path $Source "*") -Destination $target -Recurse -Force -ErrorAction Stop
  Write-Log -Level "INFO" -Message "Copied source: $Source -> $target"
}

function Remove-ExpiredBackups {
  param(
    [string]$Root,
    [int]$Days
  )

  if (-not (Test-Path -LiteralPath $Root)) {
    return
  }

  $deadline = (Get-Date).AddDays(-$Days)
  Get-ChildItem -Path $Root -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt $deadline -and $_.Name -match '^backup_' } |
    ForEach-Object {
      Write-Log -Level "INFO" -Message "Removing expired backup: $($_.FullName)"
      Remove-Item -LiteralPath $_.FullName -Recurse -Force -ErrorAction Stop
    }
}

try {
  Ensure-Directory -Path (Split-Path -Path $LogFile -Parent)
  Ensure-Directory -Path $BackupRoot

  $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
  $backupFolderName = "backup_$stamp"
  $stageRoot = Join-Path -Path $BackupRoot -ChildPath $backupFolderName

  Ensure-Directory -Path $stageRoot

  Write-Log -Level "INFO" -Message "Backup started. Stage: $stageRoot"

  foreach ($src in $SourcePaths) {
    Copy-SourceToStage -Source $src -StageRoot $stageRoot
  }

  $manifestPath = Join-Path -Path $stageRoot -ChildPath "manifest.txt"
  "timestamp=$stamp" | Set-Content -Path $manifestPath -Encoding UTF8
  "source_paths=$($SourcePaths -join ';')" | Add-Content -Path $manifestPath -Encoding UTF8

  $hashPath = Join-Path -Path $stageRoot -ChildPath "checksums.sha256"
  $files = Get-ChildItem -Path $stageRoot -File -Recurse
  foreach ($file in $files) {
    $hash = Get-FileHash -Path $file.FullName -Algorithm SHA256
    $relativePath = $file.FullName.Substring($stageRoot.Length).TrimStart('\\')
    "$($hash.Hash)  $relativePath" | Add-Content -Path $hashPath -Encoding UTF8
  }

  if (-not (Test-Path -LiteralPath $NasBackupRoot)) {
    Write-Log -Level "ERROR" -Message "NAS path unreachable: $NasBackupRoot"
    throw "NAS path unreachable"
  }

  $nasTarget = Join-Path -Path $NasBackupRoot -ChildPath $backupFolderName
  Ensure-Directory -Path $nasTarget
  Copy-Item -Path (Join-Path $stageRoot "*") -Destination $nasTarget -Recurse -Force -ErrorAction Stop

  Write-Log -Level "INFO" -Message "Copied backup to NAS: $nasTarget"

  Remove-ExpiredBackups -Root $BackupRoot -Days $RetentionDays
  Remove-ExpiredBackups -Root $NasBackupRoot -Days $RetentionDays

  Write-Log -Level "INFO" -Message "Backup completed successfully."
  exit 0
}
catch {
  Write-Log -Level "ERROR" -Message "Backup failed: $($_.Exception.Message)"
  exit 1
}
