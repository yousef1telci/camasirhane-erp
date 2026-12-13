# Çamaşırhane & Kuru Temizleme ERP - Tek Tıkla Demo Başlatıcı
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. MongoDB (yerel taşınabilir kurulum varsa başlat)
$mongoRoot = Join-Path $env:LOCALAPPDATA "MongoDB"
$mongodExe = Get-ChildItem $mongoRoot -Recurse -Filter "mongod.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($mongodExe) {
    $runningMongo = Get-Process mongod -ErrorAction SilentlyContinue
    if (-not $runningMongo) {
        $dataDir = Join-Path $mongoRoot "data"
        New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
        Write-Host "MongoDB başlatılıyor..." -ForegroundColor Cyan
        Start-Process -FilePath $mongodExe.FullName -ArgumentList "--dbpath `"$dataDir`" --port 27017" -WindowStyle Minimized
        Start-Sleep -Seconds 2
    }
}

# 2. API (Port 3101)
Write-Host "API sunucusu (Port 3101) başlatılıyor..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\api'; npm start"

# 3. Web Admin (Port 5101)
Write-Host "Web Admin (Port 5101) başlatılıyor..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\web-admin'; npm run dev"

# 4. Desktop WinForms
Write-Host "WinForms Masaüstü Uygulaması başlatılıyor..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\desktop-winforms'; dotnet run"

Write-Host "`nTüm servisler başlatıldı:" -ForegroundColor Cyan
Write-Host " - API:        http://localhost:3101/api/health"
Write-Host " - Web Admin:  http://localhost:5101"
Write-Host " - Takip:      http://localhost:5101/track"
