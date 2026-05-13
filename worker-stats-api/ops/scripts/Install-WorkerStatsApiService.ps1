[CmdletBinding()]
param(
  [string]$ServiceName = "WorkerStatsApi",
  [string]$AppRoot = "D:\SC-DJP\worker-stats-api",
  [string]$NodeExe = "C:\Program Files\nodejs\node.exe",
  [string]$NssmExe = "C:\tools\nssm\win64\nssm.exe",
  [string]$StdoutLog = "D:\worker-stats\logs\app\api-stdout.log",
  [string]$StderrLog = "D:\worker-stats\logs\app\api-stderr.log"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $NssmExe)) {
  throw "nssm not found: $NssmExe"
}
if (-not (Test-Path -LiteralPath $NodeExe)) {
  throw "node not found: $NodeExe"
}
if (-not (Test-Path -LiteralPath (Join-Path $AppRoot 'src\server.js'))) {
  throw "server entry missing: $AppRoot\\src\\server.js"
}

$logDir = Split-Path -Path $StdoutLog -Parent
if (-not (Test-Path -LiteralPath $logDir)) {
  New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}
$errDir = Split-Path -Path $StderrLog -Parent
if (-not (Test-Path -LiteralPath $errDir)) {
  New-Item -ItemType Directory -Path $errDir -Force | Out-Null
}

$service = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if ($service) {
  & $NssmExe stop $ServiceName | Out-Null
  & $NssmExe remove $ServiceName confirm | Out-Null
}

& $NssmExe install $ServiceName $NodeExe "src/server.js" | Out-Null
& $NssmExe set $ServiceName AppDirectory $AppRoot | Out-Null
& $NssmExe set $ServiceName AppStdout $StdoutLog | Out-Null
& $NssmExe set $ServiceName AppStderr $StderrLog | Out-Null
& $NssmExe set $ServiceName AppRotateFiles 1 | Out-Null
& $NssmExe set $ServiceName Start SERVICE_AUTO_START | Out-Null

Start-Service -Name $ServiceName
Get-Service -Name $ServiceName | Select-Object Name,Status,StartType
