[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFolder,

  [Parameter(Mandatory = $false)]
  [string]$TargetDataRoot = "D:\worker-stats\data",

  [Parameter(Mandatory = $false)]
  [string]$LogFile = "D:\worker-stats\logs\backup\restore.log",

  [Parameter(Mandatory = $false)]
  [switch]$ConfirmRestore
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

function Verify-Checksums {
  param([string]$Folder)

  $checksumFile = Join-Path -Path $Folder -ChildPath "checksums.sha256"
  if (-not (Test-Path -LiteralPath $checksumFile)) {
    Write-Log -Level "WARN" -Message "Checksum file not found, skip integrity verification: $checksumFile"
    return
  }

  $lines = Get-Content -Path $checksumFile -Encoding UTF8
  foreach ($line in $lines) {
    if ([string]::IsNullOrWhiteSpace($line)) {
      continue
    }

    $parts = $line -split "\s{2,}", 2
    if ($parts.Count -ne 2) {
      throw "Invalid checksum line: $line"
    }

    $expected = $parts[0].Trim().ToUpperInvariant()
    $relative = $parts[1].Trim()
    $path = Join-Path -Path $Folder -ChildPath $relative

    if (-not (Test-Path -LiteralPath $path)) {
      throw "Missing file for checksum verification: $path"
    }

    $actual = (Get-FileHash -Path $path -Algorithm SHA256).Hash.ToUpperInvariant()
    if ($actual -ne $expected) {
      throw "Checksum mismatch: $relative"
    }
  }

  Write-Log -Level "INFO" -Message "Checksum verification passed."
}

try {
  Ensure-Directory -Path (Split-Path -Path $LogFile -Parent)

  if (-not (Test-Path -LiteralPath $BackupFolder)) {
    throw "Backup folder not found: $BackupFolder"
  }

  if (-not $ConfirmRestore.IsPresent) {
    Write-Log -Level "ERROR" -Message "Restore blocked. Use -ConfirmRestore to execute destructive restore."
    exit 2
  }

  Verify-Checksums -Folder $BackupFolder

  Ensure-Directory -Path $TargetDataRoot

  $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
  $snapshot = "${TargetDataRoot}_pre_restore_$timestamp"

  if (Test-Path -LiteralPath $TargetDataRoot) {
    Copy-Item -Path (Join-Path $TargetDataRoot "*") -Destination $snapshot -Recurse -Force -ErrorAction SilentlyContinue
    Write-Log -Level "INFO" -Message "Created pre-restore snapshot: $snapshot"
  }

  $items = Get-ChildItem -Path $BackupFolder -Directory
  foreach ($item in $items) {
    $destination = Join-Path -Path $TargetDataRoot -ChildPath $item.Name
    if (Test-Path -LiteralPath $destination) {
      Remove-Item -LiteralPath $destination -Recurse -Force
    }
    Copy-Item -Path $item.FullName -Destination $destination -Recurse -Force
    Write-Log -Level "INFO" -Message "Restored: $($item.Name)"
  }

  Write-Log -Level "INFO" -Message "Restore completed successfully."
  exit 0
}
catch {
  Write-Log -Level "ERROR" -Message "Restore failed: $($_.Exception.Message)"
  exit 1
}
