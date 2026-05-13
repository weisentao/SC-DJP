[CmdletBinding()]
param(
  [string]$ApiServiceName = "WorkerStatsApi",
  [string]$MySqlServiceName = "MySQL80",
  [string]$IisServiceName = "W3SVC",
  [string]$ApiRoot = "D:\SC-DJP\worker-stats-api"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

& (Join-Path $scriptRoot 'Stop-Stack.ps1') -ApiServiceName $ApiServiceName -MySqlServiceName $MySqlServiceName -IisServiceName $IisServiceName -KeepMySql:$false
Start-Sleep -Seconds 2
& (Join-Path $scriptRoot 'Start-Stack.ps1') -ApiServiceName $ApiServiceName -MySqlServiceName $MySqlServiceName -IisServiceName $IisServiceName -ApiRoot $ApiRoot
