import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const androidDir = path.join(root, 'android');

if (!fs.existsSync(androidDir)) {
  throw new Error('Chưa có thư mục android/. Hãy chạy "npx cap add android" trước.');
}

// 1. Vá AndroidManifest.xml: khóa xoay ngang (sensorLandscape) & tăng tốc phần cứng
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');
  if (!/android:hardwareAccelerated=/.test(xml)) {
    xml = xml.replace('<application', '<application\n        android:hardwareAccelerated="true"');
  }
  if (/android:screenOrientation="[^"]*"/.test(xml)) {
    xml = xml.replace(/android:screenOrientation="[^"]*"/, 'android:screenOrientation="sensorLandscape"');
  } else {
    xml = xml.replace(
      /(<activity\b[^>]*android:name="\.MainActivity")/,
      '$1\n            android:screenOrientation="sensorLandscape"'
    );
  }
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log('PATCHED AndroidManifest.xml -> sensorLandscape + hardwareAccelerated');
} else {
  console.warn('WARN: Không tìm thấy AndroidManifest.xml');
}

// 2. Vá MainActivity.java: bật Immersive Sticky Fullscreen tràn viền tai thỏ
const javaPath = path.join(androidDir, 'app', 'src', 'main', 'java', 'vn', 'nhaphong', 'quanan', 'MainActivity.java');
if (fs.existsSync(javaPath)) {
  const javaCode = `package vn.nhaphong.quanan;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        window.setStatusBarColor(Color.parseColor("#1B1017"));
        window.setNavigationBarColor(Color.parseColor("#1B1017"));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = window.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(lp);
        }
        hideSystemUI();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }

    private void hideSystemUI() {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            View decor = window.getDecorView();
            decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
            );
        }
    }
}
`;
  fs.writeFileSync(javaPath, javaCode, 'utf8');
  console.log('PATCHED MainActivity.java -> Immersive Sticky Fullscreen + Cutout Short Edges');
} else {
  console.warn(`WARN: Không tìm thấy MainActivity.java tại ${javaPath}`);
}

// 3. Chép bộ icon pixel art vào mipmap-* & đặt màu nền Adaptive Icon #1B1017
const iconDir = path.join(root, 'assets', 'icons');
const resDir = path.join(androidDir, 'app', 'src', 'main', 'res');
const mipmaps = [
  ['mipmap-mdpi', 'icon-48.png'],
  ['mipmap-hdpi', 'icon-72.png'],
  ['mipmap-xhdpi', 'icon-96.png'],
  ['mipmap-xxhdpi', 'icon-144.png'],
  ['mipmap-xxxhdpi', 'icon-192.png']
];
for (const [folder, file] of mipmaps) {
  const src = path.join(iconDir, file);
  const dstDir = path.join(resDir, folder);
  if (!fs.existsSync(src)) continue;
  fs.mkdirSync(dstDir, { recursive: true });
  fs.copyFileSync(src, path.join(dstDir, 'ic_launcher.png'));
  fs.copyFileSync(src, path.join(dstDir, 'ic_launcher_round.png'));
  const fgSrc = path.join(iconDir, 'icon-foreground-432.png');
  if (fs.existsSync(fgSrc)) {
    fs.copyFileSync(fgSrc, path.join(dstDir, 'ic_launcher_foreground.png'));
  }
}
console.log('COPIED pixel art icons to mipmap-*');

// Màu nền adaptive icon
const bgXmlPath = path.join(resDir, 'values', 'ic_launcher_background.xml');
fs.mkdirSync(path.dirname(bgXmlPath), { recursive: true });
fs.writeFileSync(
  bgXmlPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B1017</color>\n</resources>\n`,
  'utf8'
);
console.log('PATCHED ic_launcher_background.xml -> #1B1017');

// Cập nhật splash screen ngang nếu có thư mục drawable-land-*
const splashSrc = path.join(iconDir, 'splash-landscape.png');
if (fs.existsSync(splashSrc)) {
  for (const sub of ['drawable', 'drawable-land-hdpi', 'drawable-land-xhdpi', 'drawable-land-xxhdpi', 'drawable-land-xxxhdpi']) {
    const target = path.join(resDir, sub, 'splash.png');
    if (fs.existsSync(target) || sub === 'drawable-land-xxhdpi') {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(splashSrc, target);
    }
  }
  console.log('COPIED splash-landscape.png to drawable-land-*');
}

// 4. Nâng cấp strings.xml đảm bảo tên app chuẩn tiếng Việt
const stringsPath = path.join(resDir, 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let st = fs.readFileSync(stringsPath, 'utf8');
  st = st.replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">Quán Ăn Nhà Phong</string>');
  st = st.replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">Quán Ăn Nhà Phong</string>');
  fs.writeFileSync(stringsPath, st, 'utf8');
  console.log('PATCHED strings.xml -> Quán Ăn Nhà Phong');
}

// 5. Đảm bảo minSdk >= 22 (tốt cho WebGL + ES6 + CSS env() safe-area)
const varsPath = path.join(androidDir, 'variables.gradle');
if (fs.existsSync(varsPath)) {
  let vg = fs.readFileSync(varsPath, 'utf8');
  if (/minSdkVersion\s*=\s*\d+/.test(vg)) {
    vg = vg.replace(/minSdkVersion\s*=\s*(\d+)/, (m, v) => `minSdkVersion = ${Math.max(24, Number(v))}`);
    fs.writeFileSync(varsPath, vg, 'utf8');
    console.log('PATCHED variables.gradle -> minSdkVersion >= 24');
  }
}
