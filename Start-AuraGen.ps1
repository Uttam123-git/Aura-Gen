param(
  [switch]$Live,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Test-PortInUse {
  param([int]$Port)
  $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  return $null -ne $conn
}

foreach ($port in @(8000, 3000, 5173)) {
  if (Test-PortInUse -Port $port) {
    throw "Port $port is already in use. Stop the conflicting process before starting AuraGen."
  }
}

if ($Live) {
  if (-not $env:OPENAI_API_KEY) {
    throw "Live mode requested (-Live), but OPENAI_API_KEY is not set in the environment."
  }
  $env:AURAGEN_MOCK = "0"
  Write-Host "Starting AuraGen AI in LIVE mode..." -ForegroundColor Magenta
} else {
  $env:AURAGEN_MOCK = "1"
  Write-Host "Starting AuraGen AI in MOCK mode (AURAGEN_MOCK=1)..." -ForegroundColor Cyan
}

$startedProcesses = @()

try {
  $backendDir = Join-Path $Root "backend"
  $adaptiveDir = Join-Path $Root "adaptive-client"
  $reviewDir = Join-Path $Root "review-frontend"

  $backendProc = Start-Process -FilePath "node" `
    -ArgumentList "src/server/startIntegrated.js" `
    -WorkingDirectory $backendDir `
    -PassThru -NoNewWindow
  $startedProcesses += $backendProc

  $adaptiveProc = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run", "dev", "--", "-p", "3000" `
    -WorkingDirectory $adaptiveDir `
    -PassThru -NoNewWindow
  $startedProcesses += $adaptiveProc

  $reviewProc = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run", "dev", "--", "--port", "5173" `
    -WorkingDirectory $reviewDir `
    -PassThru -NoNewWindow
  $startedProcesses += $reviewProc

  $ProgressPreference = "SilentlyContinue"
  $targets = @(
    @{ Name = "Backend HTTP"; Url = "http://127.0.0.1:8000/api/health" },
    @{ Name = "Adaptive Client"; Url = "http://localhost:3000" },
    @{ Name = "Review Workbench"; Url = "http://localhost:5173" }
  )

  foreach ($t in $targets) {
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
      try {
        $resp = Invoke-WebRequest -Uri $t.Url -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 500) {
          $ready = $true
          break
        }
      } catch {
        Start-Sleep -Seconds 1
      }
    }
    if (-not $ready) {
      throw "$($t.Name) failed to become ready at $($t.Url)"
    }
  }

  Write-Host "`n=== AuraGen AI Services Running ===" -ForegroundColor Green
  Write-Host "Main Application:      http://localhost:3000"
  Write-Host "Financial Form:        http://localhost:3000/financial"
  Write-Host "Review Workbench:      http://localhost:5173"
  Write-Host "Backend Health:        http://127.0.0.1:8000/api/health"
  Write-Host "WebSocket Telemetry:   ws://127.0.0.1:8000/ws/telemetry"

  if (-not $NoBrowser) {
    Start-Process "http://localhost:3000"
  }

  Write-Host "`nPress Enter to stop all AuraGen processes..." -ForegroundColor Yellow
  [void][System.Console]::ReadLine()
}
finally {
  Write-Host "`nStopping AuraGen processes..." -ForegroundColor Yellow
  foreach ($proc in $startedProcesses) {
    if ($proc -and -not $proc.HasExited) {
      try {
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
      } catch {}
    }
  }
  Write-Host "Shutdown complete." -ForegroundColor Green
}
