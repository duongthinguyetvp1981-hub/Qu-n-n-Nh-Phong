$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$www  = Join-Path $root 'www'

if (Test-Path $www) {
  Remove-Item -Path $www -Recurse -Force
}
New-Item -ItemType Directory -Path $www -Force | Out-Null

# Chỉ chép tài nguyên runtime gọn nhẹ (KHÔNG chép QuanAnNhaPhong.html 20 MB để APK nhẹ ~15 MB)
foreach ($f in @('index.html', 'style.css', 'manifest.webmanifest', 'sw.js')) {
  $src = Join-Path $root $f
  if (-not (Test-Path $src)) { throw "Thiếu file bắt buộc: $src" }
  Copy-Item -Path $src -Destination (Join-Path $www $f) -Force
}

foreach ($d in @('js', 'assets', 'audio')) {
  $srcDir = Join-Path $root $d
  if (-not (Test-Path $srcDir)) { throw "Thiếu thư mục bắt buộc: $srcDir" }
  Copy-Item -Path $srcDir -Destination (Join-Path $www $d) -Recurse -Force
}

$files = Get-ChildItem -Path $www -Recurse -File
$totalBytes = ($files | Measure-Object -Property Length -Sum).Sum
$mb = [math]::Round($totalBytes / 1MB, 2)
Write-Host "WWW READY: $www ($($files.Count) files, $mb MB)"
