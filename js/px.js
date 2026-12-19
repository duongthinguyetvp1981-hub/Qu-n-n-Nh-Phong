/* px.js — bộ cọ pixel: mọi hình trong game được vẽ bằng các hàm này ở 480×270, không khử răng cưa */
const W = 480, H = 270, RES = 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - (1 - t) ** 3;
const bounce = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* Bảng màu lõi trong Art Bible */
const C = {
  ink: '#221611', wood: ['#4A2C1D', '#8D5524', '#C68B59', '#E0B07C'],
  paper: ['#CBB89D', '#E8DCC4', '#F6EFE2'],
  red: ['#7B1E1A', '#C0392B', '#E86A58'], green: ['#1E4D2B', '#3A8E42', '#7CC45A', '#B4E07A'],
  water: ['#1B6B93', '#38A3D1', '#9CE5F4'], gold: ['#9A6B00', '#D4AF37', '#FDE68A'],
  skin: ['#FFD9B0', '#F2B98A', '#D9925F'], blush: '#E88D82'
};
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixCache = {};
function mix(a, b, t) { const k = a + b + t; if (mixCache[k]) return mixCache[k]; const p = rgb(a), q = rgb(b); return mixCache[k] = '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); }

function mk(w, h, rd) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.g = c.getContext('2d', rd ? { willReadFrequently: true } : undefined); c.g.imageSmoothingEnabled = false; return c; }
const mk2 = (w, h, rd) => { const c = mk(w * RES, h * RES, rd); c.hd = RES; return c; };
const cache = new Map();
function once(key, fn) { let v = cache.get(key); if (!v) { v = fn(); cache.set(key, v); } return v; }

function R(g, x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function E(g, cx, cy, rx, ry, c) {
  if (c) g.fillStyle = c; if (rx < .5 || ry < .5) return;
  const y0 = Math.ceil(cy - ry), y1 = Math.floor(cy + ry);
  for (let y = y0; y <= y1; y++) { const d = (y - cy) / (ry + .25), hw = rx * Math.sqrt(Math.max(0, 1 - d * d)); const a = Math.round(cx - hw), b = Math.round(cx + hw); if (b > a) g.fillRect(a, y, b - a, 1); }
}
function PG(g, p, c) {
  if (c) g.fillStyle = c; let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.floor(a); y < b; y++) {
    const s = y + .5, xs = [];
    for (let i = 0; i < p.length; i++) { const m = p[i], n = p[(i + 1) % p.length]; if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) / (n[1] - m[1]) * (n[0] - m[0])); }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) { const u = Math.round(xs[i]), v = Math.round(xs[i + 1]); if (v > u) g.fillRect(u, y, v - u, 1); }
  }
}
function L(g, x0, y0, x1, y1, c, w = 1) {
  if (c) g.fillStyle = c; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  if (y0 === y1) { g.fillRect(Math.min(x0, x1), y0, Math.abs(x1 - x0) + w, w); return; }
  if (x0 === x1) { g.fillRect(x0, Math.min(y0, y1), w, Math.abs(y1 - y0) + w); return; }
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  let rx = x0, ry = y0, rw = 1;
  for (let i = 0; i < 3000; i++) {
    if (x0 === x1 && y0 === y1) { g.fillRect(sx > 0 ? rx : x0, ry, rw + w - 1, w); break; }
    const nx = x0, ny = y0, e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
    if (y0 === ry && x0 === nx + sx) { rw++; }
    else { g.fillRect(sx > 0 ? rx : nx, ry, rw + w - 1, w); rx = x0; ry = y0; rw = 1; }
  }
}
/* đường cong nối nhiều điểm */
function CV(g, fn, n, c, w = 1) { let p = fn(0); for (let i = 1; i <= n; i++) { const q = fn(i / n); L(g, p[0], p[1], q[0], q[1], c, w); p = q; } }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
/* chuyển sắc có chấm Bayer — chất pixel-art cho bầu trời */
function dither(w, h, cols) {
  const c = mk(w, h), im = c.g.createImageData(c.width, c.height), q = cols.map(rgb), n = q.length - 1;
  for (let y = 0; y < c.height; y++) { const p = y / (c.height - 1 || 1) * n, i = Math.min(n - 1, Math.floor(p)), f = p - i; for (let x = 0; x < c.width; x++) { const k = q[f > BAYER[(y & 3) * 4 + (x & 3)] ? i + 1 : i], o = (y * c.width + x) * 4; im.data[o] = k[0]; im.data[o + 1] = k[1]; im.data[o + 2] = k[2]; im.data[o + 3] = 255; } }
  c.g.putImageData(im, 0, 0); return c;
}
const sky = cols => once('sky' + cols.join(), () => dither(W, H, cols));

/* viền nâu mực tự động quanh sprite */
function outline(c, col = C.ink) {
  const w = c.width, h = c.height, s = c.g.getImageData(0, 0, w, h), d = s.data, o = mk(w, h); o.g.fillStyle = col;
  const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) o.g.fillRect(x, y, 1, 1);
  o.g.drawImage(c, 0, 0); if (c.hd) o.hd = c.hd; return o;
}
const spr = (key, w, h, fn, ol = C.ink) => once(key, () => { const c = mk(w, h, !!ol); fn(c.g); return ol ? outline(c, ol) : c; });
const spr2 = (key, w, h, fn, ol = C.ink) => once(key, () => { const c = mk(w * RES, h * RES, !!ol); fn(c.g, w * RES, h * RES); const o = ol === 'sel' ? selOutline(c) : ol ? outline(c, ol) : c; o.hd = RES; return o; });
const flip = c => once0(c, () => { const o = mk(c.width, c.height); o.g.translate(c.width, 0); o.g.scale(-1, 1); o.g.drawImage(c, 0, 0); if (c.hd) o.hd = c.hd; return o; });
const flips = new WeakMap(); function once0(c, fn) { let v = flips.get(c); if (!v) flips.set(c, v = fn()); return v; }
const B = (g, c, x, y) => c.hd ? g.drawImage(c, Math.round(x * c.hd) / c.hd, Math.round(y * c.hd) / c.hd, c.width / c.hd, c.height / c.hd) : g.drawImage(c, Math.round(x), Math.round(y));
const B0 = (g, c, x, y) => g.drawImage(c, Math.round(x * RES), Math.round(y * RES), c.hd ? c.width : c.width * RES, c.hd ? c.height : c.height * RES);

/* quầng sáng nhiều bậc, cộng màu */
function glow(g, x, y, r, col, a = .5, ry = r) {
  const c = once('gl' + [r, ry, col], () => { const c = mk(r * 2 + 2, ry * 2 + 2), n = r > 50 ? 18 : 7, q = 7 / n; for (let i = 0; i < n; i++) { c.g.globalAlpha = (.06 + .035 * i * q) * q; const k = 1 - i / n; E(c.g, r + 1, ry + 1, r * k, ry * k, col); } return c; });
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a) * g.globalAlpha; B(g, c, x - r - 1, y - ry - 1); g.restore();
}
/* bóng đổ nghiêng đồng nhất dưới-phải kiểu RPG pixel 16-bit */
const castShadow = (g, x, y, w, h, a = .28) => {
  g.save(); g.globalAlpha *= a;
  E(g, x + w * .52, y + h * .55, w * .52, h * .48, '#161012');
  g.restore();
};
/* tán lá cụm tròn nhiều tầng có viền silhouette đậm #221611 kiểu pixel art 16-bit */
function foliage(g, cx, cy, rx, ry, ramp, seed = 1, dens = 1) {
  const r = rng(seed), n = ramp.length;
  const sil = mix(ramp[0], C.ink, .66), deep = mix(ramp[0], '#101812', .30);
  const base = ramp[Math.min(n - 1, 1)], mid = ramp[Math.min(n - 1, 2)];
  const hi = ramp[Math.min(n - 1, 3)], peak = ramp[Math.min(n - 1, 4)];
  const top = mix(ramp[n - 1], '#FFF9D8', .34);
  const lobes = [], cnt = Math.max(7, Math.round(10 * Math.max(.85, dens)));
  for (let i = 0; i < cnt; i++) {
    const a = i / cnt * TAU + (r() - .5) * .32;
    const lx = cx + Math.cos(a) * rx * .66, ly = cy + Math.sin(a) * ry * .60;
    const lrx = rx * (.34 + r() * .11), lry = ry * (.35 + r() * .11);
    lobes.push([a, lx, ly, lrx, lry]);
  }
  // 1. Viền silhouette đậm sắc nét (#221611 pha tối rêu)
  E(g, cx, cy + ry * .04, rx + 2.2, ry + 2.2, sil);
  for (const [, lx, ly, lrx, lry] of lobes) E(g, lx, ly, lrx + 2, lry + 2, sil);
  // 2. Lớp tán gầm tối (đổ bóng xuống dưới-phải)
  E(g, cx, cy + ry * .02, rx * .98, ry * .94, deep);
  for (const [a, lx, ly, lrx, lry] of lobes) E(g, lx, ly, lrx, lry, a > .3 && a < 2.85 ? deep : ramp[0]);
  // 3. Khối rêu & lá nền chuyển sắc từ dưới lên trên
  E(g, cx - rx * .05, cy - ry * .06, rx * .86, ry * .80, ramp[0]);
  for (const [a, lx, ly, lrx, lry] of lobes) {
    if (a > .55 && a < 2.65) { E(g, lx - lrx * .08, ly - lry * .16, lrx * .68, lry * .58, ramp[0]); continue; }
    E(g, lx - lrx * .10, ly - lry * .16, lrx * .82, lry * .74, base);
  }
  E(g, cx - rx * .07, cy - ry * .12, rx * .76, ry * .68, base);
  // 4. Cụm lá xếp tầng (có khe bóng lưỡi liềm tạo khối RPG 16-bit)
  const puffs = Math.max(7, Math.round(9 * dens));
  const plist = [];
  for (let i = 0; i < puffs; i++) {
    const px = cx - rx * .10 + (r() - .52) * rx * 1.16;
    const py = cy - ry * .16 + (r() - .54) * ry * .88;
    const pr = rx * (.16 + r() * .10);
    const l = .56 - (px - cx) / rx * .32 - (py - cy) / ry * .56;
    plist.push([l, px, py, pr]);
  }
  plist.sort((a, b) => a[0] - b[0]);
  for (const [l, px, py, pr] of plist) {
    if (l < .16) continue;
    E(g, px + pr * .08, py + pr * .20, pr * .96, pr * .66, l > .48 ? ramp[0] : deep);
    E(g, px, py, pr, pr * .76, l > .64 ? hi : l > .38 ? mid : base);
    if (l > .54) E(g, px - pr * .14, py - pr * .18, pr * .62, pr * .44, l > .74 ? peak : hi);
    if (l > .78) E(g, px - pr * .22, py - pr * .24, pr * .36, pr * .24, top);
  }
  // 5. Đốm nắng đỉnh tán & nét gân lá pixel tinh tế
  const specks = Math.min(90, Math.max(10, Math.round(rx * ry * .055 * dens)));
  for (let i = 0; i < specks; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * .86;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const l = .62 - (x - cx) / rx * .32 - (y - cy) / ry * .58;
    if (l > .74) { R(g, x, y, 2, 1.5, top); R(g, x + 2, y + 1, 1.5, 1, peak); }
    else if (l > .50) R(g, x, y, 2, 1.5, hi);
    else if (l > .28) R(g, x, y, 2, 1.5, mid);
    else R(g, x, y, 2, 1.5, deep);
  }
  // Cụm lá nhọn nhẹ viền trên-trái cho tán tự nhiên
  const rim = Math.max(4, Math.round(rx * .11));
  for (let i = 0; i < rim; i++) {
    const a = Math.PI * (.82 + r() * 1.15);
    const x = cx + Math.cos(a) * rx * .92, y = cy + Math.sin(a) * ry * .86;
    R(g, x - 1, y - 1, 2.5, 2, a > Math.PI * 1.2 && a < Math.PI * 1.75 ? hi : mid);
  }
}
const TAU = Math.PI * 2;

/* Chữ pixel nhỏ 5×7 cho biển hiệu trong cảnh */
const F5 = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110',
  E: '11111100001000011110100001000011111', G: '01110100011000010111100011000101110', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111',
  K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001',
  O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100',
  0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110',
  4: '10010100101001011111000100001000010', 5: '11111100001111000001000011000101110', 6: '01110100001111010001100011000101110', 7: '11111000010001000100010000100001000',
  8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', ':': '00000001000010000000001000010000000', '-': '00000000000000011111000000000000000', '.': '00000000000000000000000000000000100'
};
const MARK = { '́': [[3, -2], [2, -1]], '̀': [[1, -2], [2, -1]], '̆': [[0, -2], [1, -1], [2, -1], [3, -1], [4, -2]], '̂': [[1, -1], [2, -2], [3, -1]], '̣': [[2, 8]], '̛': [[5, 0], [5, -1]], '̉': [[2, -3], [3, -2], [2, -1]], '̃': [[1, -1], [2, -2], [3, -1], [4, -2]] };
function T5(g, s, x, y, c, sp = 6) {
  g.fillStyle = c; x = Math.round(x); y = Math.round(y);
  for (const ch of s.normalize('NFD').replace(/Đ/g, 'DĐ')) {
    if (ch === ' ') { x += sp - 2; continue; }
    if (ch === 'Đ') { g.fillRect(x - sp - 1, y + 3, 3, 1); continue; }
    const m = MARK[ch]; if (m) { for (const [a, b] of m) g.fillRect(x - sp + a, y + b, 1, 1); continue; }
    const f = F5[ch]; if (!f) continue; for (let i = 0; i < 35; i++) if (f[i] === '1') g.fillRect(x + i % 5, y + (i / 5 | 0), 1, 1); x += sp;
  } return x;
}
const W5 = (s, sp = 6) => { let n = 0; for (const ch of s.normalize('NFD')) if (ch === ' ') n += sp - 2; else if (F5[ch] || ch === 'Đ') n += sp; return n - 1; };

/* Logo: chữ khối 7×8 phóng bằng EPX để góc bo tròn, tô sắc độ và viền dày */
const F8 = {};
for (const [k, v] of Object.entries({
  Q: '.#####. ##...## ##...## ##...## ##...## ##.#.## ##..### .######', U: '##...## ##...## ##...## ##...## ##...## ##...## ####### .#####.',
  A: '.#####. ##...## ##...## ##...## ####### ##...## ##...## ##...##', N: '##...## ###..## ####.## ####### ##.#### ##..### ##...## ##...##',
  H: '##...## ##...## ##...## ####### ####### ##...## ##...## ##...##', P: '######. ##...## ##...## ##...## ######. ##..... ##..... ##.....',
  O: '.#####. ##...## ##...## ##...## ##...## ##...## ##...## .#####.', G: '.#####. ##...## ##..... ##.#### ##...## ##...## ##...## .######'
})) F8[k] = v.replace(/ /g, '');
const M8 = { '́': ['....##.', '...##..'], '̀': ['.##....', '..##...'], '̆': ['##...##', '.#####.'] };
function epx(m, w, h) { const o = new Uint8Array(w * h * 4), a = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = a(x, y), u = a(x, y - 1), r = a(x + 1, y), l = a(x - 1, y), d = a(x, y + 1), i = (y * 2 * w + x) * 2; o[i] = l === u && l !== d && u !== r ? u : p; o[i + 1] = u === r && u !== l && r !== d ? r : p; o[i + 2 * w] = d === l && d !== r && l !== u ? l : p; o[i + 2 * w + 1] = r === d && r !== u && d !== l ? d : p; } return o; }
function logoGlyph(ch) {
  return once('lg' + ch, () => {
    const [b, mk0] = ch.normalize('NFD'), f = F8[b], w = 9, h = 13, m = new Uint8Array(w * h);
    for (let i = 0; i < 56; i++) if (f[i] === '#') m[(4 + (i / 7 | 0)) * w + 1 + i % 7] = 1;
    if (mk0 && M8[mk0]) M8[mk0].forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') m[(1 + y) * w + 1 + x] = 1; }));
    const a = epx(m, w, h), k = epx(a, w * 2, h * 2), c = mk(40, 60), g = c.g;
    for (let y = 0; y < h * 4; y++) for (let x = 0; x < w * 4; x++) if (k[y * w * 4 + x]) { const t = (y - 14) / 34, up = !k[(y - 2) * w * 4 + x], lo = !k[(y + 3) * w * 4 + x]; g.fillStyle = up ? '#FFF6D8' : lo ? '#B5541C' : t < .3 ? '#FFD86B' : t < .62 ? '#F9B23C' : '#EE8A2B'; g.fillRect(x + 2, y + 2, 1, 1); }
    let o = outline(c, '#6E1F14'); o = outline(o, '#6E1F14'); o = outline(o, C.ink);
    const z = mk(40, 63); z.g.drawImage(o, 0, 3); z.g.globalCompositeOperation = 'source-atop'; z.g.fillStyle = C.ink; z.g.fillRect(0, 0, 40, 63); z.g.globalCompositeOperation = 'source-over'; z.g.drawImage(o, 0, 0); return z;
  });
}
const LOGO = ['QUÁN ĂN', 'NHÀ PHONG'];
/* t: giây kể từ khi chữ bắt đầu rơi (lớn = đã yên vị) */
function drawLogo(g, cx, y, t = 99, shine = null) {
  let n = 0;
  LOGO.forEach((ln, li) => {
    const adv = [...ln].map(c => c === ' ' ? 14 : 31), w = adv.reduce((a, b) => a + b, 0); let x = cx - w / 2;
    [...ln].forEach((ch, i) => { if (ch !== ' ') { const p = prog(t, n * .09, n * .09 + .75); if (p > 0) { const yy = y + li * 44 - (1 - bounce(p)) * 130; const im = logoGlyph(ch.normalize('NFC')); B(g, im, x - 4, yy); if (shine !== null) { const sx = shine - (x - cx); if (sx > -20 && sx < 60) { const s = once('lgshine', () => mk(40, 63)), sg = s.g; sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; sg.clearRect(0, 0, 40, 63); sg.drawImage(im, 0, 0); sg.globalCompositeOperation = 'source-atop'; sg.globalAlpha = .75; PG(sg, [[sx, 0], [sx + 8, 0], [sx - 8, 63], [sx - 16, 63]], '#FFFFFF'); B(g, s, x - 4, yy); } } } n++; } x += adv[i]; });
  });
}

/* Hàng đợi chữ nét cao: vẽ sau khi khung 480×270 đã phóng to */
const texts = [];
let TA = 1; // độ rõ chung của chữ, dùng khi chuyển cảnh
const TXT = (x, y, s, size = 9, c = '#F6EFE2', al = 'center', sh = C.ink) => texts.push([x, y, s, size, c, al, sh, TA]);
