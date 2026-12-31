# ========================================================
# EventEase – Start All Services (MongoDB, Backend, Frontend)
# ========================================================

$ErrorActionPreference = "Continue"

$rootPath = $PSScriptRoot
$serverPath = Join-Path $rootPath "server"
$clientPath = Join-Path $rootPath "client"
$dbPath = Join-Path $serverPath "data\db"
$mongoExe = "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "✨ Starting EventEase – Smart Event Management System" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan

# 1. Start MongoDB if not already running
$existingMongo = Get-Process -Name "*mongo*" -ErrorAction SilentlyContinue
if (-not $existingMongo) {
    if (Test-Path $mongoExe) {
        Write-Host "🚀 Launching MongoDB service on port 27017..." -ForegroundColor Yellow
        Start-Process -FilePath $mongoExe -ArgumentList "--dbpath `"$dbPath`" --port 27017" -WindowStyle Hidden
        Start-Sleep -Seconds 2
    } else {
        Write-Host "⚠️ MongoDB binary not found at default path. Ensure your MongoDB service is running." -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ MongoDB is already running." -ForegroundColor Green
}

# 2. Start Backend Server
Write-Host "🚀 Starting Node.js / Express Backend on http://localhost:5000..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd /d `"$serverPath`" && npm run dev" -PassThru -WindowStyle Normal

Start-Sleep -Seconds 2

# 3. Start Frontend Client
Write-Host "🚀 Starting React / Vite Frontend on http://localhost:5173..." -ForegroundColor Yellow
$frontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd /d `"$clientPath`" && npm run dev" -PassThru -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host "`n🎉 All services started successfully!" -ForegroundColor Green
Write-Host "👉 Frontend URL : http://localhost:5173" -ForegroundColor Cyan
Write-Host "👉 Backend API  : http://localhost:5000/api" -ForegroundColor Cyan
Write-Host "👉 Demo Admin   : admin@eventease.com / admin123" -ForegroundColor White
Write-Host "👉 Demo User    : user@eventease.com / user123" -ForegroundColor White
Write-Host "====================================================" -ForegroundColor Cyan
