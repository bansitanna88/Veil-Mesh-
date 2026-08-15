# VEIL-MESH Clean Demo Startup Script
# This script launches the complete system ready for judge presentation

Write-Host "================================" -ForegroundColor Cyan
Write-Host "VEIL-MESH JUDGE DEMO LAUNCHER" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill stale processes
Write-Host "[1/4] Clearing stale processes..." -ForegroundColor Yellow
Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'python|node|vite|esbuild' } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

# Step 2: Verify ports are free
Write-Host "[2/4] Verifying ports are free..." -ForegroundColor Yellow
$ports = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5000,5001,5002,5003,5004,8000,5173 }
if ($ports) {
    Write-Host "  WARNING: Some ports still in use. Forcing cleanup..." -ForegroundColor Red
    $ports | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Seconds 2
}

# Step 3: Start backend
Write-Host "[3/4] Starting backend mesh and bridge..." -ForegroundColor Green
Start-Process -FilePath "powershell.exe" -ArgumentList @"
    -NoExit
    -Command "cd d:\veil-mesh; .\.venv\Scripts\Activate.ps1; python veil-mesh\run_mesh.py"
"@ -WindowStyle Normal

Start-Sleep -Seconds 4

# Step 4: Start frontend
Write-Host "[4/4] Starting frontend dashboard..." -ForegroundColor Green
Start-Process -FilePath "powershell.exe" -ArgumentList @"
    -NoExit
    -Command "cd d:\veil-mesh\veil-mesh-frontend; npm run dev -- --host 0.0.0.0"
"@ -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "VEIL-MESH ONLINE FOR DEMO" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✓ Backend: http://localhost:8000/alerts" -ForegroundColor Green
Write-Host "✓ WebSocket: ws://localhost:8000/ws/alerts" -ForegroundColor Green
Write-Host "✓ Frontend: http://localhost:5173/" -ForegroundColor Green
Write-Host ""
Write-Host "Demo alerts are automatically injected every 8 seconds." -ForegroundColor Cyan
Write-Host "Open http://localhost:5173/ in your browser to see live dashboard." -ForegroundColor Cyan
Write-Host ""
