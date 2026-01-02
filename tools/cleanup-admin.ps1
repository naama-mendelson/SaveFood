$ErrorActionPreference = 'SilentlyContinue'
Push-Location $PSScriptRoot\..

$targets = @(
  "public/admin.html",
  "public/manager.html",
  "public/assets/js/admin.js",
  "public/assets/js/admin.js.map",
  "public/assets/js/manager.js",
  "public/assets/js/manager.js.map",
  "src/admin.ts",
  "src/admin.js",
  "src/admin.d.ts",
  "src/admin.js.map",
  "src/admin.d.ts.map",
  "src/manager.ts",
  "src/manager.js",
  "src/manager.d.ts",
  "src/manager.js.map",
  "src/manager.d.ts.map"
)

$removed = @()
foreach ($p in $targets) {
  if (Test-Path $p) {
    Remove-Item -Force $p
    $removed += $p
  }
}

Write-Host "Removed files:" -ForegroundColor Cyan
if ($removed.Count -eq 0) { Write-Host " - (none found)" } else { $removed | ForEach-Object { Write-Host (" - " + $_) } }

Write-Host "\nRunning build..." -ForegroundColor Yellow
npm run build

Pop-Location
