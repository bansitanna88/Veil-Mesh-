# VEIL-MESH Cleanup Script
# Stops all running instances and clears ports

Write-Host "================================" -ForegroundColor Yellow
Write-Host "VEIL-MESH CLEANUP" -ForegroundColor Yellow
Write-Host "================================" -ForegroundColor Yellow
Write-Host ""

Write-Host "Stopping all Python, Node, and Vite processes..." -ForegroundColor Cyan
Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'python|node|vite|esbuild' } | Stop-Process -Force -ErrorAction SilentlyContinue

Start-Sleep -Seconds 1

Write-Host "Verifying ports are clear..." -ForegroundColor Cyan
$ports = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 5000,5001,5002,5003,5004,8000,5173 }
if ($ports) {
    Write-Host "Forcing cleanup of lingering listeners..." -ForegroundColor Yellow
    $ports | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

Write-Host ""
Write-Host "✓ Cleanup complete. System is ready for fresh start." -ForegroundColor Green
Write-Host ""
