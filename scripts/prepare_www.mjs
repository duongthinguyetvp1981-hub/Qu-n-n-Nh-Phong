import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

// Chép tài nguyên runtime (bỏ qua QuanAnNhaPhong.html 20 MB để APK gọn nhẹ ~15 MB)
const requiredFiles = ['index.html', 'style.css', 'manifest.webmanifest', 'sw.js'];
for (const f of requiredFiles) {
  const src = path.join(root, f);
  if (!fs.existsSync(src)) throw new Error(`Thiếu file bắt buộc: ${src}`);
  fs.copyFileSync(src, path.join(www, f));
}

const requiredDirs = ['js', 'assets', 'audio'];
for (const d of requiredDirs) {
  const src = path.join(root, d);
  if (!fs.existsSync(src)) throw new Error(`Thiếu thư mục bắt buộc: ${src}`);
  fs.cpSync(src, path.join(www, d), { recursive: true });
}

let count = 0;
let bytes = 0;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else {
      count++;
      bytes += fs.statSync(p).size;
    }
  }
}
walk(www);
console.log(`WWW READY: ${www} (${count} files, ${(bytes / 1024 / 1024).toFixed(2)} MB)`);
