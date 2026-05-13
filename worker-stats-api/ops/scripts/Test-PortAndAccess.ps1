[CmdletBinding()]
param(
  [int[]]$Ports = @(80,443,3000,3306),
  [string]$ApiHost = "127.0.0.1",
  [int]$ApiPort = 3000,
  [string]$LogFile = "D:\worker-stats\logs\ops\port-check.log"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Continue"

function Ensure-Dir([string]$path) {
  if (-not (Test-Path -LiteralPath $path)) {
    New-Item -ItemType Directory -Path $path -Force | Out-Null
  }
}

function Write-Log {
  param([string]$Level,[string]$Message)
  $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  $line = "[$ts] [$Level] $Message"
  Write-Host $line
  Add-Content -Path $LogFile -Value $line -Encoding UTF8
}

Ensure-Dir (Split-Path -Path $LogFile -Parent)
Write-Log INFO "===== Port and Access Inspection START ====="

foreach ($port in $Ports) {
  try {
    $listeners = Get-NetTCPConnection -State Listen -ErrorAction Stop | Where-Object { $_.LocalPort -eq $port }
    if ($listeners) {
      foreach ($item in $listeners) {
        $procName = "unknown"
        try {
          $p = Get-Process -Id $item.OwningProcess -ErrorAction SilentlyContinue
          if ($p) { $procName = $p.ProcessName }
        } catch {}
        Write-Log INFO ("LISTEN {0}:{1} pid={2} proc={3}" -f $item.LocalAddress,$item.LocalPort,$item.OwningProcess,$procName)
      }
    } else {
      Write-Log WARN "NO_LISTENER port=$port"
    }
  } catch {
    Write-Log WARN "PORT_CHECK_FAILED port=$port msg=$($_.Exception.Message)"
  }
}

$services = @('WorkerStatsApi','MySQL80','W3SVC')
foreach ($svcName in $services) {
  $svc = Get-Service -Name $svcName -ErrorAction SilentlyContinue
  if ($svc) {
    Write-Log INFO "SERVICE $svcName status=$($svc.Status) startType=$($svc.StartType)"
  } else {
    Write-Log WARN "SERVICE_NOT_FOUND $svcName"
  }
}

try {
  $conn = Test-NetConnection -ComputerName $ApiHost -Port $ApiPort -WarningAction SilentlyContinue
  if ($conn.TcpTestSucceeded) {
    Write-Log INFO "API_TCP_OK host=$ApiHost port=$ApiPort"
  } else {
    Write-Log WARN "API_TCP_FAIL host=$ApiHost port=$ApiPort"
  }
} catch {
  Write-Log WARN "API_TCP_EXCEPTION msg=$($_.Exception.Message)"
}

try {
  $resp = Invoke-WebRequest -Uri ("http://{0}:{1}/api/backups" -f $ApiHost,$ApiPort) -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
  Write-Log INFO "API_HTTP_OK status=$($resp.StatusCode) url=/api/backups"
} catch {
  Write-Log WARN "API_HTTP_FAIL url=/api/backups msg=$($_.Exception.Message)"
}

Write-Log INFO "===== Port and Access Inspection END ====="
