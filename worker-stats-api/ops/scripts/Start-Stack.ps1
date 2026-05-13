[CmdletBinding()]
param(
  [string]$ApiServiceName = "WorkerStatsApi",
  [string]$MySqlServiceName = "MySQL80",
  [string]$IisServiceName = "W3SVC",
  [string]$ApiRoot = "D:\SC-DJP\worker-stats-api",
  [string]$ApiPidFile = "D:\worker-stats\run\worker-stats-api.pid",
  [string]$LogFile = "D:\worker-stats\logs\app\stack-control.log"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Log {
  param([string]$Level,[string]$Message)
  $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  $line = "[$ts] [$Level] $Message"
  Write-Host $line
  Add-Content -Path $LogFile -Value $line -Encoding UTF8
}

function Ensure-Dir([string]$path) {
  if (-not (Test-Path -LiteralPath $path)) {
    New-Item -ItemType Directory -Path $path -Force | Out-Null
  }
}

Ensure-Dir (Split-Path -Path $LogFile -Parent)
Ensure-Dir (Split-Path -Path $ApiPidFile -Parent)

$mysql = Get-Service -Name $MySqlServiceName -ErrorAction SilentlyContinue
if ($mysql) {
  if ($mysql.Status -ne 'Running') {
    Start-Service -Name $MySqlServiceName
    Write-Log INFO "Started MySQL service: $MySqlServiceName"
  } else {
    Write-Log INFO "MySQL service already running: $MySqlServiceName"
  }
} else {
  Write-Log WARN "MySQL service not found: $MySqlServiceName"
}

$iis = Get-Service -Name $IisServiceName -ErrorAction SilentlyContinue
if ($iis) {
  if ($iis.Status -ne 'Running') {
    Start-Service -Name $IisServiceName
    Write-Log INFO "Started IIS service: $IisServiceName"
  } else {
    Write-Log INFO "IIS service already running: $IisServiceName"
  }
} else {
  Write-Log WARN "IIS service not found: $IisServiceName"
}

$apiSvc = Get-Service -Name $ApiServiceName -ErrorAction SilentlyContinue
if ($apiSvc) {
  if ($apiSvc.Status -ne 'Running') {
    Start-Service -Name $ApiServiceName
    Write-Log INFO "Started API service: $ApiServiceName"
  } else {
    Write-Log INFO "API service already running: $ApiServiceName"
  }
} else {
  $entry = Join-Path $ApiRoot 'src\server.js'
  if (-not (Test-Path -LiteralPath $entry)) {
    throw "API entry not found: $entry"
  }
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    throw "node command not found"
  }

  $existingPid = $null
  if (Test-Path -LiteralPath $ApiPidFile) {
    $existingPid = (Get-Content -LiteralPath $ApiPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
  }
  if ($existingPid) {
    $proc = Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue
    if ($proc) {
      Write-Log INFO "API process already running with PID $existingPid (fallback mode)"
      exit 0
    }
  }

  $proc = Start-Process -FilePath $nodeCmd.Source -ArgumentList 'src/server.js' -WorkingDirectory $ApiRoot -WindowStyle Hidden -PassThru
  Set-Content -LiteralPath $ApiPidFile -Value $proc.Id -Encoding ASCII
  Write-Log INFO "Started API in fallback mode, PID=$($proc.Id)"
}
