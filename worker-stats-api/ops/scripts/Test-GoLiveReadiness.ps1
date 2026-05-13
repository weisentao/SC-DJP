[CmdletBinding()]
param(
  [Parameter(Mandatory = $false)]
  [string]$AppRoot = "D:\worker-stats\app\current",

  [Parameter(Mandatory = $false)]
  [string]$DataRoot = "D:\worker-stats\data",

  [Parameter(Mandatory = $false)]
  [string]$BackupRoot = "D:\worker-stats\backup\local",

  [Parameter(Mandatory = $false)]
  [string]$NasBackupRoot = "\\NAS01\worker-stats-backup"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Continue"

$script:failed = $false

function Report {
  param(
    [string]$Status,
    [string]$Item,
    [string]$Detail = ""
  )

  $line = "[{0}] {1} {2}" -f $Status, $Item, $Detail
  Write-Host $line
  if ($Status -eq "FAIL") {
    $script:failed = $true
  }
}

function Test-PathExists {
  param([string]$Path, [string]$Label)

  if (Test-Path -LiteralPath $Path) {
    Report -Status "PASS" -Item $Label -Detail "($Path)"
  }
  else {
    Report -Status "FAIL" -Item $Label -Detail "missing: $Path"
  }
}

function Test-CommandExists {
  param([string]$Command, [string]$Label)

  $cmd = Get-Command $Command -ErrorAction SilentlyContinue
  if ($null -ne $cmd) {
    Report -Status "PASS" -Item $Label -Detail "($Command)"
  }
  else {
    Report -Status "FAIL" -Item $Label -Detail "command not found: $Command"
  }
}

function Test-NodeVersion {
  $node = Get-Command node -ErrorAction SilentlyContinue
  if ($null -eq $node) {
    Report -Status "FAIL" -Item "Node.js version" -Detail "node command not found"
    return
  }

  $versionOutput = node --version
  $major = 0
  if ($versionOutput -match "^v(\d+)") {
    $major = [int]$matches[1]
  }

  if ($major -ge 20) {
    Report -Status "PASS" -Item "Node.js version" -Detail "$versionOutput"
  }
  else {
    Report -Status "FAIL" -Item "Node.js version" -Detail "need >= v20, current $versionOutput"
  }
}

function Test-PortListening {
  param([int]$Port)

  $listening = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -eq $Port }
  if ($listening) {
    Report -Status "PASS" -Item "Port $Port listening" -Detail "detected"
  }
  else {
    Report -Status "WARN" -Item "Port $Port listening" -Detail "not detected"
  }
}

function Test-FreeSpace {
  param([string]$DriveLetter)

  $disk = Get-PSDrive -Name $DriveLetter -ErrorAction SilentlyContinue
  if (-not $disk) {
    Report -Status "WARN" -Item "Disk $DriveLetter" -Detail "drive not found"
    return
  }

  $freeGb = [Math]::Round($disk.Free / 1GB, 2)
  if ($freeGb -ge 20) {
    Report -Status "PASS" -Item "Disk $DriveLetter free space" -Detail "${freeGb}GB"
  }
  else {
    Report -Status "FAIL" -Item "Disk $DriveLetter free space" -Detail "low free space ${freeGb}GB"
  }
}

Write-Host "=== Worker Stats Go-Live Readiness Check ==="

Test-CommandExists -Command "node" -Label "Node.js command"
Test-CommandExists -Command "npm" -Label "npm command"
Test-NodeVersion

Test-PathExists -Path $AppRoot -Label "App root"
Test-PathExists -Path (Join-Path $AppRoot "package.json") -Label "package.json"
Test-PathExists -Path (Join-Path $AppRoot "src\server.js") -Label "src/server.js"

Test-PathExists -Path $DataRoot -Label "Data root"
Test-PathExists -Path $BackupRoot -Label "Local backup root"
Test-PathExists -Path $NasBackupRoot -Label "NAS backup root"

Test-PathExists -Path (Join-Path $DataRoot "jsondb") -Label "jsondb directory"

Test-FreeSpace -DriveLetter "D"

$service = Get-Service -Name "WorkerStatsApi" -ErrorAction SilentlyContinue
if ($service) {
  Report -Status "PASS" -Item "Windows service WorkerStatsApi" -Detail $service.Status
}
else {
  Report -Status "WARN" -Item "Windows service WorkerStatsApi" -Detail "service not installed"
}

Test-PortListening -Port 443
Test-PortListening -Port 8080

if ($script:failed) {
  Write-Host "=== RESULT: FAIL ==="
  exit 1
}
else {
  Write-Host "=== RESULT: PASS/WARN ==="
  exit 0
}
