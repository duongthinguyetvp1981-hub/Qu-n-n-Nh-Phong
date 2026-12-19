/* maps.js — bản đồ 16-bit: Quán ăn phân phòng mở theo cấp, Điện thờ trang nghiêm, Vườn, Đường làng & Chợ */
const roomTier = lv => lv >= 50 ? 3 : lv >= 30 ? 2 : lv >= 15 ? 1 : 0;
const STOVE_X = 88;
const TABLES = [
  { x: 76,  y: 140, lv: 1 },  { x: 190, y: 140, lv: 1 },  { x: 304, y: 140, lv: 1 },
  { x: 96,  y: 208, lv: 1 },  { x: 326, y: 208, lv: 1 },
  { x: 546, y: 124, lv: 15 }, { x: 546, y: 204, lv: 15 },
  { x: 708, y: 124, lv: 30 }, { x: 708, y: 204, lv: 30 },
  { x: 874, y: 124, lv: 50 }, { x: 874, y: 204, lv: 50 }
];
const SEATS = TABLES.flatMap(({ x, y, lv }, t) => [[x - 29, y + 9, 'r'], [x + 29, y + 9, 'l'], [x, y - 7, 'd'], [x, y + 30, 'u']].map((s, i) => ({ x: s[0], y: s[1], dir: s[2], t, i, lv })));
const PLOTS = Array.from({ length: 15 }, (_, i) => ({ x: 96 + (i % 5) * 46, y: 124 + (i / 5 | 0) * 52 }));
const FRUIT_SPOTS = [{ x: 522, y: 118 }, { x: 584, y: 118 }, { x: 552, y: 192 }];
const DUST = [[48, 178], [214, 184], [362, 168]];
/* cọ ván gỗ & nội thất 16-bit (2× HD) */
const planks = (g, x, y, w, h, a, b, s) => {
  for (let i = 0; i * 32 < w; i++) {
    const ww = Math.min(32, w - i * 32), bx = x + i * 32;
    R(g, bx, y, ww, h, i % 2 ? a : b);
    R(g, bx, y, 2, h, s);
    R(g, bx + 2, y, 1, h, mix(i % 2 ? a : b, '#FFF4D8', .14));
    for (let k = 0; k < 4; k++) R(g, bx + 5 + hash(i * 7 + k) * 20, y + hash(i + k * 3) * (h - 24), 2, 16, s);
  }
};

const table = () => spr2('table3', 46, 28, g => {
  for (const x of [10, 72]) { R(g, x - 2, 28, 12, 27, '#221611'); R(g, x, 28, 8, 25, '#5A3424'); R(g, x + 2, 28, 2, 24, '#9E6234'); }
  PG(g, [[4, 28], [88, 28], [80, 36], [12, 36]], '#5E341C');
  R(g, 0, 4, 92, 28, '#221611');
  R(g, 2, 6, 88, 22, '#B5713F'); R(g, 2, 6, 88, 3, '#EAC088'); R(g, 2, 26, 88, 5, '#6E3C20');
  for (let i = 0; i < 3; i++) R(g, 4, 12 + i * 6, 84, 2, '#9A5B2C');
  // Ống đũa gốm & lọ tỏi ớt
  R(g, 38, 8, 16, 14, '#221611'); R(g, 40, 10, 12, 10, '#EDE2CE'); R(g, 40, 14, 12, 2, '#2E86B0');
  for (const dx of [42, 46, 50]) { R(g, dx, 3, 2, 10, '#8D5524'); R(g, dx, 2, 2, 2, '#E0B272'); }
  E(g, 68, 16, 7, 5, '#221611'); E(g, 68, 16, 6, 4, '#F6EFE2'); E(g, 68, 16, 3.2, 2, '#C0392B'); R(g, 67, 14, 2, 2, '#FF9A78');
}, 'sel');
const stool = c => spr2('stool2_' + c, 16, 14, g => {
  R(g, 4, 4, 24, 8, c ? '#D8412F' : '#A5672F'); R(g, 4, 4, 24, 2, c ? '#FF8A70' : '#E0B07C');
  R(g, 6, 12, 6, 14, c ? '#B52F22' : '#7A4526'); R(g, 20, 12, 6, 14, c ? '#B52F22' : '#7A4526');
  R(g, 10, 18, 12, 2, c ? '#8A2018' : '#5A3424');
}, 'sel');
const stove = (on, stKey = 'def') => spr2('stove2_' + on + (stKey && stKey !== 'def' ? '_' + stKey : ''), 34, 46, g => {
  R(g, 4, 36, 60, 52, '#A5543A');
  for (let y = 0; y < 5; y++) for (let x = -1; x < 5; x++) {
    const bx = 4 + x * 16 + (y % 2) * 8, a = Math.max(4, bx), b = Math.min(64, bx + 14);
    if (b > a) { R(g, a, 40 + y * 10, b - a, 8, (x + y) % 3 ? '#BF6A48' : '#CF7C56'); R(g, a, 40 + y * 10, b - a, 2, '#E5A27C'); }
  }
  R(g, 2, 32, 64, 8, '#E8DCC4'); R(g, 2, 32, 64, 2, '#FFF8EE'); R(g, 2, 38, 64, 2, '#A99B8A');
  R(g, 18, 56, 32, 28, '#2D1B14'); R(g, 22, 52, 24, 4, '#2D1B14');
  if (on) { E(g, 34, 78, 14, 10, '#E8652E'); E(g, 34, 80, 10, 8, '#FFC83D'); E(g, 34, 82, 6, 4, '#FFF6D0'); }
  else { L(g, 22, 80, 44, 74, '#8D5524', 4); L(g, 24, 74, 46, 80, '#6B3F22', 4); }
  const pal = {
    def:           ['#3A3A4C', '#4A4A5E', '#6B6B85', '#8C8CA8', '#2A2A38', '#4A4A5E'],
    noibot:        ['#6A381D', '#8C4E2B', '#B86E40', '#D99460', '#5A2C16', '#5A3018'],
    chaogang:      ['#242830', '#3A404D', '#586070', '#8490A4', '#1E222A', '#C89E4A'],
    noidong:       ['#8A441A', '#BA6228', '#DF8840', '#FFD088', '#6B3010', '#D4AF37'],
    noihoangtrieu: ['#205C4E', '#3A8874', '#5AB29C', '#D4AF37', '#18443A', '#D4AF37']
  }[stKey] || ['#3A3A4C', '#4A4A5E', '#6B6B85', '#8C8CA8', '#2A2A38', '#4A4A5E'];
  E(g, 34, 26, 24, 10, pal[0]); R(g, 10, 12, 48, 16, pal[1]); E(g, 34, 12, 24, 8, pal[2]);
  E(g, 34, 12, 20, 6, on ? '#D9B36C' : pal[4]); R(g, 16, 18, 4, 8, pal[3]);
  R(g, 2, 16, 8, 6, pal[5]); R(g, 58, 16, 8, 6, pal[5]);
  if (stKey === 'chaogang') {
    R(g, 14, 2, 40, 10, '#B88C3A'); R(g, 14, 2, 40, 3, '#E8C474'); R(g, 16, 8, 36, 2, '#7A541E');
  } else if (stKey === 'noihoangtrieu') {
    R(g, 10, 12, 48, 2, '#D4AF37'); E(g, 34, 8, 6, 4, '#D4AF37'); R(g, 32, 4, 4, 4, '#FFE999');
  }
}, 'sel');
const counter = () => spr2('counter3', 56, 34, g => {
  R(g, 0, 6, 112, 62, '#221611');
  R(g, 2, 16, 108, 50, '#844E20'); R(g, 2, 8, 108, 14, '#C68B59'); R(g, 2, 8, 108, 3, '#F4D4A0'); R(g, 2, 20, 108, 4, '#4E2C1A');
  for (let i = 0; i < 4; i++) { R(g, 8 + i * 26, 30, 20, 28, '#A5672F'); R(g, 8 + i * 26, 30, 20, 2, '#D8A26A'); R(g, 8 + i * 26, 56, 20, 2, '#5A3424'); R(g, 16 + i * 26, 40, 4, 4, '#F4D35E'); }
  R(g, 66, 0, 28, 11, '#221611'); R(g, 68, 2, 24, 8, '#3A2420'); for (let i = 0; i < 4; i++) R(g, 70 + i * 6, 3, 4, 6, ['#C0392B', '#F4D35E', '#C0392B', '#F4D35E'][i]);
}, 'sel');
const shelf = () => spr2('shelf3', 46, 50, g => {
  R(g, 0, 6, 92, 92, '#221611'); R(g, 2, 8, 88, 88, '#6B3F22');
  for (const y of [10, 38, 66]) { R(g, 6, y, 80, 24, '#3D2316'); R(g, 2, y + 24, 88, 4, '#C68B59'); R(g, 2, y + 24, 88, 1.5, '#ECC08A'); }
  for (let i = 0; i < 4; i++) { R(g, 10 + i * 20, 16, 14, 18, ['#E8DCC4', '#6E9A4E', '#C9803A', '#B5485A'][i]); R(g, 12 + i * 20, 12, 10, 4, '#8D5524'); R(g, 12 + i * 20, 19, 3, 10, '#FFF8EE'); }
  E(g, 22, 56, 12, 8, '#C9A05C'); foliage(g, 22, 50, 10, 6, LEAF, 4);
  E(g, 50, 56, 12, 8, '#C9A05C'); E(g, 46, 50, 4, 4, '#E0402E'); E(g, 54, 50, 4, 4, '#E0402E');
  R(g, 68, 46, 14, 16, '#E8DCC4'); R(g, 68, 52, 14, 4, '#38A3D1');
  E(g, 24, 84, 14, 8, '#D9B36C'); R(g, 14, 74, 20, 6, '#E8DCC4'); E(g, 62, 82, 16, 10, '#D9B36C'); R(g, 52, 70, 20, 6, '#E8DCC4');
}, 'sel');
const dustSpr = () => spr2('dust2', 30, 18, g => {
  E(g, 30, 22, 24, 10, '#7C6A58'); E(g, 25, 19, 16, 7, '#9E8C76'); E(g, 36, 20, 10, 5, '#8A7864');
  R(g, 34, 14, 8, 6, '#C9A05C'); R(g, 12, 20, 9, 3, '#6B5A4A'); R(g, 20, 14, 5, 3, '#B5A28A');
}, 'sel');
const wellSpr = () => spr2('well3', 44, 58, g => {
  E(g, 44, 82, 38, 22, 'rgba(22,14,12,0.34)');
  E(g, 44, 80, 36, 20, '#36302B'); R(g, 8, 56, 72, 24, '#36302B');
  R(g, 10, 58, 68, 20, '#78726A');
  for (let row = 0; row < 2; row++) for (let k = 0; k < 4; k++) {
    const bx = 10 + k * 17 + (row % 2 ? 7 : 0), by = 59 + row * 10;
    R(g, bx, by, Math.min(15, 76 - bx), 8, (k + row) % 2 ? '#9E968C' : '#B2AAA0');
    R(g, bx, by, Math.min(15, 76 - bx), 2, '#D8D2C8');
  }
  E(g, 44, 56, 36, 16, '#36302B'); E(g, 44, 56, 32, 13, '#C2BCB0'); E(g, 44, 56, 25, 10, '#1D445E');
  E(g, 40, 54, 14, 3.5, '#68B6D2'); R(g, 34, 53, 8, 1.5, '#C4F0FC');
  // Trụ gỗ có viền tối, mái trục quay & dây gầu
  for (const x of [12, 70]) { R(g, x - 2, 8, 10, 50, '#221611'); R(g, x, 10, 6, 46, '#6B4028'); R(g, x, 10, 2.5, 46, '#A86E42'); }
  R(g, 6, 2, 76, 12, '#221611'); R(g, 8, 4, 72, 8, '#8D5524'); R(g, 8, 4, 72, 2.5, '#E0AC76');
  R(g, 42, 14, 3, 24, '#E8DCC4'); R(g, 32, 34, 22, 16, '#221611'); R(g, 34, 36, 18, 12, '#8D5524'); R(g, 34, 37, 18, 2.5, '#D49E66');
  // 2 vò đất nung nhỏ cạnh chân giếng kiểu Ảnh 4
  E(g, 14, 92, 9, 8, '#221611'); E(g, 14, 92, 7.5, 6.5, '#9A5A3A'); E(g, 12, 90, 3, 2.5, '#C8845C'); R(g, 10, 84, 8, 3, '#5E3420');
  E(g, 74, 94, 7.5, 7, '#221611'); E(g, 74, 94, 6, 5.5, '#8A4E32'); R(g, 71, 87, 6, 2.5, '#5E3420');
}, 'sel');
const meritBoxSpr = () => spr2('mbox2', 26, 26, g => {
  R(g, 2, 4, 48, 44, '#9C2A20'); R(g, 2, 4, 48, 12, '#D9573C'); R(g, 2, 16, 48, 3, '#7B1E1A');
  R(g, 14, 8, 24, 4, '#3A1614'); R(g, 14, 24, 24, 16, '#F4D35E'); R(g, 18, 28, 16, 8, '#B83A2C');
}, 'sel');
const padSpr = () => spr2('pad2', 28, 14, g => {
  E(g, 28, 16, 24, 10, '#7A5A14'); E(g, 28, 13, 24, 10, '#E0B040'); E(g, 28, 11, 15, 6, '#F4D35E');
}, 'sel');
const censerSpr = (big = 1) => spr2('cens2_' + big, big ? 24 : 18, 18, g => {
  const cx = big ? 24 : 18, rx = big ? 18 : 13;
  E(g, cx, 26, rx, 9, '#9A7820'); E(g, cx, 24, rx - 2, 8, '#D4AF37'); E(g, cx, 19, rx - 4, 4, '#8A6A20');
  for (let k = -1; k <= 1; k++) { R(g, cx + k * (big ? 6 : 4) - 1, 4, 2, 15, '#B5483A'); R(g, cx + k * (big ? 6 : 4) - 1, 2, 2, 2, '#FFE2A0'); }
}, 'sel');
const vaseSpr = () => spr2('vase2', 20, 28, g => {
  PG(g, [[14, 16], [26, 16], [32, 34], [26, 50], [14, 50], [8, 34]], '#E8F2F6');
  R(g, 12, 12, 16, 4, '#9CC4DA'); R(g, 14, 16, 12, 4, '#2E6FA8'); R(g, 10, 32, 20, 4, '#38A3D1');
  E(g, 20, 39, 5, 4, '#2E6FA8'); R(g, 14, 48, 12, 4, '#2E6FA8'); R(g, 14, 22, 4, 16, '#FFFFFF');
}, 'sel');

function drawLockedRoom(g, x, y, w, h, tag, doorX, doorY, doorVert = true) {
  // Lớp bụi tối & sàn nứt cũ kỹ
  R(g, x, y, w, h, 'rgba(38, 24, 18, 0.42)');
  for (let i = 0; i < 16; i++) {
    const sx = x + 16 + hash(i * 11 + x) * (w - 44), sy = y + 20 + hash(i * 17 + y) * (h - 40);
    E(g, sx, sy, 10 + hash(i) * 12, 4 + hash(i + 3) * 4, 'rgba(130, 114, 96, 0.55)');
    L(g, sx - 6, sy - 2, sx + 8, sy + 4, '#5A4232', 1.5);
  }
  // Mạng nhện các góc trần
  for (const [cx, cy, dx, dy] of [[x + 4, y + 4, 1, 1], [x + w - 4, y + 4, -1, 1]]) {
    for (let k = 0; k < 4; k++) L(g, cx, cy, cx + dx * (16 + k * 7), cy + dy * (32 - k * 6), 'rgba(232, 224, 210, 0.5)', 1.2);
    CV(g, t => [cx + dx * (12 + t * 14), cy + dy * (24 - t * 14)], 6, 'rgba(232, 224, 210, 0.4)', 1);
  }
  // Thùng gỗ & bàn ghế cũ hỏng xếp lộn xộn
  const bx = x + Math.round(w * .22), by = y + Math.round(h * .34);
  R(g, bx, by, 44, 34, '#5A3A24'); R(g, bx + 2, by + 2, 40, 30, '#7C5438'); L(g, bx, by, bx + 44, by + 34, '#462A18', 2); L(g, bx + 44, by, bx, by + 34, '#462A18', 2);
  R(g, bx + 32, by - 18, 30, 24, '#6B482E'); R(g, bx + 34, by - 16, 26, 20, '#8C6242'); R(g, bx + 34, by - 16, 26, 2, '#B58962');
  // Ghế đổ nghiêng & ván cũ
  PG(g, [[x + w - 82, y + h - 54], [x + w - 50, y + h - 62], [x + w - 44, y + h - 42], [x + w - 76, y + h - 34]], '#6B4428');
  R(g, x + w - 68, y + h - 46, 28, 6, '#4A2C1D'); R(g, x + 28, y + h - 36, 48, 8, '#7A5438');
  // Ván chắn cửa & biển mốc cấp độ
  if (doorVert) {
    for (const dy of [doorY + 12, doorY + 46, doorY + 80]) {
      R(g, doorX - 4, dy, 20, 10, '#8D5524'); R(g, doorX - 4, dy, 20, 2, '#C68B59'); R(g, doorX - 2, dy + 4, 2, 2, C.ink); R(g, doorX + 12, dy + 4, 2, 2, C.ink);
    }
  }
  const tw = W5(tag, 5.5) * 2, sx = Math.round(x + w / 2 - tw / 2 - 12), sy = Math.round(y + h / 2 - 14);
  R(g, sx, sy, tw + 24, 28, '#2D1B14'); R(g, sx + 2, sy + 2, tw + 20, 24, '#8D5524'); R(g, sx + 4, sy + 4, tw + 16, 20, '#6B3F22');
  g.save(); g.translate(sx + 12, sy + 8); g.scale(2, 2); T5(g, tag, 0, 0, '#FFE9A8', 5.5); g.restore();
}

/* Hàm phụ vẽ đôn gỗ bày lọ hoa & khung chờ tranh tường cho Quán Ăn */
function drawPedestal(g, x2, y2) {
  E(g, x2, y2 + 4, 20, 6, 'rgba(22,14,12,0.28)');
  R(g, x2 - 14, y2 - 22, 28, 26, '#221611');
  R(g, x2 - 12, y2 - 20, 24, 6, '#C88E56'); R(g, x2 - 12, y2 - 20, 24, 2, '#EBC08A');
  R(g, x2 - 10, y2 - 14, 20, 18, '#6B3E22'); R(g, x2 - 6, y2 - 12, 12, 14, '#8D5524');
  R(g, x2 - 12, y2 + 2, 24, 3, '#4A2918');
}
function drawWallSlot(g, x2, y2, w2 = 48, h2 = 64) {
  R(g, x2 - w2 / 2, y2 - h2, w2, h2, 'rgba(54,30,18,0.24)');
  R(g, x2 - w2 / 2 + 2, y2 - h2 + 2, w2 - 4, h2 - 4, 'rgba(130,86,48,0.16)');
  for (const [cx, cy] of [[x2 - w2 / 2, y2 - h2], [x2 + w2 / 2 - 4, y2 - h2], [x2 - w2 / 2, y2 - 4], [x2 + w2 / 2 - 4, y2 - 4]]) {
    R(g, cx, cy, 4, 4, 'rgba(220,178,120,0.45)');
  }
  R(g, x2 - 2, y2 - h2 - 4, 4, 4, '#D4AF37');
}
function bgQuan(S) {
  const flKey = (S.eq && S.eq.floor) || '';
  return once('bgq5_' + [S.rank, roomTier(S.lv), flKey, S.decor.filter(d => ['hangtrong', 'denlong'].includes(d))], () => {
    const w = 960, c = mk2(w, H), g = c.g, lv = S.rank, rt = roomTier(S.lv), ww = w * 2;
    R(g, 0, 0, ww, H * 2, flKey === 'san_battrang' ? '#5E1A14' : flKey === 'san_golim' ? '#2E1810' : lv === 1 ? '#703D28' : '#8C4D30');
    if (flKey === 'san_golim') {
      planks(g, 0, 124, ww, 416, '#4E2C1A', '#5E3824', '#2A160E');
      for (let i = 0; i < 60; i++) {
        const kx = (hash(i * 17) * (ww - 24)) | 0, ky = (132 + hash(i * 23) * 356) | 0;
        R(g, kx, ky, 14 + (hash(i) * 16) | 0, 2, '#3C2014');
      }
      for (let y = 186; y < 520; y += 64) { R(g, 0, y, ww, 2, '#D4AF37'); R(g, 0, y + 2, ww, 1, '#7A5618'); }
    } else if (flKey === 'san_gachbong') {
      for (let y = 0; y < 13; y++) for (let x = 0; x < 60; x++) {
        const px = x * 32, py = 124 + y * 32;
        R(g, px, py, 32, 32, '#4A3B30'); R(g, px + 1, py + 1, 30, 30, (x + y) % 2 ? '#F4ECD8' : '#E8DEC6');
        R(g, px + 1, py + 1, 30, 2, '#FFF9EE');
        R(g, px + 6, py + 6, 20, 20, (x + y) % 2 ? '#3A6B5C' : '#325E50');
        R(g, px + 11, py + 11, 10, 10, '#D99B38'); E(g, px + 16, py + 16, 3.2, 3.2, '#7A4828');
        R(g, px + 14, py + 14, 2, 2, '#FFE0A0');
      }
    } else {
      const pal = flKey === 'san_datnung' ? ['#964C30', '#A85838', '#B86A44'] : flKey === 'san_battrang' ? ['#9C2A20', '#B5352A', '#C8483C'] : (lv === 1 ? ['#AD6B4A', '#BC7B58', '#C98A65'] : ['#C47B54', '#D28B62', '#DE9B72']);
      const edgeTop = flKey === 'san_datnung' ? '#D68E68' : flKey === 'san_battrang' ? '#EB7868' : (lv === 1 ? '#DAA480' : '#EEB890');
      const edgeLf = flKey === 'san_datnung' ? '#C67C56' : flKey === 'san_battrang' ? '#D9574A' : (lv === 1 ? '#D09872' : '#E5AA82');
      const edgeBt = flKey === 'san_datnung' ? '#7D3B22' : flKey === 'san_battrang' ? '#781E18' : (lv === 1 ? '#874D32' : '#A45E3B');
      const grout = flKey === 'san_battrang' ? '#5E1A14' : (lv === 1 || flKey === 'san_datnung' ? '#6B3824' : '#8A4B2E');
      for (let y = 0; y < 13; y++) for (let x = 0; x < 60; x++) {
        const k = hash(x * 7 + y * 31), cl = k < .22 ? pal[0] : k < .74 ? pal[1] : pal[2];
        const px = x * 32, py = 124 + y * 32;
        R(g, px, py, 32, 32, grout);
        R(g, px, py, 30, 30, cl);
        R(g, px, py, 30, 2, edgeTop);
        R(g, px, py, 2, 30, edgeLf);
        R(g, px, py + 28, 30, 2, edgeBt);
        if (k > .88 && !flKey) R(g, px + 6, py + 6, 8, 5, 'rgba(255,232,196,0.14)');
        if (!flKey && k > (lv === 1 ? .74 : .92)) L(g, px + 6, py + 8, px + 18, py + 22, lv === 1 ? '#824C30' : '#B06842', 1.5);
        if (lv === 1 && !flKey && k < .08) E(g, px + 24, py + 24, 5, 3, '#5E7C3E');
      }
    }
    if (lv >= 3) {
      for (let x = 20; x < 760; x += 32) { R(g, x, 224, 24, 6, '#A83228'); R(g, x, 480, 24, 6, '#A83228'); if (lv >= 4) { R(g, x + 8, 226, 8, 2, '#F4D35E'); R(g, x + 8, 482, 8, 2, '#F4D35E'); } }
    }
    // Gạch bếp đá sáng Sảnh Chính (gọn khu bếp x=140..448) có viền đá âm & mạch ẩm
    R(g, 134, 124, 328, 88, '#4E443C');
    for (let y = 0; y < 3; y++) for (let x = 0; x < 10; x++) {
      const k = hash(x * 3 + y * 11), px = 140 + x * 32, py = 124 + y * 28;
      R(g, px, py, 32, 28, '#5E554E'); R(g, px + 1, py + 1, 30, 26, k < .45 ? '#B6ABA0' : k < .8 ? '#C4B9AE' : '#CFC5BA');
      R(g, px + 1, py + 1, 30, 2, '#E2D9CE'); R(g, px + 1, py + 25, 30, 2, '#8F857A');
    }
    R(g, 134, 208, 328, 5, '#522C1C'); R(g, 134, 213, 328, 4, 'rgba(22,12,8,0.18)');
    // Sàn gỗ cao cấp cho Phòng 1 (Lv.15), Phòng 2 (Lv.30) & Phòng 3 VIP (Lv.50)
    if (rt >= 1) {
      planks(g, 940, 128, 312, 374, '#BA8052', '#C68D5C', '#865432');
      R(g, 940, 128, 312, 4, '#5E341E'); R(g, 940, 132, 312, 8, 'rgba(22,12,8,0.16)');
    }
    if (rt >= 2) {
      planks(g, 1264, 128, 312, 374, '#A86E42', '#B67A4B', '#6E4022');
      R(g, 1264, 128, 312, 4, '#542E18'); R(g, 1264, 132, 312, 8, 'rgba(22,12,8,0.18)');
    }
    if (rt >= 3) {
      planks(g, 1588, 128, 324, 374, '#8A4E2C', '#9A5C38', '#542E1A');
      R(g, 1588, 128, 324, 10, 'rgba(22,12,8,0.22)');
      R(g, 1628, 164, 244, 308, '#5E120E'); R(g, 1632, 168, 236, 300, '#8E201A'); R(g, 1638, 174, 224, 288, '#A82E24');
      for (let ry = 186; ry < 454; ry += 28) { R(g, 1644, ry, 8, 4, '#F4D35E'); R(g, 1848, ry, 8, 4, '#F4D35E'); }
      R(g, 1644, 180, 212, 2, '#F4D35E'); R(g, 1644, 456, 212, 2, '#F4D35E');
    }
    // Vách tường gỗ trên (liền mạch 960px) + dải bóng đổ chân tường xuống sàn (2.5D AO)
    const wp = lv === 1 ? ['#784B2F', '#845436', '#54321D'] : ['#965E36', '#A2683E', '#6E4024'];
    planks(g, 0, 36, ww, 84, wp[0], wp[1], wp[2]);
    R(g, 0, 36, ww, 8, 'rgba(22,10,6,0.24)');
    R(g, 0, 0, ww, 36, lv >= 4 ? '#441814' : '#4E2C1E');
    R(g, 0, 28, ww, 8, lv >= 4 ? '#7B241E' : '#704226');
    R(g, 0, 28, ww, 2, lv >= 3 ? '#F4D35E' : '#B5713F');
    for (let x = 40; x < ww; x += 160) { R(g, x, 0, 20, 40, lv >= 4 ? '#8E241C' : '#5E3620'); R(g, x, 0, 4, 40, lv >= 4 ? '#E86A58' : '#A06A44'); R(g, x + 16, 0, 4, 40, '#32180E'); }
    R(g, 0, 114, ww, 10, lv >= 4 ? '#7B1E1A' : '#5E3620');
    R(g, 0, 114, ww, 2, lv >= 3 ? '#F4D35E' : '#C68B59');
    R(g, 0, 124, ww, 6, '#3B2214');
    R(g, 0, 130, ww, 10, 'rgba(24,12,8,0.20)');
    // Cửa vườn (x=20..56 -> 2× 40..112)
    R(g, 38, 42, 76, 86, '#221611'); R(g, 42, 46, 68, 82, '#4A2C1D');
    g.drawImage(dither(60, 80, ['#A2DCE6', '#D8F2D0', '#96C958']), 46, 50);
    foliage(g, 60, 108, 16, 15, LEAF, 2); foliage(g, 90, 114, 15, 11, LEAF, 5);
    R(g, 40, 44, 72, 6, '#8D5524'); R(g, 34, 128, 84, 6, '#B5713F'); R(g, 34, 134, 84, 5, 'rgba(255,232,168,0.18)');
    // Bếp: gạch ốp & gia vị treo (gọn quanh bếp x=88,130 và kệ x=172)
    R(g, 140, 52, 176, 64, '#A89B8C');
    for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) {
      const tx = 144 + x * 14 + (y % 2) * 6, ty = 56 + y * 14;
      R(g, tx, ty, 12, 12, hash(x + y * 9) < .5 ? '#EFE5D0' : '#E0D2B8');
      R(g, tx, ty, 12, 1.5, '#FFF9EE');
    }
    R(g, 140, 48, 176, 8, '#6B3B1E'); R(g, 140, 48, 176, 2, '#B87A4A');
    for (let i = 0; i < 5; i++) {
      const x = 158 + i * 32; R(g, x, 56, 2, 10, C.ink);
      if (i % 3 === 0) { E(g, x, 76, 10, 10, '#2B2B3A'); E(g, x, 76, 8, 8, '#46465C'); E(g, x - 2, 74, 5, 5, '#7E7E9C'); }
      else if (i % 3 === 1) { R(g, x - 2, 64, 6, 24, '#C68B59'); R(g, x - 1, 64, 2, 22, '#ECC088'); }
      else { R(g, x - 6, 66, 4, 16, '#F6E8D8'); R(g, x - 2, 66, 4, 18, '#EAD4C0'); R(g, x + 2, 66, 4, 14, '#F6E8D8'); R(g, x - 4, 68, 2, 2, '#C0392B'); }
    }
    // Góc văn hóa Sảnh Chính (x=312..378 -> 2× 624..756)
    R(g, 624, 122, 132, 52, '#221611'); R(g, 626, 124, 128, 48, '#7B1E1A'); R(g, 630, 128, 120, 40, '#A8342A'); R(g, 634, 132, 112, 32, '#B5483A');
    R(g, 624, 114, 132, 12, '#C68B59'); R(g, 624, 114, 132, 2, '#F0C890');
    for (let i = 0; i < 6; i++) R(g, 634 + i * 9, 94 + (i % 3) * 2, 6, 22 - (i % 3) * 2, ['#C0392B', '#1B6B93', '#D4AF37', '#3A8E42'][i % 4]);
    R(g, 704, 98, 24, 18, '#7A4526'); E(g, 716, 98, 12, 4, '#F6E8C8');
    for (let i = 0; i < 4; i++) { E(g, 650 + i * 28, 148, 8, 8, '#F4D35E'); E(g, 650 + i * 28, 148, 4, 4, '#B5483A'); }
    if (S.decor.includes('hangtrong')) B0(g, deco('hangtrong'), 317, 10); else drawWallSlot(g, 690, 106, 56, 56);
    // Đôn gỗ chờ đồ & khung treo tranh Sảnh Chính
    drawWallSlot(g, 564, 104, 48, 64); // vị trí Tranh Mẫu Đệ Nhất Thượng Thiên (x=282)
    drawPedestal(g, 452, 186); // vị trí Bình Đào Phai (x=226)
    drawPedestal(g, 736, 182); // vị trí Bình Sen Bát Tràng (x=368)
    // Cửa ra đường làng (chính giữa đáy Sảnh Chính: center x=214 -> 2× 428)
    R(g, 0, 500, ww, 40, lv >= 4 ? '#441814' : '#4E2C1E'); R(g, 0, 500, ww, 4, lv >= 3 ? '#F4D35E' : '#A06A44');
    R(g, 388, 492, 80, 48, '#C9A878'); for (let i = 0; i < 4; i++) R(g, 388, 500 + i * 12, 80, 2, '#A88858');
    R(g, 380, 492, 10, 48, '#7A4526'); R(g, 466, 492, 10, 48, '#7A4526');
    R(g, 396, 478, 64, 18, '#221611'); R(g, 398, 480, 60, 14, '#B5483A'); R(g, 400, 482, 56, 10, '#D46852');
    // Cổng & thảm đỏ dẫn vào Điện Thờ (center x=426 -> 2× 852)
    R(g, 808, 134, 88, 146, '#5A1612'); R(g, 812, 134, 80, 142, '#8E241E'); R(g, 816, 134, 72, 138, '#B8362B');
    for (let y = 144; y < 268; y += 20) { R(g, 820, y, 4, 10, '#F4D35E'); R(g, 880, y, 4, 10, '#F4D35E'); }
    R(g, 788, 36, 128, 96, '#4A1814'); R(g, 800, 44, 104, 84, '#7E241C'); R(g, 808, 50, 88, 78, '#C46E36'); R(g, 820, 56, 64, 72, '#E8A85A'); E(g, 852, 80, 24, 20, '#FFE4A0');
    for (const px of [786, 904]) { R(g, px, 36, 14, 96, '#9C2A20'); R(g, px + 2, 36, 4, 96, '#E86A58'); R(g, px - 2, 122, 18, 8, '#C68B59'); }
    for (let i = 0; i < 6; i++) { R(g, 800 + i * 18, 38, 16, 10, i % 2 ? '#F4D35E' : '#C0392B'); PG(g, [[800 + i * 18, 48], [816 + i * 18, 48], [808 + i * 18, 56]], i % 2 ? '#F4D35E' : '#C0392B'); }
    R(g, 784, 128, 136, 8, '#A5672F'); R(g, 784, 128, 136, 2, '#E0B07C');
    const dtw = W5('ĐIỆN THỜ', 5.5) * 2; R(g, 852 - dtw / 2 - 12, 8, dtw + 24, 26, '#F4D35E'); R(g, 852 - dtw / 2 - 10, 10, dtw + 20, 22, '#8E201A');
    g.save(); g.translate(852 - dtw / 2, 14); g.scale(2, 2); T5(g, 'ĐIỆN THỜ', 0, 0, '#FFE9A8', 5.5); g.restore();
    // 3 Vách ngăn dọc trải ngang toàn bộ chiều cao (x=464, 626, 788 => 2× 928, 1252, 1576), chừa vòm cửa y=148..202 (2× 296..404)
    for (const wx of [928, 1252, 1576]) {
      R(g, wx + 12, 42, 6, 250, 'rgba(22,12,8,0.18)'); R(g, wx + 12, 408, 6, 92, 'rgba(22,12,8,0.18)');
      R(g, wx, 36, 12, 260, '#221611'); R(g, wx + 2, 36, 8, 256, '#6B4028'); R(g, wx + 3, 36, 3, 256, '#A26B40');
      R(g, wx, 404, 12, 96, '#221611'); R(g, wx + 2, 404, 8, 96, '#6B4028'); R(g, wx + 3, 404, 3, 96, '#A26B40');
      R(g, wx - 4, 290, 20, 8, '#C68B59'); R(g, wx - 4, 400, 20, 8, '#C68B59');
    }
    // Nội thất & khung chờ tranh / đôn gỗ của 3 phòng mở rộng
    if (rt >= 1) {
      drawWallSlot(g, 1000, 104, 48, 64); // Mẫu Đệ Nhị Địa Tiên (x=500)
      drawWallSlot(g, 1092, 104, 52, 48); // Tranh Làng Sình (x=546)
      drawWallSlot(g, 1184, 104, 48, 64); // Mẫu Đệ Tam Thoải Phủ (x=592)
      drawPedestal(g, 968, 182); drawPedestal(g, 1216, 182);
      const r1w = W5('PHÒNG GIA ĐÌNH', 5.2) * 2; R(g, 1092 - r1w / 2 - 10, 8, r1w + 20, 22, '#221611'); R(g, 1092 - r1w / 2 - 8, 10, r1w + 16, 18, '#6B4028');
      g.save(); g.translate(1092 - r1w / 2, 13); g.scale(2, 2); T5(g, 'PHÒNG GIA ĐÌNH', 0, 0, '#FFE9A8', 5.2); g.restore();
    } else drawLockedRoom(g, 940, 128, 312, 372, 'LV.15', 928, 296);
    if (rt >= 2) {
      drawWallSlot(g, 1324, 104, 48, 64); // Mẫu Đệ Tứ Nhạc Phủ (x=662)
      drawWallSlot(g, 1416, 104, 96, 52); // Bộ Tứ Bình (x=708)
      drawWallSlot(g, 1508, 104, 48, 64); // Ngũ Hổ Hàng Trống (x=754)
      drawPedestal(g, 1292, 182); drawPedestal(g, 1540, 182);
      R(g, 1384, 128, 68, 26, '#4E2C1A'); R(g, 1386, 130, 64, 16, '#8D5524'); R(g, 1400, 132, 10, 8, '#38A3D1'); R(g, 1420, 132, 8, 8, '#E8DCC4');
      const r2w = W5('PHÒNG TRÀ', 5.2) * 2; R(g, 1416 - r2w / 2 - 10, 8, r2w + 20, 22, '#221611'); R(g, 1416 - r2w / 2 - 8, 10, r2w + 16, 18, '#6B4028');
      g.save(); g.translate(1416 - r2w / 2, 13); g.scale(2, 2); T5(g, 'PHÒNG TRÀ', 0, 0, '#FFE9A8', 5.2); g.restore();
    } else drawLockedRoom(g, 1264, 128, 312, 372, 'LV.30', 1252, 296);
    if (rt >= 3) {
      drawWallSlot(g, 1648, 104, 48, 64); // Công Đồng Tứ Phủ (x=824)
      drawWallSlot(g, 1776, 100, 112, 68); // Tam Tòa Thánh Mẫu Khảm Xà Cừ (x=888)
      drawPedestal(g, 1620, 182); drawPedestal(g, 1872, 182);
      R(g, 1700, 40, 100, 28, '#F4D35E'); R(g, 1704, 44, 92, 20, '#8E201A'); R(g, 1716, 50, 68, 8, '#FFE9A8');
      const r3w = W5('PHÒNG VIP', 5.2) * 2; R(g, 1748 - r3w / 2 - 10, 8, r3w + 20, 22, '#221611'); R(g, 1748 - r3w / 2 - 8, 10, r3w + 16, 18, '#8E201A');
      g.save(); g.translate(1748 - r3w / 2, 13); g.scale(2, 2); T5(g, 'PHÒNG VIP', 0, 0, '#FFE9A8', 5.2); g.restore();
    } else drawLockedRoom(g, 1588, 128, 324, 372, 'LV.50', 1576, 296);
    R(g, 0, 36, 8, 468, '#4A2C1D'); R(g, ww - 8, 36, 8, 468, '#4A2C1D');
    if (lv >= 3) for (const x of [120, 766]) { R(g, x, 44, 20, 64, '#9C2A20'); R(g, x + 2, 46, 16, 60, '#C9432F'); for (let k = 0; k < 4; k++) R(g, x + 6, 52 + k * 14, 8, 8, '#FFE9A8'); }
    if (lv >= 4) { R(g, 400, 40, 64, 28, '#F4D35E'); R(g, 404, 44, 56, 20, '#9C2A20'); B0(g, icon('star'), 208, 18); }
    return c;
  });
}

/* Điện Thờ 16-bit (2× HD): giữ nguyên chính xác tọa độ 3 khung tranh để khớp ảnh SHRINE_ART trong blit() */
function bgDienTho(S) {
  return once('bgdt3_' + S.shrine, () => {
    const c = mk2(W, H), g = c.g, lv = S.shrine, ww = W * 2;
    R(g, 0, 0, ww, H * 2, '#461E14');
    planks(g, 40, 36, 232, 172, '#783E26', '#85472C', '#562918');
    planks(g, 688, 36, 232, 172, '#783E26', '#85472C', '#562918');
    R(g, 40, 36, 232, 10, 'rgba(20,8,4,0.28)'); R(g, 688, 36, 232, 10, 'rgba(20,8,4,0.28)');
    // Hậu cung sơn son đỏ thẫm có vách nan dọc tinh tế & hoa văn vàng mờ
    R(g, 272, 36, 416, 172, '#561511');
    for (let x = 276; x < 684; x += 16) {
      R(g, x, 40, 10, 164, x % 32 === 0 ? '#701E18' : '#611814');
      if (x % 64 === 0) { R(g, x + 3, 56, 4, 14, 'rgba(224,176,74,0.16)'); R(g, x + 3, 128, 4, 14, 'rgba(224,176,74,0.16)'); }
    }
    R(g, 272, 36, 416, 12, 'rgba(20,6,4,0.34)');
    R(g, 0, 0, ww, 32, '#341510'); R(g, 0, 24, ww, 8, '#7A3E24'); R(g, 0, 24, ww, 2, '#E0B04A'); R(g, 0, 30, ww, 2, '#341510');
    for (let x = 48; x < ww; x += 136) { R(g, x, 0, 20, 32, '#54261C'); R(g, x + 4, 0, 4, 32, '#9C5C38'); R(g, x + 16, 0, 4, 32, '#2E130D'); }
    R(g, 40, 200, ww - 80, 8, '#6B3420'); R(g, 40, 200, ww - 80, 2, '#C68B59');
    // Sàn gỗ lim có ánh phản xạ ấm dịu từ ánh nến & bóng đổ chân tường
    for (let y = 0; y < 19; y++) {
      const py = 208 + y * 16;
      R(g, 40, py, 880, 16, y % 2 ? '#743D25' : '#83462B'); R(g, 40, py, 880, 2, '#9B593B');
      R(g, 40, py + 14, 880, 2, '#5A2B18');
      R(g, 64 + hash(y * 7) * 760, py, 2, 16, '#502515'); R(g, 160 + hash(y * 13) * 680, py, 2, 16, '#502515');
    }
    R(g, 40, 208, 880, 10, 'rgba(22,8,4,0.28)');
    E(g, 480, 316, 200, 56, 'rgba(255,204,116,0.06)');
    R(g, 0, 32, 44, 472, '#4E2418'); R(g, ww - 44, 32, 44, 472, '#4E2418');
    R(g, 44, 208, 8, 296, 'rgba(20,8,4,0.22)'); R(g, ww - 52, 208, 8, 296, 'rgba(20,8,4,0.22)');
    for (const px of [30, 914]) { R(g, px, 32, 16, 472, '#8E241C'); R(g, px + 2, 32, 4, 472, '#D95A46'); R(g, px + 12, 32, 4, 472, '#4E120E'); }
    R(g, 46, 76, 28, 6, '#4A2618'); R(g, 46, 76, 28, 2, '#C68B59'); PG(g, [[46, 82], [60, 82], [46, 96]], '#6B3F22');
    R(g, 886, 76, 28, 6, '#4A2618'); R(g, 886, 76, 28, 2, '#C68B59'); PG(g, [[914, 82], [900, 82], [914, 96]], '#6B3F22');
    // Thảm gấm đỏ có viền vàng thêu hoa sen
    R(g, 344, 288, 272, 216, '#561210'); R(g, 348, 288, 264, 216, '#7B1E1A'); R(g, 354, 292, 252, 208, '#A82E24'); R(g, 358, 296, 244, 200, '#C0392B');
    R(g, 362, 300, 236, 2, '#F4D35E'); R(g, 362, 492, 236, 2, '#F4D35E');
    for (let y = 304; y < 492; y += 20) { R(g, 364, y, 6, 10, '#F4D35E'); R(g, 590, y, 6, 10, '#F4D35E'); }
    for (const cy of [332, 400, 464]) {
      PG(g, [[480, cy - 18], [504, cy], [480, cy + 18], [456, cy]], '#9C241E');
      PG(g, [[480, cy - 16], [500, cy], [480, cy + 16], [460, cy]], '#D94A38');
      PG(g, [[480, cy - 10], [492, cy], [480, cy + 10], [468, cy]], '#F4D35E');
      E(g, 480, cy, 5, 5, '#9C2A20'); R(g, 479, cy - 1, 2, 2, '#FFE9A8');
    }
    // 3 Khung tranh giữ nguyên chuẩn tọa độ cho SHRINE_ART: (90,34), (408,42), (750,34)
    R(g, 90, 34, 120, 148, '#3D1A14'); R(g, 92, 36, 116, 144, '#D9A844'); R(g, 96, 40, 108, 136, '#1B4A2E');
    R(g, 408, 42, 144, 158, '#3D1A14'); R(g, 410, 44, 140, 154, '#E0B04A'); R(g, 414, 48, 132, 148, '#4A1614');
    R(g, 750, 34, 120, 148, '#3D1A14'); R(g, 752, 36, 116, 144, '#D9A844'); R(g, 756, 40, 108, 136, '#5E1814');
    // Cột chính & chân tảng đá chạm sen + cửa võng thếp vàng
    for (const x of [272, 672]) {
      E(g, x + 8, 288, 18, 6, 'rgba(20,8,4,0.34)');
      R(g, x, 32, 16, 256, '#9C2A20'); R(g, x + 2, 32, 4, 256, '#E86A58'); R(g, x + 12, 32, 4, 256, '#561410');
      R(g, x - 4, 276, 24, 12, '#8F8476'); R(g, x - 6, 282, 28, 6, '#6E645A'); R(g, x - 4, 276, 24, 2, '#EAE0CC');
    }
    R(g, 288, 28, 384, 10, lv > 1 ? '#D9A844' : '#B5803C');
    R(g, 288, 36, 384, 2, '#5E2E14');
    for (let i = 0; i < 16; i++) {
      const gx = 288 + i * 24; if (gx >= 400 && gx < 552) continue;
      R(g, gx, 36, 22, 10, i % 2 ? '#F4D35E' : '#C0392B'); PG(g, [[gx, 46], [gx + 22, 46], [gx + 11, 56]], i % 2 ? '#F4D35E' : '#C0392B');
      R(g, gx + 9, 40, 4, 4, i % 2 ? '#B5352A' : '#FFE9A8');
    }
    for (const x of [348, 588]) {
      R(g, x, 56, 24, 124, '#7B1E1A'); R(g, x + 2, 58, 20, 120, '#A82E24'); R(g, x, 56, 24, 2, '#F4D35E'); R(g, x, 178, 24, 2, '#F4D35E');
      for (let k = 0; k < 6; k++) R(g, x + 8, 68 + k * 18, 8, 8, '#FFE9A8');
    }
    // Hương án chính giữa & hai ban thờ phụ hai bên dưới hai bức tranh
    E(g, 480, 290, 188, 8, 'rgba(20,8,4,0.34)');
    R(g, 296, 286, 368, 6, '#3D1A14');
    const A = (x, y, w, h) => {
      R(g, x, y, w, h, lv > 2 ? '#B8362B' : '#8E2820'); R(g, x, y, w, 4, lv > 0 ? '#F4D35E' : '#C9A060'); R(g, x, y + h - 4, w, 4, '#4A1614');
      for (let i = x + 12; i < x + w - 12; i += 20) {
        R(g, i, y + 8, 10, Math.max(2, h - 16), lv > 2 ? '#F4D35E' : '#B5803C');
        if (h > 40) R(g, i + 2, y + 12, 6, h - 24, '#7B1E1A');
      }
    };
    A(316, 192, 328, 20); A(296, 212, 368, 76);
    for (const [x, a] of [[336, '#FFD86B'], [364, '#E0402E'], [596, '#E0402E'], [624, '#FFD86B']]) {
      E(g, x + 4, 190, 12, 5, '#E8DCC4'); E(g, x, 184, 5, 5, a); E(g, x + 8, 184, 5, 5, a); E(g, x + 4, 178, 5, 5, a);
      R(g, x + 3, 177, 2, 2, '#FFF8D8');
    }
    // 2 Ban thờ phụ: Ban Mẫu Thượng Ngàn (trái) & Ban Trần Triều Hưng Đạo Đại Vương (phải)
    for (const [ax, ac] of [[62, '#2C6B35'], [746, '#9C2A20']]) {
      E(g, ax + 76, 282, 78, 7, 'rgba(20,8,4,0.32)');
      R(g, ax, 278, 152, 6, '#3D1A14');
      R(g, ax + 6, 202, 140, 14, '#7B1E1A'); R(g, ax + 6, 202, 140, 3, '#F4D35E');
      R(g, ax, 216, 152, 64, '#8E2820'); R(g, ax, 216, 152, 4, '#F4D35E'); R(g, ax, 274, 152, 4, '#4A1614');
      R(g, ax + 18, 226, 116, 40, ac); R(g, ax + 22, 230, 108, 32, '#7B1E1A'); E(g, ax + 76, 246, 16, 10, '#F4D35E'); E(g, ax + 76, 246, 9, 5, '#FFE9A8');
      E(g, ax + 34, 200, 10, 4, '#E8DCC4'); E(g, ax + 34, 194, 5, 4, '#FFD86B');
      E(g, ax + 118, 200, 10, 4, '#E8DCC4'); E(g, ax + 118, 194, 5, 4, '#E0402E');
    }
    if (lv > 1) for (const x of [214, 256]) B0(g, sen(1), x - 6, 78);
    // Cặp đôn gỗ kê lọ đào hai bên hương án chính (khớp blit)
    for (const px of [216, 692]) {
      E(g, px + 26, 288, 26, 6, 'rgba(20,8,4,0.34)'); R(g, px + 6, 246, 8, 42, '#5A3424'); R(g, px + 38, 246, 8, 42, '#4A2618');
      R(g, px + 14, 272, 24, 4, '#5A3424'); R(g, px, 236, 52, 10, '#8D5524'); R(g, px, 236, 52, 2, '#E0B07C'); R(g, px + 4, 246, 44, 6, '#6B3F22');
    }
    // 2 Bàn bày lễ / trang trí dài hai bên cánh dưới (phục vụ bày đồ trang trí điện thờ)
    for (const bx of [64, 696]) {
      E(g, bx + 100, 434, 98, 9, 'rgba(20,8,4,0.32)');
      R(g, bx + 12, 384, 10, 48, '#5A3424'); R(g, bx + 178, 384, 10, 48, '#4A2618'); R(g, bx + 22, 412, 156, 4, '#5A3424');
      R(g, bx, 368, 200, 14, '#A5672F'); R(g, bx, 368, 200, 3, '#E0B07C'); R(g, bx + 4, 382, 192, 12, '#6B3F22');
      R(g, bx + 44, 370, 112, 8, '#8E201A'); R(g, bx + 48, 372, 104, 4, '#F4D35E');
    }
    // Bình gốm Bát Tràng trên bàn trái; hoa quả & khay trà thanh tịnh trên hai bàn bày lễ
    B0(g, vaseSpr(), 40, 160);
    E(g, 168, 368, 16, 6, '#E8DCC4'); E(g, 163, 363, 6, 4, '#FFD86B'); E(g, 174, 363, 6, 4, '#D63A2B');
    E(g, 742, 368, 16, 6, '#E8DCC4'); R(g, 734, 358, 8, 8, '#38A3D1'); R(g, 750, 362, 6, 5, '#FFF6E4');
    // Cặp đôn gỗ thấp hai bên thảm đỏ (ô chờ trang trí điện thờ)
    for (const dx of [286, 626]) {
      E(g, dx + 24, 468, 24, 6, 'rgba(20,8,4,0.34)'); R(g, dx + 6, 436, 8, 30, '#5A3424'); R(g, dx + 34, 436, 8, 30, '#4A2618');
      R(g, dx, 426, 48, 10, '#8D5524'); R(g, dx, 426, 48, 2, '#E0B07C'); R(g, dx + 4, 436, 40, 6, '#6B3F22');
      R(g, dx + 10, 428, 28, 4, '#B8362B');
    }
    R(g, 0, 500, ww, 40, '#4E2418'); R(g, 0, 500, ww, 4, '#A06A44');
    R(g, 428, 492, 104, 48, '#C9A878'); for (let i = 0; i < 4; i++) R(g, 428, 500 + i * 12, 104, 2, '#A88858');
    R(g, 420, 492, 10, 48, '#8E241C'); R(g, 530, 492, 10, 48, '#8E241C'); R(g, 436, 480, 88, 16, '#B5483A'); R(g, 438, 482, 84, 12, '#D0644E');
    return c;
  });
}

/* Cọ địa hình 16-bit chuẩn làng quê Bắc Bộ: cỏ đa tầng, đường đất viền hữu cơ, đá cuội rêu & hàng rào bám đất */
const grass = (g, w, h, s) => {
  R(g, 0, 0, w, h, '#739B3E');
  const r = rng(s);
  // Mảng sắc độ đất cỏ mềm tạo chiều sâu tự nhiên
  for (let i = 0; i < w * h / 520; i++) {
    const q = r();
    E(g, r() * w, r() * h, 14 + r() * 24, 7 + r() * 12, q < .38 ? '#658B34' : q < .78 ? '#81A848' : '#8EB554');
  }
  for (let i = 0; i < w * h / 3200; i++) {
    E(g, r() * w, r() * h, 8 + r() * 10, 4 + r() * 5, '#597D2E');
  }
  for (let i = 0; i < w * h / 82; i++) {
    const x = r() * w, y = r() * h, k = r();
    if (k < .46) {
      // Bụi cỏ 3–4 ngọn có gốc tối & đỉnh đón nắng
      R(g, x - 3, y + 3, 9, 1.5, '#426120');
      R(g, x, y - 2, 2, 6, '#537B2B'); R(g, x + 3, y - 1, 2, 5, '#689337'); R(g, x - 2, y + 1, 2, 3, '#7EA945');
      if (k < .18) R(g, x + 1, y - 3, 2, 2, '#A5CC64');
    } else if (k < .76) {
      R(g, x, y, 3, 2, '#92B854'); R(g, x + 2, y - 1, 2, 2, '#AED06E');
    } else if (k < .87) {
      // Đá cuội li ti có bóng đổ
      E(g, x + 1, y + 1, 3, 1.8, '#4F5A32');
      E(g, x, y, 2.5, 1.5, '#8A8478'); R(g, x - 1, y - 1, 1.5, 1, '#CFC9BE');
    } else if (k < .94) {
      // Hoa cúc dại trắng nhỏ
      R(g, x - 2, y, 6, 2, '#FFFBF0'); R(g, x, y - 2, 2, 6, '#FFFBF0'); R(g, x, y, 2, 2, '#F4C542');
    } else if (k < .975) {
      // Hoa vàng li ti
      R(g, x - 1, y, 4, 2, '#FFE066'); R(g, x, y - 1, 2, 4, '#FFD23F'); R(g, x, y, 1.5, 1.5, '#FFF8D8');
    } else {
      // Hoa hồng phấn nhỏ
      R(g, x - 1, y, 4, 2, '#F7A8BC'); R(g, x, y - 1, 2, 4, '#EE7F9E'); R(g, x, y, 1.5, 1.5, '#FFE8A8');
    }
  }
};
const dirt = (g, x, y, w, h, s) => {
  const r = rng(s);
  R(g, x, y, w, h, '#B68650');
  // Lối đi ẩm đậm ở giữa tạo cảm giác người qua lại lâu năm
  if (w > 40 && h <= w) {
    R(g, x + 8, y + Math.round(h * .22), w - 16, Math.max(4, Math.round(h * .56)), '#A37442');
    R(g, x + 14, y + Math.round(h * .36), w - 28, Math.max(2, Math.round(h * .28)), '#9A6B3B');
  } else if (h > 40) {
    R(g, x + Math.round(w * .22), y + 8, Math.max(4, Math.round(w * .56)), h - 16, '#A37442');
    R(g, x + Math.round(w * .36), y + 14, Math.max(2, Math.round(w * .28)), h - 28, '#9A6B3B');
  }
  // Mép đường uốn lượn hữu cơ có rìa cỏ bò vào nhẹ
  for (let i = 0; i < w; i += 6) {
    const a = r() * 6, b = r() * 6;
    R(g, x + i, y - a, 6, a + 2, '#B68650'); R(g, x + i, y + h - 2, 6, b, '#B68650');
    R(g, x + i, y - a, 6, 2, '#754D28'); R(g, x + i, y + h + b - 2, 6, 2, '#754D28');
    if (r() < .48) { R(g, x + i + 1, y - a - 2, 3, 4, '#567E2C'); if (r() < .4) R(g, x + i + 2, y - a - 3, 2, 2, '#82AA46'); }
    if (r() < .48) { R(g, x + i + 2, y + h + b - 2, 3, 4, '#476824'); if (r() < .4) R(g, x + i + 1, y + h + b - 1, 2, 2, '#729B3C'); }
  }
  for (let i = 0; i < w * h / 96; i++) {
    const px = x + r() * (w - 6), py = y + r() * (h - 4), q = r();
    if (q < .24) { R(g, px, py + 1, 5, 3, '#5C5248'); R(g, px + .5, py, 3.5, 2, '#C8C2B6'); }
    else if (q < .48) R(g, px, py, 4 + r() * 6, 2.5, '#8A5E34');
    else if (q < .82) R(g, px, py, 3 + r() * 5, 2, '#D1A46E');
    else { R(g, px, py, 3, 1.5, '#E2BE8E'); }
  }
};
/* Đường lát đá cuội / đá phiến cổ có rêu xanh bám khe mạch */
const cobble = (g, x, y, w, h, s) => {
  const r = rng(s);
  R(g, x, y, w, h, '#46413C');
  for (let py = y + 2; py < y + h - 4; py += 14) {
    const row = Math.floor((py - y) / 14), off = (row % 2) * 9;
    for (let px = x + off; px < x + w - 4; px += 18) {
      const sw = Math.min(16, x + w - px - 2), sh = Math.min(11, y + h - py - 2);
      if (sw < 6 || sh < 5) continue;
      const k = r(), base = k < .22 ? '#8A8378' : k < .58 ? '#9E978B' : k < .86 ? '#AEA79A' : '#BCB5A6';
      R(g, px, py, sw, sh, base);
      R(g, px, py, sw, 2, '#D4CEC2');
      R(g, px, py, 2, sh, '#C4BEB2');
      R(g, px, py + sh - 2, sw, 2, '#645E56');
      if (k > .82) R(g, px + 4, py + 4, 4, 2, '#DCD6C8');
      if (r() < .32) {
        R(g, px - 1, py + sh - 2, 5, 3, '#4E7530');
        R(g, px, py + sh - 2, 3, 1.5, '#729A42');
      }
      if (r() < .06) R(g, px + 4, py + 3, 2, 2, '#F7A8BC');
    }
  }
};
const steppingStones = (g, pts) => {
  for (const [sx, sy, rx, ry] of pts) {
    E(g, sx + 1, sy + 2, rx + 1, ry + 1, 'rgba(30,44,18,0.34)');
    E(g, sx, sy, rx, ry, '#8C857A');
    E(g, sx - 1, sy - 1, rx * .84, ry * .76, '#BDB6A8');
    R(g, sx - rx * .4, sy - ry * .4, Math.max(2, rx * .55), 1.5, '#DFD9CE');
    E(g, sx + rx * .65, sy + ry * .4, 2.5, 1.5, '#547D32');
  }
};
const fence = (g, x, y, n) => {
  for (let i = 0; i < n; i++) {
    const fx = x + i * 28;
    // Bóng đổ xéo xuống cỏ
    R(g, fx, y + 2, i < n - 1 ? 28 : 10, 5, 'rgba(22,14,12,0.28)');
    // Cột gỗ viền tối & chân cột ẩm
    R(g, fx - 1, y - 31, 10, 36, '#221611');
    R(g, fx + 1, y - 28, 6, 31, '#9A633C'); R(g, fx + 1, y - 30, 6, 4, '#DDA676'); R(g, fx + 5, y - 28, 2, 31, '#683E24');
    R(g, fx + 1, y - 3, 6, 6, '#523420');
    if (i < n - 1) {
      R(g, fx + 8, y - 24, 20, 8, '#221611'); R(g, fx + 8, y - 22, 20, 4, '#8D5524'); R(g, fx + 8, y - 22, 20, 1.5, '#D49A66');
      R(g, fx + 8, y - 12, 20, 8, '#221611'); R(g, fx + 8, y - 10, 20, 4, '#8D5524'); R(g, fx + 8, y - 10, 20, 1.5, '#D49A66');
      R(g, fx + 3, y - 21, 2, 2, '#221611'); R(g, fx + 3, y - 9, 2, 2, '#221611');
    }
    if (i % 2 === 0) { R(g, fx - 2, y + 1, 2, 4, '#4F7728'); R(g, fx + 7, y + 2, 2, 3, '#6A9438'); }
  }
};
/* Cây cổ thụ / cây vườn bám đất chắc chắn: bóng đổ, bồn/rễ xoè, thân vỏ nứt có nhánh vươn vào tán */
function drawGroundedTree(g, tx, baseY, canopyY, tw, rx, ry, ramp, seed, opts = {}) {
  const shW = opts.shadowW || rx * .85;
  E(g, tx + 6, baseY + 3, shW, opts.shadowH || 11, 'rgba(20,16,18,0.28)');
  if (opts.planter) {
    const prx = opts.planterR || Math.max(tw * 2.4, 48), pry = opts.planterRY || 18;
    E(g, tx, baseY + 4, prx + 4, pry + 4, 'rgba(24,14,18,0.30)');
    E(g, tx, baseY + 1, prx + 2, pry + 2, '#6A2A1C');
    E(g, tx, baseY - 1, prx, pry, '#9C4630');
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      L(g, tx + Math.cos(a) * (prx - 8), baseY - 1 + Math.sin(a) * (pry - 6), tx + Math.cos(a) * prx, baseY - 1 + Math.sin(a) * pry, '#541E12', 2);
      if (i % 3 === 0) E(g, tx + Math.cos(a) * (prx - 2), baseY + Math.sin(a) * (pry - 2), 4, 2.5, '#4A7638');
    }
    E(g, tx, baseY - 1, prx - 9, pry - 6, '#432C1D');
    E(g, tx, baseY - 2, prx - 14, pry - 8, '#543927');
  } else {
    // Ụ đất & viền cỏ bám quanh gốc rễ
    E(g, tx, baseY + 1, tw * 1.45, 7, '#4B3624');
    E(g, tx - tw * .9, baseY + 2, 6, 3, '#4F7728'); E(g, tx + tw * .9, baseY + 2, 6, 3, '#5E8A32');
  }
  const topY = canopyY + ry * .32;
  // Rễ xoè & thân cây thuôn có vân vỏ sáng-tối
  PG(g, [
    [tx - tw * 1.15, baseY + 2],
    [tx - tw * .55, baseY - 10],
    [tx - tw * .46, topY],
    [tx + tw * .46, topY],
    [tx + tw * .55, baseY - 10],
    [tx + tw * 1.15, baseY + 2],
    [tx + tw * .35, baseY + 1],
    [tx, baseY + 4],
    [tx - tw * .35, baseY + 1]
  ], '#4A2F1F');
  PG(g, [[tx - tw * .38, baseY - 2], [tx - tw * .34, topY], [tx - tw * .04, topY], [tx - tw * .06, baseY - 2]], '#744D34');
  R(g, tx + tw * .18, topY, Math.max(2, tw * .26), baseY - topY, '#331E14');
  L(g, tx - tw * .55, baseY - 12, tx - tw * 1.05, baseY + 2, '#64422C', 2);
  L(g, tx + tw * .45, baseY - 10, tx + tw * .98, baseY + 2, '#3D2518', 2);
  // Nhánh phụ đỡ tán hai bên
  if (tw >= 12) {
    L(g, tx - tw * .2, topY + 16, tx - rx * .46, canopyY + ry * .1, '#4A2F1F', Math.max(3, Math.round(tw * .28)));
    L(g, tx + tw * .2, topY + 14, tx + rx * .46, canopyY + ry * .12, '#3F2719', Math.max(3, Math.round(tw * .28)));
  }
  foliage(g, tx, canopyY, rx, ry, ramp, seed, .98);
  if (opts.multi) {
    foliage(g, tx - rx * .62, canopyY + ry * .22, rx * .56, ry * .58, ramp === LEAF ? LEAF2 : LEAF, seed + 7, .94);
    foliage(g, tx + rx * .62, canopyY + ry * .20, rx * .58, ry * .58, ramp, seed + 13, .94);
    foliage(g, tx - rx * .08, canopyY - ry * .28, rx * .62, ry * .48, ramp, seed + 19, .9);
  }
}
/* Cá chép / cá koi bơi uyển chuyển dưới mặt nước */
function drawPondFish(g, x, y, ang, len, bodyC, spotC) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const hx = x + dx * len * .45, hy = y + dy * len * .45;
  const tx = x - dx * len * .55, ty = y - dy * len * .55;
  g.save();
  g.globalAlpha = .34;
  E(g, x + 1, y + 3, len * .46, len * .20, '#071414');
  g.globalAlpha = .82;
  // Đuôi cá xòe
  PG(g, [[tx, ty], [tx - dx * len * .38 + nx * len * .22, ty - dy * len * .38 + ny * len * .22], [tx - dx * len * .38 - nx * len * .22, ty - dy * len * .38 - ny * len * .22]], bodyC);
  // Thân cá thuôn
  PG(g, [[hx, hy], [x + nx * len * .19, y + ny * len * .19], [tx, ty], [x - nx * len * .19, y - ny * len * .19]], bodyC);
  if (spotC) E(g, x + dx * len * .12, y + dy * len * .12, len * .16, len * .11, spotC);
  E(g, hx - dx * len * .12, hy - dy * len * .12, len * .14, len * .09, '#FFF5E8');
  g.restore();
}
/* Lá sen khuyết chữ V & hoa sen hồng / trắng nhiều lớp cánh */
function drawLotusPad(g, lx, ly, lr, bloomCol, isBud, notchAng = 0, waterBg = '#1B4942') {
  E(g, lx + 2, ly + 3, lr, lr * .58, 'rgba(6,18,18,.44)');
  E(g, lx, ly, lr, lr * .56, '#235E2E');
  E(g, lx - 1, ly - 1, lr * .88, lr * .47, '#3C8840');
  E(g, lx - lr * .22, ly - lr * .16, lr * .46, lr * .22, '#62AC4E');
  // Đường gân lá tỏa ra từ tâm
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + .3;
    L(g, lx, ly, lx + Math.cos(a) * lr * .72, ly + Math.sin(a) * lr * .36, '#2C7034', 1);
  }
  const na = notchAng || 0;
  PG(g, [[lx, ly], [lx + Math.cos(na - .25) * (lr + 2), ly + Math.sin(na - .25) * (lr * .6 + 1)], [lx + Math.cos(na + .25) * (lr + 2), ly + Math.sin(na + .25) * (lr * .6 + 1)]], waterBg);
  if (bloomCol) {
    L(g, lx - 1, ly - 1, lx - 1, ly - 9, '#326A30', 2);
    if (isBud) {
      PG(g, [[lx - 4, ly - 7], [lx - 1, ly - 16], [lx + 2, ly - 7]], bloomCol);
      PG(g, [[lx - 3, ly - 7], [lx - 1, ly - 13], [lx + 1, ly - 7]], '#FFF2F6');
    } else {
      PG(g, [[lx - 9, ly - 9], [lx - 1, ly - 13], [lx - 1, ly - 6]], bloomCol);
      PG(g, [[lx + 7, ly - 9], [lx - 1, ly - 13], [lx - 1, ly - 6]], bloomCol);
      E(g, lx - 1, ly - 10, 5.5, 4.5, bloomCol);
      PG(g, [[lx - 5, ly - 10], [lx - 1, ly - 16], [lx + 3, ly - 10], [lx - 1, ly - 7]], '#FFF6F8');
      E(g, lx - 1, ly - 9.5, 2.2, 1.5, '#F4C542');
    }
  }
}
/* Ao Sen 2.5D cho Vườn Nhà Phong (cả bờ đá/gạch rêu, bậc chìm, cá koi, lá & hoa sen, vệt nắng) */
function drawAoSen(g, cx, cy, rx, ry) {
  E(g, cx + 2, cy + 6, rx + 10, ry + 8, 'rgba(18,24,14,0.28)');
  E(g, cx, cy + 2, rx + 8, ry + 7, '#644432');
  E(g, cx, cy, rx + 5, ry + 4, '#9B6F50');
  const r = rng(4);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * TAU, sx = cx + Math.cos(a) * (rx + 4), sy = cy + Math.sin(a) * (ry + 3), erx = 7 + r() * 4.5, ery = 5 + r() * 3.5;
    E(g, sx, sy + 1, erx, ery, i % 3 === 0 ? '#786B5A' : '#8D7C66');
    E(g, sx, sy, erx * .9, ery * .86, i % 4 === 0 ? '#C9B99C' : i % 2 === 0 ? '#B5A288' : '#A4927A');
    E(g, sx - 1.5, sy - 1.5, erx * .44, ery * .4, '#E8DEC8');
    if (i % 4 === 1) E(g, sx + 2, sy + 1.5, 3.8, 2.2, '#4E7A34');
  }
  // Lòng ao khoét sâu có tường gạch/đá chìm + bậc thềm đá xuống nước
  g.save();
  g.beginPath(); g.ellipse(cx, cy + 2, rx - 3, ry - 3, 0, 0, TAU); g.clip();
  E(g, cx, cy + 2, rx, ry, '#4D3C2C');
  for (let k = 0; k < 2; k++) {
    g.strokeStyle = '#33251B'; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(cx, cy + 4 + k * 5, rx - 3, ry - 3, 0, Math.PI, TAU); g.stroke();
  }
  const wg = g.createRadialGradient(cx - 8, cy + 16, 10, cx, cy + 10, rx);
  wg.addColorStop(0, '#3692A8'); wg.addColorStop(.52, '#226B80'); wg.addColorStop(.86, '#164B52'); wg.addColorStop(1, '#0F3334');
  g.fillStyle = wg; g.beginPath(); g.ellipse(cx, cy + 11, rx + 2, ry - 2, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(10,24,22,0.36)'; g.fillRect(cx - rx, cy - ry, rx * 2, 16);
  // Bậc đá chìm xuống ao ở góc trên trái
  for (let st = 0; st < 3; st++) {
    const sy = cy - ry + 8 + st * 7, sw = 38 - st * 4;
    R(g, cx - 56 + st * 2, sy, sw, 6, st < 2 ? '#A69E90' : '#4E8082');
    R(g, cx - 56 + st * 2, sy, sw, 2, st < 2 ? '#D0C8BA' : '#7CB0AC');
    if (st === 1) R(g, cx - 54, sy + 4, 12, 2, '#4E7A34');
  }
  // Cá chép / koi bơi dưới làn nước trong
  drawPondFish(g, cx - 20, cy + 18, .25, 22, '#E86A36', '#FFF2E0');
  drawPondFish(g, cx + 28, cy + 28, 2.7, 18, '#F2C044', '#D6482A');
  drawPondFish(g, cx - 2, cy + 36, -.35, 16, '#F4EDE0', '#D95434');
  // Vệt sáng mặt nước dịu nhẹ
  for (const [gx, gy, gw] of [[cx - 28, cy - 10, 22], [cx + 18, cy + 4, 18], [cx - 10, cy + 44, 16], [cx + 34, cy - 16, 14]]) {
    R(g, gx, gy, gw, 1.5, 'rgba(216,248,252,0.44)');
    R(g, gx + 4, gy + 2, Math.max(4, gw * .45), 1, 'rgba(255,255,255,0.32)');
  }
  // Cụm lá sen & hoa sen hồng trắng
  drawLotusPad(g, cx - 34, cy + 4, 14, '', false, .3, '#1E6274');
  drawLotusPad(g, cx - 12, cy - 2, 12, '#F7A8BC', false, 2.4, '#226B80');
  drawLotusPad(g, cx + 26, cy + 12, 15, '#F286A8', false, .1, '#226B80');
  drawLotusPad(g, cx + 44, cy + 22, 11, '', false, 3.0, '#1B5A68');
  drawLotusPad(g, cx - 18, cy + 30, 12, '#FFFFFF', true, .5, '#25768C');
  drawLotusPad(g, cx + 10, cy + 34, 9, '', false, 2.1, '#2A7E94');
  g.restore();
  // Bụi cỏ / lau sậy nhỏ sát mép bờ ao
  for (const [rx0, ry0] of [[cx - rx - 6, cy - 8], [cx + rx + 4, cy + 6], [cx - rx + 12, cy + ry + 2]]) {
    L(g, rx0, ry0 + 6, rx0 - 3, ry0 - 6, '#3D6A2A', 2);
    L(g, rx0 + 3, ry0 + 6, rx0 + 5, ry0 - 8, '#548C38', 2);
    L(g, rx0 + 5, ry0 + 6, rx0 + 9, ry0 - 4, '#6AA644', 1.5);
  }
}
/* Ao Bán Nguyệt Đình Làng kiểu ảnh tư liệu: thành gạch đỏ rêu phong bậc cấp, nước xanh rêu sâu, phản chiếu mái Đình & cá koi */
function drawAoBanNguyet(g, cx, cy, rx, ry) {
  // Bóng đổ mềm quanh bờ gạch ra sân đình
  E(g, cx + 2, cy + 8, rx + 18, ry + 14, 'rgba(32,16,24,0.32)');
  // Bậc đế gạch thấp bao ngoài thành ao
  E(g, cx, cy + 5, rx + 15, ry + 11, '#582016');
  E(g, cx, cy + 1, rx + 13, ry + 9, '#7B3022');
  // Mặt trên thành gạch đỏ nung cổ
  E(g, cx, cy - 2, rx + 10, ry + 7, '#A44630');
  // Mạch gạch tỏa tâm + viên gạch sẫm cũ & rêu xanh mọc xen
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * TAU;
    const x1 = cx + Math.cos(a) * (rx - 2), y1 = cy - 2 + Math.sin(a) * (ry - 2);
    const x2 = cx + Math.cos(a) * (rx + 10), y2 = cy - 2 + Math.sin(a) * (ry + 7);
    if (i % 3 === 0) {
      E(g, (x1 + x2) / 2, (y1 + y2) / 2, 5, 3, i % 6 === 0 ? '#782E20' : '#B85A40');
    }
    L(g, x1, y1, x2, y2, '#4A1810', 2);
    if (i % 5 === 0) {
      E(g, (x1 + x2) / 2 + 1, (y1 + y2) / 2 + 1, 4.5, 2.5, '#487436');
      R(g, (x1 + x2) / 2, (y1 + y2) / 2, 3, 1.5, '#6C9A4A');
    }
  }
  // Lòng ao cắt theo viền trong gạch
  g.save();
  g.beginPath(); g.ellipse(cx, cy + 1, rx - 2, ry - 2, 0, 0, TAU); g.clip();
  // Tường gạch dựng đứng âm sâu xuống mặt nước (2.5D)
  E(g, cx, cy + 1, rx, ry, '#562116');
  for (let row = 0; row < 3; row++) {
    g.strokeStyle = row === 2 ? '#2B1610' : '#3A150E'; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(cx, cy + 4 + row * 5, rx - 1, ry - 2, 0, Math.PI, TAU); g.stroke();
  }
  // Chuyển sắc độ sâu nước xanh rêu–ngọc bích cổ điển
  const wg = g.createRadialGradient(cx, cy + 24, 14, cx, cy + 18, rx);
  wg.addColorStop(0, '#327868'); wg.addColorStop(.45, '#1F564B'); wg.addColorStop(.78, '#133832'); wg.addColorStop(1, '#0B2220');
  g.fillStyle = wg; g.beginPath(); g.ellipse(cx, cy + 17, rx + 3, ry - 1, 0, 0, TAU); g.fill();
  // Bóng đổ thành gạch phía Bắc & rêu ẩm sát mép nước
  g.fillStyle = 'rgba(6,16,14,.46)'; g.fillRect(cx - rx, cy - ry, rx * 2, 22);
  for (let mx = cx - rx + 10; mx <= cx + rx - 10; mx += 16) {
    E(g, mx, cy - ry + 20 + Math.sin(mx * .05) * 2.5, 7, 2.5, '#2A5834');
  }
  // Phản chiếu bóng mái Đình cong, cột đỏ & tán đa lung linh dưới mặt nước
  g.globalAlpha = .22;
  PG(g, [[cx - 82, cy - 22], [cx - 58, cy + 12], [cx + 58, cy + 12], [cx + 82, cy - 22]], '#7A2B1E');
  PG(g, [[cx - 60, cy + 10], [cx + 60, cy + 10], [cx + 52, cy + 20], [cx - 52, cy + 20]], '#9E542E');
  for (const px of [cx - 46, cx - 18, cx + 18, cx + 46]) R(g, px, cy - 10, 6, 30, '#8C7A68');
  E(g, cx - 72, cy + 8, 36, 16, '#1B4430'); E(g, cx + 74, cy + 6, 30, 14, '#1B4430');
  g.globalAlpha = 1;
  // Bậc tam cấp đá xuống ao ở góc trên trái (chìm dần dưới nước chuyển sắc xanh ngọc)
  for (let st = 0; st < 4; st++) {
    const sy = cy - ry + 7 + st * 7, sw = 48 - st * 4;
    R(g, cx - 74 + st * 2, sy, sw, 6, st < 2 ? '#A09688' : st === 2 ? '#5A8478' : '#2E625B');
    R(g, cx - 74 + st * 2, sy, sw, 2, st < 2 ? '#CBC2B4' : st === 2 ? '#82AEA0' : '#4E8A7E');
    if (st < 3) R(g, cx - 72 + st * 2, sy + 4, 10, 2, '#3D6E36');
  }
  // Bóng cá chép / cá koi bơi quanh ao
  drawPondFish(g, cx - 16, cy + 16, .18, 24, '#D96434', '#FFF2E0');
  drawPondFish(g, cx + 32, cy + 30, 2.85, 21, '#F2BE3E', '#C94426');
  drawPondFish(g, cx + 2, cy + 36, -.22, 18, '#EAE4D8', '#D85234');
  drawPondFish(g, cx - 52, cy + 28, -.65, 16, '#C88032', '');
  // Vệt sáng gợn lấp lánh mảnh trên mặt nước (không dùng hộp xám thô)
  for (const [gx, gy, gw] of [[cx - 64, cy - 2, 22], [cx + 22, cy - 4, 24], [cx - 24, cy + 24, 18], [cx + 42, cy + 18, 16], [cx - 8, cy + 44, 20]]) {
    R(g, gx, gy, gw, 1.5, 'rgba(210,240,232,0.42)');
    R(g, gx + 5, gy + 2, Math.max(4, gw * .4), 1, 'rgba(255,255,244,0.28)');
  }
  // Cụm lá sen khuyết V-notch tự nhiên & hoa sen hồng/trắng + nụ sen
  drawLotusPad(g, cx - 48, cy + 6, 15, '', false, .25, '#1B4942');
  drawLotusPad(g, cx - 28, cy + 15, 12, '#FFFFFF', false, 2.3, '#225D50');
  drawLotusPad(g, cx + 46, cy - 6, 14, '#F9B4C6', false, .15, '#19463E');
  drawLotusPad(g, cx + 66, cy + 6, 12, '', false, 3.0, '#1D4F46');
  drawLotusPad(g, cx + 14, cy + 28, 11, '#F69AB6', true, .4, '#246657');
  drawLotusPad(g, cx + 32, cy + 36, 9, '', false, 2.5, '#256A5A');
  drawLotusPad(g, cx - 64, cy + 22, 10, '#FBC2D2', true, .1, '#1A4B42');
  g.restore();
  // Viền thành gạch nổi mặt trước & mép bắt sáng mặt sau
  g.strokeStyle = '#6E281B'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(cx, cy, rx + 6, ry + 4, 0, .06, Math.PI - .06); g.stroke();
  g.strokeStyle = '#A84A32'; g.lineWidth = 3.5;
  g.beginPath(); g.ellipse(cx, cy - 2, rx + 6, ry + 4, 0, .06, Math.PI - .06); g.stroke();
  g.strokeStyle = '#CE6D4C'; g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(cx, cy - 3, rx + 8, ry + 5, 0, Math.PI + .12, TAU - .12); g.stroke();
  // Rơm vàng nhỏ phơi sát mép gạch như ảnh tư liệu
  E(g, cx - rx - 2, cy + 30, 18, 7, '#C9982A'); E(g, cx - rx - 3, cy + 28, 14, 5, '#F0CA54');
  for (let i = -10; i <= 10; i += 4) L(g, cx - rx + i, cy + 25, cx - rx + i + 3, cy + 32, '#9E6E18', 1.2);
}
/* Xe Đạp Hoa Tươi Hà Nội Cổ (đối chiếu ảnh tư liệu: nan hoa đầy đủ, sọt mây, giấy kraft, hướng dương, sen trắng/hồng, đài sen, hoa baby đủ sắc & chai nước treo) */
function drawFlowerBike(g, bx, by) {
  // bx=304, by=304 (gói gọn trong hitbox xehoa 256..356, y=204..316)
  // Bóng đổ mềm trên nền gạch
  E(g, bx, by + 1, 46, 8, 'rgba(34,16,28,0.34)');
  // Gậy gỗ chống nghiêng xe bên trái kiểu Hà Nội cổ
  L(g, bx - 26, by - 46, bx - 38, by + 3, '#6B4226', 2.5);
  L(g, bx - 25, by - 46, bx - 37, by + 3, '#A87448', 1);
  // Chân chống chữ A giữa xe
  L(g, bx - 10, by - 18, bx - 18, by + 2, '#3C434E', 2);
  L(g, bx - 10, by - 18, bx - 2, by + 2, '#3C434E', 2);
  // 2 bánh xe nan hoa 12 tia đầy đủ, lốp cao su, niềng inox & chắn bùn cong
  const rearX = bx - 22, frontX = bx + 26, wheelY = by - 20, wR = 19;
  for (const wx of [rearX, frontX]) {
    E(g, wx, wheelY, wR + 2, wR + 2, '#22262E'); // lốp cao su dày
    E(g, wx, wheelY, wR - 1.5, wR - 1.5, '#C2CCD6'); // vành inox sáng
    E(g, wx, wheelY, wR - 3.5, wR - 3.5, 'rgba(170,94,58,0.88)'); // lòng bánh nhìn xuyên gạch
    // 12 nan hoa thép mảnh bắt chéo tinh xảo
    for (let sp = 0; sp < 6; sp++) {
      const a = sp * Math.PI / 6 + .12;
      L(g, wx - Math.cos(a) * (wR - 3.5), wheelY - Math.sin(a) * (wR - 3.5), wx + Math.cos(a) * (wR - 3.5), wheelY + Math.sin(a) * (wR - 3.5), '#D8E0E8', 1);
    }
    E(g, wx, wheelY, 3.2, 3.2, '#383F4B'); E(g, wx, wheelY, 1.5, 1.5, '#F0F6FA');
    // Chắn bùn xanh cổ vịt ôm lốp
    g.strokeStyle = '#1E4C4E'; g.lineWidth = 4;
    g.beginPath(); g.arc(wx, wheelY, wR + 2.5, Math.PI * 1.10, Math.PI * 1.90); g.stroke();
    g.strokeStyle = '#408F90'; g.lineWidth = 2;
    g.beginPath(); g.arc(wx, wheelY, wR + 2.5, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
  }
  // Khung xe đạp cổ xanh rêu/cổ vịt + đĩa xích + bàn đạp + ghi đông + yên da
  L(g, rearX, wheelY, bx + 2, wheelY, '#1E4C4E', 3); // càng sau
  L(g, rearX, wheelY, bx - 10, wheelY - 26, '#286466', 2.5);
  L(g, bx + 2, wheelY, bx - 10, wheelY - 28, '#368082', 3); // ống yên
  L(g, bx - 10, wheelY - 24, bx + 18, wheelY - 26, '#368082', 3); // khung ngang
  L(g, bx + 2, wheelY, bx + 18, wheelY - 26, '#286466', 2.5); // khung chéo
  L(g, bx + 16, wheelY - 39, frontX, wheelY, '#368082', 3); // cổ phốt & phuộc trước
  E(g, bx + 2, wheelY, 6, 6, '#505A66'); E(g, bx + 2, wheelY, 3, 3, '#CFD8E0'); // đĩa xích
  L(g, bx + 2, wheelY, bx + 8, wheelY + 8, '#383F4B', 2); R(g, bx + 6, wheelY + 7, 7, 3, '#22262E'); // bàn đạp
  R(g, bx - 16, wheelY - 32, 14, 5, '#5A3218'); R(g, bx - 14, wheelY - 32, 10, 2, '#9A5E36'); // yên da nâu
  L(g, bx + 10, wheelY - 40, bx + 24, wheelY - 40, '#C4CED8', 2.5); // ghi đông inox
  R(g, bx + 8, wheelY - 42, 6, 4, '#5A3218'); R(g, bx + 22, wheelY - 42, 5, 4, '#5A3218');
  // Chai nước lọc trong treo ở ghi đông/phuộc phải giống ảnh Hà Nội
  R(g, bx + 33, wheelY - 26, 2, 10, '#C0C8D0');
  R(g, bx + 31, wheelY - 17, 6, 13, 'rgba(176,228,246,0.92)');
  R(g, bx + 32, wheelY - 15, 2, 9, '#F0FAFE');
  R(g, bx + 32, wheelY - 19, 4, 2, '#2B80C0');
  // Baga & sọt mây đan đằng trước chở tràn hoa
  R(g, bx - 44, wheelY - 48, 86, 14, '#7E4D24');
  R(g, bx - 42, wheelY - 46, 82, 10, '#B0743E');
  for (let gx = bx - 38; gx <= bx + 34; gx += 7) L(g, gx, wheelY - 46, gx, wheelY - 36, '#5D3618', 1);
  for (let gy = wheelY - 43; gy <= wheelY - 37; gy += 3) L(g, bx - 42, gy, bx + 40, gy, '#5D3618', 1);

  // Lớp nền lá xanh & phễu giấy kraft gói bó hoa ôm quanh sọt
  const wrapCone = (cx, cy, rw, rh, kcol) => {
    PG(g, [[cx - rw, cy - 2], [cx + rw, cy - 2], [cx + rw * .28, cy + rh], [cx - rw * .28, cy + rh]], kcol);
    PG(g, [[cx - rw + 1, cy - 2], [cx + rw - 1, cy - 2], [cx, cy + 5]], '#285E32');
    L(g, cx - rw, cy - 2, cx - rw * .28, cy + rh, '#6B4726', 1);
  };
  wrapCone(bx - 28, wheelY - 72, 14, 15, '#B88954');
  wrapCone(bx - 4, wheelY - 76, 16, 16, '#C99A62');
  wrapCone(bx + 20, wheelY - 72, 14, 15, '#A87948');

  // Helper cụm hoa chấm pixel nổi khối (không vẽ hình tròn bẹt đơn sắc)
  const cluster = (cx, cy, rx, ry, cDark, cMid, cHi, seed) => {
    const rr = rng(seed);
    E(g, cx, cy + 1, rx, ry, cDark);
    for (let i = 0; i < 16; i++) {
      const a = rr() * TAU, d = Math.sqrt(rr()) * .88;
      const px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
      E(g, px, py, 2.2 + rr() * 1.4, 1.8 + rr() * 1.2, i % 3 === 0 ? cHi : cMid);
    }
    R(g, cx - rx * .35, cy - ry * .4, 2.5, 2, cHi);
  };

  // TẦNG 1 (TRÊN CÙNG): 3 bó Hướng Dương rực rỡ bọc giấy xi măng
  for (const [sx, sy] of [[bx - 20, wheelY - 82], [bx - 1, wheelY - 87], [bx + 18, wheelY - 81]]) {
    for (const [lx, ly] of [[sx - 8, sy + 4], [sx + 8, sy + 3]]) E(g, lx, ly, 4.5, 3, '#2D6B36');
    for (let p = 0; p < 10; p++) {
      const a = p * TAU / 10;
      E(g, sx + Math.cos(a) * 6.5, sy + Math.sin(a) * 5.8, 3.0, 2.0, p % 2 ? '#F0B014' : '#FFE052');
    }
    E(g, sx, sy, 4.2, 3.8, '#3B1E12'); E(g, sx - 1, sy - 1, 2, 1.6, '#6E3E22');
  }

  // TẦNG 2 (GIỮA): Hoa Sen Trắng, Hồng Phấn, Sen Búp Cam Đào & Đài Sen Xanh xếp lớp đều đặn
  // Bó hoa hồng phấn (trái & phải)
  cluster(bx - 34, wheelY - 62, 10, 8, '#BE4468', '#EE7A9C', '#FFD0DE', 11);
  cluster(bx - 18, wheelY - 69, 9, 7, '#BE4468', '#F288A8', '#FFE0EA', 12);
  cluster(bx + 14, wheelY - 69, 9, 7, '#B84266', '#EC7898', '#FFD2DE', 13);
  cluster(bx + 32, wheelY - 66, 8, 6, '#C84E70', '#F496B0', '#FFE2EA', 14);
  // Bó sen trắng giữa xe (cánh búp bầu)
  for (const [wx, wy] of [[bx - 12, wheelY - 60], [bx - 4, wheelY - 62], [bx + 3, wheelY - 58], [bx - 4, wheelY - 54]]) {
    E(g, wx, wy, 4.5, 5.0, '#CBD0C8');
    E(g, wx - .5, wy - 1, 3.5, 4.0, '#FAF8F2');
    R(g, wx - 1.5, wy - 3, 2, 2, '#FFFFFF');
  }
  // Nụ sen hồng/đào bên phải trên
  for (const [px, py] of [[bx + 24, wheelY - 61], [bx + 33, wheelY - 58], [bx + 28, wheelY - 54]]) {
    PG(g, [[px - 3.5, py + 2], [px, py - 5], [px + 3.5, py + 2]], '#C96858');
    PG(g, [[px - 2, py + 1.5], [px, py - 3.5], [px + 2, py + 1.5]], '#F8B6A0');
  }
  // Cụm Đài Sen Xanh non đặc trưng bên phải sọt
  for (const [dx, dy] of [[bx + 12, wheelY - 52], [bx + 21, wheelY - 51], [bx + 29, wheelY - 50], [bx + 17, wheelY - 46], [bx + 26, wheelY - 45]]) {
    E(g, dx, dy, 4.2, 3.6, '#488C34'); E(g, dx - 1, dy - 1, 3.2, 2.4, '#88CC58');
    R(g, dx - 1, dy - 1, 1.5, 1.5, '#D2F296');
  }
  // Bó búp sen hồng nhạt bên trái dưới
  for (const [lx, ly] of [[bx - 30, wheelY - 52], [bx - 21, wheelY - 53], [bx - 13, wheelY - 50]]) {
    E(g, lx, ly, 4.2, 4.0, '#D46E86'); E(g, lx - .5, ly - 1, 2.8, 2.8, '#FFC8D6');
  }

  // TẦNG 3 (GIỎ TRƯỚC ĐẦY ẮP): Hoa Baby nhiều màu bọc giấy xi măng (kem, đỏ mận, tím than, xanh ngọc, cam cháy)
  wrapCone(bx - 24, wheelY - 45, 10, 10, '#C99A62');
  wrapCone(bx + 20, wheelY - 44, 10, 10, '#B88954');
  cluster(bx - 28, wheelY - 42, 9, 7, '#8E7A62', '#DFD2B8', '#FFFBF0', 21); // baby trắng kem
  cluster(bx - 11, wheelY - 44, 9, 7, '#7A1836', '#C83E62', '#FF9EB6', 22); // baby đỏ đô
  cluster(bx - 16, wheelY - 36, 8, 6, '#145856', '#2A8C84', '#7CD6CC', 23); // baby xanh cổ vịt
  cluster(bx + 1, wheelY - 38, 10, 7, '#342668', '#5E46A6', '#B29CE8', 24);  // baby tím đậm
  cluster(bx + 17, wheelY - 41, 8, 6, '#1A5E4A', '#369674', '#8AE0B8', 25);  // baby xanh ngọc
  cluster(bx + 14, wheelY - 34, 8, 6, '#9E3814', '#E66828', '#FFC484', 26);  // baby cam cháy
}
function bgVuon(S) {
  const o = S && S.farm && S.farm.orchard ? 1 : 0, b = S && S.farm && S.farm.barn ? 1 : 0;
  return once('bgv5_' + o + '_' + b, () => {
    const w = 760, c = mk2(w, H), g = c.g;
    grass(g, w * 2, H * 2, 3);
    // Lối đất Khu 1 (Vườn rau 15 ô 3×5 & Chuồng gà)
    dirt(g, 76, 132, 60, 384, 5);
    dirt(g, 0, 448, 132, 52, 8);
    dirt(g, 132, 272, 504, 26, 9);
    dirt(g, 132, 376, 504, 26, 6);
    dirt(g, 132, 476, 504, 26, 7);
    dirt(g, 622, 224, 44, 232, 11);
    // Sân đá cuội quanh Giếng nước có viền rêu & đá bước dạo nối ra lối vườn
    cobble(g, 524, 90, 128, 86, 33);
    steppingStones(g, [[114, 152, 11, 5], [110, 184, 10, 4.5], [116, 218, 11, 5], [562, 198, 11, 5], [596, 218, 10, 5], [644, 294, 10, 4.5], [706, 434, 11, 5]]);
    // Lối đất nối sang Khu 2 (Vườn Cây Ăn Quả & Cổng Hàng Xóm) và Khu 3 (Chuồng Heo & Bò)
    dirt(g, 672, 326, 300, 32, 12);
    dirt(g, 960, 136, 284, 36, 13);
    dirt(g, 1086, 84, 36, 384, 14);
    dirt(g, 970, 326, 280, 32, 15);
    dirt(g, 1116, 206, 148, 30, 16);
    dirt(g, 1116, 404, 148, 30, 17);
    // Rặng cây sau vườn có bờ đất rêu & thân cây cắm thẳng xuống đất (KHÔNG lơ lửng)
    R(g, 0, 0, w * 2, 74, '#446B2B');
    R(g, 0, 68, w * 2, 8, '#3D2E20'); R(g, 0, 74, w * 2, 4, 'rgba(18,28,12,0.28)');
    for (let i = 0; i < 22; i++) {
      const tx = i * 74 + (i % 2 ? 12 : -6);
      drawGroundedTree(g, tx, 72, 36 + (i % 3) * 4, 10 + (i % 2) * 2, 44 + (i % 3) * 8, 24 + (i % 2) * 6, i % 3 === 0 ? LEAF2 : LEAF, i + 40, { shadowW: 34, shadowH: 6 });
    }
    // Lưng nhà bếp có bóng đổ chân tường xuống đất
    R(g, 20, 136, 184, 8, 'rgba(22,14,12,0.26)');
    R(g, 20, 48, 184, 88, '#EBD3A0'); for (let i = 0; i < 40; i++) R(g, 24 + hash(i) * 168, 60 + hash(i + 4) * 64, 6, 2, '#DDC08A');
    R(g, 20, 120, 184, 16, '#C99A62'); roof(g, 8, 60, 208, 52, 20, k => k);
    R(g, 80, 64, 68, 72, '#5A3520'); R(g, 86, 70, 56, 66, '#E99A4A'); R(g, 86, 70, 56, 16, '#FFC46B');
    R(g, 74, 134, 80, 8, '#A99B8A'); R(g, 74, 134, 80, 2, '#D9CDBB');
    R(g, 32, 80, 32, 28, '#5A3520'); R(g, 36, 84, 24, 20, '#FFC46B'); R(g, 46, 84, 4, 20, '#8D5524');
    R(g, 164, 80, 28, 28, '#5A3520'); R(g, 168, 84, 20, 20, '#FFC46B');
    // Nhà Cậu Vàng, chuồng gà & kho rơm 2× HD
    B0(g, doghouseSpr(), 150, 46);
    R(g, 672, 156, 256, 168, '#92C356');
    for (let i = 0; i < 50; i++) R(g, 680 + hash(i * 3) * 236, 164 + hash(i * 7) * 152, 4, 2, i % 2 ? '#A8DA68' : '#7CB044');
    B0(g, coopSpr(), 350, 38); B0(g, haystackSpr(), 416, 48);
    R(g, 688, 190, 32, 12, '#5A3424'); R(g, 690, 192, 28, 8, '#A5672F'); R(g, 692, 194, 24, 4, '#F4D35E');
    for (let i = 0; i < 12; i++) R(g, 684 + hash(i * 5) * 36, 204 + hash(i * 9) * 10, 2, 2, '#FFE484');
    for (const [fx, fy0, fy1] of [[666, 156, 220], [666, 292, 328], [926, 156, 328]]) {
      R(g, fx, fy0, 8, fy1 - fy0, '#6B4028'); R(g, fx + 2, fy0, 4, fy1 - fy0, '#A06A44');
      for (let py = fy0; py <= fy1; py += 24) { R(g, fx - 2, py - 4, 10, 8, '#8D5524'); R(g, fx, py - 4, 6, 4, '#D9A070'); }
    }
    fence(g, 668, 332, 10);
    // Ao sen 2.5D nâng cấp sâu lòng, bậc đá chìm, cá koi & hoa sen hồng
    drawAoSen(g, 840, 436, 96, 72);
    fence(g, 168, 528, 20);
    // Khu 2: Cổng rào tre Hàng Xóm MỞ RỘNG (x=552, y=68) & 3 hố trồng Cây Ăn Quả
    // Lối đi đất lát đá dẫn xuyên qua cổng sang sân nhà hàng xóm
    R(g, 1068, 44, 72, 88, '#9A8468'); R(g, 1072, 48, 64, 80, '#B99C72');
    for (let ry = 54; ry <= 114; ry += 18) { R(g, 1080, ry, 48, 10, '#C7B89E'); R(g, 1080, ry, 48, 2, '#E6DAC4'); }
    // Bụi dâm bụt & rào tre hai bên cổng
    for (const gx of [1006, 1030, 1166, 1190]) { R(g, gx, 84, 8, 44, '#6B4028'); R(g, gx + 2, 84, 4, 44, '#A86E42'); }
    R(g, 1002, 94, 58, 6, '#8D5524'); R(g, 1002, 112, 58, 6, '#8D5524');
    R(g, 1148, 94, 58, 6, '#8D5524'); R(g, 1148, 112, 58, 6, '#8D5524');
    // Hai trụ cổng gỗ/gạch & mái ngói che cổng
    for (const gx of [1052, 1142]) {
      R(g, gx, 52, 16, 78, '#7A4F38'); R(g, gx + 2, 52, 12, 76, '#A87454');
      R(g, gx - 2, 124, 20, 8, '#8E7D68'); R(g, gx - 2, 48, 20, 8, '#8E7D68');
    }
    roof(g, 1038, 28, 134, 30, 12, k => k);
    // Hai cánh cổng tre mở tung sang hai bên
    PG(g, [[1068, 76], [1082, 90], [1082, 122], [1068, 110]], '#8D5524');
    PG(g, [[1071, 80], [1079, 89], [1079, 117], [1071, 109]], '#C48A52');
    PG(g, [[1140, 76], [1126, 90], [1126, 122], [1140, 110]], '#8D5524');
    PG(g, [[1137, 80], [1129, 89], [1129, 117], [1137, 109]], '#C48A52');
    // 3 hố trồng Cây Ăn Quả
    for (const sp of FRUIT_SPOTS) {
      E(g, sp.x * 2, sp.y * 2 + 12, 34, 16, '#5D8F38');
      E(g, sp.x * 2, sp.y * 2 + 12, 26, 12, '#7D4E2B');
      E(g, sp.x * 2, sp.y * 2 + 10, 22, 9, '#9C683E');
    }
    // Khu 3: Chuồng Heo Quê (trên: 1260..1496, 112..298) & Chuồng Bò Vàng (dưới: 1260..1496, 324..508)
    // ── Chuồng Heo Quê: nền đất ấm + láng gạch, mái che 4 cột rơm vàng, máng cám, hố bùn viền gạch & hàng rào 4 phía ──
    R(g, 1260, 118, 236, 180, '#B08A60');
    R(g, 1266, 124, 224, 168, '#C29D72');
    for (let i = 0; i < 40; i++) R(g, 1274 + hash(i * 11) * 206, 134 + hash(i * 19) * 148, 6, 3, i % 2 ? '#A67E52' : '#D2AF82');
    // Nền gạch lót dưới mái che
    R(g, 1272, 138, 128, 56, '#A86E56');
    for (let bx = 1274; bx < 1398; bx += 16) for (let by = 140; by < 192; by += 12) R(g, bx, by, 14, 10, ((bx + by) / 4) % 2 ? '#BA7E64' : '#9E664E');
    // Ổ rơm vàng ấm áp (không vẽ hộp đen rỗng nữa)
    E(g, 1336, 174, 46, 14, '#D9AA46'); E(g, 1336, 172, 38, 10, '#F2CF6E');
    for (let i = 0; i < 16; i++) R(g, 1300 + hash(i * 5) * 70, 164 + hash(i * 3) * 16, 6, 2, i % 2 ? '#FFF0A0' : '#B88428');
    // Tường gạch thấp phía sau + 4 cột gỗ đỡ mái ngói dốc
    R(g, 1268, 124, 136, 22, '#8F5944'); R(g, 1268, 124, 136, 4, '#C88D72');
    for (const px of [1272, 1396]) { R(g, px, 134, 8, 56, '#5A3424'); R(g, px + 2, 134, 4, 56, '#8D5524'); }
    roof(g, 1260, 104, 152, 38, 14, k => k);
    // Hố bùn tắm mát viền gạch bo tròn
    E(g, 1446, 246, 36, 20, '#8A5640'); E(g, 1446, 246, 30, 15, '#724E32'); E(g, 1446, 244, 24, 11, '#5B3E26');
    E(g, 1440, 242, 10, 3, '#88674A');
    // Máng ăn gỗ dài có cám vàng & rau xanh
    R(g, 1412, 160, 62, 20, '#4E2C1B'); R(g, 1414, 162, 58, 14, '#7E4D2C');
    R(g, 1418, 164, 50, 8, '#E6BA62'); R(g, 1424, 165, 16, 5, '#6AB042'); R(g, 1446, 166, 12, 4, '#FFF0A0');
    R(g, 1414, 178, 58, 3, '#3D2214');
    // Hàng rào 4 phía có chừa cửa bên trái (y=206..236) nối lối đất
    for (const [rx, ry, rw, rh] of [[1260, 118, 236, 6], [1490, 118, 6, 180], [1260, 118, 6, 88], [1260, 236, 6, 62]]) {
      R(g, rx, ry, rw, rh, '#6B4028'); R(g, rx + 1, ry + 1, Math.max(2, rw - 2), Math.max(2, rh - 2), '#A06A44');
    }
    for (let py = 124; py <= 290; py += 28) { R(g, 1488, py, 10, 10, '#8D5524'); R(g, 1490, py, 6, 4, '#DDA676'); }
    // Cột cổng trái của Chuồng Heo
    R(g, 1256, 198, 12, 10, '#5A3424'); R(g, 1256, 236, 12, 10, '#5A3424');
    fence(g, 1260, 300, 9);

    // ── Chuồng Bò Vàng: bãi cỏ xanh + nền rơm dưới mái che 4 cột, máng cỏ khô, chậu nước đá & rào 4 phía ──
    R(g, 1260, 326, 236, 182, '#78AA44');
    R(g, 1266, 332, 224, 170, '#8CC052');
    for (let i = 0; i < 46; i++) R(g, 1274 + hash(i * 13) * 206, 342 + hash(i * 23) * 150, 6, 3, i % 2 ? '#A4D466' : '#6FA43A');
    // Nền đất nện + ổ rơm khô dưới mái che
    R(g, 1272, 346, 134, 58, '#A98359');
    E(g, 1339, 384, 50, 14, '#D9AA46'); E(g, 1339, 382, 42, 10, '#F4D576');
    for (let i = 0; i < 16; i++) R(g, 1302 + hash(i * 7) * 74, 374 + hash(i * 5) * 16, 6, 2, i % 2 ? '#FFF2A8' : '#B88428');
    // Tường sau + 4 cột gỗ + mái ngói che nắng
    R(g, 1268, 334, 142, 20, '#8E5A44'); R(g, 1268, 334, 142, 4, '#C68C70');
    for (const px of [1272, 1402]) { R(g, px, 346, 8, 56, '#5A3424'); R(g, px + 2, 346, 4, 56, '#8D5524'); }
    roof(g, 1260, 316, 158, 38, 14, k => k);
    // Máng cỏ khô & chậu nước đá tròn
    R(g, 1418, 368, 60, 22, '#5A3424'); R(g, 1422, 372, 52, 14, '#8D5524');
    R(g, 1424, 374, 48, 9, '#F0CE64');
    for (let i = 0; i < 10; i++) R(g, 1426 + i * 4.5, 372 + (i % 2) * 3, 4, 5, i % 2 ? '#FFF09E' : '#C89432');
    E(g, 1448, 456, 28, 16, '#8E8478'); E(g, 1448, 454, 22, 12, '#B5AB9E'); E(g, 1448, 455, 18, 9, '#4AA6CC'); E(g, 1442, 452, 8, 3, '#A2E4F6');
    // Hàng rào 4 phía có chừa cửa bên trái (y=404..434) nối lối đất
    for (const [rx, ry, rw, rh] of [[1260, 326, 236, 6], [1490, 326, 6, 182], [1260, 326, 6, 78], [1260, 434, 6, 74]]) {
      R(g, rx, ry, rw, rh, '#6B4028'); R(g, rx + 1, ry + 1, Math.max(2, rw - 2), Math.max(2, rh - 2), '#A06A44');
    }
    for (let py = 334; py <= 500; py += 28) { R(g, 1488, py, 10, 10, '#8D5524'); R(g, 1490, py, 6, 4, '#DDA676'); }
    R(g, 1256, 396, 12, 10, '#5A3424'); R(g, 1256, 434, 12, 10, '#5A3424');
    fence(g, 1260, 510, 9);
    // Hàng rào bao rìa dưới Khu 2 & rìa phải Khu 3
    fence(g, 972, 528, 10);
    if (!o) { R(g, 944, 72, 24, 460, 'rgba(38,24,18,0.22)'); R(g, 968, 72, 552, 460, 'rgba(30,22,16,0.28)'); }
    else if (!b) { R(g, 1236, 72, 284, 460, 'rgba(30,22,16,0.28)'); }
    return c;
  });
}

/* Sân Nhà Hàng Xóm (480×270) — đi xuyên qua cổng rào tre từ Vườn Cây Ăn Quả */
function bgHangXom(S) {
  return once('bghx2', () => {
    const w = 480, c = mk2(w, H), g = c.g;
    grass(g, w * 2, H * 2, 19);
    // Rặng tre & vườn sau có bờ đất & thân cây cắm chắc xuống đất (KHÔNG lơ lửng)
    R(g, 0, 0, w * 2, 78, '#426B28');
    R(g, 0, 74, w * 2, 8, '#3B2C1E'); R(g, 0, 80, w * 2, 5, 'rgba(18,28,12,0.28)');
    for (let i = 0; i < 15; i++) {
      const tx = i * 68 + (i % 2 ? 8 : -4);
      drawGroundedTree(g, tx, 78, 38 + (i % 3) * 4, 10, 44 + (i % 2) * 8, 26, i % 2 ? LEAF : LEAF2, i + 77, { shadowW: 32, shadowH: 6 });
    }
    // Sân gạch đỏ ấm kiểu làng Bắc Bộ có viền đá tảng & rêu góc
    R(g, 174, 172, 612, 298, '#5E4B3E');
    R(g, 180, 176, 600, 290, '#8A523B');
    for (let y = 180; y < 462; y += 22) {
      for (let x = 184; x < 776; x += 36) {
        const off = ((y - 180) / 22) % 2 ? 18 : 0;
        const bx = x + off;
        if (bx > 756) continue;
        const k = hash(bx * 7 + y * 13), bw = Math.min(34, 776 - bx);
        R(g, bx, y, bw, 20, k < .25 ? '#9E6146' : k < .7 ? '#B06E50' : '#BE7B5C');
        R(g, bx, y, bw, 2, '#D89B7C');
        R(g, bx, y + 18, bw, 2, '#78422C');
        if (k > .86) E(g, bx + 6, y + 16, 4.5, 2.2, '#4E7632');
      }
    }
    // Đường đất & đá bước dạo dẫn ra cổng giữa phía dưới (world x=218..262)
    dirt(g, 434, 458, 92, 82, 21);
    steppingStones(g, [[466, 478, 12, 5], [492, 496, 11, 5], [472, 514, 12, 5]]);
    // Ngôi nhà ngói 3 gian khang trang của hàng xóm (bóng đổ thềm + chân tảng đá)
    R(g, 248, 194, 464, 10, 'rgba(26,14,10,0.28)');
    R(g, 248, 86, 464, 108, '#EBD6A8');
    for (let i = 0; i < 42; i++) R(g, 256 + hash(i * 3) * 444, 102 + hash(i * 5) * 76, 8, 2, '#DAC18B');
    R(g, 248, 182, 464, 14, '#BC8F5A'); R(g, 248, 182, 464, 2, '#D9B47E');
    // Hiên & 4 cột lim có chân tảng đá
    for (const cx of [276, 392, 568, 684]) {
      R(g, cx - 3, 186, 18, 8, '#8E8476'); R(g, cx - 3, 186, 18, 2, '#CCC4B6');
      R(g, cx, 106, 12, 82, '#5A3424'); R(g, cx + 3, 106, 5, 82, '#8E5A36');
    }
    // Cửa giữa bức bàn & 2 cửa sổ gỗ
    R(g, 434, 108, 92, 86, '#4A2C1D'); R(g, 440, 114, 38, 80, '#8D5524'); R(g, 482, 114, 38, 80, '#8D5524');
    R(g, 444, 120, 30, 26, '#B87A48'); R(g, 486, 120, 30, 26, '#B87A48');
    R(g, 444, 152, 30, 34, '#704020'); R(g, 486, 152, 30, 34, '#704020');
    for (const wx of [308, 600]) {
      R(g, wx, 118, 52, 44, '#4A2C1D'); R(g, wx + 4, 122, 44, 36, '#FFC870');
      R(g, wx + 4, 122, 44, 10, '#FFE4A0');
      for (let bx = wx + 14; bx < wx + 46; bx += 10) R(g, bx, 122, 3, 36, '#7A4526');
      R(g, wx - 4, 160, 60, 4, '#8D5524');
    }
    roof(g, 224, 42, 512, 68, 26, k => k);
    // Giàn mướp / bầu tre trên luống đất rêu & chum nước mưa bên trái sân
    E(g, 98, 306, 62, 14, 'rgba(20,30,14,0.28)');
    R(g, 38, 186, 120, 120, '#6B983C');
    for (let i = 0; i < 24; i++) E(g, 46 + hash(i * 5) * 104, 198 + hash(i * 11) * 96, 8, 4, i % 2 ? '#5E8A32' : '#7DAA48');
    for (const [px, py] of [[42, 188], [148, 188], [42, 294], [148, 294]]) { R(g, px, py, 8, 24, '#5E3822'); R(g, px + 2, py, 3, 24, '#9A633C'); }
    R(g, 34, 182, 130, 8, '#8D5524'); R(g, 34, 212, 130, 6, '#8D5524'); R(g, 34, 244, 130, 6, '#8D5524');
    foliage(g, 98, 206, 56, 30, LEAF, 51, 1.0);
    for (const [gx, gy] of [[68, 216], [108, 228], [134, 214]]) { E(g, gx, gy, 5, 11, '#A4D458'); R(g, gx - 2, gy - 6, 2, 6, '#DCF49C'); }
    // Chum nước mưa gốm nâu đặt trên bệ đá rêu
    E(g, 214, 228, 28, 9, '#7A7266'); E(g, 214, 225, 25, 7, '#A69E92');
    E(g, 214, 214, 22, 16, '#6E3E26'); E(g, 214, 210, 18, 10, '#8F5638'); E(g, 214, 206, 14, 7, '#4498BA'); R(g, 206, 204, 8, 2, '#A8E8F8');
    // Cây bóng mát bám đất vững chãi & bộ bàn trà gỗ bên phải sân
    drawGroundedTree(g, 850, 246, 112, 22, 68, 52, LEAF, 63, { multi: true, shadowW: 72, shadowH: 14 });
    E(g, 710, 294, 46, 10, 'rgba(26,14,10,0.28)');
    R(g, 668, 246, 84, 46, '#5A3424'); R(g, 672, 248, 76, 36, '#A96B3A'); R(g, 672, 248, 76, 4, '#DCA06A');
    // Ấm trà gốm + chén
    E(g, 704, 264, 9, 7, '#C4B6A4'); R(g, 701, 256, 6, 4, '#ECE4D8');
    E(g, 722, 268, 4, 3, '#FFF8E8'); E(g, 690, 270, 4, 3, '#FFF8E8');
    // 2 ghế đẩu gỗ
    for (const [sx, sy] of [[650, 258], [758, 258]]) { R(g, sx, sy, 18, 22, '#5A3424'); R(g, sx + 2, sy + 2, 14, 14, '#B87A48'); }
    // 2 mẹt tre phơi đồ khô dưới sân
    for (const [mx, my, col] of [[284, 326, '#E8BA4C'], [372, 348, '#D64C3A']]) {
      E(g, mx + 2, my + 4, 34, 19, 'rgba(26,14,10,0.24)');
      E(g, mx, my, 34, 19, '#9C6B38'); E(g, mx, my, 28, 15, '#D4A868'); E(g, mx, my, 20, 10, col);
      for (let i = 0; i < 8; i++) R(g, mx - 12 + hash(i * 11) * 24, my - 5 + hash(i * 7) * 10, 4, 2, '#FFF2C0');
    }
    // Hàng rào tre phía dưới chừa cổng giữa (world x=218..262) quay về Vườn
    fence(g, 16, 514, 15);
    fence(g, 524, 514, 15);
    for (const gx of [424, 524]) { R(g, gx, 476, 12, 42, '#6B4028'); R(g, gx + 2, 476, 6, 40, '#A86E42'); }
    return c;
  });
}
function bgLang(S) {
  return once('bgl3_' + S.rank, () => {
    const w = 640, c = mk2(w, H), g = c.g;
    g.drawImage(dither(w * 2, 260, ['#66B8E0', '#A4DAE4', '#E6F0CA', '#FFECB4']), 0, 0);
    for (const [x, y, s] of [[180, 52, 2.4], [600, 36, 1.8], [1040, 60, 2.6]]) cloud(g, x, y, s, '#FFFAEC', '#DCE8E0');
    B0(g, farHills('#9CB8B8', '#86AC9C', 'm'), -20, 10); B0(g, village(), -60, 64); B0(g, paddies(), -40, 112); B0(g, buffalo(1), 560, 118);
    // Bờ cỏ nâng & nền cỏ đường làng
    const G = mk(w * 2, 260); grass(G.g, w * 2, 260, 8); g.drawImage(G, 0, 300);
    R(g, 0, 294, w * 2, 14, '#446B28'); R(g, 0, 306, w * 2, 6, '#3B2D1E');
    // Hàng cây ven đường làng bám đất chặt với thân gỗ, ụ cỏ & bóng đổ (KHÔNG lơ lửng)
    for (let i = 0; i < 17; i++) {
      const tx = i * 80 + (i % 2 ? 12 : -4);
      drawGroundedTree(g, tx, 308, 280 + (i % 3) * 4, 10 + (i % 2) * 2, 42 + (i % 3) * 8, 22 + (i % 2) * 4, i % 3 === 0 ? LEAF2 : LEAF, i + 60, { shadowW: 32, shadowH: 6 });
    }
    cobble(g, 356, 372, 576, 80, 41);
    // Đá viền sân quán dọc mép cobble
    for (let x = 356; x < 932; x += 28) { R(g, x, 370, 24, 4, '#B6AFA0'); R(g, x, 450, 24, 4, '#7E766A'); }
    dirt(g, 0, 448, w * 2, 80, 12); dirt(g, 992, 340, 52, 120, 13);
    steppingStones(g, [[1012, 374, 11, 5], [1018, 404, 12, 5], [1014, 434, 11, 5], [220, 480, 12, 5], [268, 488, 11, 5], [1110, 482, 12, 5]]);
    fence(g, 940, 364, 3); fence(g, 1052, 364, 8);
    // Biển chỉ đường sang Chợ Quê (trái) & Đình Làng (phải) có bóng đổ chân cột
    E(g, 36, 457, 10, 4, 'rgba(24,18,14,0.32)');
    R(g, 32, 400, 6, 56, '#5A3424'); R(g, 34, 400, 2, 56, '#A06A44');
    PG(g, [[8, 408], [24, 396], [76, 396], [76, 420], [24, 420]], '#4A2C1D');
    PG(g, [[12, 408], [26, 398], [74, 398], [74, 418], [26, 418]], '#C68B59');
    g.save(); g.scale(2, 2); T5(g, 'CHỢ', 15, 201, '#FFF6E4', 5.5); g.restore();
    E(g, 1240, 457, 10, 4, 'rgba(24,18,14,0.32)');
    R(g, 1236, 400, 6, 56, '#5A3424'); R(g, 1238, 400, 2, 56, '#A06A44');
    PG(g, [[1272, 408], [1254, 396], [1196, 396], [1196, 420], [1254, 420]], '#4A2C1D');
    PG(g, [[1268, 408], [1252, 398], [1198, 398], [1198, 418], [1252, 418]], '#C68B59');
    g.save(); g.scale(2, 2); T5(g, 'ĐÌNH', 604, 201, '#FFF6E4', 5.5); g.restore();
    B0(g, shop({ open: 1, lit: 1, lv: S.rank }), 200, 34);
    return c;
  });
}

/* Đình Làng 16-bit (w=800 · 2× HD): Chợ Phiên trái · Tam Quan, Ao Bán Nguyệt & Cây Đa giữa · Trà Đá, Cờ Thế & Trò Dân Gian phải */
function bgDinh(S) {
  return once('bgdinh_v3_' + S.rank, () => {
    const w = 800, ww = w * 2, c = mk2(w, H), g = c.g;
    // 1. Bầu trời dịu & dãy đồi xa
    g.drawImage(dither(ww, 232, ['#64B2DC', '#A0D6E0', '#E4EEC4', '#FFE8AA']), 0, 0);
    for (const [x, y, s] of [[180, 40, 2.2], [680, 30, 1.9], [1180, 44, 2.4]]) cloud(g, x, y, s, '#FFF9EA', '#DCE8DC');
    B0(g, farHills('#98B4B4', '#82A696', 'd'), 40, 14);

    // 2. Triền đất cỏ xanh + Rặng cây đa dạng bám đất thật (KHÔNG LƠ LỬNG, không lặp tròn đều)
    R(g, 0, 184, ww, 50, '#3F6630');
    for (let x = 0; x <= ww; x += 48) E(g, x, 190 + Math.sin(x * .027) * 5, 38, 12, '#547D3B');
    for (let i = 0; i < 24; i++) {
      const k = hash(i * 17.3);
      const tx = i * 68 + (k - .5) * 28;
      const cy = 128 + (i % 3) * 14 + k * 10;
      const tw = 10 + (i % 3) * 3;
      const rx = 38 + (i % 4) * 10, ry = 26 + (i % 3) * 7;
      drawGroundedTree(g, tx, 224, cy, tw, rx, ry, i % 3 === 0 ? LEAF2 : LEAF, i + 91, { shadowW: 28, shadowH: 5 });
    }
    // Bụi cây ven chân tường phía sau có gốc bám vào bờ đất
    for (let i = 0; i < 32; i++) {
      const bx = i * 52 + (i % 2 ? 12 : -4);
      R(g, bx - 4, 206, 8, 16, '#3D2A1E');
      foliage(g, bx, 204, 28 + (i % 3) * 6, 13 + (i % 2) * 3, i % 2 ? LEAF2 : LEAF, i + 130, .92);
    }

    // Tường bao sân đình cổ rêu phong (y=214..262): mái ngói cổ, vôi tróc lộ gạch đỏ, vệt mưa & chân đá tảng
    R(g, 0, 212, ww, 4, '#561E14'); R(g, 0, 215, ww, 6, '#843424'); R(g, 0, 215, ww, 2, '#B6543A');
    for (let x = 0; x < ww; x += 24) { R(g, x, 215, 2, 6, '#4A1810'); if (hash(x * 3.1) > .72) R(g, x + 6, 215, 8, 4, '#4B7234'); }
    R(g, 0, 221, ww, 39, '#BEB094');
    for (let x = 0; x < ww; x += 44) {
      const k = hash(x * 1.7 + 11);
      R(g, x, 221, 2, 39, '#968770');
      if (k > .72) R(g, x + 4, 221, 10, 20, 'rgba(92,82,66,0.22)'); // vệt nước mưa loang
      if (k > .48) {
        R(g, x + 8, 230, 18, 12, '#8F4C34'); R(g, x + 10, 232, 14, 4, '#B56648'); R(g, x + 10, 238, 14, 3, '#A2563C');
      }
      if (hash(x + 9) > .38) { E(g, x + 24, 251, 11, 5.5, '#466F32'); R(g, x + 20, 249, 6, 2, '#6A9644'); }
    }
    R(g, 0, 252, ww, 10, '#6B6155'); R(g, 0, 252, ww, 2, '#9C9280');
    R(g, 0, 260, ww, 8, 'rgba(26,16,20,0.28)'); // bóng đổ chân tường xuống sân đình

    // 3. Sân Đình lát gạch đất nung đỏ ấm cổ kính (mạch rêu, gạch cũ sậm màu & bụi cỏ góc)
    R(g, 0, 260, ww, 280, '#783B24');
    for (let y = 0; y < 9; y++) for (let x = 0; x < 50; x++) {
      const k = hash(x * 11 + y * 29), px = x * 32, py = 264 + y * 30;
      const cl = k < .20 ? '#944D30' : k < .54 ? '#A65B3A' : k < .84 ? '#B66642' : '#C2734D';
      R(g, px, py, 30, 28, cl); R(g, px, py, 30, 2, '#D48A62'); R(g, px, py, 2, 28, '#C87C56'); R(g, px, py + 26, 30, 2, '#7F3F26');
      if (k > .86) { R(g, px + 3, py + 22, 10, 5, '#4D7634'); R(g, px + 5, py + 22, 5, 2, '#729D48'); }
      if (k < .09) L(g, px + 6, py + 8, px + 16, py + 19, '#6B341E', 1.2);
      if (k > .93) R(g, px + 12, py + 10, 3, 2, '#E8C268'); // lá vàng rơi
    }
    // Bụi cỏ nhỏ mọc sát chân tường bao phía Bắc
    for (let x = 18; x < ww; x += 66) { R(g, x, 258, 2, 6, '#48702C'); R(g, x + 4, 260, 2, 4, '#6A9642'); }
    // Rơm vàng phơi trên sân đình (có bóng đổ mềm)
    for (const [sx, sy, sw] of [[218, 336, 94], [320, 456, 96], [568, 326, 86], [830, 468, 92]]) {
      E(g, sx + 2, sy + 5, sw / 2 + 2, 14, 'rgba(34,16,14,0.22)');
      E(g, sx, sy, sw / 2, 15, '#CC9B28'); E(g, sx, sy - 2, sw * .44, 11, '#F2CA52');
      for (let i = -sw * .38; i < sw * .38; i += 10) L(g, sx + i, sy - 6, sx + i + 6, sy + 6, '#B88016', 2);
      R(g, sx - sw * .2, sy - 6, 10, 2, '#FFE888');
    }

    // ─── 4. KHU GIỮA: Cây Đa Bồn Gạch, Bảng Tin, Đình Tam Quan & Ao Bán Nguyệt Sâu 2.5D ───
    // Cây Đa Cổ Thụ bên trái Tam Quan (cx=436) bám chặt vào bồn gạch xây nổi trên sân
    E(g, 436, 296, 76, 24, 'rgba(34,16,32,.30)');
    E(g, 436, 292, 68, 21, '#6A271B'); E(g, 436, 289, 64, 18, '#A64C34');
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU;
      L(g, 436 + Math.cos(a) * 52, 289 + Math.sin(a) * 13, 436 + Math.cos(a) * 64, 289 + Math.sin(a) * 18, '#541E12', 2);
      if (i % 4 === 0) E(g, 436 + Math.cos(a) * 60, 290 + Math.sin(a) * 16, 4, 2.5, '#4A7638');
    }
    E(g, 436, 288, 52, 12, '#432C1D'); // đất bên trong bồn đa
    PG(g, [[402, 290], [412, 168], [454, 168], [470, 290], [488, 294], [384, 294]], '#4A3222');
    for (const rx of [396, 416, 436, 452, 464]) L(g, rx, 168, rx - 3, 289, rx === 416 ? '#7D583E' : '#5E3F2A', 3);
    foliage(g, 436, 94, 146, 70, LEAF, 12, 1.0); foliage(g, 326, 118, 82, 48, LEAF2, 18, .95); foliage(g, 542, 116, 82, 48, LEAF, 24, .95);
    // Rễ phụ rủ xuống tự nhiên chạm đất / bồn gạch (KHÔNG lơ lửng)
    for (const [rx, startY, endY] of [[346, 134, 274], [372, 146, 286], [500, 138, 282], [528, 126, 268]]) {
      CV(g, t => [rx + Math.sin(t * 4 + rx) * 3, startY + t * (endY - startY)], 10, '#5A3A28', 2.5);
    }

    // Ngôi Đình Làng cổ chính giữa + Cổng Tam Quan rêu phong mái cong (tham khảo ảnh tư liệu)
    R(g, 570, 264, 376, 12, 'rgba(26,14,18,0.28)'); // bóng đổ thềm đình
    R(g, 574, 116, 366, 152, '#C8B89A'); R(g, 574, 116, 366, 14, '#8E8474');
    for (let x = 582; x < 932; x += 28) if (hash(x * 2.1) > .65) R(g, x, 134, 14, 18, 'rgba(148,136,116,0.45)');
    PG(g, [[514, 132], [550, 82], [962, 82], [998, 132]], '#64211A');
    PG(g, [[530, 126], [562, 88], [950, 88], [982, 126]], '#9A3828');
    PG(g, [[576, 86], [604, 46], [908, 46], [936, 86]], '#64211A');
    PG(g, [[592, 82], [616, 52], [896, 52], [920, 82]], '#B54430');
    PG(g, [[514, 132], [526, 114], [544, 126]], '#D4AF37'); PG(g, [[998, 132], [986, 114], [968, 126]], '#D4AF37');
    R(g, 616, 42, 280, 6, '#5A4A3A'); R(g, 616, 42, 280, 2, '#9A8C74');
    for (const cx of [590, 672, 836, 914]) {
      R(g, cx - 10, 126, 20, 144, '#9E9484'); R(g, cx - 6, 126, 6, 144, '#C6BCAC'); R(g, cx + 4, 126, 6, 144, '#7E7468');
      R(g, cx - 14, 116, 28, 12, '#7A7064'); R(g, cx - 14, 260, 28, 10, '#8A8074');
    }
    R(g, 706, 152, 96, 116, '#2E1810');
    R(g, 714, 160, 80, 108, '#542E1E');
    E(g, 754, 186, 16, 10, 'rgba(255,204,108,0.18)'); // ánh nến hậu cung le lói
    R(g, 608, 260, 294, 12, '#B5A894'); R(g, 608, 260, 294, 2, '#DED4C2');
    // Trống Hội Sân Đình bên hiên phải cửa chính
    E(g, 774, 264, 24, 5, 'rgba(24,12,10,0.32)');
    R(g, 756, 218, 36, 24, '#7A3220'); R(g, 756, 218, 36, 4, '#B85438'); E(g, 756, 230, 8, 12, '#F2E4C8'); E(g, 792, 230, 8, 12, '#E0CAA4');
    L(g, 760, 242, 752, 262, '#4A2C1D', 4); L(g, 788, 242, 796, 262, '#4A2C1D', 4);
    // Bảng Tin Làng bên cột trái Đình
    E(g, 540, 262, 28, 5, 'rgba(24,12,10,0.28)');
    R(g, 520, 232, 6, 30, '#4A2C1D'); R(g, 554, 232, 6, 30, '#4A2C1D');
    R(g, 514, 174, 52, 58, '#5A3424'); R(g, 518, 178, 44, 48, '#F6EFE2'); R(g, 520, 182, 40, 8, '#B5352A');
    for (let ly = 196; ly <= 218; ly += 8) R(g, 524, ly, 32, 3, '#8D5524');

    // AO BÁN NGUYỆT 2.5D SÂU LÒNG NÂNG CẤP (giữ chuẩn tọa độ cx=1060, cy=420 khớp SHADER_STATE.pond & hitbox aodinh)
    drawAoBanNguyet(g, 1060, 420, 122, 58);

    // ─── 5. KHU TRÁI: Chợ Phiên Cổng Đình & Xe Đạp Hoa Tươi Hà Nội Cổ ───
    R(g, 36, 298, 192, 8, 'rgba(28,14,14,0.26)');
    R(g, 36, 212, 192, 86, '#C89B54');
    PG(g, [[22, 214], [46, 176], [220, 176], [244, 214]], '#A8762E');
    PG(g, [[34, 208], [52, 182], [214, 182], [232, 208]], '#D8A652');
    for (let rx = 44; rx < 224; rx += 16) L(g, rx, 182, rx - 8, 212, '#8F6224', 1);
    for (const px of [44, 218]) { R(g, px, 212, 8, 92, '#6B3F22'); R(g, px + 2, 212, 2, 92, '#A56C3E'); }
    R(g, 52, 260, 168, 44, '#8D5524'); R(g, 48, 252, 176, 10, '#C68B59'); R(g, 48, 252, 176, 2, '#ECC088');
    PG(g, [[60, 250], [76, 228], [92, 250]], '#F2D07A'); R(g, 60, 250, 32, 3, '#9A6824');
    for (const [tx, tc] of [[106, '#D63A2B'], [114, '#F4C542'], [122, '#3A8E42'], [130, '#38A3D1']]) { R(g, tx, 232, 3, 20, '#E8C884'); E(g, tx + 1, 230, 5, 5, tc); }
    E(g, 158, 248, 16, 8, '#F7BA3E'); E(g, 158, 246, 12, 5, '#FFF0A0');
    R(g, 188, 236, 16, 16, '#B5352A'); R(g, 188, 244, 16, 4, '#D4AF37');
    E(g, 21, 456, 10, 4, 'rgba(24,14,12,0.28)');
    R(g, 18, 398, 6, 56, '#5A3424'); PG(g, [[8, 408], [22, 396], [68, 396], [68, 420], [22, 420]], '#C68B59');
    g.save(); g.scale(2, 2); T5(g, 'LÀNG', 12, 201, '#FFF6E4', 5.2); g.restore();

    // XE ĐẠP HOA TƯƠI HÀ NỘI CỔ (bám đất x=258..356, y=200..308, tách gọn khỏi gốc Đa & Sạp!)
    drawFlowerBike(g, 304, 304);

    // ─── 6. KHU PHẢI: Cây Đa Nhỏ Bồn Gạch, Quán Trà Đá, Chiếu Cờ Solo & Sân Dân Gian ───
    drawGroundedTree(g, 1346, 286, 108, 24, 126, 56, LEAF2, 31, { planter: true, planterR: 48, planterRY: 16, multi: false, shadowW: 96, shadowH: 14 });
    // Quán Trà Đá Vỉa Hè (có bóng đổ chân bàn ghế)
    E(g, 1213, 308, 48, 7, 'rgba(28,14,14,0.26)');
    R(g, 1170, 266, 86, 40, '#8D5524'); R(g, 1166, 258, 94, 10, '#D9A86C'); R(g, 1166, 258, 94, 2, '#F2CE96');
    R(g, 1184, 242, 16, 16, '#E8DCC4'); R(g, 1216, 248, 12, 10, '#BFE8EE'); R(g, 1218, 250, 4, 6, '#FFFFFF');
    for (const [sx, sy] of [[1174, 316], [1234, 316]]) { R(g, sx, sy, 20, 10, '#38A3D1'); R(g, sx, sy, 20, 2, '#8AD8F0'); R(g, sx + 2, sy + 10, 16, 12, '#2B6E94'); }
    // Chiếu Cói & Bàn Cờ Solo
    R(g, 1304, 272, 120, 62, 'rgba(28,14,14,0.20)');
    R(g, 1306, 268, 116, 62, '#D9C078'); R(g, 1312, 274, 104, 50, '#ECDA9C');
    R(g, 1338, 280, 52, 38, '#8D5524'); R(g, 1342, 284, 44, 30, '#F2D8A0');
    for (let gx = 1348; gx <= 1380; gx += 8) L(g, gx, 284, gx, 314, '#5A3424', 1);
    for (let gy = 290; gy <= 310; gy += 6) L(g, 1342, gy, 1386, gy, '#5A3424', 1);
    E(g, 1354, 294, 3, 3, '#C0392B'); E(g, 1372, 304, 3, 3, '#222222');
    // Sân Trò Dân Gian: Bàn Ô Ăn Quan + Giàn Treo Đập Niêu Đất có chân cột bám gạch
    R(g, 1450, 344, 96, 46, '#FFF6E4'); R(g, 1454, 348, 88, 38, '#B86E46');
    for (let ox = 1472; ox <= 1528; ox += 14) L(g, ox, 348, ox, 386, '#FFF6E4', 2);
    L(g, 1454, 367, 1542, 367, '#FFF6E4', 2);
    E(g, 1468, 286, 8, 3, 'rgba(26,12,10,0.32)'); E(g, 1554, 286, 8, 3, 'rgba(26,12,10,0.32)');
    L(g, 1468, 284, 1488, 180, '#8D5524', 5); L(g, 1554, 284, 1534, 180, '#8D5524', 5); L(g, 1476, 184, 1546, 184, '#6B3F22', 5);
    L(g, 1510, 186, 1510, 212, '#E8DCC4', 2); E(g, 1510, 222, 12, 11, '#A5543A'); E(g, 1506, 218, 4, 4, '#D98E64');
    return c;
  });
}

const marketCat = () => spr2('mcat2', 18, 16, g => {
  E(g, 18, 20, 8, 8, '#E89238'); E(g, 18, 10, 7, 6, '#F2A84C');
  PG(g, [[12, 8], [14, 2], [18, 6]], '#E89238'); PG(g, [[24, 8], [22, 2], [18, 6]], '#E89238');
  R(g, 16, 10, 2, 2, C.ink); R(g, 20, 10, 2, 2, C.ink); R(g, 16, 22, 4, 6, '#FFF6E4');
  CV(g, t => [24 + Math.sin(t * 2.4) * 6, 24 - t * 12], 8, '#D97B24', 4);
}, 'sel');

/* Chợ Quê 16-bit (2× HD) */
function bgCho(open) {
  return once('bgc3_' + open, () => {
    const c = mk2(W, H), g = c.g, ww = W * 2;
    g.drawImage(dither(ww, 240, ['#66B6DC', '#A4DAE4', '#ECEFCA', '#FFEAB2']), 0, 0);
    for (const [x, y, s] of [[136, 44, 2.2], [476, 32, 1.8], [812, 52, 2.3]]) cloud(g, x, y, s, '#FFFAEC', '#DCE8E0');
    B0(g, farHills('#9CB8B8', '#86AC9C', 'c'), -10, 4);
    // Bờ cỏ & rặng cây bám đất sau nhà lồng chợ (KHÔNG lơ lửng)
    R(g, 0, 204, ww, 26, '#436A28'); R(g, 0, 222, ww, 6, '#3B2C1E');
    for (let i = 0; i < 14; i++) {
      const tx = i * 76 + (i % 2 ? 10 : -4);
      drawGroundedTree(g, tx, 224, 174 + (i % 3) * 8, 10, 46 + (i % 3) * 6, 26 + (i % 2) * 5, i % 3 === 0 ? LEAF2 : LEAF, i + 70, { shadowW: 30, shadowH: 5 });
    }

    // Nhà lồng chợ quê tường vàng, mái ngói & tháp đồng hồ
    R(g, 290, 220, 380, 10, 'rgba(26,18,16,0.28)'); // bóng đổ chân nhà lồng
    R(g, 292, 108, 376, 116, '#F2D282'); R(g, 292, 108, 376, 12, '#D4AE5E'); R(g, 292, 212, 376, 12, '#B88A48');
    for (let x = 316; x < 652; x += 56) if (x < 420 || x > 520) {
      R(g, x, 136, 32, 56, '#5A3424'); R(g, x + 4, 140, 24, 48, open ? '#D99448' : '#3E2A26');
    }
    R(g, 424, 44, 112, 180, '#F7DC94'); R(g, 428, 48, 104, 172, '#FCE5A6');
    E(g, 480, 164, 32, 32, '#4A2C1D'); R(g, 448, 164, 64, 60, '#4A2C1D');
    E(g, 480, 168, 26, 26, open ? '#E9A04A' : '#332226'); R(g, 454, 168, 52, 56, open ? '#E9A04A' : '#332226');
    E(g, 480, 88, 16, 16, '#5A3424'); E(g, 480, 88, 12, 12, '#FFF6E4'); R(g, 480, 80, 2, 10, C.ink); R(g, 480, 88, 8, 2, C.ink);
    R(g, 478, 8, 4, 32, '#5A3424'); PG(g, [[482, 8], [508, 14], [482, 22]], '#C0392B'); R(g, 490, 14, 4, 4, '#F4D35E');
    roof(g, 272, 116, 416, 48, 32, k => k);
    R(g, 420, 112, 120, 26, '#9C2A20'); R(g, 422, 114, 116, 22, '#B5382A');
    g.save(); g.scale(2, 2); T5(g, 'CHỢ QUÊ', 220, 59, '#FFE9A8', 6); g.restore();

    // Sân chợ lát đá cuội xen rêu & mép đường đất có đá bước dạo
    cobble(g, 0, 224, ww, 224, 49);
    const G = mk(ww, 112); grass(G.g, ww, 112, 14); g.drawImage(G, 0, 428);
    dirt(g, 0, 440, ww, 88, 15);
    steppingStones(g, [[120, 466, 12, 5], [248, 474, 11, 5], [476, 468, 13, 5], [712, 472, 12, 5], [848, 468, 11, 5]]);
    fence(g, 24, 524, 6); fence(g, 720, 524, 6);

    E(g, 916, 456, 10, 4, 'rgba(24,14,12,0.28)');
    R(g, 912, 400, 6, 56, '#5A3424'); R(g, 914, 400, 2, 56, '#A06A44');
    PG(g, [[868, 396], [924, 396], [940, 408], [924, 420], [868, 420]], '#4A2C1D');
    PG(g, [[870, 398], [922, 398], [936, 408], [922, 418], [870, 418]], '#C68B59');
    g.save(); g.scale(2, 2); T5(g, 'LÀNG', 438, 201, '#FFF6E4', 5.5); g.restore();

    // Sạp Rau & Trứng (giàn hoa giấy có gốc thân leo bám chậu đất bên sạp)
    R(g, 40, 318, 320, 10, 'rgba(28,18,14,0.28)');
    for (const x of [48, 340]) { R(g, x, 144, 12, 168, '#6B3F22'); R(g, x + 2, 144, 4, 168, '#A5672F'); }
    // Thân hoa giấy leo lên mái sạp từ chậu đất
    L(g, 34, 294, 54, 126, '#5A3A28', 5); L(g, 54, 126, 112, 110, '#5A3A28', 3);
    R(g, 36, 132, 324, 44, '#C0392B'); for (let x = 44; x < 352; x += 36) R(g, x, 132, 18, 44, '#FFF4E0'); R(g, 36, 172, 324, 8, '#7B1E1A');
    foliage(g, 92, 104, 84, 44, LEAF, 81, .9); foliage(g, 184, 112, 60, 32, LEAF, 82, .8);
    foliage(g, 96, 112, 76, 40, ['#8A1C4A', '#C82E68', '#E8548A', '#FF8EB6', '#FFC4D8'], 83, .95);
    foliage(g, 180, 124, 48, 28, ['#C82E68', '#E8548A', '#FF8EB6', '#FFC4D8'], 84, .85);
    R(g, 44, 256, 312, 68, '#8D5524'); R(g, 44, 248, 312, 12, '#C68B59'); R(g, 44, 248, 312, 2, '#F0C890'); R(g, 52, 268, 296, 44, '#6B3F22');
    if (open) {
      for (const [bx, c1, c2] of [[88, '#3A8E42', '#7CC45A'], [152, '#2C6B35', '#A0D05E'], [216, '#D63A2B', '#FF8A70'], [284, '#D9B277', '#FFF4E0']]) {
        E(g, bx, 250, 26, 12, '#A5672F'); E(g, bx, 248, 22, 9, '#D9A860');
        for (let k = 0; k < 5; k++) E(g, bx - 12 + k * 6, 246 - (k % 2) * 2, 6, 4.4, k % 2 ? c2 : c1);
      }
      E(g, 32, 308, 22, 16, '#A5672F'); E(g, 32, 300, 18, 8, '#6B3F22');
      for (const [sx, sy] of [[22, 294], [32, 288], [42, 296]]) PG(g, [[sx, sy - 8], [sx + 6, sy], [sx, sy + 6], [sx - 6, sy]], '#FF8EB6');
    } else { R(g, 48, 244, 304, 24, '#8A7A68'); R(g, 48, 244, 304, 4, '#A8967E'); }

    // Sạp Thịt & Gia vị
    R(g, 600, 318, 320, 10, 'rgba(28,18,14,0.28)');
    for (const x of [608, 900]) { R(g, x, 144, 12, 168, '#6B3F22'); R(g, x + 2, 144, 4, 168, '#A5672F'); }
    R(g, 596, 132, 324, 44, '#2F7A3A'); for (let x = 604; x < 912; x += 36) R(g, x, 132, 18, 44, '#FFF4E0'); R(g, 596, 172, 324, 8, '#1E4D2B');
    R(g, 604, 256, 312, 68, '#8D5524'); R(g, 604, 248, 312, 12, '#C68B59'); R(g, 604, 248, 312, 2, '#F0C890'); R(g, 612, 268, 296, 44, '#6B3F22');
    if (open) {
      E(g, 672, 248, 32, 10, '#D9B277'); E(g, 672, 246, 28, 8, '#E8C894');
      E(g, 664, 244, 14, 7, '#E87470'); R(g, 654, 240, 20, 3, '#FFF2E0'); E(g, 692, 244, 10, 6, '#C84846');
      for (const [jx, jc] of [[744, '#8A421E'], [764, '#A55428'], [788, '#D63A2B'], [808, '#F4C542']]) {
        R(g, jx, 228, 12, 20, jc); R(g, jx + 2, 224, 8, 4, '#F6EFE2'); R(g, jx + 2, 234, 8, 6, '#F6EFE2');
      }
      E(g, 868, 250, 26, 12, '#A5672F'); E(g, 868, 248, 22, 8, '#E8C850');
    } else { R(g, 608, 244, 304, 24, '#8A7A68'); R(g, 608, 244, 304, 4, '#A8967E'); }

    // Dây đèn lồng
    CV(g, t => [48 + t * 864, 136 + Math.sin(t * Math.PI) * 28], 32, '#5A3424', 2);
    for (const [lx, lc] of [[112, '#D63A2B'], [240, '#F4C542'], [368, '#2E9EB8'], [480, '#E87A30'], [592, '#D63A2B'], [720, '#F4C542'], [848, '#2E9EB8']]) {
      const ly = 144 + Math.sin((lx - 48) / 864 * Math.PI) * 28;
      R(g, lx, ly, 2, 8, '#5A3424'); E(g, lx, ly + 14, 8, 8, lc); E(g, lx - 2, ly + 12, 3, 4, '#FFF8EE'); R(g, lx - 4, ly + 6, 10, 2, '#F4D35E'); R(g, lx - 4, ly + 22, 10, 2, '#F4D35E');
    }
    return c;
  });
}

/* danh sách vật tương tác của từng bản đồ */
const MAPS = {
  quan: {
    w: 960,
    solids: S => {
      const s = [
        [0, 0, 960, 66], [0, 66, 6, 204], [954, 66, 6, 204],
        [0, 252, 194, 18], [234, 252, 726, 18],
        [72, 60, 76, 26], [172, 60, 46, 26], [236, 60, 56, 34], [312, 60, 66, 26],
        [464, 66, 6, 82], [464, 202, 6, 52],
        [626, 66, 6, 82], [626, 202, 6, 52],
        [788, 66, 6, 82], [788, 202, 6, 52],
        ...TABLES.filter(t => t.lv <= S.lv).map(t => [t.x - 21, t.y - 3, 42, 16])
      ];
      if (S.lv < 15) s.push([464, 66, 166, 188]);
      if (S.lv < 30) s.push([626, 66, 166, 188]);
      if (S.lv < 50) s.push([788, 66, 172, 188]);
      return s;
    },
    objs: S => {
      const artObjs = Object.keys(DECOR).filter(k => DECOR[k].artKey && S.decor.includes(k) && (!DECOR[k].roomLv || S.lv >= DECOR[k].roomLv)).map(k => {
        const D = DECOR[k];
        return { id: 'art_' + k, r: [D.at[0] - 14, D.at[1] - 34, 28, 36], at: [D.at[0], 78], n: `Ngắm ${D.n}`, act: () => UI.art(assetUrl(D.img), D.n, D.d) };
      });
      return [
        { id: 'vuon', r: [18, 22, 38, 44], at: [38, 74], n: 'Ra vườn', act: () => go('vuon', 57, 82) },
        { id: 'lang', r: [194, 244, 40, 26], at: [214, 256], n: 'Ra đường làng', act: () => go('lang', 318, 212) },
        { id: 'dientho', r: [396, 18, 60, 52], at: [426, 74], n: 'Vào Điện thờ', act: () => go('dientho', 240, 240) },
        { id: 'stove0', r: [72, 40, 32, 46], at: [STOVE_X, 97], n: stoveName(0), act: () => useStove(0) },
        { id: 'stove1', r: [114, 40, 32, 46], at: [STOVE_X + 42, 97], n: stoveName(1), act: () => useStove(1) },
        { id: 'kho', r: [172, 36, 46, 50], at: [195, 97], n: 'Kho bếp', act: () => UI.open('kho') },
        { id: 'me', r: [236, 50, 56, 46], at: [264, 108], n: 'Nói chuyện với Mẹ', act: talkMe },
        { id: 'so', r: [312, 18, 66, 46], at: [345, 98], n: 'Góc Văn hóa', act: () => UI.open('so') },
        ...artObjs,
        ...(S.decor.includes('tranh_lieuhanh') ? [{ id: 'tranh_lh', r: [368, 22, 32, 42], at: [384, 80], n: 'Ngắm Tranh Mẫu Liễu Hạnh', act: () => UI.art('lieuhanh') }] : []),
        ...(S.lv >= 50 && S.decor.includes('tranh_tamtoa') ? [{ id: 'tranh_tt', r: [856, 18, 64, 44], at: [888, 86], n: 'Ngắm Tam Tòa Thánh Mẫu Khảm Xà Cừ', act: () => UI.art('tamtoa') }] : []),
        ...(S.lv < 15 ? [{ id: 'room1', r: [464, 66, 162, 186], at: [452, 174], n: 'Phòng Cơm Gia Đình (Mở ở Lv.15)', act: () => UI.toast('Đạt Cấp 15 để dọn dẹp và mở Phòng Cơm Gia Đình (+2 bàn).') }] : []),
        ...(S.lv < 30 ? [{ id: 'room2', r: [626, 66, 162, 186], at: [614, 174], n: 'Phòng Trà & Tiệc Nhỏ (Mở ở Lv.30)', act: () => UI.toast('Đạt Cấp 30 để dọn dẹp và mở Phòng Trà & Tiệc Nhỏ (+2 bàn).') }] : []),
        ...(S.lv < 50 ? [{ id: 'room3', r: [788, 66, 166, 186], at: [776, 174], n: 'Phòng VIP Di Sản (Mở ở Lv.50)', act: () => UI.toast('Đạt Cấp 50 để mở Phòng VIP Di Sản (+2 bàn VIP).') }] : []),
        ...DUST.map((d, i) => S.dust[i] && { id: 'dust', r: [d[0] - 14, d[1] - 12, 28, 20], at: [d[0] - 14, d[1] + 4], n: 'Quét dọn', act: () => sweep(i) }).filter(Boolean)
      ];
    }
  },
  dientho: {
    w: 480,
    solids: [[0, 0, 480, 100], [30, 100, 80, 40], [110, 104, 260, 40], [370, 100, 80, 40], [32, 184, 100, 34], [348, 184, 100, 34], [142, 212, 26, 22], [312, 212, 26, 22], [0, 100, 22, 170], [458, 100, 22, 170], [0, 252, 214, 18], [266, 252, 214, 18]],
    objs: () => [
      { id: 'quan', r: [214, 244, 52, 26], at: [240, 256], n: 'Về quán ăn', act: () => go('quan', 426, 86) },
      { id: 'huong', r: [196, 94, 88, 52], at: [240, 160], n: 'Thắp hương', act: pray },
      { id: 'tuphu', r: [204, 18, 72, 80], at: [240, 160], n: 'Chiêm ngưỡng Tranh Tứ Phủ Công Đồng', act: () => UI.art('assets/shrine/tuphu.png', 'Tranh Tứ Phủ Công Đồng', 'Bức tranh thờ trung tâm hội tụ Ngọc Hoàng, Tam Tòa Thánh Mẫu cùng các hàng Quan, Chầu, Ông Hoàng, Cô, Cậu trong tín ngưỡng Việt.') },
      { id: 'ban_trai', r: [32, 100, 76, 40], at: [70, 152], n: 'Ban Mẫu Thượng Ngàn', act: pray },
      { id: 'ban_phai', r: [372, 100, 76, 40], at: [410, 152], n: 'Ban Trần Triều Hưng Đạo Đại Vương', act: pray },
      { id: 'hom', r: [404, 166, 28, 34], at: [416, 176], n: 'Hòm công đức', act: () => UI.open('dien') },
      { id: 'ban_le_l', r: [32, 182, 100, 36], at: [82, 176], n: 'Bàn bày lễ & trang trí trái', act: () => UI.toast('Bàn bày lễ thanh tịnh — sẵn sàng đặt đồ trang trí Điện thờ.') },
      { id: 'ban_le_r', r: [348, 182, 54, 36], at: [374, 176], n: 'Bàn bày lễ & trang trí phải', act: () => UI.toast('Bàn trà lễ — sẵn sàng đặt đồ trang trí Điện thờ.') },
      { id: 'tranh_l', r: [42, 16, 64, 76], at: [70, 152], n: 'Ngắm Tranh Mẫu Thượng Ngàn', act: () => { UI.art('assets/shrine/thuongngan.png', 'Tranh Mẫu Thượng Ngàn', 'Mẫu Đệ Nhị Thượng Ngàn cai quản miền rừng núi (Nhạc phủ), khoác áo xanh lá đại ngàn giữa hoa trắng và cung văn đàn nguyệt.'); if (!S.codex.includes('nhac')) learn('nhac'); } },
      { id: 'tranh_r', r: [374, 16, 64, 76], at: [410, 152], n: 'Ngắm Tranh Trần Triều Hưng Đạo Đại Vương', act: () => { UI.art('assets/shrine/trantrieu.png', 'Ban Trần Triều Hưng Đạo Đại Vương', 'Đức Thánh Trần — Quốc Công Tiết Chế Hưng Đạo Đại Vương Trần Quốc Tuấn cùng Nhị Vị Vương Cô, bậc anh hùng dân tộc hộ quốc an dân trong tín ngưỡng Trần Triều.'); } }
    ]
  },
  vuon: {
    w: 760,
    solids: S => {
      const base = [
        [0, 0, 760, 42], [8, 30, 32, 38], [40, 30, 34, 34], [74, 30, 30, 38],
        [150, 48, 52, 26], [276, 44, 36, 30], [348, 38, 114, 44],
        [332, 78, 8, 32], [332, 144, 8, 22], [332, 158, 138, 10], [462, 78, 14, 90],
        [372, 180, 98, 76], [84, 254, 276, 14],
        ...PLOTS.map(p => [p.x - 15, p.y - 11, 30, 22]),
        [504, 26, 26, 44], [574, 26, 26, 44], [530, 24, 44, 24], [472, 254, 288, 14],
        ...FRUIT_SPOTS.flatMap((p, i) => (S && S.farm && S.farm.trees && S.farm.trees[i]) ? [[p.x - 7, p.y - 2, 14, 10]] : []),
        [632, 62, 116, 90], [632, 166, 116, 90]
      ];
      if (!(S && S.farm && S.farm.orchard)) base.push([472, 40, 288, 230]);
      else if (!(S && S.farm && S.farm.barn)) base.push([618, 40, 142, 230]);
      return base;
    },
    objs: S => {
      const o = S && S.farm && S.farm.orchard, b = S && S.farm && S.farm.barn;
      const list = [
        { id: 'quan', r: [38, 30, 38, 40], at: [57, 72], n: 'Vào bếp', act: () => go('quan', 34, 82) },
        { id: 'lang', r: [0, 220, 22, 34], at: [8, 238], n: 'Ra đường làng', act: () => go('lang', 508, 206) },
        { id: 'tre', r: [88, 18, 48, 58], at: [114, 88], n: 'Ghé khóm tre', act: () => learn('nhac', 'Gió qua khóm tre nghe như tiếng sáo.') },
        { id: 'doghouse', r: [150, 46, 54, 34], at: [178, 86], n: 'Nhà Cậu Vàng & bát xương', act: petDog },
        { id: 'gieng', r: [274, 30, 40, 48], at: [294, 84], n: 'Giếng nước', act: () => { UI.toast('Nước giếng mát lạnh.'); Snd.sfx('water'); } },
        { id: 'coop', r: [342, 38, 118, 68], at: [350, 112], n: chickenFeedLabel(), act: feedChickens },
        { id: 'ao', r: [372, 178, 100, 80], at: [358, 214], n: 'Ngắm ao sen', act: () => learn('thoai', 'Mặt nước lăn tăn, mùi sen thoảng qua.') },
        ...PLOTS.map((p, i) => S.plotOwned[i]
          ? { id: 'plot', pi: i, r: [p.x - 16, p.y - 14, 32, 30], at: [p.x, p.y + 18], n: plotName(i), act: () => usePlot(i) }
          : { id: 'buyplot', pi: i, r: [p.x - 16, p.y - 14, 32, 30], at: [p.x, p.y + 18], n: 'Mua ô đất (' + plotBuyCost() + ' xu)', act: () => UI.buyPlot(i) })
      ];
      if (!o) {
        list.push({ id: 'unlock_orchard', r: [462, 146, 32, 56], at: [456, 176], n: `Mở Vườn Cây Ăn Quả (${FARM_ZONES.orchard.cost} xu · Lv.${FARM_ZONES.orchard.lv})`, act: () => UI.unlockZone('orchard') });
      } else {
        FRUIT_SPOTS.forEach((sp, i) => {
          list.push({ id: 'fruit' + i, r: [sp.x - 18, sp.y - 26, 36, 42], at: [sp.x, sp.y + 18], n: fruitSpotLabel(i), act: () => useFruitSpot(i) });
        });
        list.push({ id: 'hangxom', r: [526, 28, 52, 50], at: [552, 68], n: neighborGateLabel(), act: () => go('hangxom', 240, 242) });
        if (!b) {
          list.push({ id: 'unlock_barn', r: [608, 146, 32, 56], at: [600, 176], n: `Mở Chuồng Heo & Bò (${FARM_ZONES.barn.cost} xu · Lv.${FARM_ZONES.barn.lv})`, act: () => UI.unlockZone('barn') });
        } else {
          list.push({ id: 'pig_pen', r: [630, 58, 120, 94], at: [618, 110], n: livestockLabel('pig'), act: () => UI.livestockPanel('pig') });
          list.push({ id: 'cow_pen', r: [630, 164, 120, 92], at: [618, 206], n: livestockLabel('cow'), act: () => UI.livestockPanel('cow') });
        }
      }
      return list;
    }
  },
  hangxom: {
    w: 480,
    solids: [
      [0, 0, 480, 98],
      [0, 98, 16, 172], [464, 98, 16, 172],
      [16, 250, 198, 20], [266, 250, 198, 20],
      [16, 98, 66, 56], [96, 98, 20, 16],
      [330, 120, 52, 32], [404, 98, 42, 34]
    ],
    objs: () => [
      { id: 'vuon', r: [214, 240, 52, 30], at: [240, 244], n: 'Về Vườn Cây Ăn Quả', act: () => go('vuon', 552, 76) },
      { id: 'nb_host', r: [212, 92, 56, 56], at: [240, 146], n: neighborHostLabel(), act: () => UI.neighborYard() },
      { id: 'nb_tea', r: [324, 114, 62, 42], at: [314, 142], n: 'Bàn trà sân hàng xóm', act: () => UI.neighborYard() },
      { id: 'nb_gian', r: [18, 86, 66, 70], at: [92, 134], n: 'Ngắm giàn bầu & chum nước', act: () => { UI.toast('Giàn bầu xanh mát, chum nước mưa đầy ắp bên hiên nhà hàng xóm.', 'leaf'); Snd.sfx('water'); } }
    ]
  },
  lang: {
    w: 640, solids: [[0, 0, 640, 186], [0, 186, 204, 6], [0, 264, 640, 6], [524, 170, 116, 14], [468, 170, 30, 14], [56, 180, 70, 22]],
    objs: () => [
      { id: 'cho', r: [0, 212, 26, 52], at: [10, 238], n: 'Sang Chợ Quê', act: () => go('cho', 456, 236) },
      { id: 'quan', r: [290, 140, 56, 60], at: [318, 198], n: 'Vào quán', act: () => go('quan', 214, 238) },
      { id: 'vuon', r: [496, 160, 28, 34], at: [509, 188], n: 'Ra vườn', act: () => go('vuon', 24, 238) },
      { id: 'dinh', r: [612, 212, 28, 52], at: [626, 238], n: 'Sang Đình Làng', act: () => go('dinh', 28, 228) },
      { id: 'da', r: [40, 60, 110, 142], at: [92, 212], n: 'Ngồi nghỉ dưới cây đa', act: () => learn('thien', 'Nắng lọt qua tán đa, mây trôi chậm rãi.') }
    ]
  },
  cho: {
    w: 480, solids: [[0, 0, 480, 118], [0, 118, 6, 152], [474, 118, 6, 94], [0, 264, 480, 6], [22, 118, 156, 46], [302, 118, 156, 46]],
    objs: () => [
      { id: 'lang', r: [452, 212, 28, 54], at: [466, 236], n: 'Về đường làng', act: () => go('lang', 24, 238) },
      { id: 'sap_rau', r: [22, 92, 156, 76], at: [100, 174], n: 'Sạp Rau & Trứng (Cô Hoa)', act: () => UI.openMarket('rau') },
      { id: 'sap_thit', r: [302, 92, 156, 76], at: [380, 174], n: 'Sạp Thịt & Gia vị (Bác Hưng)', act: () => UI.openMarket('thit') },
      { id: 'cat', r: [176, 148, 22, 20], at: [186, 174], n: 'Vuốt ve Mèo Vàng', act: () => { Snd.sfx('heart'); UI.toast('Meo~ Mèo Vàng quấn chân bên sạp rau.', 'heart'); } }
    ]
  },
  dinh: {
    w: 800,
    solids: [
      [0, 0, 800, 134],
      [0, 134, 4, 70], [792, 134, 8, 136], [0, 264, 800, 8],
      [130, 128, 46, 28], [186, 134, 64, 22], [460, 174, 140, 74], [580, 134, 50, 24], [652, 136, 58, 26]
    ],
    objs: () => [
      { id: 'lang', r: [0, 206, 26, 56], at: [14, 234], n: 'Về Đường Làng', act: () => go('lang', 612, 238) },
      { id: 'chophien', r: [16, 90, 104, 66], at: [68, 160], n: 'Chợ Phiên Cổng Đình (Bà Tám)', act: () => UI.open('dinhshop') },
      { id: 'xehoa', r: [128, 102, 50, 56], at: [152, 164], n: 'Chụp ảnh kỷ niệm bên Xe Hoa Tươi', act: () => UI.open('photobooth') },
      { id: 'bantin', r: [254, 84, 34, 44], at: [270, 148], n: 'Xem Bảng Tin Làng', act: () => UI.open('bantin') },
      { id: 'dinhtrong', r: [350, 62, 66, 74], at: [385, 140], n: 'Đánh Trống Đình & Chuyện Làng', act: ringVillageDrum },
      { id: 'aodinh', r: [462, 174, 136, 72], at: [452, 206], n: 'Ngắm Ao Bán Nguyệt Đình Làng', act: () => learn('dinhlang', 'Nước ao đình sâu trong phẳng lặng, soi bóng mái ngói rêu phong.') },
      { id: 'trada', r: [578, 116, 56, 46], at: [606, 164], n: 'Quán Trà Đá Gốc Đa (5 xu)', act: drinkIcedTea },
      { id: 'chieuco', r: [648, 122, 68, 44], at: [682, 168], n: 'Đấu Cờ Solo với Cụ Lợi (Tướng · Vua · Vây)', act: () => UI.open('chieuco') },
      { id: 'sandangian', r: [722, 140, 62, 64], at: [752, 202], n: 'Sân Trò Dân Gian (Ô Ăn Quan · Đập Niêu)', act: () => UI.open('dangian') }
    ]
  }
};
