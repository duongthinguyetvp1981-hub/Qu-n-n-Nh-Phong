# Hướng Dẫn Xuất File APK & Đưa Lên Google Play — Quán Ăn Nhà Phong

Dự án đã được cấu hình sẵn đầy đủ chuẩn **Android / Capacitor 6**, gồm:
- **Khóa xoay ngang** (`sensorLandscape`) và **Immersive Sticky Fullscreen** (tràn viền tai thỏ, ẩn thanh trạng thái/điều hướng Android).
- **Safe-Area chuẩn điện thoại** (`viewport-fit=cover`, `env(safe-area-inset-*)`) — tai thỏ camera không che HUD.
- **Phím ảo cảm ứng** góc trái/phải dưới (D-Pad vuốt giữ 4 hướng, nút `Chạy`, nút hành động ngữ cảnh `E` / `Lửa!`), tự nhận diện điện thoại cảm ứng và bật/tắt được trong *Cài đặt*.
- **Xử lý nút Back vật lý của Android** & **tự động lưu kèm bản sao dự phòng** (`_bak`) khi app chạy nền hoặc tắt đột ngột.
- **Bộ icon pixel art chuẩn Android Adaptive Icon** (`assets/icons/`) và **màn hình chờ ngang** (`splash-landscape.png`).
- **Tối ưu dung lượng**: thư mục `www/` chỉ đóng gói file chạy game (~15 MB), không nhồi file `QuanAnNhaPhong.html` (20 MB).

---

## Cách 1 (Khuyên dùng — Nhanh & Miễn phí): Xuất APK trên đám mây GitHub Actions

Không cần cài Android Studio hay Java nặng máy.

1. Tạo một kho (repository) mới trên **GitHub** (có thể để **Private**).
2. Tải toàn bộ thư mục `C:\Users\ADMIN\Desktop\Game intro redesign\` lên kho GitHub đó (bao gồm cả thư mục ẩn `.github/workflows/build-android-apk.yml`).
   - *Lưu ý:* `.gitignore` đã tự chặn `node_modules/`, `www/`, `dist-android/` và khóa ký số `*.jks`/`*.keystore`.
3. Mở kho trên GitHub → chọn tab **Actions** → bấm **Build Android APK & AAB** → bấm **Run workflow**.
4. Chờ khoảng 4–6 phút đến khi tích xanh → cuộn xuống mục **Artifacts** → tải file **`QuanAnNhaPhong-Android.zip`**.
5. Giải nén sẽ được:
   - `QuanAnNhaPhong-debug.apk`: Chép vào điện thoại Android, mở cài đặt (bật *"Cài ứng dụng không rõ nguồn gốc"* nếu máy hỏi) là chơi ngay!
   - `QuanAnNhaPhong-release.aab`: Gói chuẩn để nộp lên Google Play Console (khi đã ký số).

---

## Cách 2: Build trực tiếp trên máy tính Windows

Máy cần có **Node.js LTS**, **OpenJDK 21**, và **Android Studio / Android SDK**:

```powershell
winget install OpenJS.NodeJS.LTS
winget install EclipseAdoptium.Temurin.21.JDK
winget install Google.AndroidStudio
```

Mở Android Studio 1 lần để nó tải xong **Android SDK**, sau đó mở PowerShell tại thư mục dự án và chạy **1 lệnh duy nhất**:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build_android_local.ps1
```

File xuất ra sẽ nằm ở:
- `dist-android\QuanAnNhaPhong-debug.apk`
- `dist-android\QuanAnNhaPhong-release-unsigned.aab`

*Ghi chú:* Nếu muốn mở chỉnh sửa sâu trong Android Studio, chạy:
```powershell
npm install
npm run android:init
npx cap open android
```

---

## Cách 3: Ký số & Đưa lên Google Play Store

### Bước A — Tạo khóa ký số (keystore) **duy nhất 1 lần** và giữ thật kỹ
```bash
keytool -genkey -v -keystore nhaphong-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nhaphong
```
> **Quan trọng:** Không bao giờ để mất file `.jks` hoặc mật khẩu, và **không** commit file `.jks` lên Git!

### Bước B — Ký tự động bằng GitHub Actions (an toàn nhất)
1. Mã hóa file `.jks` sang Base64 bằng PowerShell:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("nhaphong-release.jks")) | Set-Clipboard
   ```
2. Vào **GitHub → Settings → Secrets and variables → Actions** và thêm 4 biến:
   - `ANDROID_KEYSTORE_BASE64`: dán chuỗi Base64 vừa copy.
   - `ANDROID_KEYSTORE_PASSWORD`: mật khẩu keystore.
   - `ANDROID_KEY_ALIAS`: `nhaphong`
   - `ANDROID_KEY_PASSWORD`: mật khẩu key.
3. Chạy lại workflow **Build Android APK & AAB** — GitHub sẽ tự xuất thêm **`QuanAnNhaPhong-release-signed.apk`** và **`QuanAnNhaPhong-release.aab` đã ký số** để tải thẳng lên Google Play Console!

### Bước C — Kiểm tra trước khi phát hành lên Google Play
- **App ID (Package Name):** `vn.nhaphong.quanan` (đổi trong `capacitor.config.json` trước khi chạy `android:init` nếu muốn tên gói riêng).
- **Icon 512×512 cho Play Store:** `assets/icons/icon-512.png`.
- **Phiên bản:** tăng `version` trong `package.json` và `versionCode` / `versionName` trong `android/app/build.gradle` ở mỗi bản cập nhật.
- **Chính sách quyền riêng tư:** game hoàn toàn offline, không thu thập dữ liệu người dùng hay quảng cáo.
- **Thử nghiệm trên máy thật:**
  - Chơi qua Intro → vào Quán → kiểm tra không bị tai thỏ che thanh góc trái/phải.
  - Thử trượt D-Pad 4 hướng, giữ nút `Chạy`, bấm `E` nấu/bưng món và `Lửa!` khi đảo chảo.
  - Bấm nút **Back** vật lý của Android ở mọi màn hình (Intro, Hội thoại, Cửa hàng, Đang chơi).
  - Đưa app xuống nền rồi mở lại để xác nhận âm thanh tự tạm dừng/phát lại và tiến trình không mất.

---

## Cách 4: Cài nhanh kiểu Web App (PWA) không cần build APK

Khi tải thư mục `www/` lên bất kỳ host HTTPS tĩnh nào (GitHub Pages, Netlify, Cloudflare Pages, itch.io...), mở bằng **Chrome trên Android** → menu **⋮** → **Thêm vào màn hình chính / Cài đặt ứng dụng**. Nhờ `manifest.webmanifest` và `sw.js`, game sẽ mở toàn màn hình ngang, có icon riêng và chơi offline 100%!
