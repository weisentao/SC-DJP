[CmdletBinding()]
param(
  [string]$ApiServiceName = "WorkerStatsApi",
  [string]$MySqlServiceName = "MySQL80",
  [string]$IisServiceName = "W3SVC",
  [string]$ApiPidFile = "D:\worker-stats\run\worker-stats-api.pid",
  [string]$LogFile = "D:\worker-stats\logs\app\stack-control.log",
  [switch]$KeepMySql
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

$apiSvc = Get-Service -Name $ApiServiceName -ErrorAction SilentlyContinue
if ($apiSvc) {
  if ($apiSvc.Status -eq 'Running') {
    Stop-Service -Name $ApiServiceName -Force
    Write-Log INFO "Stopped API service: $ApiServiceName"
  } else {
    Write-Log INFO "API service already stopped: $ApiServiceName"
  }
} else {
  if (Test-Path -LiteralPath $ApiPidFile) {
    $apiPid = (Get-Content -LiteralPath $ApiPidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($apiPid) {
      $proc = Get-Process -Id ([int]$apiPid) -ErrorAction SilentlyContinue
      if ($proc) {
        Stop-Process -Id ([int]$apiPid) -Force
        Write-Log INFO "Stopped API fallback process PID=$apiPid"
      }
    }
    Remove-Item -LiteralPath $ApiPidFile -Force -ErrorAction SilentlyContinue
  } else {
    Write-Log INFO "API fallback PID file not found"
  }
}

$iis = Get-Service -Name $IisServiceName -ErrorAction SilentlyContinue
if ($iis) {
  if ($iis.Status -eq 'Running') {
    Stop-Service -Name $IisServiceName -Force
    Write-Log INFO "Stopped IIS service: $IisServiceName"
  } else {
    Write-Log INFO "IIS service already stopped: $IisServiceName"
  }
}

if (-not $KeepMySql.IsPresent) {
  $mysql = Get-Service -Name $MySqlServiceName -ErrorAction SilentlyContinue
  if ($mysql) {
    if ($mysql.Status -eq 'Running') {
      Stop-Service -Name $MySqlServiceName -Force
      Write-Log INFO "Stopped MySQL service: $MySqlServiceName"
    } else {
      Write-Log INFO "MySQL service already stopped: $MySqlServiceName"
    }
  }
} else {
  Write-Log INFO "KeepMySql enabled, skip stopping MySQL"
}
