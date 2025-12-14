# System Status Check

Write-Host "🔍 Checking Bible Reading System Status..." -ForegroundColor Cyan
Write-Host ""

# Check Backend
Write-Host "1. Backend Server (http://localhost:5000)" -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 5
    if ($backend.StatusCode -eq 200) {
        Write-Host "   ✅ Backend is running" -ForegroundColor Green
        $response = $backend.Content | ConvertFrom-Json
        Write-Host "   📡 API Status: $($response.status)" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ Backend is NOT running" -ForegroundColor Red
    Write-Host "   Start with: cd backend; node server.js" -ForegroundColor Yellow
}

Write-Host ""

# Check Frontend
Write-Host "2. Frontend Server (http://localhost:5173)" -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 5
    if ($frontend.StatusCode -eq 200) {
        Write-Host "   ✅ Frontend is running" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ Frontend is NOT running" -ForegroundColor Red
    Write-Host "   Start with: cd frontend; node node_modules\vite\bin\vite.js" -ForegroundColor Yellow
}

Write-Host ""

# Check Database
Write-Host "3. SQLite Database" -ForegroundColor Yellow
$dbPath = "c:\Users\Dave\Desktop\Almazcode\backend\bible_reading.db"
if (Test-Path $dbPath) {
    $dbSize = (Get-Item $dbPath).Length / 1KB
    Write-Host "   ✅ Database exists" -ForegroundColor Green
    Write-Host "   📊 Size: $([math]::Round($dbSize, 2)) KB" -ForegroundColor Green
} else {
    Write-Host "   ❌ Database not found" -ForegroundColor Red
    Write-Host "   Create with: cd backend; node database\init-sqlite.js" -ForegroundColor Yellow
}

Write-Host ""

# Check Critical Files
Write-Host "4. Critical Files" -ForegroundColor Yellow
$criticalFiles = @(
    "frontend\src\App.jsx",
    "frontend\src\pages\Dashboard.jsx",
    "frontend\src\pages\ReadingPlans.jsx",
    "frontend\src\pages\TodayReading.jsx",
    "frontend\src\pages\Progress.jsx",
    "backend\server.js",
    "backend\config\database-sqlite.js"
)

$allExist = $true
foreach ($file in $criticalFiles) {
    $fullPath = "c:\Users\Dave\Desktop\Almazcode\$file"
    if (Test-Path $fullPath) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file MISSING" -ForegroundColor Red
        $allExist = $false
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

if ($backend.StatusCode -eq 200 -and $frontend.StatusCode -eq 200 -and $allExist) {
    Write-Host ""
    Write-Host "🎉 SYSTEM IS READY!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Access your application at:" -ForegroundColor White
    Write-Host "   🌐 http://localhost:5173" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Test Account Credentials:" -ForegroundColor White
    Write-Host "   Email: dave@test.com" -ForegroundColor Yellow
    Write-Host "   Password: test123" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "⚠️  Some components need attention" -ForegroundColor Yellow
    Write-Host "   Check the errors above and fix them" -ForegroundColor White
    Write-Host ""
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
