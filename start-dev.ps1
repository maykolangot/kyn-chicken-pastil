# start-dev.ps1
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendPath = Join-Path $scriptDir "frontend"
$backendPath  = Join-Path $scriptDir "backend"

# Verify directories exist
if (-not (Test-Path $frontendPath)) {
    Write-Error "Frontend directory not found: $frontendPath"
    exit 1
}
if (-not (Test-Path $backendPath)) {
    Write-Error "Backend directory not found: $backendPath"
    exit 1
}

# Start new PowerShell windows
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; npm run dev"

Write-Host "Started frontend and backend in separate windows."