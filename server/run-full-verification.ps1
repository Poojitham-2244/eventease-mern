$ErrorActionPreference = "Stop"
$mongoPath = "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"
$dbPath = "c:\Users\MAGIZHOVIYA\OneDrive\Desktop\login_app\eventease-mern\server\data\db"

Write-Host "🚀 Starting local MongoDB instance..."
$mongoProcess = Start-Process -FilePath $mongoPath -ArgumentList "--dbpath `"$dbPath`" --port 27017" -PassThru

Start-Sleep -Seconds 3

try {
    Write-Host "🌱 Running database seeding..."
    node seed.js

    Write-Host "`n🧪 Running full system integration test suite..."
    node test-system.js
}
finally {
    Write-Host "`n🛑 Stopping MongoDB instance..."
    if ($mongoProcess -and -not $mongoProcess.HasExited) {
        Stop-Process -Id $mongoProcess.Id -Force
    }
}
