param(
    [switch]$Rebuild,
    [int]$Port = 8083,
    [string]$HostAddress = "127.0.0.1"
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendDir = Join-Path $RootDir "frontend"
$FrontendDistIndex = Join-Path $FrontendDir "dist\index.html"
$BackendDir = Join-Path $RootDir "backend"
$EnvFile = Join-Path $RootDir ".env"
$BackendEnvFile = Join-Path $BackendDir ".env"

# 1. Check DATABASE_URL configuration
$HasDbUrl = [bool]$env:DATABASE_URL
if (-not $HasDbUrl -and (Test-Path $EnvFile)) {
    $HasDbUrl = [bool](Select-String -Path $EnvFile -Pattern "^\s*DATABASE_URL\s*=\s*\S+" -Quiet)
}
if (-not $HasDbUrl -and (Test-Path $BackendEnvFile)) {
    $HasDbUrl = [bool](Select-String -Path $BackendEnvFile -Pattern "^\s*DATABASE_URL\s*=\s*\S+" -Quiet)
}
if (-not $HasDbUrl) {
    Write-Error @"
DATABASE_URL is not configured.
Add this line to $EnvFile (see .env.example):
DATABASE_URL=postgresql://postgres:<your_password>@127.0.0.1:5432/cricvision_db
"@
    exit 1
}

# 2. Check PostgreSQL service status (informational)
$PgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($PgService -and $PgService.Status -ne "Running") {
    Write-Warning "PostgreSQL service '$($PgService.Name)' is $($PgService.Status). Start it before querying match data."
}

# 3. Build frontend if missing, stale, or -Rebuild requested
$NeedsBuild = $Rebuild -or (-not (Test-Path $FrontendDistIndex))
if (-not $NeedsBuild) {
    $DistTime = (Get-Item $FrontendDistIndex).LastWriteTime
    $LatestSrc = Get-ChildItem -Path (Join-Path $FrontendDir "src"), (Join-Path $FrontendDir "index.html"), (Join-Path $FrontendDir "vite.config.js") -Recurse -File -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1
    if ($LatestSrc -and $LatestSrc.LastWriteTime -gt $DistTime) {
        $NeedsBuild = $true
    }
}

if ($NeedsBuild) {
    Write-Host "Building React frontend..." -ForegroundColor Cyan
    Push-Location $FrontendDir
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "Frontend build failed."
        }
    } finally {
        Pop-Location
    }
} else {
    Write-Host "Frontend build is up to date (use -Rebuild to force)." -ForegroundColor DarkGray
}

# 4. Select Python executable (.venv preferred)
$VenvPython = Join-Path $RootDir ".venv\Scripts\python.exe"
$PythonExe = if (Test-Path $VenvPython) { $VenvPython } else { "python" }

Write-Host ""
Write-Host "Starting unified CricVision AI server..." -ForegroundColor Green
Write-Host "  App URL:    http://${HostAddress}:${Port}" -ForegroundColor White
Write-Host "  API Health: http://${HostAddress}:${Port}/api/health" -ForegroundColor Gray
Write-Host "  API Docs:   http://${HostAddress}:${Port}/docs" -ForegroundColor Gray
Write-Host ""

Push-Location $BackendDir
try {
    & $PythonExe -m uvicorn main:app --host $HostAddress --port $Port
} finally {
    Pop-Location
}
