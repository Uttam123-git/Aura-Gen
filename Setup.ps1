param(
  [switch]$SkipTests,
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=== AuraGen AI Setup ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js is not installed or not in PATH. Install Node.js 20+ and retry."
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
  throw "npm.cmd is not available in PATH."
}

Write-Host "Node version: $(node -v)"
Write-Host "npm version:  $(npm.cmd -v)"

$projects = @("backend", "adaptive-client", "review-frontend")
foreach ($proj in $projects) {
  Write-Host "`nInstalling dependencies for $proj..." -ForegroundColor Yellow
  npm.cmd --prefix (Join-Path $Root $proj) install
  if ($LASTEXITCODE -ne 0) {
    throw "Dependency installation failed for $proj."
  }
}

if (-not $SkipTests) {
  Write-Host "`nRunning backend tests..." -ForegroundColor Yellow
  npm.cmd --prefix (Join-Path $Root "backend") test
  if ($LASTEXITCODE -ne 0) {
    throw "Backend tests failed."
  }

  Write-Host "`nRunning adaptive-client unit tests..." -ForegroundColor Yellow
  npm.cmd --prefix (Join-Path $Root "adaptive-client") test
  if ($LASTEXITCODE -ne 0) {
    throw "adaptive-client unit tests failed."
  }
}

if (-not $SkipBuild) {
  Write-Host "`nBuilding adaptive-client..." -ForegroundColor Yellow
  npm.cmd --prefix (Join-Path $Root "adaptive-client") run build
  if ($LASTEXITCODE -ne 0) {
    throw "adaptive-client build failed."
  }

  Write-Host "`nBuilding review-frontend..." -ForegroundColor Yellow
  npm.cmd --prefix (Join-Path $Root "review-frontend") run build
  if ($LASTEXITCODE -ne 0) {
    throw "review-frontend build failed."
  }
}

Write-Host "`nSetup completed successfully." -ForegroundColor Green
