$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host '=== ĐÓNG GÓI ANDROID APK / AAB — QUÁN ĂN NHÀ PHONG ===' -ForegroundColor Yellow

$missing = @()
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { $missing += 'Node.js LTS (winget install OpenJS.NodeJS.LTS)' }
if (-not (Get-Command npm  -ErrorAction SilentlyContinue)) { $missing += 'npm (đi kèm Node.js LTS)' }
if (-not (Get-Command java -ErrorAction SilentlyContinue)) { $missing += 'OpenJDK 17 hoặc 21 (winget install EclipseAdoptium.Temurin.21.JDK)' }

$androidSdk = $env:ANDROID_HOME
if (-not $androidSdk) { $androidSdk = $env:ANDROID_SDK_ROOT }
if (-not $androidSdk) {
  $guess = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
  if (Test-Path $guess) { $androidSdk = $guess; $env:ANDROID_HOME = $guess }
}
if (-not $androidSdk -or -not (Test-Path $androidSdk)) {
  $missing += 'Android SDK / Android Studio (winget install Google.AndroidStudio)'
}

if ($missing.Count -gt 0) {
  Write-Host ''
  Write-Host 'Máy hiện thiếu các công cụ sau để build APK trực tiếp trên máy:' -ForegroundColor Red
  foreach ($m in $missing) { Write-Host "  - $m" -ForegroundColor Cyan }
  Write-Host ''
  Write-Host 'MẸO NHANH (không cần cài Android Studio nặng máy):' -ForegroundColor Green
  Write-Host '  Đẩy thư mục game lên GitHub -> mở tab Actions -> chạy "Build Android APK & AAB".'
  Write-Host '  Xem chi tiết tại HUONG_DAN_XUAT_APK.md'
  exit 1
}

Write-Host '[1/5] Cài đặt gói Capacitor...'
npm install
if ($LASTEXITCODE -ne 0) { throw 'npm install thất bại' }

Write-Host '[2/5] Chuẩn bị thư mục www/...'
node scripts/prepare_www.mjs
if ($LASTEXITCODE -ne 0) { throw 'prepare_www.mjs thất bại' }

Write-Host '[3/5] Khởi tạo / Đồng bộ dự án Android...'
if (-not (Test-Path (Join-Path $root 'android'))) {
  npx cap add android
  if ($LASTEXITCODE -ne 0) { throw 'npx cap add android thất bại' }
}
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'npx cap sync android thất bại' }

Write-Host '[4/5] Vá xoay ngang, Immersive Fullscreen và chép icon pixel art...'
node scripts/patch_android.mjs
if ($LASTEXITCODE -ne 0) { throw 'patch_android.mjs thất bại' }

Write-Host '[5/5] Biên dịch Debug APK & Release AAB...'
$androidDir = Join-Path $root 'android'
Push-Location $androidDir
try {
  .\gradlew.bat assembleDebug bundleRelease
  if ($LASTEXITCODE -ne 0) { throw 'gradlew build thất bại' }
} finally {
  Pop-Location
}

$dist = Join-Path $root 'dist-android'
if (-not (Test-Path $dist)) { New-Item -ItemType Directory -Path $dist -Force | Out-Null }

$apkSrc = Join-Path $androidDir 'app\build\outputs\apk\debug\app-debug.apk'
$aabSrc = Join-Path $androidDir 'app\build\outputs\bundle\release\app-release.aab'
if (Test-Path $apkSrc) {
  Copy-Item $apkSrc (Join-Path $dist 'QuanAnNhaPhong-debug.apk') -Force
  Write-Host "APK OK: $(Join-Path $dist 'QuanAnNhaPhong-debug.apk')" -ForegroundColor Green
}
if (Test-Path $aabSrc) {
  Copy-Item $aabSrc (Join-Path $dist 'QuanAnNhaPhong-release-unsigned.aab') -Force
  Write-Host "AAB OK: $(Join-Path $dist 'QuanAnNhaPhong-release-unsigned.aab')" -ForegroundColor Green
}
Write-Host '=== HOÀN TẤT ===' -ForegroundColor Yellow
