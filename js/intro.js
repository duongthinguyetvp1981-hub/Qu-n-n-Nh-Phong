/* intro.js — phim mở đầu dựng trực tiếp trên canvas. Mỗi cảnh là hàm (g, t, d): t giây trong cảnh, d độ dài cảnh.
   Hình chỉ phụ thuộc vào thời gian nên tua tới đâu cũng đúng: Intro.render(g, 45) */

/* ───────── Đồ nghề chung ───────── */
const strip = (key, w, h, fn) => once('st' + key, () => { const c = mk(w, h); fn(c.g, w, h); return c; });
const scroll = (g, c, off, y) => { const w = c.width; let x = -Math.round(((off % w) + w) % w); for (; x < W; x += w) g.drawImage(c, x, Math.round(y)); };
function rain(g, t, n, a = .5, len = 8, col = '#A9C4E8') { if (n < 1) return; g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < n; i++) { const sp = 300 + hash(i) * 160, y = (hash(i + 70) * 300 + t * sp) % 300 - 15, x = (hash(i + 31) * 540 - y * .22 + 540) % 540 - 20; g.moveTo(x, y); g.lineTo(x - len * .22, y + len); } g.stroke(); g.restore(); }
function leaves(g, t, n, cols, sp = 16) { for (let i = 0; i < n; i++) { const y = (hash(i + 3) * 290 + t * (sp + hash(i) * 14)) % 290 - 10, x = (hash(i + 8) * 520 + Math.sin(t * 1.3 + i) * 14 + t * 13) % 520 - 20, f = Math.sin(t * 4 + i * 2) > 0; R(g, x, y, f ? 4 : 2, f ? 2 : 3, cols[i % cols.length]); R(g, x + 1, y, 1, 1, cols[(i + 1) % cols.length]); } }
function steam(g, x, y, t, h = 40, a = .5, col = '#FFF6E4') { g.save(); for (let i = 0; i < 9; i++) { const p = (t * .32 + i / 9) % 1, r = 1.5 + p * 5; g.globalAlpha = a * Math.sin(p * Math.PI) * .6; E(g, x + Math.sin(p * 5 + i * 1.7 + t) * (2 + p * 6), y - p * h, r, r, col); } g.restore(); }
function dust(g, t, n, x, y, w, h, col = '#FFF0B0') { for (let i = 0; i < n; i++) { g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * 1.2 + i)); R(g, x + (hash(i) * w + t * 5 + Math.sin(t + i) * 5) % w, y + (hash(i + 40) * h - t * 4 + h * 9) % h, 1, 1, col); } g.globalAlpha = 1; }
function tint(g, col, a, op = 'multiply') { if (a <= 0) return; g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; R(g, 0, 0, W, H, col); g.restore(); }
function vignette(g, a = .5) { const c = strip('vig', W, H, g => { for (let i = 0; i < 9; i++) { g.globalAlpha = .075; const k = i * 5; R(g, 0, 0, W, 10 + k * .8, '#140C18'); R(g, 0, H - 10 - k * .8, W, 10 + k * .8, '#140C18'); R(g, 0, 0, 12 + k, H, '#140C18'); R(g, W - 12 - k, 0, 12 + k, H, '#140C18'); } }); g.save(); g.globalAlpha = a; g.drawImage(c, 0, 0); g.restore(); }
function cloud(g, x, y, s, c1, c2) { E(g, x, y, 30 * s, 7 * s, c2); E(g, x - 12 * s, y - 5 * s, 13 * s, 8 * s, c2); E(g, x + 8 * s, y - 7 * s, 15 * s, 10 * s, c2); E(g, x, y - 1, 28 * s, 5 * s, c1); E(g, x - 12 * s, y - 6 * s, 11 * s, 6 * s, c1); E(g, x + 8 * s, y - 9 * s, 13 * s, 8 * s, c1); }
const suitcase = () => spr('suit', 18, 24, g => { R(g, 6, 1, 1, 8, '#A99B8A'); R(g, 11, 1, 1, 8, '#A99B8A'); R(g, 6, 1, 6, 1, '#A99B8A'); R(g, 2, 8, 14, 13, '#8A4B3A'); R(g, 2, 8, 14, 2, '#B56A50'); R(g, 5, 8, 1, 13, '#5E3028'); R(g, 12, 8, 1, 13, '#5E3028'); R(g, 3, 21, 2, 1, C.ink); R(g, 13, 21, 2, 1, C.ink); });
/* con trâu nhìn ngang, quay phải */
const buffalo = (S = 1, col = '#4A4450', ol = C.ink) => spr('trau' + S + col, 56 * S, 40 * S, g => {
  const e = (x, y, a, b, c) => E(g, x * S, y * S, a * S, b * S, c), r = (x, y, a, b, c) => R(g, x * S, y * S, Math.max(1, a * S), Math.max(1, b * S), c), d = mix(col, '#140C18', .35), l = mix(col, '#FFFFFF', .22);
  for (const x of [13, 19, 30, 35]) r(x, 26, 4, 12, x % 2 ? d : col); e(24, 20, 16, 9, col); e(20, 16, 10, 4, l); e(21, 17, 10, 4, col); e(38, 17, 7, 6, col); e(45, 18, 6, 5, col); e(49, 20, 4, 3.4, l); r(50, 19, 1, 1, C.ink); r(44, 15, 1.4, 1.4, C.ink); e(39, 13, 3, 2, d);
  CV(g, t => [(42 - t * 16) * S, (12 - Math.sin(t * 2.6) * 8) * S], 12, '#D9CDBB', Math.max(1, S * 1.6)); CV(g, t => [(8 - Math.sin(t * 2) * 3) * S, (16 + t * 14) * S], 8, d, Math.max(1, S)); r(4, 29, 3, 4, d);
}, ol);

/* lưng người nhìn từ sau: vai xuôi, thân thẳng */
function back(g, cx, y, w, c, rim) { const s = (o, k) => { PG(g, [[cx - 15, y - o], [cx + 15, y - o], [cx + w - 10, y + 12 - o], [cx - w + 10, y + 12 - o]], k); E(g, cx - w + 13, y + 26, 13 + o, 15 + o, k); E(g, cx + w - 13, y + 26, 13 + o, 15 + o, k); R(g, cx - w + 13, y + 11 - o, w * 2 - 26, 30, k); R(g, cx - w - o, y + 26, (w + o) * 2, 90, k); }; s(1.5, rim); s(0, c); }
/* ───────── Hồi 1 · Hà Nội đêm mưa ───────── */
function house(g, x, b, w, h, c, r, lit) {
  const l = mix(c, '#8FA4D8', .18), d = mix(c, '#0A0C1C', .35); R(g, x, b - h, w, h, c); R(g, x, b - h, 2, h, l); R(g, x + w - 4, b - h, 4, h, d); R(g, x - 2, b - h, w + 4, 3, l);
  const fl = Math.floor(h / 26); for (let i = 0; i < fl; i++) { const y = b - h + 8 + i * 26; R(g, x + 3, y + 18, w - 6, 2, l); for (let k = x + 4; k < x + w - 5; k += 3) R(g, k, y + 13, 1, 5, d); const n = Math.max(1, Math.floor((w - 8) / 13)); for (let j = 0; j < n; j++) { const on = r() < lit, wx = x + 6 + j * ((w - 10) / n); R(g, wx, y, 8, 12, d); if (on) { const k = ['#FFCB7A', '#FFE2A0', '#9CD8E8', '#F2A65A'][r() * 4 | 0]; R(g, wx + 1, y + 1, 6, 10, k); R(g, wx + 4, y + 1, 1, 10, d); if (r() < .4) R(g, wx + 1, y + 5, 3, 6, mix(k, c, .6)); } else R(g, wx + 1, y + 1, 6, 10, mix(c, '#7FA0D0', .16)); } if (r() < .4) { R(g, x + w - 13, y + 8, 8, 6, '#8FA0B8'); R(g, x + w - 12, y + 9, 4, 4, '#5A6A88'); } }
  if (r() < .6) { const q = x + w * .3; R(g, q, b - h - 12, 12, 9, '#93A7C4'); R(g, q, b - h - 12, 12, 2, '#D5E4F2'); R(g, q + 1, b - h - 3, 2, 3, d); R(g, q + 9, b - h - 3, 2, 3, d); } else { R(g, x + w * .6, b - h - 16, 1, 16, l); R(g, x + w * .6 - 4, b - h - 14, 9, 1, l); R(g, x + w * .6 - 3, b - h - 10, 7, 1, l); }
}
function scHanoi(g, t, d) {
  const cam = smooth(prog(t, .6, d - .6)) * 170, dx = t * 3;
  g.drawImage(sky(['#0E1330', '#1A2247', '#2B3564', '#4A4A80', '#7A5C8C']), 0, 0);
  for (let i = 0; i < 5; i++) cloud(g, (i * 130 + t * 5) % 640 - 80, 34 + i % 3 * 26 - cam * .12, 1.5 + i % 2 * .5, '#26305C', '#1B2348');
  const far = strip('hnfar', 620, 420, (g, w, h) => {
    const r = rng(12); for (let i = 0; i < 26; i++) { const bw = 18 + r() * 24, bh = 90 + r() * 110, x = i * 25 - 10, c = ['#2E3866', '#353F70', '#28315A'][i % 3]; R(g, x, h - 120 - bh, bw, bh + 120, c); R(g, x, h - 120 - bh, 1, bh, '#5261A0'); for (let y = h - 116 - bh; y < h; y += 6) for (let k = x + 3; k < x + bw - 3; k += 4) if (r() < .3) R(g, k, y, 2, 3, r() < .75 ? '#E8B66A' : '#9CD8E8'); }
    for (const [x, hh] of [[180, 300], [214, 270]]) { R(g, x, h - hh - 40, 26, hh, '#3D487E'); R(g, x, h - hh - 40, 2, hh, '#7C8CCB'); R(g, x + 20, h - hh - 40, 6, hh, '#2B3564'); PG(g, [[x, h - hh - 40], [x + 13, h - hh - 58], [x + 26, h - hh - 40]], '#4A5690'); R(g, x + 12, h - hh - 74, 2, 18, '#7C8CCB'); for (let y = h - hh - 34; y < h; y += 7) for (let k = 4; k < 20; k += 4) if (r() < .5) R(g, x + k, y, 2, 4, '#FFD894'); }
    PG(g, [[430, h], [434, h - 330], [446, h - 356], [460, h - 340], [466, h]], '#3D487E'); for (let y = h - 320; y < h; y += 8) for (let k = 438; k < 462; k += 5) if (r() < .55) R(g, k, y, 3, 4, '#9CD8E8');
  });
  B(g, far, -20 - dx * .4, 40 - cam * .5);
  if (Math.sin(t * 5) > 0) R(g, 206 - 20 - dx * .4 - 14, 40 - cam * .5 + 46, 2, 2, '#FF5A5A');
  const mid = strip('hnmid', 620, 440, (g, w, h) => { const r = rng(5); let x = -8, i = 0; while (x < w) { const bw = 30 + r() * 24; house(g, x, h, bw, 130 + r() * 110, ['#2A3258', '#33335E', '#243052', '#3A3358', '#2D3C60'][i++ % 5], r, .42); x += bw + (r() < .3 ? 6 : 0); } });
  B(g, mid, -30 - dx * .9, 110 - cam * .85);
  const near = strip('hnnear', 640, 460, (g, w, h) => {
    const r = rng(8); house(g, -10, h, 96, 236, '#1C2444', r, .25); house(g, 400, h, 120, 214, '#1E2342', r, .3); house(g, 520, h, 130, 250, '#1A2140', r, .25);
    house(g, 196, h, 96, 226, '#262C50', rng(99), .0); // căn phòng của Phong
    R(g, 218, h - 178, 52, 40, '#10152C'); R(g, 220, h - 176, 48, 36, '#FFC978'); R(g, 220, h - 176, 48, 9, '#FFE2A8'); R(g, 222, h - 162, 14, 22, '#C98A52'); R(g, 243, h - 176, 2, 36, '#10152C'); E(g, 254, h - 154, 6, 6, '#2A2230'); R(g, 247, h - 149, 14, 9, '#3A4468'); R(g, 226, h - 146, 14, 6, '#5A3A40'); R(g, 228, h - 153, 11, 7, '#D8EEF8'); R(g, 216, h - 138, 56, 3, '#4A558A'); for (let k = 216; k < 272; k += 4) R(g, k, h - 135, 1, 9, '#3A4478'); R(g, 216, h - 126, 56, 2, '#4A558A');
    R(g, 396, h - 170, 20, 58, '#151A34'); R(g, 398, h - 168, 16, 54, '#3A1430'); T5(g, 'P', 403, h - 163, '#FF7BA0'); T5(g, 'H', 403, h - 148, '#FF7BA0'); T5(g, 'Ở', 403, h - 130, '#FF7BA0');
    for (let i = 0; i < 9; i++) CV(g, q => [80 + q * 330, h - 196 + i * 3 + Math.sin(q * Math.PI) * (16 + i * 2.4)], 60, i % 2 ? '#0E1226' : '#161B36'); R(g, 344, h - 216, 5, 216, '#12162C'); R(g, 332, h - 206, 29, 3, '#12162C'); R(g, 334, h - 196, 25, 2, '#12162C'); R(g, 350, h - 190, 12, 16, '#1C2240'); R(g, 336, h - 186, 8, 12, '#20264A');
  });
  const nx = -14 - dx * 1.4, ny = 150 - cam * 1.2; B(g, near, nx, ny); glow(g, nx + 244, ny + 302, 62, '#F0A44E', .56 + .04 * Math.sin(t * 2.1)); glow(g, nx + 244, ny + 296, 26, '#FFE09E', .32); glow(g, nx + 406, ny + 320, 36, '#C83A78', .4 + .12 * Math.sin(t * 20) * (hash(Math.floor(t * 9)) > .7));
  rain(g, t, 150, .42, 10); rain(g, t + 5, 50, .6, 15, '#D5E4F8'); const fl = prog(t, 2.1, 2.16) - prog(t, 2.16, 2.5); tint(g, '#B8C8FF', fl * .5, 'screen'); vignette(g, .82);
}
/* góc phòng trọ: nhìn từ sau lưng Phong. lid: độ mở laptop, down: cúi đầu */
function room(g, t, lid, down) {
  const bg = strip('room', W, H, g => {
    g.drawImage(dither(W, H, ['#1B2140', '#232A4C', '#2B3154']), 0, 0); for (let i = 0; i < 40; i++) R(g, hash(i) * W, hash(i + 9) * 190, 6, 1, '#2F3760');
    R(g, 34, 22, 170, 118, '#141932'); R(g, 38, 26, 162, 110, '#34406E'); g.drawImage(dither(162, 110, ['#222C58', '#3C4680', '#6A5A90']), 38, 26); const r = rng(2); for (let i = 0; i < 14; i++) { const x = 38 + i * 12, h = 30 + r() * 46; R(g, x, 136 - h, 12, h, i % 2 ? '#20284C' : '#283158'); for (let y = 138 - h; y < 132; y += 6) if (r() < .5) R(g, x + 2 + r() * 6, y, 3, 3, r() < .7 ? '#E8B66A' : '#8FC8DC'); }
    R(g, 117, 26, 4, 110, '#141932'); R(g, 38, 78, 162, 3, '#141932'); R(g, 28, 138, 182, 6, '#3B4470'); R(g, 28, 138, 182, 1, '#6A78B0'); R(g, 52, 126, 10, 12, '#7A4A3A'); foliage(g, 57, 121, 9, 8, ['#1B3040', '#26444A', '#3A6050'], 3);
    R(g, 250, 18, 116, 4, '#3A3048'); for (let i = 0; i < 9; i++) { const h = 18 + hash(i) * 12; R(g, 254 + i * 11, 18 + 52 - h, 9, h, ['#4A4468', '#5C3A4C', '#34506A', '#6A5A50'][i % 4]); R(g, 254 + i * 11, 18 + 55 - h, 9, 2, '#8A86A8'); } R(g, 248, 70, 120, 5, '#4A3A44'); R(g, 248, 70, 120, 1, '#7A6270');
    R(g, 386, 34, 54, 44, '#3A3048'); R(g, 389, 37, 48, 38, '#C9B48C'); R(g, 389, 60, 48, 15, '#7A9A5C'); PG(g, [[396, 58], [413, 44], [430, 58]], '#A8452F'); R(g, 400, 58, 26, 10, '#E0C48E'); R(g, 410, 60, 6, 8, '#5A3A28'); R(g, 428, 60, 4, 10, '#7A3030'); E(g, 430, 58, 2, 2, '#E8B88A'); // ảnh quán của mẹ
    R(g, 0, 196, W, 74, '#2A2138'); R(g, 0, 196, W, 3, '#6A4E5C'); R(g, 0, 199, W, 4, '#3D2E48'); for (let i = 0; i < 30; i++) R(g, hash(i + 3) * W, 206 + hash(i) * 60, 20 + hash(i + 5) * 40, 1, '#342943');
    for (let i = 0; i < 6; i++) { R(g, 52 + hash(i) * 5, 190 - i * 3, 54, 4, i % 2 ? '#A9AEC8' : '#8C93B4'); } R(g, 66, 176, 24, 1, '#C0392B'); R(g, 58, 173, 30, 1, '#5A6080'); PG(g, [[112, 176], [134, 176], [130, 198], [116, 198]], '#B5485A'); R(g, 112, 174, 22, 3, '#E0D8E8'); R(g, 115, 184, 16, 4, '#E8C46A'); L(g, 122, 174, 138, 162, '#C9A070'); L(g, 125, 174, 141, 163, '#C9A070');
    R(g, 388, 186, 18, 12, '#5C6A90'); R(g, 388, 186, 18, 2, '#93A3CC'); R(g, 406, 189, 4, 6, '#5C6A90'); R(g, 420, 190, 42, 7, '#3A3450'); R(g, 424, 187, 34, 4, '#4C4668');
  });
  g.drawImage(bg, 0, 0); const on = lid > .02 ? 1 : 0;
  g.save(); g.beginPath(); g.rect(38, 26, 162, 110); g.clip(); rain(g, t, 110, .55, 8); for (let i = 0; i < 12; i++) { const y = 26 + (hash(i) * 110 + t * (7 + hash(i + 4) * 16)) % 112; R(g, 40 + hash(i + 20) * 156, y, 1, 4, '#B8D0F0'); R(g, 40 + hash(i + 20) * 156, y + 4, 2, 2, '#DCEBFF'); } g.restore();
  steam(g, 123, 172, t, 26, .26 * Math.max(.2, 1 - t * .04), '#DCE8F5');
  dust(g, t, 10, 200, 90, 180, 100, '#9EC4EC');
  const X = 276, Y = 196, sh = 76 * lid;
  if (on) { glow(g, X + 46, Y - 40, 130, '#5C9AD8', .42 * lid); R(g, X - 14, Y - sh - 4, 124, sh + 4, '#0F1428'); R(g, X - 10, Y - sh, 116, sh - 4, '#DCEBF5'); R(g, X - 10, Y - sh, 116, 8, '#6E88B0'); for (let i = 0; i < 3; i++) R(g, X - 7 + i * 5, Y - sh + 3, 3, 3, ['#E86A58', '#FDE68A', '#7CC45A'][i]);
    if (lid > .9) { const p = prog(t, .4, 4.2), pts = [0, 6, 3, 11, 8, 20, 16, 30, 27, 42, 46]; for (let i = 0; i < 5; i++) R(g, X - 6, Y - 60 + i * 12, 108, 1, '#BDD0E2'); for (let i = 0; i < 10; i++) if (p * 10 > i) { const q = Math.min(1, p * 10 - i); L(g, X - 4 + i * 10, Y - 60 + pts[i], X - 4 + (i + q) * 10, Y - 60 + lerp(pts[i], pts[i + 1], q), '#D63A2B', 2); } if (p > .5) { R(g, X + 44, Y - 62, 56, 15, '#C0392B'); TXT(X + 72, Y - 51, '−48.600.000 đ', 10, '#FFF6E4', 'center', null); } } }
  R(g, X - 18, Y - 2, 132, 5, '#8C93B4'); R(g, X - 18, Y - 2, 132, 1, '#D5DCF0');
  // Phong nhìn từ sau
  const hx = 250, hy = 158 + down * 9, b = '#2E3858', rim = on ? '#A9D0F0' : '#4A5A8C'; back(g, hx, 204 + down * 3, 56, b, rim); L(g, hx - 38, 242, hx - 40, 270, '#222A46', 2); L(g, hx + 37, 242, hx + 39, 270, '#222A46', 2); E(g, hx, 210, 26, 11, '#3D4972'); E(g, hx, 214, 25, 11, '#28304E');
  R(g, hx - 9, hy + 22, 18, 18, '#B57A5C'); E(g, hx, hy, 31, 30, rim); E(g, hx, hy + 1, 30, 30, '#1D1826'); for (const s of [-1, 1]) E(g, hx + s * 30, hy + 8, 4, 6, '#C98A68'); for (const [a, c] of [[-22, -24], [-10, -31], [4, -32], [17, -27], [27, -16]]) PG(g, [[hx + a - 8, hy + c + 12], [hx + a + 2, hy + c - 5], [hx + a + 9, hy + c + 13]], '#1D1826'); for (let i = 0; i < 9; i++) CV(g, q => [hx - 20 + i * 5 + Math.sin(q * 2 + i) * 2, hy - 18 + q * 34], 8, '#2E2638'); CV(g, q => [hx - 18 + q * 24, hy - 24 - Math.sin(q * 3) * 3], 10, on ? '#6E88B8' : '#3A4468', 2);
  tint(g, '#0A0C20', .42 * (1 - lid)); vignette(g, 1);
}
const scDesk = (g, t) => room(g, t, 1, smooth(prog(t, 4.6, 6)));
const scLid = (g, t) => room(g, t + 9, 1 - smooth(prog(t, .5, 1.3)), 1 - .5 * smooth(prog(t, 1.4, 2.6)));
function scPhone(g, t) {
  g.drawImage(sky(['#1E1A30', '#2A2138', '#332840']), 0, 0); for (let i = 0; i < 30; i++) R(g, hash(i) * W, hash(i + 3) * H, 30 + hash(i + 5) * 60, 1, '#3A2E48'); for (let i = 0; i < 4; i++) { R(g, 20 + i * 5, 170 + i * 4, 92, 70, i % 2 ? '#8C93B4' : '#A9AEC8'); } R(g, 46, 196, 58, 2, '#C0392B'); for (let i = 0; i < 5; i++) R(g, 46, 204 + i * 6, 40 + hash(i) * 18, 1, '#5A6080'); E(g, 402, 190, 34, 33, '#4C5880'); E(g, 402, 190, 28, 27, '#6A78A8'); E(g, 402, 190, 24, 23, '#3A2420'); E(g, 396, 184, 8, 4, '#5A3A30');
  const bz = t > .5 && t < 1 ? Math.sin(t * 90) * 1.4 : 0, x = 171 + bz, y = 8, warm = smooth(prog(t, 2.5, 4.2)); glow(g, 240, 130, 175, warm > .1 ? mix('#5C86C8', '#E8A86C', warm * .55) : '#5C86C8', (.3 + warm * .08) * prog(t, .4, .7)); R(g, x, y, 138, 254, '#10121E'); R(g, x + 1, y + 1, 136, 252, '#3A4260'); R(g, x + 3, y + 3, 132, 248, '#0C0E18'); const on = prog(t, .5, .6); if (!on) { vignette(g, 1); return; }
  g.drawImage(strip('phbg', 126, 238, g => { g.drawImage(dither(126, 238, ['#25386A', '#4A5A94', '#9A7CA0', '#E8A880']), 0, 0); PG(g, [[0, 210], [40, 180], [80, 206], [126, 176], [126, 238], [0, 238]], '#2A3050'); }), x + 6, y + 8);
  TXT(240, 52, '23:47', 34, '#FFFFFF', 'center', null); TXT(240, 64, 'Thứ Sáu · Hà Nội · mưa', 9, '#DCE6FF', 'center', null);
  const msg = (a, yy, l1, l2, tm) => { const p = easeOut(prog(t, a, a + .35)); if (!p) return; const q = yy + (1 - p) * 14; R(g, x + 11, q, 116, 43, '#E9EDF8'); R(g, x + 10, q + 1, 118, 41, '#F8F6F0'); E(g, x + 24, q + 14, 9, 9, '#E8B84A'); g.save(); g.beginPath(); g.rect(x + 14, q + 4, 20, 19); g.clip(); g.drawImage(bust('me', .42, 'smile'), Math.round(x + 9), Math.round(q + 2)); g.restore(); TXT(x + 38, q + 13, 'Mẹ', 11, '#7B1E1A', 'left', null); TXT(x + 122, q + 12, tm || 'bây giờ', 8, '#8A86A0', 'right', null); TXT(x + 38, q + 25, l1, 10, '#2D1B14', 'left', null); TXT(x + 38, q + 36, l2, 10, '#2D1B14', 'left', null); };
  msg(.5, 88, 'Muộn rồi, ngủ chưa?', '', 'vừa xong');
  if (t > 1.2 && t < 2.5) {
    const q = 136, p = easeOut(prog(t, 1.2, 1.5));
    g.save(); g.globalAlpha = p;
    R(g, x + 11, q, 64, 22, '#E9EDF8'); R(g, x + 10, q + 1, 66, 20, '#F8F6F0');
    E(g, x + 22, q + 11, 7, 7, '#E8B84A');
    g.save(); g.beginPath(); g.rect(x + 14, q + 4, 16, 15); g.clip(); g.drawImage(bust('me', .34, 'smile'), Math.round(x + 10), Math.round(q + 2)); g.restore();
    for (let i = 0; i < 3; i++) { const b = Math.sin(t * 7 - i * 1.1) > .2 ? -1 : 0; E(g, x + 40 + i * 8, q + 12 + b, 1.8, 1.8, b ? '#7B1E1A' : '#B5A89A'); }
    g.restore();
  }
  msg(2.5, 136, 'Cải xanh lắm rồi con,', 'rảnh về mẹ nấu nhé.', 'bây giờ'); vignette(g, .82);
}
function scStation(g, t, d) {
  const bg = strip('stat', W, H, g => {
    g.drawImage(dither(W, 190, ['#0E1330', '#1C2448', '#343A68', '#5A4A78']), 0, 0); const r = rng(21); for (let i = 0; i < 22; i++) { const h = 40 + r() * 70; R(g, i * 24 - 6, 168 - h, 22, h, '#222A4E'); for (let y = 172 - h; y < 160; y += 7) if (r() < .5) R(g, i * 24 - 2 + r() * 12, y, 3, 3, '#D9A060'); }
    R(g, 0, 166, W, 104, '#2A2F4C'); for (let i = 0; i < 140; i++) R(g, r() * W, 168 + r() * 100, 12 + r() * 30, 1, r() < .5 ? '#343B5E' : '#222740');
    R(g, 10, 72, 168, 8, '#3A4268'); R(g, 10, 72, 168, 2, '#6A78B0'); R(g, 14, 80, 160, 12, '#C0392B'); R(g, 22, 92, 4, 80, '#4A5480'); R(g, 162, 92, 4, 80, '#4A5480'); R(g, 26, 92, 136, 74, '#3B4268'); R(g, 34, 100, 46, 56, '#E8DCC4'); R(g, 34, 100, 46, 12, '#1B6B93'); for (let i = 0; i < 6; i++) R(g, 38, 117 + i * 6, 34 - i % 3 * 6, 2, '#8C93B4'); R(g, 90, 146, 64, 4, '#8D5524'); R(g, 94, 150, 3, 16, '#4A2C1D'); R(g, 146, 150, 3, 16, '#4A2C1D'); T5(g, 'BẾN XE', 74, 83, '#FFF0D0'); R(g, 60, 92, 70, 2, '#FFF6D8');
    for (const x of [236, 452]) { R(g, x, 40, 3, 130, '#1A2040'); R(g, x - 14, 40, 17, 3, '#1A2040'); R(g, x - 16, 43, 8, 3, '#FFF0B0'); }
  }); g.drawImage(bg, 0, 0);
  const out = prog(t, d - 1.9, d) ** 2 * 330, bx = 222 + out, by = 108 + (Math.sin(t * 22) > 0 ? 1 : 0), boarded = t > 4.2, px = lerp(66, 250, prog(t, .4, 4.2));
  const draw = () => { B(g, bus(), bx, by); R(g, bx + 88, by + 1, 70, 8, '#10142A'); T5(g, 'NAM ĐỊNH', bx + 98, by + 1, '#FFC46B', 6.5); if (!boarded) { B(g, suitcase(), px - 24, 160); drawChar(g, 'phongCity', px, 184, 'r', t > .4 ? walkFr(t * .8) : 0); } };
  draw(); glow(g, 100, 100, 80, '#C88A4A', .4, 60); for (const x of [226, 442]) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .10; PG(g, [[x - 4, 46], [x + 4, 46], [x + 46, 182], [x - 46, 182]], '#FFD894'); g.restore(); glow(g, x, 46, 20, '#FFD894', .7); } glow(g, bx + 172, by + 49, 46, '#FFE2A0', .8, 18); glow(g, bx + 70, by + 26, 90, '#D8924A', .28, 30);
  // mặt đường loang nước soi ngược cảnh
  const sc = g.canvas.width / W, m = strip('mir', W, 80, () => { }); m.g.clearRect(0, 0, W, 80); m.g.drawImage(g.canvas, 0, 104 * sc, W * sc, 80 * sc, 0, 0, W, 80); g.save(); g.globalAlpha = .34; for (let y = 0; y < 80; y += 2) g.drawImage(m, 0, 78 - y, W, 2, Math.round(Math.sin(y * .5 + t * 5) * (1 + y * .04)), 186 + y, W, 2); g.restore();
  for (let i = 0; i < 26; i++) { const p = (t * 2 + hash(i)) % 1; g.globalAlpha = .5 * (1 - p); const x = hash(i + Math.floor(t * 2 + hash(i)) * 7) * W, y = 188 + hash(i + 50) * 78; R(g, x - p * 5, y, 2, 1, '#B8D0F0'); R(g, x + p * 5, y, 2, 1, '#B8D0F0'); } g.globalAlpha = 1; rain(g, t, 190, .45, 11); vignette(g, .9);
}

/* ───────── Hồi 2 · Đường về ───────── */
const farHills = (c1, c2, k) => strip('hill' + k, 720, 120, (g, w) => { const r = rng(6); for (let p = 0; p < 2; p++) for (let i = 0; i < 12; i++) { const x = i * 62 + r() * 30 - 10, h = (p ? 34 : 60) + r() * 40, s = 24 + r() * 26; const pts = [[x - s, 120]]; for (let j = 0; j <= 8; j++) pts.push([x - s + j / 8 * s * 2, 120 - Math.sin((j / 8) ** .9 * Math.PI) ** .6 * h + (r() - .5) * 6]); pts.push([x + s, 120]); for (const o of [0, -w, w]) PG(g, pts.map(q => [q[0] + o, q[1]]), p ? c2 : c1); } });
const paddies = () => strip('paddy', 960, 120, (g, w, h) => {
  g.drawImage(dither(w, h, ['#C9C860', '#A8BE4C', '#7FA83E', '#5F8F38']), 0, 0); const r = rng(3);
  for (let y = 8, s = 8; y < h; y += s, s += 4) { R(g, 0, y, w, 2, '#5C7A34'); R(g, 0, y, w, 1, '#C9B86A'); for (let x = r() * 80; x < w; x += 90 + r() * 120) { PG(g, [[x, y], [x + 3 + s * .2, y], [x + 8 + s, y + s], [x + 3 + s, y + s]], '#8C7A44'); } for (let x = 0; x < w; x += 3) if (r() < .55) R(g, x, y + 3 + r() * (s - 4), 1, 2 + s * .12, r() < .5 ? '#DCE27A' : '#4E8234'); if (r() < .6) { const x = r() * w, l = 60 + r() * 90; R(g, x, y + 3, l, s - 5, '#F2CE8A'); R(g, x + 6, y + 4, l - 20, 1, '#FFF0C4'); for (let k = 0; k < l; k += 5) R(g, x + k, y + 3 + r() * (s - 5), 1, 2, '#5F8F38'); } }
});
const village = () => strip('vill', 820, 70, (g, w) => { const r = rng(14); for (let i = 0; i < 24; i++) { const x = i * 35 + r() * 14; foliage(g, x, 52 - r() * 6, 16 + r() * 12, 12 + r() * 8, ['#4A6A3A', '#6A8A40', '#93A84C', '#C9C860'], i + 1, .7); } for (const x of [90, 190, 330, 480, 560, 720]) { R(g, x, 46, 34, 18, '#EBD3A0'); PG(g, [[x - 5, 47], [x + 5, 33], [x + 29, 33], [x + 39, 47]], '#BF4B2E'); R(g, x - 5, 46, 44, 2, '#7A2A1E'); R(g, x + 13, 52, 7, 12, '#6B3F22'); } for (let i = 0; i < 5; i++) { const x = 60 + i * 160; R(g, x, 10, 2, 54, '#8C7A5C'); for (let k = -2; k < 3; k++) CV(g, t => [x + 1 + k * 5 * t, 10 + Math.abs(k) * t * t * 4 - t * (3 - Math.abs(k)) * 2], 6, '#4A6A3A', 2); } });
function scRoad(g, t, d) {
  const x = t * 120, day = smooth(prog(t, 1.6, 7)), nt = 1 - day;
  g.drawImage(sky(['#101634', '#222C58', '#443F74', '#7A527E']), 0, 0); g.save(); g.globalAlpha = smooth(prog(t, 1.4, 5)); g.drawImage(sky(['#4A4A86', '#8E6A9A', '#D98A8C', '#F7B07A', '#FFD894']), 0, 0); g.globalAlpha = smooth(prog(t, 5, 9)); g.drawImage(sky(['#5C9AC8', '#9CC8D0', '#F2DDA8', '#FFD08A', '#FFC070']), 0, 0); g.restore();
  if (t > 2) { const sy = lerp(170, 92, smooth(prog(t, 2, 11))); glow(g, 330, sy, 110, '#F79A4A', .55); E(g, 330, sy, 24, 23, '#FFE2A0'); E(g, 330, sy, 20, 19, '#FFF6D0'); }
  for (let i = 0; i < 5; i++) cloud(g, (i * 140 - t * 6 + 800) % 700 - 100, 34 + i % 3 * 22, 1 + i % 2 * .5, mix('#3A4478', '#FFE8C8', Math.round(day * 10) / 10), mix('#2A3260', '#F2B08A', Math.round(day * 10) / 10));
  scroll(g, farHills('#A88AA0', '#8C7C8C', 'a'), x * .1, 62); scroll(g, village(), x * .35, 124); scroll(g, paddies(), x * .6, 180);
  for (let i = 0; i < 3; i++) { const bx = 560 + i * 520 - x * .78 + 260; if (bx > -70 && bx < W + 20) { if (i % 2 === 0) { B(g, buffalo(1), bx, 170); B(g, charSprite('bo', 'r', 6), bx + 10, 146); } else { drawChar(g, 'dan1', bx, 212, 'l', Math.floor(t * 2) & 1); drawChar(g, 'gardener', bx + 34, 208, 'r', 0); } } }
  if (t > 2.2) { g.save(); g.globalAlpha = .16 * smooth(prog(t, 2.2, 5.5)) * (1 - .4 * smooth(prog(t, 8, 12))); for (let i = 0; i < 4; i++) E(g, ((i * 150 - t * 24) % 680 + 680) % 680 - 100, 178 + (i % 2) * 14, 92, 9, '#FFF2D6'); g.restore(); }
  tint(g, '#1A2048', nt * .82); tint(g, '#FFDDB0', .5 * day, 'multiply');
  if (t < 7) { const cx = -Math.max(0, t) * 130; const city = strip('cityout', 760, 220, (g, w, h) => { const r = rng(31); let q = 0; while (q < w - 50) { const bw = 28 + r() * 22, k = 1 - q / w; house(g, q, h, bw, 50 + r() * 60 + k * 80, '#232A4E', r, .45); q += bw + (1 - k) * 34 * r(); } }); B(g, city, cx, 6); }
  const road = strip('road', 480, 46, (g, w) => { R(g, 0, 0, w, 46, '#5A5460'); R(g, 0, 0, w, 3, '#A99B7A'); R(g, 0, 3, w, 1, '#3E3A48'); const r = rng(1); for (let i = 0; i < 220; i++) R(g, r() * w, 5 + r() * 38, 3, 1, r() < .5 ? '#66606C' : '#504A58'); for (let i = 0; i < w; i += 60) R(g, i, 19, 34, 3, '#F0D890'); R(g, 0, 43, w, 3, '#7C8A44'); });
  scroll(g, road, x * 1.6, 224); tint(g, '#1A2048', nt * .3);
  const bx = lerp(-190, 150, easeOut(prog(t, 0, 2.4))) + Math.sin(t * .7) * 8, by = 168 + (Math.sin(t * 19) > .2 ? 1 : 0); g.save(); g.globalAlpha = .35; E(g, bx + 88, 242, 84, 4, '#1E1620'); g.restore(); B(g, bus(), bx, by); if (nt > .1) { glow(g, bx + 172, by + 49, 60, '#FFE2A0', .9 * nt, 16); glow(g, bx + 70, by + 25, 80, '#D8924A', .4 * nt, 26); } for (let i = 0; i < 6; i++) { const p = (t * 2 + i / 6) % 1; g.globalAlpha = .3 * (1 - p); E(g, bx - 4 - p * 26, by + 62 - p * 9, 2 + p * 5, 2 + p * 4, '#D9CDBB'); } g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const q = 300 + i * 330 - x * 1.9; if (q > -40 && q < W + 40) { R(g, q, 60, 5, 200, '#2A2030'); R(g, q - 12, 74, 29, 3, '#2A2030'); R(g, q - 9, 84, 23, 2, '#2A2030'); } }
  if (t > 6) for (let i = 0; i < 6; i++) { const q = 700 + i * 470 - (t - 6) * 330; if (q > -110 && q < W + 20) { B(g, bamboo(30 + i % 2, ['#2A2A20', '#34381F', '#4A4A22', '#5C5A28', '#7A7030'], 'd'), q, 142); } }
  if (t < 4) rain(g, t, 110 * (1 - prog(t, 2, 4)), .4, 10); if (t > 8.2 && t < 12.5) { const q = 560 - (t - 8.2) * 190; R(g, q + 14, 196, 3, 34, '#8C93A0'); R(g, q, 176, 62, 24, '#1B6B93'); R(g, q + 1, 177, 60, 22, '#2E86B5'); TXT(q + 31, 187, 'NAM ĐỊNH', 10, '#FFFFFF', 'center', null); TXT(q + 31, 196, '12 km', 9, '#DFF4FF', 'center', null); }
  vignette(g, .6);
}
function scWindow(g, t, d) {
  const x = t * 150 + 300; g.drawImage(sky(['#5C9AC8', '#9CC8D0', '#F2DDA8', '#FFD08A', '#FFC070']), 0, 0); glow(g, 120, 84, 120, '#F79A4A', .55); E(g, 120, 84, 26, 25, '#FFF6D0'); scroll(g, farHills('#A88AA0', '#8C7C8C', 'a'), x * .12, 64); scroll(g, village(), x * .4, 130); scroll(g, paddies(), x * .8, 184); tint(g, '#FFDDB0', .55, 'multiply');
  for (let i = 0; i < 4; i++) { const q = ((i * 210 - x * 2.6) % 840 + 840) % 840 - 80; R(g, q, 0, 7, H, '#4A3A44'); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.globalAlpha = .07; PG(g, [[60 + i * 70, 0], [100 + i * 70, 0], [230 + i * 90, H], [150 + i * 90, H]], '#FFE2A0'); } g.restore();
  const ex = t < 1.7 ? 'sad' : t < 3.1 ? 'closed' : 'smile', im = bust('phongCity', 2.5, ex), by = 94 + (Math.sin(t * 9) > .6 ? 1 : 0); B(g, im, 262, by); // nắng lướt trên mặt
  const sh = strip('shade', im.width, im.height, () => { }), q = (t * 95) % 320 - 90; sh.g.globalCompositeOperation = 'source-over'; sh.g.clearRect(0, 0, 999, 999); sh.g.drawImage(im, 0, 0); sh.g.globalCompositeOperation = 'source-in'; sh.g.fillStyle = '#FFC46B'; sh.g.fillRect(0, 0, 999, 999); sh.g.globalCompositeOperation = 'destination-in'; PG(sh.g, [[180 - q, 0], [250 - q, 0], [200 - q, 190], [130 - q, 190]], '#fff'); g.save(); g.globalAlpha = .3; B(g, sh, 262, by); g.restore();
  g.save(); g.globalAlpha = .13; g.scale(-1, 1); g.drawImage(bust('phongCity', 2.5, ex), -196, by + 6); g.restore();
  const fr = '#4A3540', f2 = '#6E5058'; R(g, 0, 0, W, 16, fr); R(g, 0, 16, W, 3, f2); R(g, 0, 246, W, 24, fr); R(g, 0, 244, W, 3, '#A87A68'); R(g, 0, 0, 14, H, fr); R(g, 14, 16, 3, 230, f2); R(g, 452, 0, 28, H, fr); R(g, 449, 16, 3, 230, f2);
  for (let i = 0; i < 5; i++) { const s = Math.sin(t * 2 + i) * 2; PG(g, [[452 - i * 9, 14], [463 - i * 9, 14], [466 - i * 7 + s, 150], [455 - i * 7 + s, 150]], i % 2 ? '#B5483A' : '#C9604A'); } dust(g, t, 26, 20, 20, 430, 220); vignette(g, .8);
}
function yard(g, old) {
  const r = rng(40); R(g, 0, 196, W + 60, 74, old ? '#B79A72' : '#D08A5C'); if (old) { for (let i = 0; i < 300; i++) R(g, r() * (W + 50), 198 + r() * 72, 3 + r() * 5, 1, ['#A88A64', '#C7AC84', '#9A7C5A'][i % 3]); for (let i = 0; i < 40; i++) { const x = r() * W, y = 200 + r() * 66; R(g, x, y, 1, 3, '#7C8A50'); R(g, x + 2, y + 1, 1, 2, '#94A060'); } }
  else for (let y = 0; y < 8; y++) for (let x = -1; x < 26; x++) { const bx = x * 20 + (y % 2) * 10, k = hash(x * 5 + y * 17); R(g, bx, 196 + y * 10, 19, 9, k < .3 ? '#C07A4E' : k < .7 ? '#D08A5C' : '#DC9C6C'); R(g, bx, 196 + y * 10, 19, 1, '#E8B084'); R(g, bx, 205 + y * 10, 20, 1, '#9A5A3C'); }
}
function scOldShop(g, t, d) {
  const op = t > 5.0, bg = strip('oldbg', W + 40, H, g => {
    g.drawImage(dither(W + 40, 210, ['#7FB0C8', '#B8CCC0', '#F2DDA8', '#FFCF8C']), 0, 0); g.drawImage(farHills('#B09AA4', '#98898F', 'b'), 0, 80); for (let i = 0; i < 12; i++) foliage(g, i * 48, 178, 34, 24, ['#5A6A40', '#7C8A48', '#A09C50', '#C9B860'], i + 2, .8);
    yard(g, 1); B(g, bamboo(4, ['#5A5A34', '#7A7A3C', '#9A9444', '#B8AC50', '#D9CC70'], 'o'), 6, 78); B(g, bamboo(9, ['#5A5A34', '#7A7A3C', '#9A9444', '#B8AC50', '#D9CC70'], 'o'), 52, 70); B(g, tree(8, ['#5A4A34', '#8A6238', '#B5803C', '#D9A048', '#F2C86A'], 'au'), 408, 106); B(g, tree(5, ['#5A4A34', '#8A6238', '#B5803C', '#D9A048', '#F2C86A'], 'au'), 446, 118);
    B(g, shop({ old: 1, open: 0, lit: 0 }), 142, 36); for (const [x, y] of [[96, 214], [392, 222]]) { R(g, x, y, 34, 4, '#7A6250'); R(g, x + 2, y - 2, 30, 2, '#A08868'); R(g, x + 4, y + 4, 3, 10, '#5A4638'); R(g, x + 27, y + 4, 3, 10, '#5A4638'); } B(g, deco('chumnuoc'), 366, 184); for (let i = 0; i < 46; i++) R(g, hash(i) * 500, 210 + hash(i + 7) * 56, 4, 2, ['#B5703A', '#D9A048', '#8A5A34'][i % 3]);
  });
  const cam = lerp(34, 12, smooth(prog(t, 0, d))); B(g, bg, -cam, 0); if (op) { B(g, shop({ old: 1, open: 1, lit: 1 }), 142 - cam, 36); glow(g, 260 - cam, 180, 78, '#F0A854', .58 * prog(t, 5.0, 5.5), 50); steam(g, 312 - cam, 76, t, 38, .32 * prog(t, 5.0, 5.8), '#FFF2DC'); }
  const p = prog(t, .3, 3.6), x = lerp(60, 196, p) - cam + 12, y = lerp(268, 238, p); B(g, suitcase(), x - 22, y - 24); drawChar(g, 'phongCity', x, y, p < 1 ? 'r' : 'u', p < 1 ? walkFr(t * .8) : idleFr(t)); if (op) { const q = prog(t, 5.1, 6.4); drawChar(g, 'me', 260 - cam - q * 14, 206 + q * 18, 'd', q < 1 ? walkFr(t * .8) : idleFr(t)); if (t > 6.6) { const b = Math.sin(t * 5) * 1.5; B(g, icon('heart'), 238 - cam, 170 + b); } }
  leaves(g, t, 26, ['#D9A048', '#B5703A', '#E8C06A']); dust(g, t, 14, 110, 80, 260, 140, '#FFE4B0'); tint(g, '#FFD9A4', .5, 'multiply'); vignette(g, .7);
}

/* ───────── Hồi 3 · Bữa cơm và bốn miền ───────── */
function scDinner(g, t, d) {
  const bg = strip('dinner', W, H, g => {
    for (let i = 0; i < 24; i++) { R(g, i * 20, 0, 20, 190, i % 2 ? '#7A4A30' : '#845234'); R(g, i * 20, 0, 1, 190, '#5A3424'); for (let k = 0; k < 4; k++) R(g, i * 20 + 4 + hash(i * 9 + k) * 12, hash(i + k * 5) * 180, 1, 14, '#6B402A'); } R(g, 0, 14, W, 9, '#5A3424'); R(g, 0, 14, W, 2, '#A06A44');
    R(g, 30, 40, 84, 78, '#4A2C1D'); g.drawImage(dither(76, 70, ['#151C40', '#2A3462', '#54507C']), 34, 44); E(g, 92, 60, 7, 7, '#FFF0C0'); E(g, 89, 58, 6, 6, '#F8E0A0'); for (let i = 0; i < 14; i++) R(g, 36 + hash(i) * 70, 46 + hash(i + 8) * 34, 1, 1, '#DCE6FF'); foliage(g, 44, 112, 16, 12, ['#141C30', '#1E2C40', '#2C4048'], 2); R(g, 71, 44, 2, 70, '#4A2C1D'); R(g, 28, 118, 88, 4, '#A06A44');
    // bàn thờ lùi xa, trang nghiêm, không vẽ tượng
    R(g, 354, 30, 106, 10, '#7B1E1A'); R(g, 354, 30, 106, 2, '#D4AF37'); R(g, 360, 40, 94, 96, '#4A1A18'); R(g, 360, 40, 6, 96, '#9C2A20'); R(g, 448, 40, 6, 96, '#9C2A20'); for (let i = 0; i < 12; i++) R(g, 366 + i * 7, 40, 4, 4, '#D4AF37'); for (const [x, c] of [[374, '#C0392B'], [392, '#3A8E42'], [410, '#E8F2F2'], [428, '#D4AF37']]) { R(g, x, 54, 12, 26, '#8A6A20'); R(g, x + 1, 55, 10, 24, c); R(g, x + 3, 58, 6, 2, '#FFF0B0'); } R(g, 364, 88, 86, 6, '#A5342A'); R(g, 364, 88, 86, 1, '#F4D35E'); R(g, 358, 112, 98, 26, '#7B1E1A'); R(g, 358, 112, 98, 2, '#F4D35E'); E(g, 407, 108, 7, 5, '#D4AF37'); for (const x of [376, 438]) { R(g, x - 1, 100, 3, 12, '#D63A2B'); R(g, x - 2, 110, 5, 2, '#F4D35E'); }
    R(g, 0, 186, W, 84, '#6B3F28'); for (let i = 0; i < 7; i++) { R(g, 0, 190 + i * i * 2.2, W, 1, '#553020'); } PG(g, [[70, 200], [410, 200], [470, 270], [10, 270]], '#C9A05C'); for (let i = 0; i < 16; i++) L(g, 78 + i * 21.5, 201, 18 + i * 29.5, 269, '#B08844'); for (let i = 0; i < 5; i++) R(g, 60 - i * 10, 206 + i * 13, 360 + i * 20, 1, '#DDBA7A');
  }); g.drawImage(bg, 0, 0);
  for (const x of [376, 438]) { const f = Math.sin(t * 13 + x) > 0; R(g, x, 96 - f, 1, 4, '#FFE2A0'); glow(g, x, 97, 22, '#F7A44E', .85 + (f ? .06 : 0)); } g.save(); for (let i = 0; i < 22; i++) { const p = (i / 22 + t * .05) % 1; g.globalAlpha = .38 * (1 - p); E(g, 407 + Math.sin(p * 9 + t * .8) * p * 9, 104 - p * 74, 1 + p * 3, 2 + p * 2, '#E8DCE0'); } g.restore();
  const curL = Intro.line(Intro.at[8] + t);
  const who = curL && t < curL[1] - Intro.at[8] - .2
    ? (curL[2] === 'Mẹ' ? 'me' : curL[2] === 'Phong' ? 'phong' : '')
    : '';
  const tk = Math.sin(t * 14) > 0;
  const em = who === 'me' ? (tk ? 'talk' : 'smile') : 'smile';
  const ep = who === 'phong' ? (tk ? 'talk' : t > 15 ? 'smile' : 'sad') : t > 20 ? 'smile' : 'sad';
  const br = Math.sin(t * 1.6) > 0 ? 1 : 0;
  B(g, bust('me', 1.75, em), 78, 88 + br); B(g, flip(bust('phongHome', 1.75, ep)), 276, 92 + (1 - br));
  // mâm cơm
  g.save(); g.globalAlpha = .3; E(g, 240, 244, 118, 25, '#2A1638'); g.restore(); E(g, 240, 238, 114, 26, '#7A4A1C'); E(g, 240, 235, 114, 25, '#C98A34'); E(g, 240, 235, 108, 22, '#E3AC52'); E(g, 226, 229, 70, 10, '#EEC070');
  const bowl = (x, y, r, c, f) => { PG(g, [[x - r, y], [x + r, y], [x + r * .6, y + r * .8], [x - r * .6, y + r * .8]], c); R(g, x - r + 3, y + r * .4, r * 2 - 6, 1, '#2E6FA8'); E(g, x, y, r, r * .36, '#FFFFFF'); E(g, x, y, r - 2, r * .28, f); };
  E(g, 240, 225, 26, 8, '#F6EFE2'); E(g, 240, 224, 22, 6, '#E0D2B8'); E(g, 236, 222, 17, 4, '#B5642E'); E(g, 234, 221, 13, 2, '#DB8C48'); PG(g, [[252, 222], [262, 217], [262, 227]], '#B5642E'); R(g, 224, 221, 1, 1, C.ink); for (let i = 0; i < 6; i++) R(g, 228 + i * 5, 219 + i % 2 * 3, 3, 1, C.green[2]);
  bowl(184, 232, 18, '#E8DCC4', '#9CC45A'); for (let i = 0; i < 8; i++) R(g, 172 + hash(i) * 22, 229 + hash(i + 3) * 5, 4, 1, C.green[1 + i % 2]); bowl(296, 232, 18, '#F6EFE2', '#FFC83D'); E(g, 300, 231, 5, 2, '#E0402E'); E(g, 288, 232, 4, 2, '#FFE999'); bowl(214, 245, 14, '#F6EFE2', '#FFFFFF'); E(g, 214, 241, 10, 4, '#FFFFFF'); bowl(268, 245, 14, '#F6EFE2', '#FFFFFF'); E(g, 268, 241, 10, 4, '#FFFFFF'); E(g, 240, 250, 7, 2, '#8A4A22');
  steam(g, 214, 238, t, 46, .6); steam(g, 268, 238, t + 1, 46, .6); steam(g, 184, 228, t + 2, 54, .6);
  const sw = Math.sin(t * .9) * 2; L(g, 240, 0, 240 + sw, 34, '#3A2420'); PG(g, [[226 + sw, 46], [254 + sw, 46], [246 + sw, 34], [234 + sw, 34]], '#5A3A28'); E(g, 240 + sw, 49, 8, 6, '#FFF0B0'); tint(g, '#3A2048', .34); glow(g, 240 + sw, 60, 190, '#F0A048', .8 + Math.sin(t * 7) * .03); glow(g, 240 + sw, 50, 40, '#FFE2A0', .8); vignette(g, .9);
  const p = prog(t, d - 1.5, d); if (p) { g.save(); for (let i = 0; i < 40; i++) { const q = clamp(p * 1.7 - hash(i) * .6); g.globalAlpha = Math.min(1, q * 1.2); E(g, 240 + (hash(i + 5) - .5) * 520, 300 - hash(i + 9) * 320, q * 74, q * 62, mix('#F3E6CC', '#E3D2B0', Math.round(hash(i) * 8) / 8)); } g.restore(); }
}
const doPaper = () => strip('do', W, H, g => { R(g, 0, 0, W, H, '#EBDDBF'); const r = rng(77); for (let i = 0; i < 1500; i++) R(g, r() * W, r() * H, 1 + r() * 3, 1, ['#E0CFAC', '#F3E9D2', '#D9C6A0'][i % 3]); for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, a = r() * 6; CV(g, t => [x + Math.cos(a + t) * t * 14, y + Math.sin(a + t) * t * 14], 6, i % 2 ? '#CDB88E' : '#F7F0DE'); } });
const MW = 240, MH = 135;
const inkMap = (() => { let m; return () => { if (m) return m; m = new Float32Array(MW * MH); const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), h = (a, b) => hash(a * 13.7 + b * 91.3); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const px = x * 2, py = y * 2, d = Math.hypot((px - 240) / 280, (py - 135) / 190); m[y * MW + x] = d * .62 + n(px / 34, py / 34) * .26 + n(px / 9, py / 9) * .12; } return m; }; })();
const INK = '#3A1E18', OL = (g, fn, o = 2) => { for (const [a, b] of [[-o, 0], [o, 0], [0, -o], [0, o]]) { g.save(); g.translate(a, b); fn(1); g.restore(); } fn(0); };
/* mây xoắn kiểu tranh khắc (cache sprite) */
function curlCloud(g, x, y, s, c, c2) {
  const ox = Math.ceil(38 * s), oy = Math.ceil(31 * s);
  const sp = strip('cc' + [s, c, c2], ox * 2, oy + Math.ceil(13 * s), gg => {
    const f = k => { const q = k ? INK : c; E(gg, ox, oy, 34 * s, 9 * s, q); E(gg, ox - 16 * s, oy - 7 * s, 13 * s, 12 * s, q); E(gg, ox + 4 * s, oy - 13 * s, 16 * s, 14 * s, q); E(gg, ox + 22 * s, oy - 5 * s, 12 * s, 10 * s, q); };
    OL(gg, f);
    for (const [a, b, r] of [[-16, -6, 8], [4, -12, 11], [22, -4, 7]]) CV(gg, t => { const k = r * s * (1 - t * .8), w = t * 9; return [ox + a * s + Math.cos(w) * k, oy + b * s + Math.sin(w) * k]; }, 22, c2, s > .8 ? 2 : 1);
  });
  B(g, sp, x - ox, y - oy);
}
function waves(g, t, y0, n, cols) {
  const sp = strip('wv' + cols.join('_'), W + 68, 36, gg => {
    for (let x = 0; x < W + 68; x += 34) { E(gg, x, 18, 18, 18, INK); E(gg, x, 18, 17, 17, '#F8F4EA'); E(gg, x, 18, 15, 15, cols[0]); E(gg, x, 18, 9, 9, '#CFEAF2'); E(gg, x, 18, 7, 7, cols[1]); }
  });
  for (let r = 0; r < n; r++) {
    const y = y0 + r * 15, o = Math.round(Math.sin(t * .9 + r) * 5) + (r % 2) * 17;
    g.drawImage(sp, o - 34, Math.round(y - 4));
  }
}
function carp(g, x, y, s, flipX, t) { g.save(); g.translate(Math.round(x), Math.round(y)); if (flipX) g.scale(-1, 1); const w = Math.sin(t * 4) * 5 * s; const f = k => { const c = k ? INK : '#E0503A', b = k ? INK : '#F2A04A'; PG(g, [[-22 * s, 0], [-44 * s, -14 * s + w], [-37 * s, w * .6], [-44 * s, 14 * s + w]], b); PG(g, [[-8 * s, -9 * s], [4 * s, -21 * s], [12 * s, -8 * s]], b); PG(g, [[-2 * s, 8 * s], [-8 * s, 18 * s], [8 * s, 9 * s]], b); E(g, 0, 0, 27 * s, 11 * s, c); }; OL(g, f); E(g, 4 * s, 4 * s, 18 * s, 5 * s, '#FFE2B0'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { CV(g, q => [(-14 + i * 8) * s + Math.sin(q * 3.1) * 4 * s, (-6 + j * 6 + q * 6) * s], 5, '#A8301F'); } E(g, 18 * s, -2 * s, 3 * s, 3 * s, '#FFF6E4'); E(g, 19 * s, -2 * s, 1.6 * s, 1.6 * s, INK); CV(g, q => [(11 + Math.sin(q * 3.1) * 3) * s, (-8 + q * 15) * s], 6, INK); g.restore(); }
function bigSen(g, x, y, s, t = 1) { const pet = (a, l, w, c, c2) => { const dx = Math.cos(a), dy = Math.sin(a), p = [[x, y], [x + (dx * l * .5 - dy * w) * s, y + (dy * l * .5 + dx * w) * s], [x + dx * l * s, y + dy * l * s], [x + (dx * l * .5 + dy * w) * s, y + (dy * l * .5 - dx * w) * s]]; OL(g, k => PG(g, p, k ? INK : c), 1); PG(g, [[x, y], [x + (dx * l * .45 - dy * w * .4) * s, y + (dy * l * .45 + dx * w * .4) * s], [x + dx * l * .9 * s, y + dy * l * .9 * s]], c2); }; const o = t; for (const i of [-3, 3, -2, 2, -1, 1, 0]) pet(-Math.PI / 2 + i * .42 * o, 34 - Math.abs(i) * 2, 9, Math.abs(i) % 2 ? '#F08CA8' : '#F7AFC0', '#FBD3DC'); for (const i of [-1, 1]) pet(-Math.PI / 2 + i * 1.55 * o, 30, 7, '#E87898', '#F7AFC0'); E(g, x, y, 9 * s, 4 * s, INK); E(g, x, y - 1, 8 * s, 3 * s, '#7CC45A'); }
const PANEL = [
  (g, t) => { // Thiên phủ
    g.drawImage(strip('p0', W, H, g => { g.drawImage(dither(W, H, ['#A82A20', '#C0392B', '#D9573C', '#EE8A58']), 0, 0); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; PG(g, [[240, 118], [240 + Math.cos(a) * 420, 118 + Math.sin(a) * 420], [240 + Math.cos(a + .13) * 420, 118 + Math.sin(a + .13) * 420]], i % 2 ? '#C9432F' : '#E06A48'); } }), 0, 0);
    E(g, 240, 118, 64, 63, INK); E(g, 240, 118, 62, 61, '#F6C453'); E(g, 240, 118, 54, 53, '#FFE08A'); E(g, 240, 118, 46, 45, '#FFF0BC'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .15; E(g, 240 + Math.cos(a) * 50, 118 + Math.sin(a) * 49, 3, 3, '#D9573C'); }
    for (let i = 0; i < 5; i++) { const p = t * .9 + i * .5, x = (i * 64 + t * 34) % 560 - 40, y = 66 + i % 3 * 26 + Math.sin(p) * 7, f = Math.sin(t * 7 + i) * 9; OL(g, k => { const c = k ? INK : '#FFF6E4'; PG(g, [[x - 15, y + 2], [x + 12, y - 2], [x + 22, y - 5], [x + 11, y + 3]], c); PG(g, [[x - 3, y], [x + 5, y], [x - 6, y - 12 - f]], c); }, 1); L(g, x + 19, y - 4, x + 27, y - 6, '#E0503A'); L(g, x - 15, y + 2, x - 25, y + 5, INK); }
    for (const [x, y, s, v] of [[70, 196, 1.5, 5], [400, 190, 1.6, -5], [240, 226, 1.9, 4], [40, 70, .9, 8], [440, 78, 1, -7]]) curlCloud(g, x + Math.sin(t * .3 + x) * 12, y, s, '#FFF0D8', v > 0 ? '#E8862E' : '#D9573C'); for (let i = 0; i < 40; i++) { const y = 226 + (hash(i) * 60 + t * 60) % 50; R(g, hash(i + 9) * W, y, 1, 6, '#FFF6E4'); }
  },
  (g, t) => { // Nhạc phủ
    g.drawImage(strip('p1', W, H, g => {
      g.drawImage(dither(W, H, ['#CFE09A', '#A9CC78', '#7CB45E']), 0, 0); E(g, 372, 62, 27, 26, INK); E(g, 372, 62, 25, 24, '#FFF0BC'); const peak = (x, b, w, h, c, l) => { const p = []; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([x - w + u * w * 2, b - Math.sin(u * Math.PI) ** .75 * h * (1 - .12 * Math.sin(u * 13 + x))]); } p.push([x + w, 280], [x - w, 280]); PG(g, p.map(q => [q[0], q[1] - 2]), INK); PG(g, p, c); for (let k = 1; k < 6; k++) CV(g, u => [x - w * (1 - k * .15) + u * w * (1 - k * .15), b + k * 14 - Math.sin(u * Math.PI * .5) ** .75 * h * (1 - k * .06)], 22, l, 2); };
      peak(90, 200, 120, 130, '#4E9A5A', '#A9D88A'); peak(400, 206, 130, 110, '#3F8A52', '#93CC7C'); peak(250, 226, 150, 150, '#2E7442', '#7CC45A'); peak(60, 262, 120, 80, '#1F5C36', '#4E9A5A'); peak(440, 266, 130, 90, '#1F5C36', '#4E9A5A');
      PG(g, [[244, 130], [256, 130], [264, 270], [228, 270]], INK); PG(g, [[246, 130], [254, 130], [261, 270], [231, 270]], '#F8F4EA'); for (let i = 0; i < 5; i++) L(g, 247 + i * 2, 134 + i * 8, 240 + i * 5, 268, '#7FC4DC');
    }), 0, 0); for (let i = 0; i < 12; i++) R(g, 236 + hash(i) * 22, 134 + (hash(i + 4) * 130 + t * 90) % 130, 2, 7, '#BCE4F0');
    for (const s of [0, 1]) for (let i = 0; i < 4; i++) {
      const bx = s ? 474 - i * 20 : 6 + i * 20, ax = s ? 76 : 44, sway = Math.sin(t * 1.1 + i) * .012;
      const sp = strip('p1b' + s + '_' + i, 120, 284, gg => {
        const b = (s ? -1 : 1) * (8 + i * 4), hh = 250 - i * 34, f = q => [ax + b * q * q, 276 - hh * q];
        CV(gg, f, 20, INK, 7); CV(gg, q => { const p = f(q); return [p[0] + 1, p[1]]; }, 20, i % 2 ? '#8CC454' : '#6AAE48', 5);
        for (let k = 1; k < 9; k++) { const p = f(k / 9); R(gg, p[0], p[1], 7, 2, INK); R(gg, p[0] + 1, p[1] + 2, 5, 1, '#DCEB9A'); }
        for (let k = 3; k < 10; k++) { const p = f(k / 10), d = (k % 2 ? 1 : -1); for (const a of [0, 8]) { const q = [[p[0] + 3, p[1]], [p[0] + 3 + d * 18, p[1] + 3 + a], [p[0] + 3 + d * 32, p[1] + 13 + a], [p[0] + 3 + d * 15, p[1] + 9 + a]]; PG(gg, q.map(v => [v[0], v[1] + 1]), INK); PG(gg, q, a ? '#3A8E42' : '#5AA84A'); } }
      });
      g.save(); g.translate(bx, 276); g.rotate(sway); B(g, sp, -ax, -276); g.restore();
    }
    for (const [x, s] of [[150, 1], [178, 1.4], [318, 1.3], [346, .9]]) { OL(g, k => PG(g, [[x - 9 * s, 270], [x, 270 - 40 * s], [x + 9 * s, 270]], k ? INK : '#D9A860')); for (let i = 0; i < 4; i++) PG(g, [[x - (8 - i * 2) * s, 268 - i * 9 * s], [x + (8 - i * 2) * s, 268 - i * 9 * s], [x, 258 - i * 9 * s]], i % 2 ? '#8A5A34' : '#B5803C'); }
    for (let i = 0; i < 6; i++) { const x = 190 + Math.sin(t * .6 + i * 2) * 110, y = 70 + i * 13 + Math.cos(t + i) * 10, f = Math.abs(Math.sin(t * 8 + i)) * 4 + 1; PG(g, [[x, y], [x - f - 1, y - 4], [x - f, y + 4]], '#F4D35E'); PG(g, [[x, y], [x + f + 1, y - 4], [x + f, y + 4]], '#E8862E'); }
  },
  (g, t) => { // Thoải phủ
    g.drawImage(strip('p2', W, H, g => { g.drawImage(dither(W, H, ['#F4F1E6', '#E3EEEC', '#BFE0E8', '#8CCCE0']), 0, 0); E(g, 110, 62, 29, 28, INK); E(g, 110, 62, 27, 26, '#FFFDF4'); E(g, 110, 62, 22, 21, '#FFF6D8'); PG(g, [[250, 108], [300, 72], [330, 96], [372, 58], [420, 92], [480, 70], [480, 124], [250, 124]], INK); PG(g, [[254, 108], [300, 75], [330, 99], [372, 61], [420, 95], [480, 73], [480, 124], [254, 124]], '#9CBFCC'); }), 0, 0);
    const bx = 330 - t * 7, by = 108 + Math.sin(t * 1.4) * 2; OL(g, k => { PG(g, [[bx - 38, by], [bx + 38, by - 4], [bx + 24, by + 13], [bx - 24, by + 13]], k ? INK : '#A5672F'); PG(g, [[bx - 2, by - 4], [bx - 2, by - 56], [bx + 30, by - 10]], k ? INK : '#F2E2C0'); }); for (let i = 1; i < 5; i++) L(g, bx, by - i * 10, bx + 26 - i * 5, by - i * 10 + 2, '#C9A878'); drawChar(g, 'gardener', bx - 18, by + 2, 'l', 0);
    waves(g, t, 108, 3, ['#38A3D1', '#1B6B93']); carp(g, 150 + Math.sin(t * .8) * 18, 178 + Math.cos(t * 1.1) * 8, 1.5, false, t); waves(g, t + 2, 168, 3, ['#4FB4D8', '#2E86B5']); carp(g, 330 - Math.sin(t * .7) * 20, 214 + Math.sin(t * 1.3) * 7, 1.25, true, t + 1); waves(g, t + 4, 226, 4, ['#38A3D1', '#1B6B93']); for (const [x, s] of [[58, 1], [424, 1.1]]) { E(g, x + 18, 262, 30, 8, INK); E(g, x + 18, 262, 28, 6, '#5AA84A'); bigSen(g, x, 254 + Math.sin(t + x) * 2, s); }
  },
  (g, t) => { // Địa phủ
    g.drawImage(strip('p3', W, H, g => {
      g.drawImage(dither(W, H, ['#F7D878', '#F2C24E', '#E0A434']), 0, 0); E(g, 360, 74, 36, 35, INK); E(g, 360, 74, 34, 33, '#F08A3C'); E(g, 360, 74, 27, 26, '#FBB25A'); curlCloud(g, 110, 60, 1, '#FFF0D0', '#D9A048'); curlCloud(g, 234, 44, .7, '#FFF0D0', '#D9A048');
      for (let i = 0; i < 6; i++) { const y = 126 + i * 24, f = x => y + Math.sin(x / 60 + i * 1.4) * 9 + Math.sin(x / 23 + i) * 2; for (let x = 0; x < W; x++) { const a = Math.round(f(x)); R(g, x, a - 2, 1, 3, INK); R(g, x, a + 1, 1, 160, ['#E8C04A', '#C9B23E', '#F0D060', '#B8A838', '#E0B040', '#D9A434'][i]); } const r = rng(i + 3); for (let x = 3; x < W; x += 6) { const a = f(x) + 9 + r() * 8; R(g, x, a, 1, 6, '#8A6A1C'); R(g, x - 1, a - 2, 3, 3, i % 2 ? '#FFF0B0' : '#FBE08A'); } }
    }), 0, 0); const b = Math.sin(t * 2) > 0 ? 1 : 0; g.save(); g.globalAlpha = .3; E(g, 196, 226, 66, 6, '#5A3A10'); g.restore(); B(g, buffalo(2.6, '#5A4A50', INK), 126, 122 + b); // mục đồng thổi sáo
    B(g, bust('bo', .72, 'closed'), 160, 88 + b); R(g, 170, 132 + b, 34, 14, '#34507A'); R(g, 169, 124 + b, 36, 12, '#E9C46A'); L(g, 182, 128 + b, 226, 122 + b, '#6B4A1C', 2); R(g, 196, 124 + b, 5, 4, C.skin[1]); for (let i = 0; i < 4; i++) { const p = (t * .35 + i / 4) % 1; g.globalAlpha = 1 - p; const x = 232 + p * 70, y = 116 - p * 44 + Math.sin(p * 9) * 5; E(g, x, y, 2, 2, INK); R(g, x + 1, y - 7, 1, 7, INK); R(g, x + 1, y - 7, 3, 2, INK); } g.globalAlpha = 1;
    const rsp = strip('p3rice', 36, 56, gg => {
      for (const k of [-7, 0, 7]) {
        CV(gg, q => [18 + k * q, 52 - q * 42], 7, '#7C6A1C', 2);
        for (let j = 0; j < 5; j++) { const q = .6 + j * .1; E(gg, 18 + k * q + (j % 2 ? 2 : -1), 52 - q * 42, 2, 2.4, '#FBE08A'); E(gg, 18 + k * q + (j % 2 ? 2 : -1), 53 - q * 42, 1, 1, '#B5862A'); }
      }
    });
    for (let i = 0; i < 19; i++) {
      const x = i * 26 + 6, s = Math.sin(t * 1.4 + i * .5) * .08;
      g.save(); g.translate(x, 274); g.rotate(s); B(g, rsp, -18, -52); g.restore();
    }
  }
];
const PNAME = [['Thiên phủ', 'Miền Trời', '#C0392B'], ['Nhạc phủ', 'Miền Rừng', '#2C6B35'], ['Thoải phủ', 'Miền Nước', '#1B6B93'], ['Địa phủ', 'Miền Đất', '#9A6B00']], PD = 6.2;
function scTuPhu(g, t, d) {
  const n = Math.floor(t / PD), q = once('ptmp', () => mk(W, H)), qm = once('pmap', () => mk(MW, MH, true)), po = once('pout', () => mk(MW, MH, true)), m = inkMap();
  g.drawImage(doPaper(), 0, 0);
  const drawFrame = (tg, i) => {
    const p = doPaper(); for (const [x, y, w, h] of [[0, 0, W, 12], [0, 258, W, 12], [0, 0, 14, H], [466, 0, 14, H]]) tg.drawImage(p, x, y, w, h, x, y, w, h);
    const k = PNAME[i][2]; for (const [x, y, w, h] of [[12, 10, 456, 2], [12, 258, 456, 2], [12, 10, 2, 250], [466, 10, 2, 250]]) R(tg, x, y, w, h, INK);
    for (const [x, y, w, h] of [[8, 6, 464, 1], [8, 263, 464, 1], [8, 6, 1, 258], [471, 6, 1, 258]]) R(tg, x, y, w, h, k);
  };
  const drawPanel = (tg, i, tt) => { tg.save(); PANEL[i](tg, tt); tg.restore(); drawFrame(tg, i); };
  const reveal = p => {
    qm.g.clearRect(0, 0, MW, MH); qm.g.drawImage(q, 0, 0, MW, MH);
    const im = qm.g.getImageData(0, 0, MW, MH), a = im.data;
    for (let i = 0; i < m.length; i++) { const v = p - m[i]; if (v < 0) a[i * 4 + 3] = 0; else if (v < .035) { a[i * 4] = 58; a[i * 4 + 1] = 30; a[i * 4 + 2] = 24; a[i * 4 + 3] = 210; } }
    po.g.putImageData(im, 0, 0); g.drawImage(po, 0, 0, W, H);
  };
  if (n < 4) {
    const lt = t - n * PD;
    if (lt < 1.4) {
      if (n > 0) drawPanel(g, n - 1, lt + PD);
      drawPanel(q.g, n, lt); reveal(smooth(lt / 1.4) * 1.12);
    } else drawPanel(g, n, lt);
    const a = prog(lt, .9, 1.4) * (n < 3 ? 1 - prog(lt, PD - .3, PD) : 1); if (a) { g.save(); g.globalAlpha = a; R(g, 24, 22, 84, 35, INK); R(g, 25, 23, 82, 33, '#F3E6CC'); R(g, 25, 23, 6, 33, PNAME[n][2]); g.restore(); const k = TA; TA = k * a; TXT(36, 39, PNAME[n][0], 17, PNAME[n][2], 'left', null); TXT(36, 51, PNAME[n][1], 11, '#4A2C1D', 'left', null); TA = k; }
  } else { // bốn dải lụa tụ về đóa sen
    const lt = t - 4 * PD; if (lt < 1) { drawPanel(g, 3, lt + PD); g.save(); g.globalAlpha = lt; g.drawImage(doPaper(), 0, 0); g.restore(); }
    const cs = [['#C0392B', '#E86A58', -30, 20], ['#3A8E42', '#7CC45A', 510, 30], ['#E9F2F2', '#9CE5F4', -30, 250], ['#D4AF37', '#FDE68A', 510, 246]], p = easeOut(prog(lt, .1, 2.2)); cs.forEach(([c, l, sx, sy], i) => { const f = u => { const a = u * p, e = smooth(a); return [lerp(sx, 240, e) + Math.sin(a * 7 + lt * 1.6 + i) * 12 * (1 - a), lerp(sy, 168, e) + Math.sin(a * 8 + lt * 2 + i * 2) * 24 * (1 - a * .8)]; }; for (let k = 0; k < 64; k++) { const v = f(k / 64), w = 10 + Math.sin(k * .15 + lt * 2 + i) * 5; R(g, v[0], v[1] - w - 1, 7, w * 2 + 2, INK); } for (let k = 0; k < 64; k++) { const v = f(k / 64), w = 10 + Math.sin(k * .15 + lt * 2 + i) * 5; R(g, v[0], v[1] - w, 7, w * 2, c); R(g, v[0], v[1] - w, 7, w * .6, l); } });
    const o = easeOut(prog(lt, 1, 2.6)); if (o > 0) { glow(g, 240, 150, 120, '#E8A040', .28 * o); if (o >= .99) { const sp = strip('bigsen_full', 180, 110, gg => bigSen(gg, 90, 96, 2.1, 1)); B(g, sp, 150, 82); } else bigSen(g, 240, 178, 2.1 * (.5 + o * .5), o); }
  }
  g.save(); g.globalAlpha = .10; g.globalCompositeOperation = 'multiply'; g.drawImage(doPaper(), 0, 0); g.restore(); vignette(g, .45);
}

/* ───────── Hồi 4 · Bình minh ───────── */
function scShutter(g, t, d) {
  const o = smooth(prog(t, 2.2, 3.1)), out = strip('view', 200, 150, g => { g.drawImage(dither(200, 150, ['#7CC8E0', '#BFE4D8', '#FFE8B0', '#FFD08A']), 0, 0); E(g, 100, 56, 18, 18, '#FFFBE0'); g.drawImage(farHills('#9CB0B0', '#7C9C90', 'c'), -60, -20); g.drawImage(paddies(), -200, 88); B(g, banana(3), 2, 58); B(g, bush(4, LEAF, '#F28AA5'), 150, 118); B(g, bush(6, LEAF, '#FFD86B'), 60, 124); });
  g.drawImage(strip('dark', W, H, g => { for (let i = 0; i < 24; i++) { R(g, i * 20, 0, 20, 226, i % 2 ? '#4A3030' : '#523634'); R(g, i * 20, 0, 1, 226, '#332226'); } R(g, 0, 20, W, 10, '#33222A'); R(g, 0, 226, W, 44, '#3A2628'); R(g, 0, 226, W, 3, '#6B4640'); R(g, 130, 40, 220, 170, '#2A1A20'); R(g, 124, 206, 232, 9, '#6B4640'); R(g, 124, 206, 232, 2, '#9A6A58'); for (let i = 0; i < 4; i++) { R(g, 24 + i * 24, 70, 3, 8, '#2A1A20'); } R(g, 14, 66, 96, 4, '#6B4640'); B(g, icon('pot'), 18, 80); for (const x of [44, 68, 88]) { E(g, x, 88, 8, 8, '#3A2A30'); E(g, x - 2, 85, 4, 3, '#5A444A'); } R(g, 376, 120, 90, 5, '#6B4640'); for (let i = 0; i < 5; i++) { R(g, 382 + i * 16, 104, 11, 16, ['#7A4A3A', '#5A5A4A', '#8A6A3A'][i % 3]); R(g, 384 + i * 16, 101, 7, 3, '#C9A878'); } }), 0, 0);
  g.drawImage(out, 140, 50); for (const s of [0, 1]) { const w = Math.round(100 * (1 - o * .82)), x = s ? 340 - w + o * 34 : 140 - o * 34; R(g, x, 50, w, 150, '#6B4630'); for (let k = 0; k < 10; k++) R(g, x + 3, 56 + k * 14, Math.max(1, w - 6), 9, k % 2 ? '#7A5238' : '#8A5E40'); R(g, s ? x : x + w - 2, 50, 2, 150, '#3A2420'); } if (!o) { R(g, 239, 50, 2, 150, '#FFE8B0'); for (let k = 0; k < 10; k++) { R(g, 144, 66 + k * 14, 92, 1, '#E8A860'); R(g, 244, 66 + k * 14, 92, 1, '#E8A860'); } }
  glow(g, 240, 125, 60 + 150 * o, '#F7B060', .35 + .6 * o); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { g.globalAlpha = (.035 + .09 * o) * (1 + .3 * Math.sin(t * 2 + i)); const a = (i - 3) * .9; PG(g, [[150 + i * 26, 52], [168 + i * 26, 52], [168 + i * 26 + a * 70 + 34, 270], [150 + i * 26 + a * 70 - 20, 270]], '#FFE2A0'); } g.restore();
  const y = 152 - 4 * o, b = '#2C211F', rim = o > .1 ? '#FFD894' : '#A8704A'; for (const s of [-1, 1]) { const ax = 240 + s * lerp(22, 62, o), ay = lerp(150, 132, o); for (let k = 0; k < 14; k++) { const q = k / 13; E(g, lerp(240 + s * 36, ax, q), lerp(y + 62, ay, q), 8 - q * 2, 8 - q * 2, q > .72 ? '#8A5A44' : '#234A48'); } }
  back(g, 240, 196, 46, '#1F5A54', rim); for (let k = 0; k < 4; k++) { R(g, 222 - k, 198 + k * 13, 4, 14, '#C09A50'); R(g, 254 + k, 198 + k * 13, 4, 14, '#C09A50'); } R(g, 194, 248, 92, 6, '#C09A50'); E(g, 231, 251, 8, 5, '#E0BC6C'); E(g, 249, 251, 8, 5, '#E0BC6C'); R(g, 237, 248, 6, 6, '#C09A50'); PG(g, [[236, 254], [240, 254], [232, 270], [226, 270]], '#E0BC6C'); PG(g, [[240, 254], [244, 254], [254, 270], [248, 270]], '#E0BC6C'); R(g, 231, y + 22, 18, 18, '#8A5A44'); E(g, 240, y, 31, 30, rim); E(g, 240, y + 2, 30, 30, b); for (const s of [-1, 1]) E(g, 240 + s * 30, y + 9, 4, 6, '#9A6850'); for (const [a, c] of [[-22, -24], [-10, -31], [4, -32], [17, -27], [27, -16]]) PG(g, [[240 + a - 8, y + c + 12], [240 + a + 2, y + c - 5], [240 + a + 9, y + c + 13]], b); for (let i = 0; i < 9; i++) CV(g, q => [220 + i * 5 + Math.sin(q * 2 + i) * 2, y - 16 + q * 34], 8, '#443430');
  dust(g, t, 44, 100, 30, 290, 220); tint(g, '#FFF6DC', prog(t, d - 1, d), 'source-over'); if (t < d - 1) vignette(g, .9 - .5 * o);
}
/* cảnh quán buổi sáng, dùng chung cho cảnh kết và màn hình chính */
function morning(g, t, cam = 1, folk = 1) {
  const c = (1 - cam) * 200, sk = strip('mornsky', W, 300, g => g.drawImage(dither(W, 300, ['#4FA8D8', '#7CC8E4', '#B8E4DC', '#FFEDB8', '#FFD494']), 0, 0)); B(g, sk, 0, -30 + c * .15);
  glow(g, 96, 96 + c * .3, 130, '#F7A850', .5); E(g, 96, 96 + c * .3, 22, 21, '#FFF0B8'); E(g, 96, 96 + c * .3, 18, 17, '#FFFCE8'); for (let i = 0; i < 6; i++) cloud(g, (i * 118 + t * 4) % 640 - 80, 28 + i % 3 * 24 + c * .25, .9 + i % 2 * .6, '#FFFAEC', '#F7D4B0');
  for (let i = 0; i < 7; i++) { const x = (t * 17 + i * 13 + 60) % 600 - 60, y = 62 + i % 3 * 7 + Math.sin(t + i) * 4 + c * .3, f = Math.sin(t * 8 + i) > 0 ? -2 : 1; L(g, x - 4, y + f, x, y, '#5A4A5C'); L(g, x, y, x + 4, y + f, '#5A4A5C'); }
  B(g, farHills('#9CB8B8', '#86AC9C', 'm'), -70 - t * .4 % 20, 70 + c * .45); B(g, paddies(), -120, 150 + c * .6); B(g, village(), -40, 106 + c * .6); if (c > 4) { B(g, buffalo(1), 330 - t * 2, 190 + c * .75); drawChar(g, 'dan1', 130, 212 + c * .75, 'r', Math.floor(t * 2) & 1); drawChar(g, 'gardener', 178, 222 + c * .75, 'l', Math.floor(t * 2 + 1) & 1); }
  const fore = strip('mornfore', W, H + 10, g => {
    for (let i = 0; i < 13; i++) foliage(g, i * 40, 190, 30, 20, LEAF, i + 20, .9); yard(g, 0); B(g, banyan(), -62, 44); B(g, cau(2), 392, 74); B(g, cau(4), 424, 88); B(g, banana(5), 416, 142); B(g, banana(8), 372, 146); B(g, shop({ open: 1, lit: 1, lv: 3 }), 122, 69);
    B(g, bush(3, LEAF, '#F28AA5'), 92, 214); B(g, bush(5, LEAF, '#FFD86B'), 350, 214); B(g, deco('chumnuoc'), 346, 206); B(g, deco('ghenhua'), 66, 226); B(g, deco('cucvang'), 124, 214); B(g, deco('cucvang'), 332, 214);
  }); B(g, fore, 0, c * 1.35);
  const fy = c * 1.35; if (folk) { const walker = (id, sp, y, o, d) => { const x = d > 0 ? (t * sp + o) % 640 - 80 : 560 - (t * sp + o) % 640; drawChar(g, id, x, y + fy, d > 0 ? 'r' : 'l', walkFr(t + o)); }; drawChar(g, 'phong', 226, 250 + fy, 'd', idleFr(t)); drawChar(g, 'me', 254, 250 + fy, 'd', idleFr(t + .4)); walker('dan2', 17, 258, 120, 1); walker('chihanh', 14, 264, 420, -1); walker('dan5', 20, 268, 20, 1); }
  steam(g, 300, 104 + fy, t, 40, .35); for (const x of [240 - 38, 240 + 38, 122 + 28, 122 + 208]) glow(g, x, 189 + fy, 15, '#E8663A', .5 + .1 * Math.sin(t * 3 + x)); glow(g, 240, 210 + fy, 46, '#E89A4A', .35, 34); leaves(g, t, 16, ['#F7AFC0', '#FBD3DC', '#F28AA5'], 12);
}
function scTitle(g, t, d) {
  morning(g, t, smooth(prog(t, .2, 6.6)), 1);
  const lt = t - 6.8;
  if (lt > 0) {
    tint(g, '#FFF6DC', Math.max(0, .35 - Math.abs(lt - .9) * .3), 'screen');
    drawLogo(g, 240, 1, lt, lt > 2.6 ? -150 + (lt - 2.6) * 190 : null);
  }
  tint(g, '#FFF6DC', 1 - prog(t, 0, 1.2), 'source-over');
}

/* ───────── Bản dựng v4.3 (Giọng miền Bắc đồng bộ, đủ thời lượng đọc hết câu) ───────── */
const CUT = [
  [7.5, scHanoi, 1.2, .5], [11.2, scDesk, .5, 0], [6.8, scPhone, 0, .25], [4.4, scLid, .25, .7], [8.0, scStation, .7, .6],
  [13.0, scRoad, .6, .4], [6.2, scWindow, .4, .5], [10.8, scOldShop, .5, .8], [25.5, scDinner, .9, 0], [32.0, scTuPhu, 0, 1], [9.4, scShutter, 1, 0], [14.5, scTitle, 0, 0]
];
const Intro = {
  at: CUT.reduce((a, c) => (a.push(a[a.length - 1] + c[0]), a), [0]), get dur() { return this.at[CUT.length]; },
  render(g, t) { t = clamp(t, 0, this.dur - .01); let i = 0; while (t >= this.at[i + 1]) i++; const [d, fn, fi, fo] = CUT[i], lt = t - this.at[i]; let k = 0; if (fi) k = Math.max(k, 1 - prog(lt, 0, fi)); if (fo) k = Math.max(k, prog(lt, d - fo, d)); TA = 1 - k; fn(g, lt, d); TA = 1; if (k > 0) { g.globalAlpha = k; R(g, 0, 0, W, H, '#0B0912'); g.globalAlpha = 1; } return i; },
  line(t) { return this.subs.find(s => t >= s[0] && t < s[1]); }
};
{
  const a = Intro.at; Intro.subs = [
    // Hồi 1: Đêm mưa phố thị
    [a[0] + 1.0, a[0] + 6.5, '', 'Hà Nội, gần nửa đêm. Cả ngõ tắt đèn hết rồi, còn mỗi tầng ba.'],
    [a[1] + .6, a[1] + 5.2, 'Phong', 'Lại âm rồi… Tháng thứ bảy, nhìn con số đỏ đến hoa cả mắt.'],
    [a[1] + 5.6, a[1] + 10.6, 'Phong', 'Mấy năm ở phố, thứ quen nhất chắc là hộp mì nguội với những đêm trắng.'],
    [a[3] + 1.1, a[3] + 4.1, 'Phong', 'Thôi… về với mẹ đã.'],
    [a[4] + 1.0, a[4] + 7.0, '', 'Chuyến xe cuối bến. Vali thì nhẹ tênh, mà đầu cứ nặng trĩu.'],

    // Hồi 2: Đường về & hiên nhà cũ
    [a[5] + 3.4, a[5] + 9.4, '', 'Qua khỏi cầu là tạnh mưa. Nắng sớm trải vàng dọc bờ đê Nam Định.'],
    [a[6] + .8, a[6] + 5.6, 'Phong', 'Mùi lúa chín lẫn khói rạ… Lâu lắm mới thở được một hơi nhẹ thế.'],
    [a[7] + .6, a[7] + 5.2, 'Phong', 'Ngõ cũ vẫn nguyên rêu… mà sân nhà dạo này vắng quá.'],
    [a[7] + 5.6, a[7] + 10.2, 'Mẹ', 'Phong đấy à con? Vào đây đi, mẹ vừa dọn xong mâm cơm nóng.'],

    // Hồi 3: Bữa cơm & câu chuyện Tứ Phủ
    [a[8] + .6, a[8] + 5.2, 'Mẹ', 'Ăn nóng đi con. Bát canh cải mới hái ngoài vườn, ngọt lắm đấy.'],
    [a[8] + 5.5, a[8] + 10.4, 'Phong', 'Mẹ ơi, con làm hỏng hết rồi… Ở ngoài kia, con thấy mình hụt hơi quá.'],
    [a[8] + 10.7, a[8] + 15.6, 'Mẹ', 'Thôi, đừng nghĩ chuyện ấy nữa, nguội canh mất. Con nhìn lên gian thờ kia kìa…'],
    [a[8] + 15.9, a[8] + 20.6, 'Phong', 'Hồi bé con chỉ biết ngửi mùi trầm. Nay ngồi đây, tự dưng thấy đỡ sợ.'],
    [a[8] + 20.9, a[8] + 25.0, 'Mẹ', 'Nhà mình chẳng giàu, chỉ giữ mỗi bữa cơm lành với cái nếp cũ ấy thôi…'],

    // 4 bức tranh Tứ Phủ: kể chuyện như bên ấm trà khuya
    [a[9] + .8, a[9] + 5.9, 'Mẹ', 'Bên Thiên phủ là trời cao. Nắng mưa thất thường, người ta mới biết quý mái hiên.'],
    [a[9] + 7.0, a[9] + 12.1, 'Mẹ', 'Nhạc phủ là rừng xanh. Cây bám rễ sâu thì gió về mới chẳng bật gốc.'],
    [a[9] + 13.2, a[9] + 18.3, 'Mẹ', 'Thoải phủ là sông nước. Cứ hiền hòa mà chảy, lâu dần vẫn ra tới biển.'],
    [a[9] + 19.4, a[9] + 24.6, 'Mẹ', 'Còn Địa phủ là đất. Chịu khó xới lên, đất có phụ tay người bao giờ đâu.'],
    [a[9] + 25.0, a[9] + 28.4, 'Mẹ', 'Các cụ mình thờ Mẫu cũng giản dị lắm con…'],
    [a[9] + 28.6, a[9] + 31.8, 'Mẹ', '…làm ăn ngay thẳng, có bát cơm thơm thì sẻ với hàng xóm một phần.'],

    // Hồi 4: Sáng sớm mở lại quán
    [a[10] + .5, a[10] + 4.4, 'Phong', 'Sáng nay thức dậy, không còn tiếng chuông báo thức giục giã nữa.'],
    [a[10] + 4.7, a[10] + 9.0, 'Phong', 'Mẹ ơi, mình mở lại quán nhé. Con ra vườn nhặt mớ rau trước.'],
    [a[11] + .8, a[11] + 6.4, 'Phong', 'Nấu một bữa tử tế cho người ghé qua… thế thôi, chắc là đủ.']
  ];

  /* Nhạc và tiếng động đồng bộ lại theo mốc thời gian mới */
  const Q = Intro.cues = [], on = (t, f) => Q.push([t, f]), pl = (t0, st, ns, v = .34) => ns.forEach((n, i) => n && on(t0 + i * st, dt => Snd.pluck(n, dt, v))), fl = (t0, ns, v = .13) => { let t = t0; for (const [n, d] of ns) { if (n) on(t, dt => Snd.flute(n, dt, d * 1.04, v)); t += d; } }, amb = (t, k, v) => on(t, () => Snd.ambient(k, v)), fx = (t, k) => on(t, () => Snd.sfx(k));
  amb(a[0], 'rain', .10); fx(a[0] + 2.1, 'thunder'); on(a[0], dt => Snd.pad([40, 47, 52], dt, 9, .035, 420)); pl(a[0] + 1, 1.5, [52, 59, 0, 55, 57], .26);
  amb(a[1], 'rain', .045); on(a[1], dt => Snd.pad([40, 47, 55], dt, 11.2, .03, 380)); pl(a[1] + 1, 1.25, [59, 0, 57, 55, 0, 52, 0, 50], .22); fl(a[1] + 5.2, [[64, 1.3], [62, 1.1], [59, 2.2]], .05);
  fx(a[2] + .6, 'buzz'); fx(a[2] + 3.4, 'buzz'); pl(a[2] + 1.2, .55, [64, 67, 0, 69, 0, 67, 0, 64], .22); fx(a[3] + 1.15, 'thud');
  amb(a[4], 'rain', .14); on(a[4], dt => Snd.pad([38, 45, 53], dt, 8.2, .03, 420)); fl(a[4] + .8, [[62, 1.4], [64, .7], [67, 1.4], [64, 2.6]], .07); amb(a[4] + 4.2, 'road', .25); fx(a[4] + 5.5, 'horn');
  amb(a[5], 'road', .32); amb(a[5] + 1.5, 'rain', .05); amb(a[5] + 4, 'rain', 0); on(a[5] + 2, dt => Snd.pad([43, 50, 59, 62], dt, 12, .035, 900)); pl(a[5] + 3.2, .31, [55, 62, 67, 71, 74, 71, 67, 62, 57, 64, 69, 72, 76, 72, 69, 64, 52, 59, 64, 67, 71, 67, 64, 59, 55, 62, 67, 71, 74, 79, 74, 71], .2); fl(a[5] + 4.4, [[74, 1.2], [76, .6], [79, 1.8], [76, .6], [74, .6], [71, 1.8], [69, .6], [71, 2]], .14);
  on(a[6], dt => Snd.pad([40, 47, 55, 59], dt, 6.2, .03, 800)); pl(a[6] + .3, .36, [52, 59, 64, 67, 71, 67, 64, 59, 50, 57, 62, 67, 69, 0, 0], .18); fl(a[6] + .6, [[79, 1.4], [76, .7], [74, 2.6]], .11); amb(a[6] + 5.2, 'road', 0);
  on(a[7], dt => Snd.pad([45, 52, 57], dt, 10.8, .03, 600)); pl(a[7] + .5, .58, [57, 64, 69, 0, 67, 64, 0, 62, 64, 0, 0, 67, 69, 71, 74, 0], .26); fx(a[7] + 5.0, 'shutter');

  // scDinner (25.5s): trải dài dế kêu + tiếng đàn nguyệt trầm ấm + tiếng chuông khẽ khi Mẹ nhắc đến điện thờ
  amb(a[8], 'crickets', .10);
  on(a[8], dt => Snd.pad([43, 50, 55, 59], dt, 13.0, .03, 700));
  on(a[8] + 12.5, dt => Snd.pad([45, 52, 57, 60], dt, 13.0, .032, 760));
  on(a[8] + 10.6, dt => Snd.bell(dt, .10, 520));
  pl(a[8] + .6, .68, [67, 0, 69, 71, 0, 74, 71, 69, 67, 0, 64, 0, 62, 64, 67, 0, 69, 71, 69, 67, 64, 0, 62, 64, 67, 0, 71, 69, 67, 0, 64, 62, 64, 0], .26);
  amb(a[8] + 24.0, 'crickets', 0);

  // scTuPhu (32s): 4 bức tranh (0..24.8s) + hoa sen tụ 4 dải lụa (24.8..32s)
  const PM = [[74, 76, 79, 81, 79, 76, 74, 0, 71, 74], [67, 69, 71, 69, 67, 64, 62, 0, 64, 67], [69, 71, 74, 76, 74, 71, 69, 0, 67, 69], [62, 64, 67, 69, 71, 69, 67, 0, 64, 62]];
  for (let i = 0; i < 4; i++) {
    const t = a[9] + i * PD;
    on(t + .1, dt => { Snd.drum(dt, .6, 70); Snd.bell(dt, .12, 520); Snd.pad([[50, 57, 62], [43, 50, 55], [45, 52, 57], [38, 45, 50]][i], dt, 6.2, .04, 900); });
    pl(t + .9, .46, PM[i], .34);
    for (let k = 0; k < 5; k++) { on(t + .9 + k * .9, dt => Snd.drum(dt, .18, 110)); on(t + 1.35 + k * .9, dt => Snd.phach(dt, .12)); on(t + 1.6 + k * .9, dt => Snd.phach(dt, .07)); }
    if (i % 2) fl(t + 1, [[PM[i][0] + 12, 1.8], [PM[i][3] + 12, 2.4]], .08);
  }
  on(a[9] + 24.9, dt => { Snd.bell(dt, .15, 440); Snd.pad([43, 50, 59, 62, 67], dt, 7.2, .045, 1100); });
  pl(a[9] + 25.4, .58, [67, 71, 74, 0, 79, 74, 71, 67, 69], .26);
  fl(a[9] + 25.1, [[79, 1.2], [81, .8], [83, 2.6], [79, 1.8]], .12);

  // scShutter (9.4s): gà gáy -> đẩy cửa sổ -> rải đàn bừng sáng
  fx(a[10] + .4, 'rooster'); fx(a[10] + 2.2, 'shutter');
  pl(a[10] + 2.5, .16, [55, 62, 67, 71, 74, 79, 83], .3);
  on(a[10] + 3.4, dt => Snd.pad([43, 50, 59, 62], dt, 5.8, .035, 1100));

  // scTitle (14.5s): camera hạ xuống làng & quán -> Logo rơi ở giây 6.8
  const z = a[11];
  on(z, dt => Snd.pad([43, 50, 55, 59, 62], dt, 7.2, .04, 1200));
  on(z + 6.8, dt => Snd.pad([43, 50, 59, 62, 67], dt, 8, .05, 1500));
  pl(z + .4, .26, [67, 71, 74, 79, 76, 74, 71, 74, 64, 67, 71, 76, 74, 71, 67, 71, 69, 72, 76, 81, 79, 76, 74, 76], .3);
  fl(z + .6, [[79, 1], [83, 1], [81, .5], [79, .5], [76, 1.5], [74, .5], [76, .5], [79, .8]], .13);
  for (let i = 0; i < 12; i++) on(z + .4 + i * .52, dt => { Snd.drum(dt, .12 + i * .02, 100); Snd.phach(dt + .26, .1); });
  for (let i = 0; i < 8; i++) fx(z + 6.8 + .36 + i * .09 + .2, 'thud');
  on(z + 8.0, dt => { Snd.drum(dt, .8, 62); Snd.bell(dt, .2, 587); });
  pl(z + 8.1, .16, [67, 71, 74, 79, 83, 86, 0, 83, 79, 0, 74, 0, 79], .36);
  fl(z + 8.4, [[86, 1.4], [83, .7], [79, 2.4]], .12);
  Q.sort((p, q) => p[0] - q[0]);
}
Intro.warmList = [
  () => sky(['#0E1330', '#1A2247', '#2B3564', '#4A4A80', '#7A5C8C']),
  () => doPaper(),
  () => inkMap(),
  () => paddies(),
  () => village(),
  () => farHills('#A88AA0', '#8C7C8C', 'a'),
  () => farHills('#B09AA4', '#98898F', 'b'),
  () => farHills('#9CB0B0', '#7C9C90', 'c'),
  () => buffalo(1),
  () => buffalo(2.6, '#5A4A50', INK),
  () => shop({ old: 1, open: 0, lit: 0 }),
  () => shop({ old: 1, open: 1, lit: 1 }),
  () => shop({ open: 1, lit: 1, lv: 3 }),
  () => bust('me', 1.75, 'smile'),
  () => bust('me', 1.75, 'talk'),
  () => bust('phongHome', 1.75, 'sad'),
  () => bust('phongHome', 1.75, 'smile'),
  () => bust('phongHome', 1.75, 'talk'),
  () => bust('phongCity', 2.5, 'sad'),
  () => bust('phongCity', 2.5, 'closed'),
  () => bust('phongCity', 2.5, 'smile'),
  ...[...new Set(LOGO.join('').replace(/ /g, ''))].map(ch => () => logoGlyph(ch.normalize('NFC')))
];
Intro._wi = 0;
Intro.warmStep = function () {
  if (this._wi >= this.warmList.length) return false;
  this.warmList[this._wi++]();
  return true;
};
