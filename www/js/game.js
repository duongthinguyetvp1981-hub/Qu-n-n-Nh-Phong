/* game.js — trạng thái, mô phỏng, điều khiển và vòng vẽ */
const $ = s => document.querySelector(s), SAVE = 'qanp_v4';
/* Nhịp ngày cố định: 30 phút ca Sáng (06:00–14:00) + 30 phút ca Chiều/Tối (14:00–22:00) */
const DAY_START = 360;      // 06:00
const LUNCH_END = 840;      // 14:00 — nghỉ bếp ăn, chuyển sang chiều chuẩn bị nguyên liệu
const EVENING_START = 1080; // 18:00 — mở cửa đón khách lễ tối (chỉ lễ, không ăn)
const EVENING_END = 1290;   // 21:30 — ngưng đón khách lễ mới
const DAY_END = 1320;       // 22:00 — kết thúc ngày
const MIN_PER_SEC = 480 / 1800; // 8 giờ game (480 phút) = đúng 30 phút thực (1800 giây)
const freshMarket = () => { const m = {}; for (const k in MARKET) m[k] = { q: MARKET[k].max, at: 0 }; return m; };
const freshInv = () => { const inv = {}; for (const k in ITEMS) inv[k] = 0; inv.raumuong = 6; inv.caixanh = 6; inv.trung = 4; inv.thit = 2; inv.giavi = 2; return inv; };
const freshStaff = () => { const o = {}; for (const k in STAFF) o[k] = 0; return o; };
const staffActive = k => (S.staff[k] || 0) > 0 && (S.staffDays[k] || 0) > 0;
const freshFarm = () => ({ feeds: 0, feedCd: 0, pendingEggs: [], eggs: [{ id: 1, x: 388, y: 122 }], nextEggId: 2, dogPetCd: 0, dogGifts: 0, seeds: {}, orchard: false, barn: false, trees: [null, null, null], buoiFundDay: 0, pig: { owned: 0, fed: 0, ready: 0, left: LIVESTOCK.pig.maxH }, cow: { owned: 0, fed: 0, ready: 0, left: LIVESTOCK.cow.maxH }, neighbor: null, neighborCountDay: 0, neighborGiftPending: null, neighborCd: 25, neighborTradeDay: 0 });
const freshOwnedPlots = (n = 6) => Array.from({ length: 15 }, (_, i) => i < n ? 1 : 0);
const freshDinh = () => ({ teaBoostT: 0, teaDay: 0, gamesDay: 0, gamesWonToday: 0, candyUsed: {}, incenseDay: 0, photoDay: 0, photos: 0, teaHint: '' });
const freshPouch = () => ({ keoduong: 0, tohe: 0, huongtram: 0 });
const fresh = () => ({ v: 4, coins: 100, day: 1, min: DAY_START, rank: 1, lv: 1, xp: 0, rep: REP_INIT, repLocked: false, prayRepDay: 0, tut: 0, crafted: Object.keys(DISH).filter(k => DISH[k].start), clues: {}, qClaim: [], qDoneNotified: [], hqClaim: [], hqDoneNotified: [], qRep: null, qRepN: 0, open: false, fund: 0, inv: freshInv(), market: freshMarket(), star: {}, staff: freshStaff(), staffDays: freshStaff(), decor: [], eq: { floor: '', stove: '', outfitP: '', outfitM: '', hat: '' }, pouch: freshPouch(), dinh: freshDinh(), plotOwned: freshOwnedPlots(6), plots: Array.from({ length: 15 }, () => null), farm: freshFarm(), heart: {}, codex: [], dust: [1, 1, 1], shrine: 0, locDay: 0, guestDay: 0, st: { me: 0, plant: 0, water: 0, opened: 0, served: 0, loc: 0, h_cachua: 0, c_chekho: 0, perfect: 0, bill: 0, marketBuy: 0, harvest: 0, lure: 0, rightFlav: 0, craft: 0, eggs: 0, pray: 0, dogPet: 0, groupSrv: 0 }, today: { served: 0, xu: 0, sad: 0 } });
const TUT_STEPS = [
  { t: 'Dùng WASD hoặc bấm chuột đi quanh quán, quét sạch 3 góc bụi nhé.', ok: s => s.dust.every(x => !x), at: ['quan', 'dust'] },
  { t: 'Ra cửa trên-trái thăm Vườn, gieo rồi tưới ít nhất 1 luống rau.', ok: s => s.st.water >= 1, at: ['vuon', 'plot'] },
  { t: 'Về quán, lật tấm biển "Đóng cửa" góc trên-phải để mở hàng đón khách.', ok: s => s.open || s.st.opened > 0, at: ['quan', 'lang'] },
  { t: 'Khách ngồi bàn thì lại hỏi món, rồi vào bếp nấu và bưng ra nhé.', ok: s => s.st.served > 0 || cust.some(c => c.st === 'eat') || bills.length > 0, at: ['quan', 'cust'] },
  { t: 'Khách ăn xong bấm vào bàn thu xu! Đi sang trái Đường Làng là tới Chợ Quê.', ok: s => s.st.bill >= 1, at: null }
];
/* Helper đọc kho thoại DIALOGUE_BANK an toàn (luôn có câu dự phòng tự nhiên) */
function bankList(group, key, fallback) {
  if (typeof DIALOGUE_BANK !== 'undefined' && DIALOGUE_BANK && DIALOGUE_BANK[group]) {
    const arr = DIALOGUE_BANK[group][key];
    if (Array.isArray(arr) && arr.length) return arr;
  }
  return fallback;
}
function bankPick(group, key, fallback) {
  const arr = bankList(group, key, fallback);
  return arr[Math.random() * arr.length | 0];
}
function shortPopText(raw, maxLen = 28) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen).replace(/\s+\S*$/, '');
  return (cut || s.slice(0, maxLen)) + '…';
}
const STAFF_BANK_KEY = { waiter: 'tam', cotu: 'tu', anhnam: 'nam', gardener: 'laohac', chef: 'ti', bachai: 'hai', cudau: 'dau' };
const FALLBACK_DIALOGUE = {
  guestEnter: ['Chào buổi sáng nhà Phong!', 'Quán nay ấm cúng ghê!', 'Cho mình ghé nhờ bữa cơm nhé!', 'Nghe mùi bếp thơm bay tận ngoài ngõ!'],
  guestEnterMorning: ['Chào buổi sáng quán nhà Phong!', 'Sáng sớm mùi khói bếp thơm lừng cả ngõ!', 'Dậy sớm đi chợ ghé ăn bát nóng nào!'],
  guestEnterNoon: ['Quán nay nhìn ấm cúng ghê!', 'Cho ghé bàn chút nhé Phong ơi!', 'Trưa nay trời nắng, vào quán mát quá!'],
  guestEnterLate: ['Còn kịp bữa trưa không chủ quán ơi?', 'Nghe mùi đồ ăn ngoài ngõ là ghé liền!', 'Đói bụng rồi, còn món nóng không Phong?'],
  guestPraise: ['Ngon đúng điệu!', 'Chuẩn vị quê rồi!', 'Vừa miệng quá đi!', 'Ăn mà nhớ cơm nhà!'],
  guestFav: ['Đúng món ruột rồi!', 'Ôi đúng vị thích luôn!', 'Lần sau lại ghé!'],
  guestLate: ['Hẹn dịp khác nhé…', 'Chờ lâu quá rồi…', 'Mình ghé sau nha!'],
  guestWrong: ['Ơ nhầm vị chút rồi…', 'Hình như chưa đúng món…'],
  meMorning: ['Dậy sớm rồi hả con? Sương ngoài ngõ còn mỏng, cứ thong thả mà làm.', 'Nước chè mẹ pha ấm rồi đấy, uống ngụm cho tỉnh rồi mở bếp nhé.', 'Sáng sớm nắng lên đẹp quá, ra thăm mấy luống rau trước đi con.'],
  meNoon: ['Gần trưa khách hay dồn, cứ giữ lửa đều tay, đừng cuống nhé con.', 'Mệt thì ngồi nghỉ chút, cơm ngon không phải cứ vội là xong đâu.', 'Có tiếng cười trong quán thế này, tự nhiên nhà mình ấm hẳn lên.'],
  meEvening: ['Nắng chiều ngả vàng rồi, con nhớ qua Điện thắp nén hương cho thanh tịnh.', 'Chiều mát thế này, rảnh thì dạo ra Đình uống cốc trà đá hóng gió nhé.', 'Ngoài hiên đèn bắt đầu lên ánh rồi, trông dịu mắt quá con ạ.'],
  meNight: ['Muộn rồi đấy con, dọn gọn gian bếp rồi nghỉ sớm kẻo mệt.', 'Đêm quê yên lắm, nghe tiếng dế kêu ngoài vườn mà nhớ hồi xưa.', 'Một ngày nữa lại qua bình an, vậy là đủ rồi con ạ.'],
  meBusy: ['Đông khách quá con ơi, nhớ hỏi món khéo rồi hãy vào bếp nhé!', 'Khách đang ngồi chờ kìa con, mẹ phụ trông quầy cho.', 'Bình tĩnh từng bàn một, làm chắc tay khách vẫn vui thôi.'],
  staff: {
    tam: ['Bàn này để chị dọn!', 'Chờ em chút xíu nha!', 'Khách mới vào kìa!'],
    tu: ['Nhanh tay lên nào!', 'Để cô bưng liền cho!', 'Ôi khách vui tính ghê!'],
    nam: ['Có em phụ đây!', 'Quán mình đông vui quá!', 'Để anh lo bàn kia!'],
    laohac: ['Cậu Vàng ngoan nào…', 'Vườn nay mát quá Vàng ơi.', 'Cơm no rồi nhé Vàng.', 'Rau lên xanh mướt rồi!'],
    ti: ['Lửa đỏ đều tay!', 'Để em canh nồi cho!', 'Thơm lừng gian bếp!'],
    hai: ['Chảo nóng xèo rồi đây!', 'Nêm chút nữa cho dậy mùi!', 'Ơ... lọ nào muối nhỉ?'],
    dau: ['Khoan khoan, để cụ đảo!', 'Cơm chín từ từ mới dẻo…', 'Cụ quên mất củi đâu rồi!']
  },
  dinh: {
    baTam: ['Kẹo đường giòn tan đây!', 'Tò he mới nặn đẹp lắm!', 'Ghé sạp bà xem chút đi!'],
    coHoa: ['Trà đá vối mát rượi!', 'Uống chén trà hóng gió đi!', 'Cụ Lợi nay cao cờ lắm!'],
    danLang: ['Chiều quê mát quá!', 'Đình làng nay đông vui ghê!', 'Ao sen mùa này đẹp thật!', 'Tiếng trống đình nghe rộn ràng!']
  },
  neighborGreet: ['Chào Phong, nay bếp đỏ lửa chưa?', 'Hàng xóm tối lửa tắt đèn có nhau mà!', 'Sang chơi uống ngụm nước chè đã!'],
  neighborTradeOk: ['Quý quá, cảm ơn Phong nhé!', 'Rau tươi non thật đấy!', 'Mai bác lại mang gia vị qua đổi tiếp!'],
  neighborNeedMore: ['Đem giúp bác 2 bó rau vườn là đổi được ngay.', 'Rau muống hay cải xanh gì cũng quý hết cháu ơi.'],
  shrineIncense: ['Khói trầm bay lên, lòng chợt nhẹ hẳn.', 'Cầu mong một ngày bình an, bếp luôn đỏ lửa.', 'Thành tâm một nén hương, chẳng cầu chi cao xa.']
};
function tickTutorial() {
  if (typeof S.tut !== 'number' || S.tut >= TUT_STEPS.length) return;
  let adv = 0;
  while (S.tut < TUT_STEPS.length && TUT_STEPS[S.tut].ok(S)) { S.tut++; adv = 1; }
  if (adv) {
    if (S.tut >= TUT_STEPS.length) { S.tut = 99; UI.toast('Xong hết việc mở đầu rồi! Từ giờ cứ thong thả coi quán nhé.', 'star'); }
    save();
    UI.ltut = null;
    UI.tutorial();
  }
}
let S = fresh(), mode = 'menu', map = 'quan', T = 0, introT = 0, cueI = 0, modal = false;
let P, cust = [], bills = [], crew = [], stoves = [], carry = [], fx = [], walkers = [], choWalkers = [], dinhWalkers = [], chickens = [], pigs = [], cowActor = null, dog = null, guest = null, spawnT = 6, eveningSpawnT = 12, lureCd = 0, mini = null, bob = 0, hover = null, camX = 0, fade = 0, fadeTo = null, doorAnim = 0, shrineDoorAnim = 0, dienthoDoorAnim = 0, photoFx = null;
const keys = {};
const ent = (id, m, x, y, o) => Object.assign({ id, map: m, x, y, dir: 'd', path: null, cb: null, sp: 58, mv: 0 }, o);
function mkWalker(m, idx) {
  const pool = ['dan1', 'dan2', 'dan3', 'dan4', 'dan5', 'dan6', 'tay', 'muong', 'nung', 'bana', 'lolo'];
  const id = pool[(idx * 3 + Math.random() * pool.length | 0) % pool.length];
  if (m === 'lang') {
    const d = idx % 2 ? -1 : 1;
    return ent(id, 'lang', 60 + idx * 135, 232 + (idx % 3) * 10, { d, sp: 19 + Math.random() * 8, st: 'walk', paused: 0, t: 0 });
  }
  if (m === 'dinh') {
    const initSpots = [
      { x: 152, y: 166, tx: 152, ty: 166, look: 'u', st: 'idle', t: 4.5, stops: 2 },
      { x: 638, y: 170, tx: 638, ty: 170, look: 'r', st: 'idle', t: 5.5, stops: 1 }
    ];
    if (idx < 2) {
      const p = initSpots[idx];
      return ent(idx === 1 ? 'bo' : id, 'dinh', p.x, p.y, { st: p.st, tx: p.tx, ty: p.ty, look: p.look, dir: p.look, t: p.t, sp: 21 + Math.random() * 6, stops: p.stops, slot: idx, poiIdx: idx });
    }
    return ent(id, 'dinh', -26, 236, { st: 'rest', tx: 152, ty: 166, look: 'u', t: 1.5 + idx * 2.5, sp: 21 + Math.random() * 6, stops: 1, slot: idx, poiIdx: -1 });
  }
  const roadY = 234 + (idx % 3) * 6;
  if (idx === 0) return ent(id, 'cho', 118, 176, { st: 'browse', stall: 'rau', tx: 118, ty: 176, roadY, hops: 1, t: 4.5, sp: 24, dir: 'u' });
  if (idx === 1) return ent(id, 'cho', 372, 214, { st: 'toStall', stall: 'thit', tx: 372, ty: 177, roadY, hops: 2, t: 0, sp: 25 });
  return ent(id, 'cho', 494, roadY, { st: 'rest', stall: 'rau', tx: 90, ty: 176, roadY, hops: 1, t: 3.5, sp: 24 });
}
function resetWorld() {
  ensureRepQuest();
  pendingGroupSize = 0;
  P = ent('phong', 'quan', 214, 120); cust = []; bills = []; carry = []; fx = []; guest = null; stoves = [{}, {}]; spawnT = 6; eveningSpawnT = 12; lureCd = 0; mini = null; map = 'quan'; doorAnim = 0; shrineDoorAnim = 0; dienthoDoorAnim = 0; crew = []; syncCrew();
  Snd.switchArea('quan');
  initFarmActors();
  walkers = [0, 1, 2, 3].map(i => mkWalker('lang', i));
  choWalkers = [0, 1, 2].map(i => mkWalker('cho', i));
  dinhWalkers = [0, 1, 2, 3, 4].map(i => mkWalker('dinh', i));
}
function syncCrew() {
  crew = crew.filter(c => staffActive(c.id));
  for (const k in STAFF) {
    if (staffActive(k) && !crew.find(c => c.id === k)) {
      const st = STAFF[k];
      crew.push(ent(k, st.role === 'gardener' ? 'vuon' : 'quan', st.home[0], st.home[1], { home: st.home }));
    }
  }
}
function staffMul(k) {
  const role = STAFF[k].role;
  const sameRole = Object.keys(STAFF).filter(o => o !== k && STAFF[o].role === role && (S.staff[o] || 0) > 0).length;
  const otherRole = Object.keys(STAFF).filter(o => o !== k && STAFF[o].role !== role && (S.staff[o] || 0) > 0).length;
  return 1 + sameRole * .35 + otherRole * .10;
}
const staffCost = (k, tierIdx) => Math.round(STAFF[k].cost[tierIdx] * staffMul(k) / 50) * 50;
function hireStaff(k) {
  const st = STAFF[k]; if (!st) return;
  const lv = S.staff[k] || 0, days = S.staffDays[k] || 0;
  if (lv > 0 && days <= 0) {
    const c = staffCost(k, lv - 1);
    if (!spend(c)) return;
    S.staffDays[k] = 30;
    syncCrew();
    UI.toast(`Đã gia hạn thêm 30 ngày cho ${st.n} — mừng quá, nhà lại có người phụ!`, 'staff');
    save(); UI.nhanvien(); return;
  }
  if (lv >= 3) return;
  const nextLv = lv + 1, needLv = st.upLv[nextLv - 1], c = staffCost(k, nextLv - 1);
  if (S.lv < needLv) { UI.toast(`Cần lên Cấp ${needLv} mới ${lv ? 'nâng tay nghề cho' : 'mời được'} ${st.n}.`); Snd.sfx('bad'); return; }
  if (!spend(c)) return;
  S.staff[k] = nextLv;
  S.staffDays[k] = 30;
  syncCrew();
  UI.toast(nextLv === 1 ? `Đã mời ${st.n} về phụ quán (hợp đồng 30 ngày)!` : `${st.n} lên bậc ${nextLv} rồi, làm việc mát tay hơn hẳn (+30 ngày).`, 'staff');
  checkQuest(); save(); UI.nhanvien();
}

/* ───────── Cấp độ (1..50), mở khóa & nhiệm vụ 5 bậc độ khó ───────── */
const starOf = d => S.star[d] || 1;
const unlocked = () => Object.keys(DISH).filter(d => DISH[d].lv <= S.lv && S.crafted.includes(d));
const rankForLv = lv => lv >= 50 ? 4 : lv >= 25 ? 3 : lv >= 5 ? 2 : 1;
const plotCount = s => s.plotOwned ? s.plotOwned.filter(Boolean).length : (s.lv >= 25 ? 12 : s.lv >= 15 ? 10 : s.lv >= 5 ? 8 : 6);
function xpNeed(lv) {
  if (lv >= MAX_LV) return 0;
  if (lv < 5) return 140 + (lv - 1) * 70;
  if (lv < 15) return 440 + (lv - 5) * 85;
  if (lv < 25) return 1320 + (lv - 15) * 140;
  return 2800 + (lv - 25) * 200;
}
const score = () => { const d = S.decor.reduce((a, k) => a + DECOR[k].pt, 0), m = unlocked().reduce((a, k) => a + DISH[k].pt + (starOf(k) - 1) * STAR_PT, 0), f = Object.keys(STAFF).reduce((a, k) => a + (staffActive(k) ? STAFF[k].pt[S.staff[k] - 1] : 0), 0) + S.st.loc * 3 + Math.floor(Object.values(S.heart).reduce((a, b) => a + b, 0) / 6); return [d, m, f]; };
const price = (d, q) => Math.round(DISH[d].price * (1 + .2 * (starOf(d) - 1)) * (q ? 1.15 : 1));
function unlocksAt(lv) {
  const out = [];
  const rk = RANKS.find(r => r.lv === lv && lv > 1);
  if (rk) out.push({ ic: 'rank', n: `${rk.n} (${rk.house})`, cat: 'Hạng quán' });
  const tr = Object.values(TIERS).find(t => t.lv === lv && lv > 1);
  if (tr) out.push({ ic: 'pot', n: `Nhóm món ${tr.n}`, cat: 'Thực đơn' });
  for (const r of ROOMS) if (r.lv === lv) out.push({ ic: 'comque', n: r.n, cat: 'Mở rộng quán' });
  for (const k in CROPS) if (CROPS[k].lv === lv) out.push({ ic: k, n: `Hạt giống ${CROPS[k].n}`, cat: 'Vườn' });
  for (const k in ITEMS) if (!CROPS[k] && ITEMS[k].lv === lv) out.push({ ic: k, n: ITEMS[k].n, cat: 'Chợ Quê' });
  for (const k in DECOR) if (DECOR[k].lv === lv) out.push({ ic: 'lantern', n: DECOR[k].n, cat: 'Trang trí' });
  for (const k in STAFF) { const st = STAFF[k], ix = st.upLv.indexOf(lv); if (ix >= 0) out.push({ ic: 'staff', n: ix === 0 ? `Mở thuê ${st.n} (${st.r})` : `${st.n} bậc ${ix + 1}`, cat: 'Nhân viên' }); }
  return out;
}
function nextUnlocks(fromLv = S.lv) {
  for (let lv = fromLv + 1; lv <= MAX_LV; lv++) { const u = unlocksAt(lv); if (u.length) return { lv, list: u }; }
  return null;
}
function gainXp(n) {
  if (!n || n <= 0) return;
  if (S.lv >= MAX_LV) { UI.hud(); return; }
  S.xp = (S.xp || 0) + n;
  const oldRank = S.rank, gotUnlocks = [];
  let up = 0;
  while (S.lv < MAX_LV && S.xp >= xpNeed(S.lv)) {
    S.xp -= xpNeed(S.lv); S.lv++; up++;
    gotUnlocks.push(...unlocksAt(S.lv));
  }
  if (S.lv >= MAX_LV) S.xp = 0;
  const nr = rankForLv(S.lv);
  let newRankObj = null;
  if (nr > oldRank) {
    for (let r = oldRank + 1; r <= nr; r++) if (RANKS[r - 1] && RANKS[r - 1].gift) pay(RANKS[r - 1].gift);
    S.rank = nr; newRankObj = RANKS[nr - 1];
  }
  if (up) {
    Snd.sfx('rank'); confetti();
    if (mode === 'play' && !modal && (gotUnlocks.length || newRankObj)) UI.levelUp(S.lv, gotUnlocks, newRankObj);
    else UI.toast(`Vui quá! Quán nhà Phong vừa lên Cấp ${S.lv}!`, 'rank');
    save();
  }
  UI.hud();
}
function ensureRepQuest() {
  if (S.qRep) return;
  const idx = (S.qRepN || 0) % REPEAT_Q.length;
  const tpl = REPEAT_Q[idx];
  const goal = tpl.baseG + Math.floor(S.lv / 5) * tpl.stepG;
  const diff = S.lv >= 15 ? 3 : 2;
  const exp = S.lv >= 25 ? 135 : S.lv >= 10 ? 85 : 50;
  const xu = S.lv >= 25 ? 40 : S.lv >= 10 ? 25 : 15;
  S.qRep = { id: 'q_rep_' + (S.qRepN || 0), k: tpl.k, base: S.st[tpl.k] || 0, goal, diff, exp, xu, t: tpl.t(goal), d: tpl.d };
}
function repQuestObj() {
  ensureRepQuest();
  const r = S.qRep;
  return { id: r.id, rep: 1, diff: r.diff, minLv: 1, t: r.t, d: r.d, exp: r.exp, xu: r.xu, ok: s => ((s.st[r.k] || 0) - r.base) >= r.goal, pr: s => [Math.min(r.goal, (s.st[r.k] || 0) - r.base), r.goal] };
}
function activeQuests() {
  const claimed = S.qClaim || [];
  const main = QUESTS.filter(q => !claimed.includes(q.id) && (q.minLv <= S.lv || q.ok(S)));
  const ready = main.filter(q => q.ok(S)), todo = main.filter(q => !q.ok(S));
  const picked = [...ready, ...todo].slice(0, S.lv >= 3 ? 2 : 3);
  if (picked.length < 3 && (S.lv >= 3 || main.length < 3)) picked.push(repQuestObj());
  return picked.slice(0, 3);
}
function checkQuest() {
  let chg = 0;
  for (const q of activeQuests()) {
    if (q.ok(S) && !S.qDoneNotified.includes(q.id)) {
      S.qDoneNotified.push(q.id);
      Snd.sfx('done');
      UI.toast(`Xong việc [${QDIFF[q.diff].n}]: ${q.t} — Bấm Nhận thưởng!`, 'check');
      chg = 1;
    }
  }
  S.hqClaim = S.hqClaim || []; S.hqDoneNotified = S.hqDoneNotified || [];
  if (typeof HIDDEN_QUESTS !== 'undefined') {
    for (const hq of HIDDEN_QUESTS) {
      if (hq.ok(S) && !S.hqClaim.includes(hq.id) && !S.hqDoneNotified.includes(hq.id)) {
        S.hqDoneNotified.push(hq.id);
        Snd.sfx('rank');
        UI.toast(`Mở khóa nhiệm vụ ẩn: ${hq.t}! Mở Nhiệm vụ để nhận +${hq.xu} xu!`, 'star');
        chg = 1;
      }
    }
  }
  if (chg) { UI.questBox(); save(); }
}
function claimQuest(id) {
  const q = activeQuests().find(x => x.id === id);
  if (!q || !q.ok(S)) return;
  if (q.rep) { S.qRep = null; S.qRepN = (S.qRepN || 0) + 1; ensureRepQuest(); }
  else if (!S.qClaim.includes(id)) S.qClaim.push(id);
  Snd.sfx('rank');
  if (q.xu) pay(q.xu);
  UI.toast(`Nhận thưởng: +${q.exp} EXP${q.xu ? ` & +${q.xu} xu` : ''}`, 'star');
  gainXp(q.exp);
  save(); UI.questBox(); UI.hud();
  if (UI.cur === 'nhiemvu') UI.nhiemvu();
}
function claimHiddenQuest(id) {
  const hq = typeof HIDDEN_QUESTS !== 'undefined' && HIDDEN_QUESTS.find(x => x.id === id);
  if (!hq || !hq.ok(S)) return;
  S.hqClaim = S.hqClaim || [];
  if (S.hqClaim.includes(id)) return;
  S.hqClaim.push(id);
  Snd.sfx('rank'); confetti();
  if (hq.xu) pay(hq.xu);
  UI.toast(`Hoàn thành nhiệm vụ ẩn [${hq.t}]: +${hq.xu} xu & +${hq.exp} EXP!`, 'star');
  gainXp(hq.exp);
  save(); UI.questBox(); UI.hud();
  if (UI.cur === 'nhiemvu') UI.nhiemvu('hidden');
}
const pay = n => { S.coins += n; if (n > 0) S.today.xu += n; UI.hud(); };
function repDelta(delta, reason = '') {
  const old = typeof S.rep === 'number' ? S.rep : REP_INIT;
  S.rep = clamp(old + delta, 0, 100);
  if (!S.repLocked && S.rep < REP_MIN_OPEN) {
    S.repLocked = true;
    S.open = false;
    const fine = Math.min(S.coins, REP_FINE);
    S.coins = Math.max(0, S.coins - REP_FINE);
    Snd.sfx('bad');
    UI.toast(`Cảnh báo: Uy tín xuống ${S.rep}/100 (< ${REP_MIN_OPEN}đ)! Quán lập tức ngừng nhận khách${fine ? ` và bị phạt -${fine} xu` : ''}.`, 'rep');
  } else if (S.repLocked && S.rep >= REP_MIN_OPEN) {
    S.repLocked = false;
    Snd.sfx('rank');
    UI.toast(`Uy tín đã đạt ${S.rep}/100! Quán đủ điều kiện mở cửa đón khách trở lại.`, 'rep');
  } else if (delta <= -2 && reason) {
    UI.toast(`Uy tín ${delta}đ (${reason}) → còn ${S.rep}/100.`, 'rep');
  }
  UI.hud();
  if (UI.cur === 'hang') UI.hang();
}
function spend(n) { if (S.coins < n) { UI.toast(`Chưa đủ xu, còn thiếu ${n - S.coins}.`); Snd.sfx('bad'); return false; } S.coins -= n; Snd.sfx('coin'); UI.hud(); return true; }
function learn(k, line) {
  if (S.codex.includes(k)) { UI.toast(line || 'Trang này đã có trong sổ tay.'); return; }
  S.codex.push(k); Snd.sfx('page'); save();
  if (line) UI.toast(line);
  if (mode === 'play' && !modal) UI.page(k);
  else UI.toast('Sổ tay có trang mới: ' + CODEX[k][0], 'book');
}
function save() {
  try {
    const prev = localStorage.getItem(SAVE);
    if (prev && prev[0] === '{') localStorage.setItem(SAVE + '_bak', prev);
    localStorage.setItem(SAVE, JSON.stringify(S));
  } catch (e) { }
}
function load() {
  try {
    let raw = localStorage.getItem(SAVE), d = null;
    if (raw) { try { d = JSON.parse(raw); } catch (e) { d = null; } }
    if (!d || d.v !== 4) {
      const bak = localStorage.getItem(SAVE + '_bak');
      if (bak) { try { d = JSON.parse(bak); } catch (e) { d = null; } }
    }
    if (d && d.v === 4) {
      const f = fresh(), mk = freshMarket(), inv = freshInv(), stf = freshStaff(), std = freshStaff();
      if (d.inv) for (const k in inv) if (typeof d.inv[k] === 'number') inv[k] = d.inv[k];
      if (d.staff) for (const k in stf) if (typeof d.staff[k] === 'number') { stf[k] = clamp(d.staff[k], 0, 3); std[k] = d.staffDays && typeof d.staffDays[k] === 'number' ? Math.max(0, d.staffDays[k]) : (stf[k] > 0 ? 30 : 0); }
      if (d.market) for (const k in mk) if (d.market[k]) mk[k] = { q: clamp(d.market[k].q ?? mk[k].max, 0, MARKET[k].max), at: d.market[k].at || 0 };
      const lv = clamp(d.lv || 1, 1, MAX_LV);
      const crafted = [...new Set([...f.crafted, ...(Array.isArray(d.crafted) ? d.crafted.filter(k => DISH[k]) : [])])];
      const star = {}; if (d.star) for (const k in d.star) if (DISH[k]) star[k] = d.star[k];
      const legacyN = lv >= 25 ? 12 : lv >= 15 ? 10 : lv >= 5 ? 8 : 6;
      const plotOwned = Array.from({ length: 15 }, (_, i) => {
        if (Array.isArray(d.plotOwned) && i < d.plotOwned.length) return d.plotOwned[i] ? 1 : (i < 6 ? 1 : 0);
        return i < Math.max(6, legacyN) ? 1 : 0;
      });
      const normPlot = p => {
        if (!p || !CROPS[p.c]) return null;
        const c = CROPS[p.c];
        const elapsed = typeof p.elapsed === 'number'
          ? clamp(p.elapsed, 0, c.growSec)
          : (p.g >= (c.days || 1) ? c.growSec : Math.round(((p.g || 0) / (c.days || 1)) * c.growSec));
        return { c: p.c, elapsed, w: p.w ? 1 : 0, left: typeof p.left === 'number' ? p.left : (c.maxH || 1) };
      };
      const plots = Array.from({ length: 15 }, (_, i) => (Array.isArray(d.plots) && i < d.plots.length) ? normPlot(d.plots[i]) : null);
      for (let i = 0; i < 15; i++) if (plots[i]) plotOwned[i] = 1;
      const df = d.farm && typeof d.farm === 'object' ? d.farm : {};
      const baseF = freshFarm();
      const normTree = t => {
        if (!t || !FRUIT_TREES[t.k]) return null;
        const ft = FRUIT_TREES[t.k];
        if (typeof t.g === 'number' && typeof t.need === 'number') {
          return { k: t.k, g: t.g, need: Math.max(1, t.need), w: t.w ? 1 : 0, left: typeof t.left === 'number' ? t.left : ft.maxH, dead: t.dead ? 1 : 0 };
        }
        // Di trú bản lưu cũ (chạy theo giây thực .rem -> chu kỳ theo ngày game)
        return { k: t.k, g: t.rem <= 0 ? ft.days : 0, need: ft.days, w: 0, left: ft.maxH, dead: 0 };
      };
      const normStock = (kind, raw) => {
        const lv = LIVESTOCK[kind], r = raw && typeof raw === 'object' ? raw : {};
        const owned = clamp(r.owned || 0, 0, lv.max);
        return { owned, fed: r.fed ? 1 : 0, ready: r.ready ? 1 : 0, left: typeof r.left === 'number' ? Math.max(0, r.left) : lv.maxH * Math.max(1, owned) };
      };
      const farm = Object.assign(baseF, df, {
        eggs: Array.isArray(df.eggs) ? df.eggs : baseF.eggs,
        pendingEggs: Array.isArray(df.pendingEggs) ? df.pendingEggs : [],
        seeds: df.seeds && typeof df.seeds === 'object' ? df.seeds : {},
        trees: Array.isArray(df.trees) && df.trees.length === 3 ? df.trees.map(normTree) : [null, null, null],
        buoiFundDay: df.buoiFundDay || 0,
        neighborTradeDay: df.neighborTradeDay || 0,
        pig: normStock('pig', df.pig),
        cow: normStock('cow', df.cow)
      });
      const rep = typeof d.rep === 'number' ? clamp(d.rep, 0, 100) : REP_INIT;
      S = Object.assign(f, d, {
        lv, xp: d.xp || 0, rep, repLocked: !!d.repLocked || rep < REP_MIN_OPEN, prayRepDay: d.prayRepDay || 0,
        open: rep < REP_MIN_OPEN ? false : !!d.open,
        rank: rankForLv(lv), crafted, star, inv, market: mk, staff: stf, staffDays: std,
        eq: Object.assign({ floor: '', stove: '', outfitP: '', outfitM: '', hat: '' }, d.eq || {}),
        pouch: Object.assign(freshPouch(), d.pouch || {}),
        dinh: Object.assign(freshDinh(), d.dinh || {}),
        plotOwned, plots, farm,
        clues: d.clues && typeof d.clues === 'object' ? d.clues : {},
        qClaim: Array.isArray(d.qClaim) ? d.qClaim : [],
        qDoneNotified: Array.isArray(d.qDoneNotified) ? d.qDoneNotified : [],
        hqClaim: Array.isArray(d.hqClaim) ? d.hqClaim : [],
        hqDoneNotified: Array.isArray(d.hqDoneNotified) ? d.hqDoneNotified : [],
        qRep: d.qRep || null, qRepN: d.qRepN || 0,
        st: Object.assign(f.st, d.st),
        today: Object.assign(f.today, d.today)
      });
      ensureRepQuest();
      return true;
    }
  } catch (e) { }
  return false;
}
const hasSave = () => { try { return !!(localStorage.getItem(SAVE) || localStorage.getItem(SAVE + '_bak')); } catch (e) { return false; } };

/* ───────── Hiệu ứng nhỏ ───────── */
const pop = (m, x, y, s, c = '#FFE9A8', ic) => fx.push({ k: 'pop', map: m, x, y, s, c, ic, t: 0, d: 1.3 });
const burst = (m, x, y, n, cols) => { for (let i = 0; i < n; i++) fx.push({ k: 'bit', map: m, x, y, vx: (Math.random() - .5) * 70, vy: -20 - Math.random() * 50, c: cols[i % cols.length], t: 0, d: .6 + Math.random() * .4 }); };
const confetti = () => { for (let i = 0; i < 90; i++) fx.push({ k: 'bit', map, x: camX + Math.random() * W, y: -10 - Math.random() * 60, vx: (Math.random() - .5) * 20, vy: 30 + Math.random() * 40, gv: 8, c: ['#F4D35E', '#E8475A', '#7CC45A', '#9CE5F4', '#F7AFC0'][i % 5], t: 0, d: 3 + Math.random() * 2, sz: 2 }); };

/* ───────── Tìm đường trên lưới 8 px ───────── */
const solidsOf = (m, s = S) => { const f = MAPS[m].solids; return typeof f === 'function' ? f(s) : f; };
const solidAt = (m, x, y, p = 4) => { const M = MAPS[m]; if (x < 4 || y < 40 || x > M.w - 4 || y > 266) return true; for (const s of solidsOf(m)) if (x + p > s[0] && x - p < s[0] + s[2] && y + 1 > s[1] && y - 2 < s[1] + s[3]) return true; return false; };
const gridKey = m => {
  if (m === 'quan') return m + '_' + roomTier(S.lv);
  if (m === 'vuon') {
    const f = S.farm || {};
    const mask = Array.isArray(f.trees) ? f.trees.map(t => t ? 1 : 0).join('') : '000';
    return `${m}_${f.orchard ? 1 : 0}_${f.barn ? 1 : 0}_${mask}`;
  }
  return m;
};
const grids = {}, grid = m => { const k = gridKey(m); return grids[k] || (grids[k] = (() => { const w = MAPS[m].w / 8, a = new Uint8Array(w * 34); for (let y = 0; y < 34; y++) for (let x = 0; x < w; x++) a[y * w + x] = solidAt(m, x * 8 + 4, y * 8 + 4, 4) ? 1 : 0; return a; })()); };
function findPath(m, x0, y0, x1, y1) {
  const g = grid(m), w = MAPS[m].w / 8, near = (x, y) => { let cx = clamp(x / 8 | 0, 0, w - 1), cy = clamp(y / 8 | 0, 0, 33), b = -1, bd = 1e9; for (let r = 0; r < 34; r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = cx + i, c = cy + j; if (a < 0 || c < 0 || a >= w || c >= 34 || g[c * w + a]) continue; const d = Math.hypot(a * 8 + 4 - x, c * 8 + 4 - y); if (d < bd) { bd = d; b = c * w + a; } } if (b >= 0) return b; } return b; };
  const s = near(x0, y0), e = near(x1, y1); if (s < 0 || e < 0) return null; const pr = new Int32Array(g.length).fill(-1), q = [s]; pr[s] = s;
  for (let h = 0; h < q.length && pr[e] < 0; h++) { const c = q[h], x = c % w, y = c / w | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = x + i, b = y + j, n = b * w + a; if (a < 0 || b < 0 || a >= w || b >= 34 || g[n] || pr[n] >= 0) continue; if (i && j && (g[y * w + a] || g[b * w + x])) continue; pr[n] = c; q.push(n); } }
  if (pr[e] < 0) return null;
  const p = solidAt(m, x1, y1) ? [] : [[x1, y1]];
  let c = e; while (c !== s) { p.unshift([c % w * 8 + 4, (c / w | 0) * 8 + 4]); c = pr[c]; }
  if (!p.length) p.push([e % w * 8 + 4, (e / w | 0) * 8 + 4]);
  return p;
}
function unstuck(e) {
  if (!solidAt(e.map, e.x, e.y)) return;
  const M = MAPS[e.map];
  // Ưu tiên đẩy nhẹ ra ngoài 1..12px theo 8 hướng để không bị giật góc cây/hàng rào
  const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  for (let d = 1; d <= 12; d++) {
    for (const [dx, dy] of dirs) {
      const nx = clamp(e.x + dx * d, 5, M.w - 5), ny = clamp(e.y + dy * d, 42, 265);
      if (!solidAt(e.map, nx, ny)) { e.x = nx; e.y = ny; return; }
    }
  }
  const g = grid(e.map), w = M.w / 8, cx = clamp(e.x / 8 | 0, 0, w - 1), cy = clamp(e.y / 8 | 0, 0, 33);
  let b = -1, bd = 1e9;
  for (let r = 0; r < 34; r++) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const a = cx + i, c = cy + j; if (a < 0 || c < 0 || a >= w || c >= 34 || g[c * w + a]) continue;
      const d = Math.hypot(a * 8 + 4 - e.x, c * 8 + 4 - e.y); if (d < bd) { bd = d; b = c * w + a; }
    }
    if (b >= 0) { e.x = b % w * 8 + 4; e.y = (b / w | 0) * 8 + 4; return; }
  }
}
function walk(e, x, y, cb) { const p = findPath(e.map, e.x, e.y, x, y); e.path = p; e.cb = p ? (cb || null) : null; }
const face = (e, dx, dy) => { e.dir = Math.abs(dx) > Math.abs(dy) * .9 ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'; };
function step(e, dt, sp = e.sp) { e.mv = 0; if (!e.path) return; let d = sp * dt; while (e.path && d > 0) { const [x, y] = e.path[0], dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy); if (l > .5) face(e, dx, dy); e.mv = 1; if (l <= d) { e.x = x; e.y = y; d -= l; e.path.shift(); if (!e.path.length) { e.path = null; const cb = e.cb; e.cb = null; if (cb) cb(); } } else { e.x += dx / l * d; e.y += dy / l * d; d = 0; } } }

/* ───────── Khách ăn (sáng) & Khách lễ điện (sáng + tối) ───────── */
const maxCust = () => {
  const unlockedSeats = SEATS.filter(s => s.lv <= S.lv).length;
  const base = PACE.seats[S.rank - 1] + Math.floor(S.lv / 5) + (S.lv >= 15 ? 3 : 0) + (S.lv >= 30 ? 3 : 0) + (S.lv >= 50 ? 5 : 0);
  const cap = Math.min(Math.max(4, unlockedSeats - 1), base);
  return S.day === 1 ? Math.min(cap, 3) : cap;
};
const activeStaffCount = () => Object.keys(STAFF).filter(staffActive).length;
const GEN = ['dan1', 'dan2', 'dan3', 'dan4', 'dan5', 'dan6', 'tay', 'muong', 'nung', 'bana', 'hoa', 'lolo'];
const SHRINE_PADS = [198, 282];

/* Xác suất cúng dường 1..100, tỷ lệ ra 100 đúng bằng 0,01% (0.0001) */
function rollMerit() {
  const u = Math.random();
  if (u < 0.0001) return 100;                            // 0,01%
  if (u < 0.0101) return 50 + Math.floor(Math.random() * 50); // 1,00% (50–99)
  if (u < 0.1101) return 20 + Math.floor(Math.random() * 30); // 10,00% (20–49)
  if (u < 0.4601) return 6 + Math.floor(Math.random() * 14);  // 35,00% (6–19)
  return 1 + Math.floor(Math.random() * 5);                   // 53,99% (1–5)
}

/* Kiểm tra kho thực tế sau khi trừ nguyên liệu của các đơn đang ngồi / đang vào */
function canTakeOrder(d) {
  const left = Object.assign({}, S.inv), ready = {};
  for (const s of [...stoves, ...carry, ...crew.map(c => c.item).filter(Boolean)]) {
    if (s && s.dish) ready[s.dish] = (ready[s.dish] || 0) + 1;
  }
  for (const c of cust) {
    if (c.dish && ['queued', 'in', 'toShrine', 'pray', 'bow', 'fromShrine', 'wait'].includes(c.st)) {
      if (ready[c.dish] > 0) { ready[c.dish]--; continue; }
      for (const [k, n] of Object.entries(DISH[c.dish].need)) left[k] = (left[k] || 0) - n;
    }
  }
  if (ready[d] > 0) return true;
  return Object.entries(DISH[d].need).every(([k, n]) => (left[k] || 0) >= n);
}

/* Giãn nhịp khách hợp lý nhưng vẫn nhộn nhịp */
function nextSpawnGap() {
  let g = PACE.gap[S.rank - 1];
  const lvMul = Math.max(.64, 1 - (S.lv - 1) * .008);
  const repMul = 1 - clamp(((S.rep ?? REP_INIT) - 65) / 35, 0, 1) * .12;
  if (S.day === 1) g *= 1.15;
  else if (S.day === 2) g *= 1.05;
  if (S.min < 420) g *= 1.08;        // 06:00–07:00: mở hàng đầu ngày
  else if (S.min < 520) g *= .78;    // 07:00–08:40: cao điểm điểm tâm sáng
  else if (S.min < 630) g *= .96;    // 08:40–10:30: sáng giữa buổi
  else if (S.min < 770) g *= .58;    // 10:30–12:50: cao điểm cơm trưa rộn ràng
  else g *= 1.12;                    // 12:50–14:00: cuối ca thưa dần
  return Math.max(4.0, g * lvMul * repMul * (.85 + Math.random() * .3));
}

/* Hiệu ứng khách bước vào cửa quán ăn */
function enterQuanAnim(c) {
  c.enter = .65;
  doorAnim = Math.max(doorAnim, 1.05);
  burst('quan', 214, 258, 5, ['#E8C894', '#FFF6E4']);
  if (map === 'quan') Snd.sfx('open');
}

/* Thực hiện cúng dường khi khách lễ xong tại Điện thờ */
function completeOffering(c) {
  const n = rollMerit();
  S.fund += n;
  const atMap = c.map || 'dientho';
  if (n === 100) {
    pop(atMap, c.x, c.y - 44, '+100 công đức!', '#FFE070', 'lotus');
    UI.toast('Một vị khách phát tâm công đức lớn (+100 Quỹ công đức). Lễ tại tâm!', 'lotus');
    Snd.bell(0, .14, 587);
  } else {
    pop(atMap, c.x, c.y - 40, `+${n} công đức`, '#FFD0B8');
  }
  if (!S.codex.includes('letaitam') && mode === 'play') {
    S.codex.push('letaitam');
    UI.toast('Sổ tay có trang mới: Lễ tại tâm', 'book');
  }
  UI.hud();
}

/* Dẫn khách đi qua quán vào map Điện thờ, thắp hương khấn lễ rồi quay lại quán */
function sendToShrine(c, px, bowDur, afterReturn) {
  c.padX = px;
  c.st = 'toShrine';
  walk(c, 426, 76, () => {
    shrineDoorAnim = Math.max(shrineDoorAnim, 1.0);
    dienthoDoorAnim = Math.max(dienthoDoorAnim, 1.0);
    c.map = 'dientho'; c.x = 240; c.y = 256; c.dir = 'u'; c.enter = .55; c.st = 'pray';
    walk(c, px, 182, () => {
      c.dir = 'u'; c.st = 'bow'; c.t = bowDur;
      c.next = () => {
        completeOffering(c);
        c.st = 'fromShrine';
        walk(c, 240, 256, () => {
          dienthoDoorAnim = Math.max(dienthoDoorAnim, 1.0);
          shrineDoorAnim = Math.max(shrineDoorAnim, 1.0);
          c.map = 'quan'; c.x = 426; c.y = 80; c.dir = 'd'; c.enter = .55; c.padX = null;
          afterReturn();
        });
      };
    });
  });
}

/* Khách ăn ca sáng: 50% đi 1 mình · 25% nhóm 2 · 20% nhóm 3 · 5% nhóm 4 (ngồi cùng 1 bàn) */
let nextGroupId = 1, pendingGroupSize = 0;
function rollGroupSize() {
  const r = Math.random();
  if (r < .50) return 1;
  if (r < .75) return 2;
  if (r < .95) return 3;
  return 4;
}
function pickGroupSeats(size) {
  const unlockedTables = [];
  for (let t = 0; t < TABLES.length; t++) {
    if (TABLES[t].lv > S.lv) continue;
    const all = SEATS.filter(s => s.t === t && s.lv <= S.lv);
    const free = all.filter(s => !cust.some(c => c.seat === s) && !bills.some(b => b.seat === s));
    const occ = all.length - free.length;
    const hasGroup = cust.some(c => c.seat && c.seat.t === t && (c.gSize || 1) > 1);
    unlockedTables.push({ t, free, occ, hasGroup });
  }
  if (size >= 2) {
    // Nhóm 2-4 người ưu tiên bàn trống hoàn toàn, hoặc bàn đủ chỗ trống cùng bàn
    let cands = unlockedTables.filter(tb => tb.free.length === 4);
    if (!cands.length) cands = unlockedTables.filter(tb => tb.free.length >= size && !tb.hasGroup);
    if (!cands.length) cands = unlockedTables.filter(tb => tb.free.length >= size);
    if (!cands.length) return null;
    const pick = cands[Math.random() * cands.length | 0];
    // Nhóm 2 người ưu tiên ngồi đối diện nhau (0-1 hoặc 2-3)
    if (size === 2 && pick.free.length === 4) {
      return Math.random() < .6 ? [pick.free[0], pick.free[1]] : [pick.free[2], pick.free[3]];
    }
    return pick.free.slice(0, size);
  }
  // Khách đi 1 mình: tránh chiếm hết bàn trống hoàn toàn nếu còn <= 2 bàn trống
  const emptyN = unlockedTables.filter(tb => tb.free.length === 4).length;
  let cands = emptyN <= 2 ? unlockedTables.filter(tb => tb.occ > 0 && !tb.hasGroup && tb.free.length > 0) : [];
  if (!cands.length) cands = unlockedTables.filter(tb => tb.free.length > 0 && !tb.hasGroup);
  if (!cands.length) cands = unlockedTables.filter(tb => tb.free.length > 0);
  if (!cands.length) return null;
  const pick = cands[Math.random() * cands.length | 0];
  return [pick.free[Math.random() * pick.free.length | 0]];
}
function spawn(force = false) {
  const diners = cust.filter(c => !c.onlyPray && !c.gone && c.st !== 'out');
  if (!force && diners.length >= maxCust()) return false;

  let size = force ? rollGroupSize() : (pendingGroupSize || rollGroupSize());
  if (!force && diners.length + size > maxCust()) size = Math.max(1, maxCust() - diners.length);
  let chosenSeats = pickGroupSeats(size);
  if (force && !chosenSeats) {
    while (size > 1 && !chosenSeats) { size--; chosenSeats = pickGroupSeats(size); }
  } else if (!force && !chosenSeats && size > 1) {
    while (size > 1 && !chosenSeats) { size--; chosenSeats = pickGroupSeats(size); }
  }
  if (!chosenSeats || (!force && diners.length + size > maxCust())) {
    if (!force && !pendingGroupSize) pendingGroupSize = size;
    return false;
  }
  pendingGroupSize = 0;

  const gid = nextGroupId++, av = unlocked(), freePads = SHRINE_PADS.filter(px => !cust.some(o => o.padX === px));
  const prayGroup = size <= 2 && freePads.length >= size && Math.random() < (size === 1 ? .32 : .24);
  const vipGroup = S.lv >= 8 && activeStaffCount() > 0 && Math.random() < clamp(.24 + S.lv * .005, .24, .44);
  const groupMembers = [];

  for (let idx = 0; idx < size; idx++) {
    const seat = chosenSeats[idx];
    const regs = Object.keys(REG).filter(k => !cust.some(c => c.id === k) && !(guest && guest.id === k));
    const reg = Math.random() < (idx === 0 ? .58 : .35) && regs.length ? regs[Math.random() * regs.length | 0] : null;
    const gen = GEN.filter(k => !cust.some(c => c.id === k));
    const id = reg || gen[Math.random() * gen.length | 0] || GEN[Math.random() * GEN.length | 0];
    const r = REG[reg];
    let dish = r && av.includes(r.like) && canTakeOrder(r.like) ? r.like : null;
    if (!dish) {
      const ok = av.filter(canTakeOrder);
      const nonRice = ok.filter(d => d !== 'comque');
      const pool = nonRice.length && Math.random() < .78 ? nonRice : (ok.length ? ok : ['comque']);
      dish = pool[Math.random() * pool.length | 0];
    }
    const pa = (r ? r.pa : 68) * (S.day < 3 ? 1.55 : 1.25) * (size >= 3 ? 1.22 : size === 2 ? 1.1 : 1);
    const delay = idx * .38;
    const c = ent(id, 'quan', 214 + (idx - (size - 1) / 2) * 3, 266, {
      seat, dish, fl: r ? r.fl : Object.keys(FLAV)[Math.random() * 3 | 0],
      reg, gid, gSize: size, ordered: false, vipAsk: vipGroup ? 1 : 0, hostOrder: 0, waitT: 0, delay,
      st: delay > 0 ? 'queued' : 'in', pa, pm: pa, t: 0, sp: 46 + Math.random() * 8
    });
    cust.push(c);
    const sit = () => {
      c.padX = null; c.st = 'in';
      walk(c, seat.x, seat.y, () => { c.st = 'wait'; c.dir = seat.dir; if (map === 'quan') Snd.sfx('open'); });
    };
    const startMember = () => {
      enterQuanAnim(c);
      if (prayGroup && freePads[idx] !== undefined) sendToShrine(c, freePads[idx], 3.8, sit);
      else sit();
    };
    if (delay > 0) c.startWalk = startMember;
    else startMember();
    groupMembers.push(c);
  }
  return groupMembers.length;
}

/* Mời khách ngoài ngõ ghé quán ăn (📣 loa rao, hồi chiêu 22s) */
function callGuests() {
  if (S.min >= LUNCH_END) { UI.toast('Đã qua 14:00, bếp nghỉ ca chiều. Sáng mai gọi khách tiếp nhé!'); return; }
  if (!S.open) { UI.toast('Hãy bật biển Mở cửa trước khi mời khách vào quán!'); Snd.sfx('bad'); return; }
  if (lureCd > 0) { UI.toast(`Đợi ${Math.ceil(lureCd)} giây nữa rồi rao tiếp nhé!`); return; }
  let n = 0;
  const first = spawn(true);
  if (first) n += first;
  if (n === 1) { const second = spawn(true); if (second) n += second; }
  if (S.lv >= 15 && n <= 2) { const extra = spawn(true); if (extra) n += extra; }
  if (!n) { UI.toast('Bàn nào cũng kín người hoặc chưa kịp dọn rồi!'); Snd.sfx('bad'); return; }
  lureCd = Math.max(16, 26 - Math.floor(S.lv / 6) * 2); S.st.lure++; Snd.sfx('rank');
  UI.toast(n > 1 ? `Phong cất tiếng rao ngoài ngõ — nhóm ${n} khách cười nói kéo nhau vào quán!` : 'Phong rao một tiếng ngoài ngõ — có vị khách nghe mùi thơm ghé vào ngay!', 'lure');
  UI.hud();
}

/* Khách đi lễ buổi tối (18:00–21:30): đi qua quán vào Điện thờ lễ rồi quay ra, KHÔNG ăn */
function spawnEveningPilgrim() {
  const freePads = SHRINE_PADS.filter(px => !cust.some(o => o.padX === px));
  if (!freePads.length) return;
  const pool = [...Object.keys(REG), ...GEN].filter(k => !cust.some(c => c.id === k) && !(guest && guest.id === k));
  if (!pool.length) return;
  const id = pool[Math.random() * pool.length | 0];
  const px = freePads[Math.random() * freePads.length | 0];

  const c = ent(id, 'quan', 214, 266, { onlyPray: true, st: 'toShrine', t: 0, sp: 42 + Math.random() * 8 });
  cust.push(c);
  enterQuanAnim(c);
  sendToShrine(c, px, 4.2, () => leave(c, 0));
}

function leave(c, sad) { c.padX = null; c.st = 'out'; c.sad = sad; walk(c, 214, 264, () => { doorAnim = Math.max(doorAnim, .75); c.gone = 1; }); }

function serve(c, it, waiterId = null) {
  if (c.st !== 'wait') return;
  const okDish = it.dish === c.dish, okFlav = it.fl === c.fl, ok = okDish && okFlav;
  const tier = (DISH[it.dish] && DISH[it.dish].tier) || 1;
  let xu = price(it.dish, it.q) + (ok ? 2 + tier : 0);
  if (okDish && S.eq && S.eq.stove === 'noibot' && DISH[it.dish] && DISH[it.dish].stew) xu += 2;
  const wSt = waiterId ? STAFF[waiterId] : null;
  if (wSt && wSt.charm) {
    const tip = Math.max(2, Math.round(xu * .12));
    xu += tip;
    c.love = 2.6;
    pop('quan', c.x, c.y - 68, `Khéo miệng! +${tip}`, '#FFE070', 'heart');
    if (wSt.heartBonus && c.reg) S.heart[c.reg] = (S.heart[c.reg] || 0) + 1;
  }
  if (ok && S.eq && (S.eq.outfitP === 'ao_gamhoi' || S.eq.outfitP === 'ao_tacdisan') && Math.random() < .05) {
    xu += 5;
    pop('quan', c.x, c.y - 76, 'Áo gấm tiếp khách! +5 xu', '#FFE999', 'coin');
  }
  if (it.bonus50 && Math.random() < .35) {
    const ex = Math.max(4, Math.round(xu * .35));
    xu += ex;
    pop('quan', c.x, c.y - 78, `Món Cụ Dậu! +${ex} xu`, '#FFE999', 'coin');
  }
  if (!waiterId) {
    const hostTip = Math.max(2, Math.round(xu * .10));
    xu += hostTip;
    pop('quan', c.x, c.y - 68, `Chủ quán tiếp đón! +${hostTip}`, '#FFE070', 'star');
  }
  if (c.vipAsk && c.hostOrder) {
    const vipTip = Math.max(2, Math.round(xu * .08));
    xu += vipTip;
    if (c.reg) S.heart[c.reg] = (S.heart[c.reg] || 0) + 1;
  }
  const xp = 1 + (ok ? 1 : 0) + (tier >= 3 ? 1 : 0);
  c.st = 'eat'; c.t = 6; c.food = it.dish; c.by = 0;
  c.bill = { xu, ok, q: it.q, dish: it.dish, fl: it.fl, xp, groupSize: c.gSize || 1 };
  Snd.sfx(ok ? 'serve' : 'bad');
  if (!ok) {
    repDelta(-2, okDish ? 'sai khẩu vị' : 'sai món');
    pop('quan', c.x, c.y - 54, shortPopText(bankPick('guest', 'wrong', FALLBACK_DIALOGUE.guestWrong), 24), '#FFD0B8');
  } else if (it.q) repDelta(1);
  if (ok) {
    c.love = 2.4;
    const isFav = !!(c.reg && REG[c.reg] && REG[c.reg].like === it.dish);
    const cheer = isFav
      ? bankPick('guest', 'fav', FALLBACK_DIALOGUE.guestFav)
      : bankPick('guest', 'praise', FALLBACK_DIALOGUE.guestPraise);
    pop('quan', c.x, c.y - 56, shortPopText(cheer, 24), '#FFB8C4', 'heart');
    Snd.sfx('heart');
  }
  UI.hud();
}

/* Thu tiền & dọn bát đĩa trên bàn sau khi khách ăn xong */
function collectBill(b, byHost = false) {
  const idx = bills.indexOf(b);
  if (idx < 0) return;
  bills.splice(idx, 1);
  const hostBonus = byHost && b.ok ? 2 : 0;
  const totalXu = b.xu + hostBonus;
  pay(totalXu); gainXp(b.xp); S.st.served++; S.st.bill++; S.today.served++;
  if (byHost && b.seat) {
    for (const c of cust) if (c.map === 'quan' && c.st === 'wait' && Math.hypot(c.x - b.seat.x, c.y - b.seat.y) <= 96) {
      c.pa = Math.min(c.pm, c.pa + 4);
    }
  }
  if ((b.groupSize || 1) >= 2) S.st.groupSrv = (S.st.groupSrv || 0) + 1;
  if (b.ok) { S.st.rightFlav++; repDelta(1); }
  if (b.reg) S.heart[b.reg] = (S.heart[b.reg] || 0) + (b.ok ? 2 : 1);
  Snd.sfx('coin'); Snd.sfx('sweep');
  pop('quan', b.seat.x, b.seat.y - 34, `+${totalXu}`, '#FFE070', 'coin');
  burst('quan', b.seat.x, b.seat.y - 12, 8, ['#FFE070', '#FFF6E4', '#8FD06A']);
  checkQuest();
  UI.hud();
}

function tickCust(dt) {
  // 1. Ca sáng – trưa (06:00–14:00): đón khách ăn khi biển Mở cửa đang bật
  if (S.open && S.min >= DAY_START + 5 && S.min < LUNCH_END) {
    spawnT -= dt;
    if (spawnT <= 0) {
      const ok = spawn();
      spawnT = ok ? nextSpawnGap() : 3.5;
    }
  }
  // 2. Ca tối (18:00–21:30): khách tự ghé Điện thờ lễ tối (không ăn)
  if (S.min >= EVENING_START && S.min < EVENING_END) {
    eveningSpawnT -= dt;
    if (eveningSpawnT <= 0) {
      spawnEveningPilgrim();
      eveningSpawnT = 20 + Math.random() * 14;
    }
  }
  const paRate = map === 'quan' ? 1 : .5;
  for (const c of cust) {
    if (c.st === 'queued') {
      c.delay -= dt;
      if (c.delay <= 0) { c.st = 'in'; c.startWalk && c.startWalk(); }
      continue;
    }
    step(c, dt);
    if (c.enter) c.enter = Math.max(0, c.enter - dt);
    if (c.love) c.love = Math.max(0, c.love - dt);
    if (c.st === 'bow' || c.st === 'eat') {
      c.t -= dt;
      if (c.t <= 0) {
        if (c.st === 'bow') { c.st = 'in'; c.next(); }
        else {
          if (c.bill && c.seat) bills.push(Object.assign({ seat: c.seat, reg: c.reg, by: 0, t: 0 }, c.bill));
          c.bill = null;
          if ((c.gSize || 1) > 1) c.st = 'doneEat';
          else { c.seat = null; leave(c, 0); }
        }
      }
    }
    if (c.st === 'wait') {
      c.waitT = (c.waitT || 0) + dt;
      c.pa -= dt * paRate;
      if (c.pa <= 0) { c.seat = null; S.today.sad++; leave(c, 1); pop('quan', c.x, c.y - 44, shortPopText(bankPick('guest', 'late', FALLBACK_DIALOGUE.guestLate), 24), '#DCE6FF'); repDelta(-2, 'trễ món để khách bỏ về'); }
    }
  }
  // Nhóm ngồi chung bàn đợi nhau ăn xong rồi mới cùng ra về
  const busyGroups = new Set(cust.filter(c => c.gid && ['queued', 'in', 'toShrine', 'pray', 'bow', 'fromShrine', 'wait', 'eat'].includes(c.st)).map(c => c.gid));
  for (const c of cust) {
    if (c.st === 'doneEat' && (!c.gid || !busyGroups.has(c.gid))) {
      c.seat = null; leave(c, 0);
    }
  }
  for (const b of bills) b.t += dt;
  cust = cust.filter(c => !c.gone);
}

/* ───────── Bếp ───────── */
const stoveName = i => { const s = stoves[i]; return !s || !s.dish ? 'Nấu món' : s.done ? 'Bưng ' + DISH[s.dish].n : 'Đảo lửa (tùy chọn)'; };
const canCook = d => Object.entries(DISH[d].need).every(([k, n]) => S.inv[k] >= n);
function cook(i, dish, fl, chefId = null) {
  const s = stoves[i]; if (s.dish || !canCook(dish)) return false;
  for (const [k, n] of Object.entries(DISH[dish].need)) S.inv[k] -= n;
  const st = chefId ? STAFF[chefId] : null, clv = chefId ? (S.staff[chefId] || 1) : 0;
  if (st && st.wrongFlav && Math.random() < st.wrongFlav) {
    const others = Object.keys(FLAV).filter(x => x !== fl);
    fl = others[Math.random() * others.length | 0];
    pop('quan', STOVE_X + i * 42, 34, shortPopText(bankPick('staff', STAFF_BANK_KEY[chefId] || 'hai', ['Ơ chết, nhầm lọ gia vị!']), 24), '#FFD0B8');
  }
  const eqSt = (S.eq && S.eq.stove) || 'def';
  const q = (st && st.perfRate && Math.random() < st.perfRate) || (eqSt === 'noihoangtrieu' && Math.random() < .25) ? 1 : 0;
  const bonus50 = st && st.bonus50 ? 1 : 0;
  const potSpd = eqSt === 'noihoangtrieu' ? 1.18 : eqSt === 'chaogang' ? 1.10 : 1;
  const speedMul = ((1 + .16 * clv) / (st && st.slow ? st.slow : 1)) * potSpd;
  stoves[i] = { dish, fl, q, bonus50, t: 0, d: DISH[dish].cook / speedMul };
  if (map === 'quan') Snd.sfx('cook');
  if (dish === 'chekho') {
    S.st.c_chekho++;
    if (!S.codex.includes('chekho')) setTimeout(() => learn('chekho'), 900);
  }
  UI.hud(); return true;
}
function useStove(i) {
  const s = stoves[i]; if (!s.dish) return UI.cook(i);
  if (s.done) {
    if (carry.length >= 2) { UI.toast('Hai tay bưng tối đa 2 món. Bấm × trên khay để đặt bớt xuống.'); return; }
    carry.push({ dish: s.dish, fl: s.fl, q: s.q, bonus50: s.bonus50 }); stoves[i] = {}; Snd.sfx('pick'); UI.tray(); return;
  }
  if (s.tried) { UI.toast('Món này đã đảo lửa rồi.'); return; }
  mini = { i, t: 0 }; s.tried = 1; Snd.sfx('click');
}
function dropCarry(idx) {
  if (idx < 0 || idx >= carry.length) return;
  const it = carry.splice(idx, 1)[0];
  Snd.sfx('click');
  UI.toast(`Đã đặt ${DISH[it.dish].n} xuống bàn soạn.`, it.dish);
  UI.tray();
}
function hitMini() { const s = stoves[mini.i], p = miniPos(), wide = S.eq && S.eq.stove === 'noidong'; if (p > (wide ? .38 : .4) && p < (wide ? .62 : .6)) { s.q = 1; s.t = s.d; S.st.perfect++; burst('quan', STOVE_X + mini.i * 42, 46, 16, ['#FFE070', '#FFF6D0', '#F79A4A']); pop('quan', STOVE_X + mini.i * 42, 30, 'Tuyệt hảo!', '#FFE070', 'star'); Snd.sfx('done'); } else { UI.toast('Lệch lửa một chút, món vẫn chín bình thường.'); Snd.sfx('bad'); } mini = null; }
const miniPos = () => .5 - .5 * Math.cos(mini.t * 3.4);
function talkCustomer(c) {
  const peers = c.gid ? cust.filter(o => o.gid === c.gid && !o.onlyPray && !o.gone && !o.ordered) : (!c.ordered ? [c] : []);
  if (!peers.length) return;
  for (const p of peers) { p.ordered = true; p.hostOrder = 1; p.by = 0; p.pa = Math.min(p.pm, p.pa + (p.vipAsk ? 14 : 9)); }
  if (c.vipAsk) pop('quan', c.x, c.y - 54, 'Gặp Chủ quán! +Hảo cảm', '#FFE070', 'star');
  const r = REG[c.reg], nm = r ? `${r.n} (${r.r})` : 'Khách ghé ăn';
  const timeGreets = S.min < 540
    ? FALLBACK_DIALOGUE.guestEnterMorning
    : S.min < 720
      ? FALLBACK_DIALOGUE.guestEnterNoon
      : FALLBACK_DIALOGUE.guestEnterLate;
  const bankEnter = bankList('guest', 'enter', []);
  const greetPool = bankEnter.length ? (Math.random() < .65 ? bankEnter : timeGreets) : timeGreets;
  const greet = greetPool[Math.random() * greetPool.length | 0];
  let lines;
  if (peers.length === 1) {
    const soloTpl = bankPick('guest', 'orderSolo', ['{greet} Cho mình một {dish}, làm vị {flav} nhé!']);
    const dishN = DISH[c.dish].n, flavN = FLAV[c.fl].n.toLowerCase();
    const hasPH = soloTpl.includes('{dish}') || soloTpl.includes('{flav}');
    const line = hasPH
      ? soloTpl.replace(/\{greet\}/g, greet).replace(/\{dish\}/g, dishN).replace(/\{flav\}/g, flavN)
      : `${greet} ${soloTpl} Một ${dishN} (${flavN}) nhé!`;
    lines = [line];
  } else {
    const grpTpl = bankPick('guest', 'orderGroup', ['Bọn mình đi {n} người, ngồi chung bàn gọi một lượt luôn nhé:']);
    const intro = grpTpl.includes('{n}') ? grpTpl.replace(/\{n\}/g, String(peers.length)) : grpTpl;
    lines = [
      `${greet} ${intro}`,
      peers.map((p, idx) => `${idx + 1}. ${DISH[p.dish].n} (${FLAV[p.fl].s})`).join(' · ')
    ];
  }
  Snd.sfx('click');
  UI.say(c.id, peers.length > 1 ? `${nm} · Nhóm ${peers.length} người` : nm, lines, () => { UI.hud(); tickTutorial(); });
}
function giveFood(c) {
  if (!c.ordered) { talkCustomer(c); return; }
  const k = carry.findIndex(it => it.dish === c.dish && it.fl === c.fl), j = k >= 0 ? k : carry.findIndex(it => it.dish === c.dish);
  if (j >= 0) { serve(c, carry.splice(j, 1)[0]); UI.tray(); return; }
  if (S.pouch && (S.pouch.keoduong > 0 || S.pouch.tohe > 0)) { UI.custAct(c); return; }
  const r = REG[c.reg]; UI.toast(`${r ? r.n : 'Khách'} đang đợi ${DISH[c.dish].n}, vị ${FLAV[c.fl].s.toLowerCase()}.`, c.dish);
}

/* ───────── Sáng tạo món ăn bí ẩn (Mystery R&D: Lv.1 / 5 / 25 / 50) ───────── */
const reqSlots = d => { const a = []; for (const [k, n] of Object.entries(DISH[d].need)) for (let i = 0; i < n; i++) a.push(k); return a; };
function unrevealedClues(d) {
  const pool = [...(S.clues[d] || [])];
  return reqSlots(d).filter(k => { const i = pool.indexOf(k); if (i >= 0) { pool.splice(i, 1); return false; } return true; });
}
function recordClue(d, ing) {
  S.clues[d] = S.clues[d] || [];
  const left = unrevealedClues(d);
  if (!left.includes(ing)) return false;
  S.clues[d].push(ing);
  return true;
}
function buyClue(d) {
  const D = DISH[d]; if (!D || S.crafted.includes(d)) return;
  if (S.lv < D.lv) { UI.toast(`Cần đạt Cấp ${D.lv} để hỏi công thức món này.`); Snd.sfx('bad'); return; }
  const left = unrevealedClues(d);
  if (!left.length) { UI.toast('Món này đã lộ đủ 4 nguyên liệu — bạn có thể Chế biến ngay!'); return; }
  if (!spend(HINT_COST)) return;
  const pick = left[Math.random() * left.length | 0];
  recordClue(d, pick);
  Snd.sfx('page');
  UI.toast(`Mẹ mách nhỏ: món ${D.reg} này cần có ${ITEMS[pick].n}!`, pick);
  save(); if (UI.cur === 'sangtao') UI.sangtao();
}
function craftDish(d, requireClues = true) {
  const D = DISH[d]; if (!D) return false;
  if (S.crafted.includes(d)) { UI.toast('Món này đã có trong Thực đơn rồi.'); return false; }
  const tr = TIERS[D.tier];
  if (S.lv < D.lv) { UI.toast(`Cần đạt Cấp ${D.lv} (${tr.n}) để sáng tạo món này.`); Snd.sfx('bad'); return false; }
  if (requireClues && unrevealedClues(d).length > 0) { UI.toast('Công thức đang bí ẩn — hãy tự thử phối hoặc xin Mẹ gợi ý!'); Snd.sfx('bad'); return false; }
  if (!canCook(d)) { UI.toast('Chưa đủ nguyên liệu trong kho để chế biến.'); Snd.sfx('bad'); return false; }
  if (!spend(tr.cost)) return false;
  for (const [k, n] of Object.entries(D.need)) S.inv[k] -= n;
  S.crafted.push(d);
  S.st.craft++;
  UI.sel.mix = [];
  Snd.sfx('rank'); confetti();
  repDelta(1);
  checkQuest();
  save();
  if (mode === 'play') UI.discovered(d);
  return true;
}
function mixRecipe(list) {
  if (!list || list.length < 4) { UI.toast('Hãy bỏ đủ 4 nguyên liệu vào khay để thử sáng tạo món đặc sản!'); return false; }
  const cnt = {}; for (const k of list) cnt[k] = (cnt[k] || 0) + 1;
  if (!Object.entries(cnt).every(([k, n]) => (S.inv[k] || 0) >= n)) { UI.toast('Kho không đủ số nguyên liệu đã chọn.'); Snd.sfx('bad'); return false; }
  const match = Object.keys(DISH).find(k => !DISH[k].start && (() => {
    const req = DISH[k].need, rk = Object.keys(req);
    return rk.length === Object.keys(cnt).length && rk.every(ing => cnt[ing] === req[ing]);
  })());
  if (match) {
    if (S.crafted.includes(match)) { UI.toast(`Món ${DISH[match].n} đã có trong Thực đơn rồi!`); Snd.sfx('bad'); return false; }
    if (S.lv < DISH[match].lv) { UI.toast(`Công thức này rất tinh tế, cần đạt Cấp ${DISH[match].lv} mới đủ tay nghề sáng tạo!`); Snd.sfx('bad'); return false; }
    return craftDish(match, false);
  }
  if (!spend(MIX_COST)) return false;
  const lost = list[Math.random() * list.length | 0];
  S.inv[lost] = Math.max(0, (S.inv[lost] || 0) - 1);
  // Giữ lại các ô khay còn đủ tồn kho sau khi hao 1 nguyên liệu thử bếp
  const rem = {}; UI.sel.mix = list.filter(k => { rem[k] = (rem[k] || 0) + 1; return rem[k] <= (S.inv[k] || 0); });
  let bestKey = null, bestOverlap = 0;
  for (const k of Object.keys(DISH)) {
    if (DISH[k].start || S.crafted.includes(k) || S.lv < DISH[k].lv) continue;
    let ov = 0;
    for (const [ing, n] of Object.entries(DISH[k].need)) ov += Math.min(cnt[ing] || 0, n);
    if (ov > bestOverlap) { bestOverlap = ov; bestKey = k; }
  }
  if (bestKey && bestOverlap >= 2) {
    const cands = unrevealedClues(bestKey).filter(ing => cnt[ing] > 0);
    const added = cands.length ? recordClue(bestKey, cands[0]) : false;
    Snd.sfx('page');
    UI.toast(`Mùi hương ra dáng lắm rồi! Khớp ${bestOverlap}/4 nguyên liệu của một món ${DISH[bestKey].reg}${added ? ' (đã ghi thêm manh mối!)' : '!'}`);
  } else if (bestOverlap === 1) {
    Snd.sfx('click');
    UI.toast('Cũng có nét đấy — khớp 1 nguyên liệu rồi, thử đổi gia vị khác xem sao!');
  } else {
    Snd.sfx('bad');
    UI.toast('Chưa hợp vị lắm (lỡ hao 1 ' + ITEMS[lost].n.toLowerCase() + ') — đọc lại gợi ý vùng miền rồi nếm thử tiếp nhé!');
  }
  save(); if (UI.cur === 'sangtao') UI.sangtao();
  return false;
}

/* ───────── Chợ Quê (06:00–18:00, mở nguyên liệu theo cấp) ───────── */
const marketOpen = () => S.min >= DAY_START && S.min < EVENING_START;
function buyMarket(k) {
  const m = MARKET[k]; if (!m) return;
  if (!marketOpen()) { UI.toast('Chợ Quê chỉ họp từ 06:00 đến 18:00. Sáng mai quay lại nhé!'); Snd.sfx('bad'); return; }
  if (m.lv > S.lv) { UI.toast(`Nguyên liệu này mở bán ở Cấp ${m.lv}.`); Snd.sfx('bad'); return; }
  const slot = S.market[k] || (S.market[k] = { q: m.max, at: 0 });
  if (slot.q <= 0) {
    const left = Math.max(1, Math.ceil(slot.at - S.min));
    UI.toast(slot.at < EVENING_START ? `${m.n} tạm hết, sạp nhập lại sau ${left} phút.` : `${m.n} đã hết hàng hôm nay, hẹn 06:00 sáng mai.`);
    Snd.sfx('bad'); return;
  }
  if (!spend(m.price)) return;
  S.inv[k] = (S.inv[k] || 0) + 1;
  S.st.marketBuy++;
  slot.q--;
  if (slot.q <= 0) slot.at = S.min + m.restock;
  UI.toast(`Bỏ giỏ 1 ${m.n.toLowerCase()} tươi ngon.`, k);
  checkQuest();
  save(); UI.cho(UI.sel.stall || 'all'); UI.hud();
}
function tickMarket() {
  if (!marketOpen()) return;
  let refilled = 0;
  for (const k in MARKET) {
    const slot = S.market[k];
    if (slot && slot.q <= 0 && slot.at > 0 && S.min >= slot.at) {
      slot.q = MARKET[k].max; slot.at = 0; refilled++;
    }
  }
  if (refilled && map === 'cho') {
    UI.toast('Sạp hàng ở Chợ Quê vừa nhập thêm hàng mới!', 'cho');
    if (UI.cur === 'cho') UI.cho(UI.sel.stall || 'all');
  }
}

/* ───────── Vườn ───────── */
const plotBuyCost = () => { const bought = Math.max(0, plotCount(S) - 6); return PLOT_COSTS[Math.min(bought, PLOT_COSTS.length - 1)]; };
function buyPlot(i) {
  if (i < 0 || i >= PLOTS.length || S.plotOwned[i]) return;
  const cost = plotBuyCost();
  if (!spend(cost)) return;
  S.plotOwned[i] = 1;
  Snd.sfx('dig');
  burst('vuon', PLOTS[i].x, PLOTS[i].y, 14, ['#8D5524', '#9CCB5E', '#F4D35E']);
  pop('vuon', PLOTS[i].x, PLOTS[i].y - 16, 'Đã mở đất!', '#D8F0A0', 'leaf');
  UI.toast(`Đã mua ô đất #${i + 1} (${plotCount(S)}/${PLOTS.length} ô).`, 'leaf');
  checkQuest(); save(); UI.close(); UI.hud();
}
function initFarmActors() {
  chickens = [
    { kind: 0, x: 368, y: 108, dir: 'r', tx: 368, ty: 108, wait: 1.2, peck: 0, fr: 0, sp: 18 },
    { kind: 1, x: 404, y: 128, dir: 'l', tx: 404, ty: 128, wait: 2.0, peck: .8, fr: 0, sp: 16 },
    { kind: 2, x: 432, y: 114, dir: 'l', tx: 432, ty: 114, wait: .8, peck: 0, fr: 0, sp: 20 },
    { kind: 3, x: 386, y: 142, dir: 'r', tx: 386, ty: 142, wait: 1.5, peck: 0, fr: 0, sp: 22 }
  ];
  pigs = [
    { x: 678, y: 114, dir: 'r', tx: 678, ty: 114, wait: 1.4, eat: 0, fr: 0, sp: 15 },
    { x: 714, y: 128, dir: 'l', tx: 714, ty: 128, wait: 2.2, eat: 0, fr: 0, sp: 14 }
  ];
  cowActor = { x: 694, y: 214, dir: 'r', tx: 694, ty: 214, wait: 2.0, eat: 0, fr: 0, sp: 12 };
  dog = { x: 204, y: 96, dir: 'r', tx: 204, ty: 96, wait: 2.5, pose: 'sit', happy: 0, withHac: 0, sp: 42 };
}
function chickenFeedLabel() {
  if (!S.farm) return `Cho gà ăn thóc (${FEED_COST} xu)`;
  if (S.farm.feeds >= 3) return 'Đàn gà đã no hôm nay';
  if (S.farm.feedCd > 0) return 'Đàn gà đang ăn thóc…';
  return `Cho gà ăn thóc (${FEED_COST} xu)`;
}
function feedChickens() {
  if (S.farm.feeds >= 3) { UI.toast('Hôm nay đàn gà đã ăn đủ 3 bữa thóc rồi.'); Snd.sfx('bad'); return; }
  if (S.farm.feedCd > 0) { UI.toast(`Đợi thêm ${Math.ceil(S.farm.feedCd)}s để gà ăn xong nhé.`); Snd.sfx('bad'); return; }
  if (S.farm.eggs.length + S.farm.pendingEggs.length >= 6) { UI.toast('Nhặt bớt trứng trong bãi gà trước khi cho ăn nhé!'); Snd.sfx('bad'); return; }
  if (!spend(FEED_COST)) return;
  S.farm.feeds++; S.farm.feedCd = 28;
  S.farm.pendingEggs.push(5 + Math.random() * 3, 11 + Math.random() * 4);
  chickens.forEach((ch, idx) => { ch.tx = 352 + idx * 8; ch.ty = 104 + (idx % 2) * 8; ch.wait = 0; ch.peck = 3.5; });
  burst('vuon', 356, 102, 14, ['#F4D35E', '#FFE999', '#D9A048']);
  pop('vuon', 368, 90, 'Chiếp chiếp!', '#FFE999');
  Snd.sfx('pick'); UI.toast('Đã rải thóc vàng! Đàn gà mổ rộn rã, lát nữa sẽ có 2 quả trứng mới.'); save();
}
function spawnEgg() {
  if (!S.farm || S.farm.eggs.length >= 5) return;
  for (let t = 0; t < 10; t++) {
    const ex = 354 + Math.random() * 92, ey = 96 + Math.random() * 52;
    if (S.farm.eggs.every(eg => Math.hypot(eg.x - ex, eg.y - ey) > 16)) {
      S.farm.eggs.push({ id: S.farm.nextEggId++, x: Math.round(ex), y: Math.round(ey) });
      if (map === 'vuon') { pop('vuon', ex, ey - 10, 'Cục tác!', '#FFF6E4', 'trung'); Snd.sfx('cluck'); }
      save(); return;
    }
  }
}
function collectEgg(id, byStaff = false) {
  const idx = S.farm.eggs.findIndex(e => e.id === id);
  if (idx < 0) return;
  const eg = S.farm.eggs.splice(idx, 1)[0];
  S.inv.trung = (S.inv.trung || 0) + 1;
  S.st.eggs = (S.st.eggs || 0) + 1;
  pop('vuon', eg.x, eg.y - 14, '+1', '#FFE9A8', 'trung');
  burst('vuon', eg.x, eg.y, 6, ['#FFF6E4', '#F4D35E']);
  if (!byStaff) Snd.sfx('pick');
  checkQuest(); UI.hud(); save();
}
function petDog() {
  if (!dog) return;
  dog.dir = P.x >= dog.x ? 'r' : 'l';
  dog.happy = 4.2; dog.pose = 'happy'; dog.wait = 3.2; dog.tx = dog.x; dog.ty = dog.y;
  S.st.dogPet = (S.st.dogPet || 0) + 1;
  Snd.sfx('bark');
  burst('vuon', dog.x, dog.y - 10, 10, ['#FF6B8B', '#FFE999', '#FFFFFF']);
  if ((S.farm.dogPetCd || 0) <= 0) {
    S.farm.dogPetCd = 20;
    const pool = Object.keys(CROPS).filter(k => CROPS[k].lv <= S.lv);
    if ((S.farm.dogGifts || 0) < 3 && pool.length && Math.random() < .5) {
      const k = pool[Math.random() * pool.length | 0];
      S.farm.seeds[k] = (S.farm.seeds[k] || 0) + 1;
      S.farm.dogGifts = (S.farm.dogGifts || 0) + 1;
      pop('vuon', dog.x, dog.y - 20, '+1 hạt giống!', '#FFE999', k);
      UI.toast(`Cậu Vàng quấn quýt tha về 1 hạt ${CROPS[k].n} (gieo miễn phí đó)!`, k);
    } else {
      pop('vuon', dog.x, dog.y - 18, 'Gâu gâu! ♥', '#FF9EB5');
      UI.toast('Cậu Vàng vẫy đuôi tít mù quanh chân Phong.', 'heart');
    }
    save();
  } else {
    pop('vuon', dog.x, dog.y - 18, 'Gâu~ ♥', '#FFE9A8');
  }
  checkQuest();
}
const treeRipe = tr => tr && !tr.dead && tr.g >= (tr.need || FRUIT_TREES[tr.k].days);
function fruitSpotLabel(i) {
  const tr = S.farm && S.farm.trees ? S.farm.trees[i] : null;
  if (!tr) return 'Trồng Cây Ăn Quả';
  const ft = FRUIT_TREES[tr.k];
  if (tr.dead) return `Đào bỏ ${ft.n} già cỗi`;
  if (treeRipe(tr)) return `Hái ${ft.n} (Đã chín!)`;
  const left = Math.max(0, (tr.need || ft.days) - tr.g);
  return tr.w ? `${ft.n}: đã tưới (còn ${left} ngày)` : `Tưới ${ft.n} (còn ${left} ngày)`;
}
function useFruitSpot(slot) {
  const tr = S.farm.trees && S.farm.trees[slot];
  if (!tr || tr.dead || treeRipe(tr) || tr.w) { UI.fruitSpot(slot); return; }
  waterFruitTree(slot);
}
function currentNeighborHost() {
  if (S.farm && S.farm.neighbor) return S.farm.neighbor.reg;
  const list = ['bacba', 'culoi', 'belan', 'chihanh', 'anhtuan'];
  return list[(S.day - 1) % list.length];
}
function neighborGateLabel() {
  const nb = S.farm && S.farm.neighbor;
  if (nb) return `Sang nhà hàng xóm (${REG[nb.reg].n} đang gọi!)`;
  return 'Đi vào Sân Nhà Hàng Xóm';
}
function neighborHostLabel() {
  const nb = S.farm && S.farm.neighbor;
  if (nb) return `Gặp ${REG[nb.reg].n} (Đang cần giúp)`;
  return `Chào ${REG[currentNeighborHost()].n}`;
}
function tradeNeighborSpice() {
  if (S.farm.neighborTradeDay === S.day) { UI.toast('Hôm nay hàng xóm đổi gia vị rồi, mai lại mang rau sang nhé!'); Snd.sfx('bad'); return; }
  const pickVeg = () => {
    if ((S.inv.raumuong || 0) >= 2) return ['raumuong', 'raumuong'];
    if ((S.inv.caixanh || 0) >= 2) return ['caixanh', 'caixanh'];
    if ((S.inv.raumuong || 0) >= 1 && (S.inv.caixanh || 0) >= 1) return ['raumuong', 'caixanh'];
    return null;
  };
  const used = pickVeg();
  if (!used) {
    UI.toast(`${bankPick('neighbor', 'needMore', FALLBACK_DIALOGUE.neighborNeedMore)} (Cần 2 bó Rau muống hoặc Cải xanh)`);
    Snd.sfx('bad'); return;
  }
  used.forEach(k => S.inv[k]--);
  S.inv.giavi = (S.inv.giavi || 0) + 1;
  S.inv.rauthom = (S.inv.rauthom || 0) + 1;
  const host = currentNeighborHost();
  S.heart[host] = (S.heart[host] || 0) + 1;
  S.farm.neighborTradeDay = S.day;
  Snd.sfx('pick'); burst('hangxom', 240, 130, 12, ['#FFE999', '#7CC45A', '#FF9EB5']);
  pop('hangxom', 240, 108, '+1 Gia vị · +1 Rau thơm', '#D8F0A0');
  const nbLine = bankPick('neighbor', 'tradeOk', FALLBACK_DIALOGUE.neighborTradeOk);
  UI.toast(`${REG[host].n}: "${nbLine}" (+1 Gia vị, +1 Rau thơm, +1 Tim)`, 'heart');
  checkQuest(); save(); UI.neighborYard(); UI.hud();
}
function livestockLabel(kind) {
  const lv = LIVESTOCK[kind], st = S.farm && S.farm[kind];
  if (!st || !st.owned) return `Chuồng ${lv.n} (Chưa nuôi · ${lv.buy} xu)`;
  if (st.ready) return `${lv.n}: Đã có thu hoạch!`;
  if (st.fed) return `${lv.n}: Đã ăn no (Chờ sáng mai)`;
  return `Cho ${lv.n} ăn (${lv.feedCost} xu)`;
}
function unlockFarmZone(z) {
  const Z = FARM_ZONES[z]; if (!Z) return;
  if (S.farm[z]) return;
  if (S.lv < Z.lv) { UI.toast(`Cần đạt Cấp ${Z.lv} để mở ${Z.n}.`); Snd.sfx('bad'); return; }
  if (!spend(Z.cost)) return;
  S.farm[z] = true;
  Snd.sfx('rank'); confetti();
  UI.close(); UI.toast(`Đã mở rộng ${Z.n}!`, 'leaf');
  save(); UI.hud();
}
function plantFruitTree(slot, k) {
  const ft = FRUIT_TREES[k]; if (!ft) return;
  if (S.lv < ft.lv) { UI.toast(`Cây ${ft.n} mở ở Cấp ${ft.lv}.`); Snd.sfx('bad'); return; }
  if (S.farm.trees && S.farm.trees[slot]) { UI.toast('Hố này đang có cây, hãy đào bỏ cây cũ trước!'); Snd.sfx('bad'); return; }
  if (!spend(ft.cost)) return;
  S.farm.trees = S.farm.trees || [null, null, null];
  S.farm.trees[slot] = { k, g: 0, need: ft.days, w: 0, left: ft.maxH, dead: 0 };
  const sp = FRUIT_SPOTS[slot];
  Snd.sfx('dig'); burst('vuon', sp.x, sp.y, 12, ['#7CC45A', ft.col]);
  UI.close(); UI.toast(`Đã trồng ${ft.n}! Hãy tưới nước mỗi ngày (${ft.days} ngày ra quả, tối đa ${ft.maxH} vụ).`, 'leaf');
  save(); UI.hud();
}
function waterFruitTree(slot) {
  const tr = S.farm.trees && S.farm.trees[slot];
  if (!tr || tr.dead || treeRipe(tr) || tr.w) return;
  const sp = FRUIT_SPOTS[slot];
  tr.w = 1; S.st.water++;
  Snd.sfx('water'); burst('vuon', sp.x, sp.y - 6, 12, ['#9CE5F4', '#38A3D1']);
  pop('vuon', sp.x, sp.y - 26, 'Đã tưới', '#9CE5F4');
  UI.toast(`Đã tưới ${FRUIT_TREES[tr.k].n}! Mai cây sẽ lớn thêm.`, 'leaf');
  checkQuest(); save(); if (modal) UI.fruitSpot(slot); UI.hud();
}
function uprootFruitTree(slot) {
  const tr = S.farm.trees && S.farm.trees[slot];
  if (!tr) return;
  const ft = FRUIT_TREES[tr.k], sp = FRUIT_SPOTS[slot];
  S.farm.trees[slot] = null;
  Snd.sfx('dig'); burst('vuon', sp.x, sp.y, 14, ['#8C6342', '#A6955E', '#6B4226']);
  pop('vuon', sp.x, sp.y - 22, 'Đã đào gốc', '#E8D6B8');
  UI.toast(`Đã đào bỏ ${ft.n}. Giờ có thể trồng cây mới vào hố #${slot + 1}!`, 'leaf');
  save(); UI.fruitSpot(slot); UI.hud();
}
function harvestFruitTree(slot, mode = 'inv') {
  const tr = S.farm.trees && S.farm.trees[slot]; if (!tr || !treeRipe(tr)) return;
  const ft = FRUIT_TREES[tr.k], sp = FRUIT_SPOTS[slot];
  if (mode === 'fund' && tr.k === 'buoi') {
    if (S.farm.buoiFundDay === S.day) { UI.toast('Hôm nay đã dâng Bưởi Diễn lên Điện Thờ rồi.'); Snd.sfx('bad'); return; }
    S.farm.buoiFundDay = S.day;
    S.fund += 2; repDelta(1);
    pop('vuon', sp.x, sp.y - 28, '+2 Công đức', '#FFE070', 'lotus');
    UI.toast('Dâng Bưởi Diễn lên Điện Thờ (+2 Công đức, +1 Uy tín)!', 'lotus');
  } else {
    S.inv[ft.drop] = (S.inv[ft.drop] || 0) + ft.yield;
    pop('vuon', sp.x, sp.y - 28, `+${ft.yield}`, '#D8F0A0', ft.drop);
    UI.toast(`Hái ${ft.n}: nhận +${ft.yield} ${ITEMS[ft.drop].n}!`, ft.drop);
  }
  tr.left = Math.max(0, (typeof tr.left === 'number' ? tr.left : ft.maxH) - 1);
  if (tr.left <= 0) {
    tr.dead = 1; tr.g = 0; tr.w = 0;
    UI.toast(`${ft.n} đã già cỗi hết ${ft.maxH} vụ — hãy đào bỏ để trồng cây mới!`, 'leaf');
  } else {
    tr.g = 0; tr.need = ft.regrowDays; tr.w = 0;
  }
  Snd.sfx('pick'); burst('vuon', sp.x, sp.y - 16, 14, [ft.col, '#FFFCE0', '#7CC45A']);
  gainXp(1); checkQuest(); save(); UI.close(); UI.hud();
}
function buyLivestock(kind) {
  const lv = LIVESTOCK[kind], st = S.farm[kind]; if (!lv || !st) return;
  if (st.owned >= lv.max) return;
  if (S.lv < lv.lv) { UI.toast(`Cần đạt Cấp ${lv.lv} để nuôi ${lv.n}.`); Snd.sfx('bad'); return; }
  if (!spend(lv.buy)) return;
  st.owned++;
  st.left = (st.left || 0) + lv.maxH;
  Snd.sfx('rank');
  UI.toast(`Đã đón 1 chú ${lv.n} về chuồng! Cho ăn để qua đêm sáng mai thu hoạch.`, 'heart');
  save(); UI.livestockPanel(kind); UI.hud();
}
function feedLivestock(kind, useVeggie = false) {
  const lv = LIVESTOCK[kind], st = S.farm[kind]; if (!lv || !st || !st.owned || st.fed || st.ready) return;
  if (useVeggie && kind === 'pig') {
    const have = (S.inv.raumuong || 0) + (S.inv.caixanh || 0);
    if (have < 2) { UI.toast('Cần 2 bó rau vườn (Rau muống/Cải xanh) để cho heo ăn.'); Snd.sfx('bad'); return; }
    let need = 2;
    while (need > 0 && (S.inv.raumuong || 0) > 0) { S.inv.raumuong--; need--; }
    while (need > 0 && (S.inv.caixanh || 0) > 0) { S.inv.caixanh--; need--; }
  } else if (!spend(lv.feedCost)) return;
  st.fed = 1;
  if (kind === 'pig') pigs.forEach(p => { p.eat = 4; });
  else if (cowActor) cowActor.eat = 4;
  Snd.sfx('pick');
  UI.toast(`Đã cho ${lv.n} ăn no! Sáng hôm sau sẽ sẵn sàng thu hoạch nguyên liệu.`, 'heart');
  save(); UI.livestockPanel(kind); UI.hud();
}
function collectLivestock(kind) {
  const lv = LIVESTOCK[kind], st = S.farm[kind]; if (!lv || !st || !st.ready) return;
  const mul = Math.max(1, st.owned), bx = 688, by = kind === 'pig' ? 108 : 204;
  st.ready = 0; st.fed = 0;
  const qty = lv.yield * mul;
  S.inv[lv.drop] = (S.inv[lv.drop] || 0) + qty;
  let extra = '';
  if (kind === 'pig' && lv.bonusDrop) { S.inv[lv.bonusDrop] = (S.inv[lv.bonusDrop] || 0) + 1; extra = ` & +1 ${ITEMS[lv.bonusDrop].n}`; }
  if (kind === 'cow') {
    let wCnt = 0;
    for (let i = 0; i < S.plots.length && wCnt < 6; i++) if (S.plots[i] && !S.plots[i].w) { S.plots[i].w = 1; wCnt++; }
    if (wCnt) extra = ` & Bò phụ tưới ẩm ${wCnt} luống rau!`;
  }
  st.left = Math.max(0, (st.left || mul * lv.maxH) - mul);
  if (st.left <= 0) {
    st.owned = 0;
    extra += ` (Hết ${lv.maxH} lứa — đón lứa mới ở chuồng!)`;
  }
  pop('vuon', bx, by - 16, `+${qty}`, '#D8F0A0', lv.drop);
  UI.toast(`Thu hoạch ${lv.n}: nhận +${qty} ${ITEMS[lv.drop].n}${extra}`, lv.drop);
  Snd.sfx('rank'); burst('vuon', bx, by, 14, ['#FFE999', '#7CC45A', '#FFFFFF']);
  gainXp(1); checkQuest(); save(); UI.close(); UI.hud();
}
function answerNeighbor(give) {
  const nb = S.farm && S.farm.neighbor; if (!nb) return;
  const R_ = REG[nb.reg], it = ITEMS[nb.item];
  if (give) {
    if ((S.inv[nb.item] || 0) < 1) { UI.toast(`Kho đang hết ${it.n} rồi!`); Snd.sfx('bad'); return; }
    S.inv[nb.item]--;
    S.heart[nb.reg] = (S.heart[nb.reg] || 0) + 2;
    repDelta(2);
    S.farm.neighborGiftPending = nb.reg;
    S.farm.neighbor = null;
    Snd.sfx('rank'); burst(map, P.x, P.y - 12, 14, ['#FF9EB5', '#FFE999', '#FFFFFF']);
    pop(map, P.x, P.y - 26, '+2 Uy tín ♥', '#FF9EB5', 'heart');
    UI.close(); UI.toast(`Đã tặng 1 ${it.n} cho ${R_.n}! (+2 Uy tín, +2 tim · Sáng mai sẽ có quà đáp lễ).`, 'heart');
  } else {
    S.farm.neighbor = null;
    Snd.sfx('click');
    UI.close(); UI.toast(`${R_.n} cười xòa: "Không sao đâu cháu, bác chạy ù ra chợ lấy cũng được!"`);
  }
  checkQuest(); save(); UI.hud();
}
function tickFarm(dt) {
  if (S.farm.feedCd > 0) S.farm.feedCd = Math.max(0, S.farm.feedCd - dt);
  if (S.farm.dogPetCd > 0) S.farm.dogPetCd = Math.max(0, S.farm.dogPetCd - dt);
  if (S.farm.orchard) {
    if (S.farm.neighbor) {
      if (S.min >= S.farm.neighbor.leaveAt) S.farm.neighbor = null;
    } else if ((S.farm.neighborCountDay || 0) < 2 && ((S.min >= 510 && S.min <= 680) || (S.min >= 900 && S.min <= 1060))) {
      S.farm.neighborCd = (S.farm.neighborCd ?? 25) - dt;
      if (S.farm.neighborCd <= 0) {
        const pick = NEIGHBOR_REQS[Math.random() * NEIGHBOR_REQS.length | 0];
        S.farm.neighbor = { reg: pick.reg, item: pick.item, line: pick.line, leaveAt: S.min + 110 };
        S.farm.neighborCountDay = (S.farm.neighborCountDay || 0) + 1;
        S.farm.neighborCd = 95;
        if (map === 'vuon' || map === 'hangxom') UI.toast(`${REG[pick.reg].n} đang gọi nhờ việc bên sân hàng xóm!`, 'heart');
      }
    }
  }
  if (S.farm.barn) {
    const pigCount = S.farm.pig ? S.farm.pig.owned : 0;
    for (let i = 0; i < pigCount && i < pigs.length; i++) {
      const p = pigs[i], dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
      if (d > 1.5) { p.dir = dx >= 0 ? 'r' : 'l'; const mv = Math.min(d, p.sp * dt); p.x += dx / d * mv; p.y += dy / d * mv; p.fr = Math.floor(T * 6) & 1; }
      else if (p.eat > 0) { p.eat = Math.max(0, p.eat - dt); p.fr = Math.sin(T * 10) > 0 ? 1 : 0; }
      else if (p.wait > 0) { p.wait -= dt; p.fr = 0; }
      else { p.tx = 648 + Math.random() * 84; p.ty = 98 + Math.random() * 40; p.wait = 1.8 + Math.random() * 2.5; }
    }
    if (cowActor && S.farm.cow && S.farm.cow.owned) {
      const c = cowActor, dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
      if (d > 1.5) { c.dir = dx >= 0 ? 'r' : 'l'; const mv = Math.min(d, c.sp * dt); c.x += dx / d * mv; c.y += dy / d * mv; c.fr = Math.floor(T * 5) & 1; }
      else if (c.eat > 0) { c.eat = Math.max(0, c.eat - dt); c.fr = Math.sin(T * 8) > 0 ? 1 : 0; }
      else if (c.wait > 0) { c.wait -= dt; c.fr = 0; }
      else { c.tx = 652 + Math.random() * 78; c.ty = 202 + Math.random() * 34; c.wait = 2.4 + Math.random() * 3.0; }
    }
  }
  if (S.farm.pendingEggs.length) {
    for (let i = S.farm.pendingEggs.length - 1; i >= 0; i--) {
      S.farm.pendingEggs[i] -= dt;
      if (S.farm.pendingEggs[i] <= 0) { S.farm.pendingEggs.splice(i, 1); spawnEgg(); }
    }
  }
  // Rau củ lớn theo thời gian thực khi đã tưới nước (5 phút · 30 phút · 1 tiếng)
  let ripeNow = 0;
  for (let i = 0; i < S.plots.length; i++) {
    const p = S.plots[i];
    if (p && p.w && CROPS[p.c] && (p.elapsed || 0) < CROPS[p.c].growSec) {
      p.elapsed = Math.min(CROPS[p.c].growSec, (p.elapsed || 0) + dt);
      if (p.elapsed >= CROPS[p.c].growSec) ripeNow++;
    }
  }
  if (ripeNow && (tickFarm._rt || 0) <= 0) {
    tickFarm._rt = 6;
    if (map === 'vuon' || map === 'quan') UI.toast(ripeNow > 1 ? `Có ${ripeNow} luống rau ngoài vườn vừa chín!` : 'Một luống rau ngoài vườn đã chín, ra thu hoạch nhé!', 'leaf');
  }
  if ((tickFarm._rt || 0) > 0) tickFarm._rt -= dt;
  for (const ch of chickens) {
    const dx = ch.tx - ch.x, dy = ch.ty - ch.y, d = Math.hypot(dx, dy);
    if (d > 1.5) {
      ch.dir = dx >= 0 ? 'r' : 'l';
      const mv = Math.min(d, ch.sp * dt);
      ch.x += dx / d * mv; ch.y += dy / d * mv;
      ch.fr = Math.floor(T * 7) & 1; ch.peck = 0;
    } else if (ch.peck > 0) {
      ch.peck = Math.max(0, ch.peck - dt);
      ch.fr = Math.sin(T * 14) > 0 ? 1 : 0;
    } else if (ch.wait > 0) {
      ch.wait -= dt; ch.fr = 0;
    } else if (Math.random() < .42) {
      ch.peck = 1.2 + Math.random() * 1.4;
    } else {
      ch.tx = 348 + Math.random() * 102;
      ch.ty = 94 + Math.random() * 54;
      ch.wait = 1.4 + Math.random() * 2.6;
    }
  }
  if (dog) {
    if (dog.happy > 0) { dog.happy = Math.max(0, dog.happy - dt); dog.pose = 'happy'; return; }
    if (dog.withHac > 0) { dog.withHac = Math.max(0, dog.withHac - dt); dog.pose = 'sit'; return; }
    const dx = dog.tx - dog.x, dy = dog.ty - dog.y, d = Math.hypot(dx, dy);
    if (d > 1.5) {
      dog.dir = dx >= 0 ? 'r' : 'l'; dog.pose = 'walk';
      const mv = Math.min(d, dog.sp * dt);
      dog.x += dx / d * mv; dog.y += dy / d * mv;
    } else if (dog.wait > 0) {
      dog.wait -= dt; if (dog.pose === 'walk') dog.pose = Math.random() < .65 ? 'sit' : 'idle';
    } else {
      dog.tx = 118 + Math.random() * 146;
      dog.ty = 90 + Math.random() * 22;
      dog.wait = 2.5 + Math.random() * 3.5;
    }
  }
}
const fmtCropTime = sec => {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 3600) return Math.floor(s / 3600) + 'g' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + 'p';
  if (s >= 300) return Math.ceil(s / 60) + 'p';
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
const ripe = p => p && CROPS[p.c] && (p.elapsed || 0) >= CROPS[p.c].growSec;
const plotStage = p => { const r = (p.elapsed || 0) / CROPS[p.c].growSec; return r >= 1 ? 2 : r >= .45 ? 1 : 0; };
const plotName = i => {
  const p = S.plots[i];
  if (!p) return 'Gieo hạt';
  const c = CROPS[p.c], rem = Math.max(0, c.growSec - (p.elapsed || 0));
  if (ripe(p)) return 'Thu hoạch ' + c.n;
  return p.w ? `${c.n}: đang lớn (${fmtCropTime(rem)})` : `Tưới ${c.n} (bắt đầu mọc · ${fmtCropTime(rem)})`;
};
function harvest(i) {
  const p = S.plots[i], k = CROPS[p.c];
  S.inv[p.c] += k.yield;
  S.st.harvest++;
  if (p.c === 'cachua') S.st.h_cachua++;
  pop('vuon', PLOTS[i].x, PLOTS[i].y - 20, `+${k.yield}`, '#D8F0A0', p.c);
  burst('vuon', PLOTS[i].x, PLOTS[i].y, 8, ['#7CC45A', '#B4E07A']);
  const rem = (typeof p.left === 'number' ? p.left : (k.maxH || 1)) - 1;
  if (rem > 0) { p.elapsed = 0; p.w = 0; p.left = rem; } else S.plots[i] = null;
  if (!S.codex.includes('dia')) setTimeout(() => learn('dia'), 700);
  gainXp(1);
  checkQuest();
  UI.hud();
}
function usePlot(i) {
  const p = S.plots[i];
  if (!p) return UI.seed(i);
  if (ripe(p)) { harvest(i); Snd.sfx('pick'); return; }
  const c = CROPS[p.c], rem = Math.max(0, c.growSec - (p.elapsed || 0));
  if (!p.w) {
    p.w = 1; S.st.water++; Snd.sfx('water');
    burst('vuon', PLOTS[i].x, PLOTS[i].y - 8, 12, ['#9CE5F4', '#38A3D1']);
    pop('vuon', PLOTS[i].x, PLOTS[i].y - 18, `Đếm giờ ${fmtCropTime(rem)}`, '#9CE5F4');
    P.act = .4;
  } else UI.toast(`${c.n} đang lớn — còn ${fmtCropTime(rem)} thực.`);
}
function plant(i, c) {
  const free = S.farm && S.farm.seeds && (S.farm.seeds[c] || 0) > 0;
  if (free) { S.farm.seeds[c]--; UI.toast(`Gieo miễn phí hạt ${CROPS[c].n} từ Cậu Vàng!`, c); }
  else if (!spend(CROPS[c].cost)) return;
  S.plots[i] = { c, elapsed: 0, w: 0, left: CROPS[c].maxH || 1 }; S.st.plant++; Snd.sfx('dig'); burst('vuon', PLOTS[i].x, PLOTS[i].y, 8, ['#8D5524', '#5A3424']);
}

/* ───────── Các tương tác khác ───────── */
function sweep(i) { S.dust[i] = 0; Snd.sfx('sweep'); burst('quan', DUST[i][0], DUST[i][1], 18, ['#CBB89D', '#E8DCC4', '#FFE999']); pop('quan', DUST[i][0], DUST[i][1] - 16, 'Sạch bong!', '#FFF6E4', 'star'); save(); }
function talkMe() {
  const first = !S.st.me; S.st.me++;
  let line;
  const busy = quanBusyStats();
  if (busy.waiting >= 3) {
    line = bankPick('me', 'busy', FALLBACK_DIALOGUE.meBusy);
  } else if (S.min < 570) {
    line = bankPick('me', 'morning', FALLBACK_DIALOGUE.meMorning);
  } else if (S.min < 960) {
    line = bankPick('me', 'noon', FALLBACK_DIALOGUE.meNoon);
  } else if (S.min < 1140) {
    line = bankPick('me', 'evening', FALLBACK_DIALOGUE.meEvening);
  } else {
    line = bankPick('me', 'night', FALLBACK_DIALOGUE.meNight);
  }
  const mixLine = Math.random() < .35 && typeof ME_SAY !== 'undefined' && ME_SAY.length
    ? ME_SAY[S.st.me % ME_SAY.length]
    : line;
  UI.say('me', 'Mẹ', first ? ['Dậy sớm thế con? Ngoài ngõ sương còn chưa tan đâu.', 'Đừng vội làm mọi thứ thật lớn ngay. Quét dọn góc bếp, gieo luống rau trước rồi hẵng mở cửa.', 'Cứ mỗi bát cơm nóng nấu bằng cả tấm lòng, khách sẽ tự tìm về thôi con ạ.'] : [mixLine], () => {
    if (!S.codex.includes('tinnguong')) learn('tinnguong');
  });
}
function pray() {
  P.dir = 'u'; P.bow = 2.6; S.st.pray = (S.st.pray || 0) + 1; Snd.bell(0, .12, 520);
  if (S.eq && (S.eq.outfitP === 'ao_nguthan' || S.eq.outfitP === 'ao_tacdisan')) { S.fund += 1; pop('dientho', P.x, P.y - 36, '+1 Công đức', '#FFE070'); }
  if (S.prayRepDay !== S.day) { S.prayRepDay = S.day; repDelta(1); }
  const k = S.codex.includes('thandien');
  const prayMsg = k ? bankPick('shrine', 'incense', FALLBACK_DIALOGUE.shrineIncense) : 'Nén hương đầu tiên kể từ ngày Phong trở về quê nhà.';
  UI.toast(prayMsg);
  if (!k) setTimeout(() => learn('thandien'), 2500);
  checkQuest();
}
function chiaLoc() { if (S.fund < 30 || S.locDay === S.day) return; S.fund -= 30; S.locDay = S.day; S.st.loc++; for (const k in REG) S.heart[k] = (S.heart[k] || 0) + 1; repDelta(3); Snd.sfx('rank'); confetti(); UI.close(); UI.toast(`${bankPick('shrine', 'drawLot', ['Phần lộc thơm thảo đã gửi tới tay bà con trong làng.'])} (+3đ Uy tín, +1 Tim khách quen)`, 'loc'); if (!S.codex.includes('chialoc')) setTimeout(() => learn('chialoc'), 1600); save(); }
function toggleOpen() {
  if (!S.open && (S.rep ?? REP_INIT) < REP_MIN_OPEN) {
    UI.toast(`Uy tín còn ${S.rep}/100 (< ${REP_MIN_OPEN}đ), quán đang bị đình chỉ! Hãy sắm đồ trang trí, nâng món hoặc chia lộc để khôi phục.`, 'rep');
    Snd.sfx('bad');
    return;
  }
  if (!S.open && S.min >= LUNCH_END) {
    UI.toast('Đã qua 14:00, chiều và tối là giờ chuẩn bị nguyên liệu & lễ điện. Mai mở bếp tiếp nhé.');
    return;
  }
  S.open = !S.open;
  if (S.open) { S.st.opened++; spawnT = Math.min(spawnT, 2); }
  Snd.sfx(S.open ? 'rank' : 'click');
  UI.toast(S.open ? 'Lật biển mở cửa! Đợi chút sẽ có khách đầu ngõ ghé vào.' : 'Tạm hạ biển nghỉ tay. Khách đang ngồi cứ phục vụ nốt cho chu đáo.');
  UI.hud();
}
function talkGuest() { const G = guest.g; UI.say(G.id, `${G.n} · ${G.r}`, G.say, () => { if (!guest || guest.done) return; guest.done = 1; for (const k in G.gift) { S.inv[k] += G.gift[k]; } UI.toast(`${G.n} tặng ` + Object.entries(G.gift).map(([k, n]) => `${n} ${(ITEMS[k] || CROPS[k]).n.toLowerCase()}`).join(', '), 'box'); if (!S.codex.includes(G.page)) learn(G.page); walk(guest, 214, 264, () => { guest = null; }); }); }
function nextDay() {
  for (const b of bills) { S.coins += b.xu; S.today.xu += b.xu; S.today.served++; S.st.served++; S.st.bill++; if ((b.groupSize || 1) >= 2) S.st.groupSrv = (S.st.groupSrv || 0) + 1; }
  bills = []; lureCd = 0; pendingGroupSize = 0;
  S.day++; S.min = DAY_START; S.open = false;
  if ((S.rep ?? REP_INIT) < REP_INIT) { S.rep = Math.min(REP_INIT, (S.rep ?? REP_INIT) + 3); if (S.rep >= REP_MIN_OPEN) S.repLocked = false; }
  const expired = [];
  for (const k in STAFF) if (S.staff[k] > 0 && S.staffDays[k] > 0) {
    S.staffDays[k]--;
    if (S.staffDays[k] <= 0) expired.push(STAFF[k].n);
  }
  S.market = freshMarket(); for (let i = 0; i < S.plots.length; i++) { const p = S.plots[i]; if (p && p.w && CROPS[p.c]) { p.elapsed = Math.min(CROPS[p.c].growSec, (p.elapsed || 0) + 1800); p.w = 0; } }
  if (Array.isArray(S.farm.trees)) {
    for (const tr of S.farm.trees) {
      if (tr && !tr.dead && !treeRipe(tr) && tr.w) { tr.g++; tr.w = 0; }
    }
  }
  for (const k of ['pig', 'cow']) {
    const st = S.farm[k];
    if (st && st.owned && st.fed && !st.ready) { st.ready = 1; st.fed = 0; }
  }
  S.farm.feeds = 0; S.farm.feedCd = 0; S.farm.dogGifts = 0; S.farm.dogPetCd = 0; S.farm.pendingEggs = [];
  S.farm.neighbor = null; S.farm.neighborCountDay = 0; S.farm.neighborCd = 20;
  if (S.farm.neighborGiftPending) {
    const rg = S.farm.neighborGiftPending; S.farm.neighborGiftPending = null;
    const gifts = ['thit', 'tomca', 'duame', 'nammien'].filter(k => ITEMS[k].lv <= S.lv + 5);
    const gk = gifts[Math.random() * gifts.length | 0] || 'thit';
    S.inv[gk] = (S.inv[gk] || 0) + 2;
    setTimeout(() => UI.toast(`${REG[rg].n} gửi quà đáp lễ qua hàng rào: +2 ${ITEMS[gk].n}!`, gk), 900);
  }
  if (S.dinh) { S.dinh.gamesWonToday = 0; S.dinh.candyUsed = {}; S.dinh.incenseDay = 0; S.dinh.photoDay = 0; S.dinh.teaDay = 0; }
  if (S.farm.eggs.length < 4) spawnEgg();
  S.today = { served: 0, xu: 0, sad: 0 }; cust = []; guest = null; stoves = [{}, {}]; carry = []; mini = null; spawnT = 4; eveningSpawnT = 5; map = 'quan'; P.map = 'quan'; P.x = 214; P.y = 120; P.path = null; doorAnim = 0; shrineDoorAnim = 0; dienthoDoorAnim = 0; Snd.switchArea('quan');
  syncCrew(); initFarmActors();
  crew.forEach(c => { c.x = c.home[0]; c.y = c.home[1]; c.path = null; c.cb = null; c.item = null; c.wait = 0; c.sit = 0; c.chatT = 5; c.targetStove = -1; c.dir = 'd'; });
  Snd.sfx('rooster');
  if (expired.length) UI.toast(`Hết hợp đồng 30 ngày: ${expired.join(', ')} — vào Nhân viên để gia hạn!`, 'staff');
  checkQuest(); save(); UI.hud();
}

/* ───────── Hoạt động & Hàng hóa Đình Làng ───────── */
function buyDinhItem(k) {
  const it = DINH_SHOP[k]; if (!it) return;
  if (k === 'trada') { drinkIcedTea(); return; }
  if (k === 'nonla') {
    S.eq = S.eq || { floor: '', stove: '', outfitP: '', outfitM: '', hat: '' };
    if (S.decor.includes('nonla')) {
      S.eq.hat = S.eq.hat === 'nonla' ? '' : 'nonla';
      Snd.sfx('click');
      UI.toast(S.eq.hat === 'nonla' ? 'Phong đã đội Nón lá (+10% tốc độ ngoài trời)!' : 'Phong đã cất Nón lá.', 'nonla');
      save(); if (UI.cur === 'dinhshop') UI.dinhshop(); return;
    }
    if (!spend(it.c)) return;
    S.decor.push('nonla'); S.eq.hat = 'nonla';
    UI.toast('Đã mua Nón lá cổ truyền! Phong tự đội khi ra ngoài trời (+10% tốc độ).', 'nonla');
    save(); if (UI.cur === 'dinhshop') UI.dinhshop(); return;
  }
  if (!spend(it.c)) return;
  S.pouch = S.pouch || freshPouch();
  S.pouch[k] = (S.pouch[k] || 0) + 1;
  const dinhBuyLine = k === 'tohe'
    ? bankPick('dinh', 'ngheNhanToHe', FALLBACK_DIALOGUE.dinh.baTam)
    : 'Chợ phiên cổng đình luôn có sẵn cho cháu nhé!';
  UI.toast(`${dinhBuyLine} Đã bỏ túi 1 ${it.n}.`, k);
  if (k === 'tohe' && !S.codex.includes('tohe')) setTimeout(() => learn('tohe'), 700);
  save(); if (UI.cur === 'dinhshop') UI.dinhshop();
}
function drinkIcedTea() {
  if (!spend(DINH_SHOP.trada.c)) return;
  S.dinh = S.dinh || freshDinh();
  S.dinh.teaBoostT = 180;
  const rk = Object.keys(REG), r = REG[rk[Math.random() * rk.length | 0]];
  S.dinh.teaHint = `Tin gốc đa: ${r.n} thường chuộng ${DISH[r.like].n} (${FLAV[r.fl].s}).`;
  Snd.sfx('water');
  const teaLine = bankPick('dinh', 'baTam', FALLBACK_DIALOGUE.dinh.coHoa);
  UI.toast(`"${teaLine}" — ${S.dinh.teaHint}`, 'trada');
  if (!S.codex.includes('trada')) setTimeout(() => learn('trada'), 800);
  save();
}
function ringVillageDrum() {
  Snd.sfx('drumBig');
  pop('dinh', 385, 96, 'Tùng! Tùng!', '#FFE999', 'rank');
  if (!S.codex.includes('dinhlang')) learn('dinhlang');
  else UI.toast('Tiếng trống Đình vang rền qua lũy tre — Hội làng mở từ 14:00 chiều nhé!', 'rank');
}
function useGiftOnCustomer(c, k) {
  if (!c || c.st !== 'wait') return;
  S.pouch = S.pouch || freshPouch();
  S.dinh = S.dinh || freshDinh();
  if ((S.pouch[k] || 0) <= 0) { UI.toast(`Hết ${DINH_SHOP[k].n} trong túi! Sang Chợ Đình để mua nhé.`, k); return; }
  if (k === 'keoduong') {
    const used = (S.dinh.candyUsed && S.dinh.candyUsed[c.id]) || 0;
    if (used >= 2) { UI.toast('Vị khách này hôm nay đã nhận đủ Kẹo đường rồi!'); return; }
    S.pouch.keoduong--;
    S.dinh.candyUsed = S.dinh.candyUsed || {}; S.dinh.candyUsed[c.id] = used + 1;
    if (c.reg) S.heart[c.reg] = (S.heart[c.reg] || 0) + 1;
    c.pa = Math.min(c.pm, c.pa + c.pm * .15);
    c.love = 2.6; Snd.sfx('heart');
    pop('quan', c.x, c.y - 54, '+1 Tim (Kẹo đường!)', '#FFE070', 'keoduong');
    UI.toast('Tặng Kẹo đường khiến khách rất vui (+1 tim thân thiết).', 'keoduong');
  } else if (k === 'tohe') {
    S.pouch.tohe--;
    c.pa = Math.min(c.pm, c.pa + c.pm * .35);
    if (c.reg) S.heart[c.reg] = (S.heart[c.reg] || 0) + 2;
    c.love = 3.2; Snd.sfx('heart');
    pop('quan', c.x, c.y - 58, '+35% Chờ & +2 Tim!', '#FFB8C4', 'tohe');
    UI.toast('Khách thích thú ngắm chú Tò he! Hồi mạnh kiên nhẫn & +2 tim.', 'tohe');
  }
  save(); UI.close(); UI.hud();
}
function offerIncenseDinh() {
  S.pouch = S.pouch || freshPouch(); S.dinh = S.dinh || freshDinh();
  if ((S.pouch.huongtram || 0) <= 0) { UI.toast('Trong túi chưa có Hương trầm Đình Làng rồi.', 'huongtram'); return; }
  if (S.dinh.incenseDay === S.day) { UI.toast('Hôm nay con đã dâng Hương trầm rồi, để dành lòng thành cho ngày mai nhé.'); return; }
  S.pouch.huongtram--; S.dinh.incenseDay = S.day; S.fund += 3;
  repDelta(2); Snd.bell(0, .14, 520);
  UI.toast(`${bankPick('shrine', 'incense', FALLBACK_DIALOGUE.shrineIncense)} (+3 Công đức, +2đ Uy tín)`, 'huongtram');
  UI.dien(); save();
}
function takeFlowerPhoto(pose = 'day') {
  S.dinh = S.dinh || freshDinh();
  S.dinh.photos = (S.dinh.photos || 0) + 1;
  Snd.sfx('camera');
  let isFirst = false;
  const coHoaLine = bankPick('dinh', 'coHoa', ['Hoa sáng nay còn đọng sương, chụp góc này đẹp lắm!']);
  let msg = `Tách! "${coHoaLine}"`;
  if (S.dinh.photoDay !== S.day) {
    S.dinh.photoDay = S.day;
    repDelta(1);
    isFirst = true;
    msg = `Tách! "${coHoaLine}" (+1đ Uy tín hôm nay!)`;
  }
  // Chụp vùng cảnh quanh Xe Hoa để dựng khung ảnh kỷ niệm ấm áp trên màn hình
  let snap = null;
  try {
    snap = mk(124, 82);
    const sx = clamp((152 - camX - 62) * RES, 0, Math.max(0, lo.width - 124 * RES));
    const sy = clamp((122 - 42) * RES, 0, Math.max(0, lo.height - 82 * RES));
    snap.g.imageSmoothingEnabled = false;
    snap.g.drawImage(lo, sx, sy, 124 * RES, 82 * RES, 0, 0, 124, 82);
  } catch (e) { snap = null; }
  const poseName = pose === 'ao' ? 'Áo dài bên sen' : pose === 'banh' ? 'Bên hướng dương' : 'Xe Hoa Đình Làng';
  photoFx = { t: 0, dur: 3.2, snap, day: S.day, min: S.min, first: isFirst, poseName };
  if (!S.codex.includes('dinhlang')) setTimeout(() => learn('dinhlang'), 700);
  UI.toast(msg, 'xehoa');
  save(); UI.hud();
}
function rewardDinhGame(gameLabel) {
  S.dinh = S.dinh || freshDinh();
  S.dinh.gamesDay = (S.dinh.gamesDay || 0) + 1;
  S.dinh.gamesWonToday = (S.dinh.gamesWonToday || 0) + 1;
  Snd.sfx('rank'); confetti();
  if (!S.codex.includes('trodangian')) setTimeout(() => learn('trodangian'), 900);
  if (S.dinh.gamesWonToday <= 3) {
    const bonus = 18;
    pay(bonus);
    const rKeys = Object.keys(REG), rk = rKeys[Math.random() * rKeys.length | 0];
    S.heart[rk] = (S.heart[rk] || 0) + 1;
    UI.toast(`Thắng ${gameLabel} rồi! Bà con vỗ tay thưởng +${bonus} xu & ${REG[rk].n} quý thêm +1 tim (${S.dinh.gamesWonToday}/3 lượt hôm nay).`, 'chess');
  } else {
    UI.toast(`Thắng ${gameLabel}! Đánh vui quá xá (hôm nay nhận đủ 3/3 lượt thưởng xu rồi).`, 'chess');
  }
  save();
}
function quanBusyStats() {
  const waiting = cust.filter(c => c.map === 'quan' && !c.onlyPray && !c.gone && ['queued', 'in', 'toShrine', 'pray', 'bow', 'fromShrine', 'wait'].includes(c.st)).length;
  const eating = cust.filter(c => c.map === 'quan' && !c.onlyPray && !c.gone && ['eat', 'doneEat'].includes(c.st)).length;
  const activeStoves = stoves.filter(s => s.dish).length;
  const readyStoves = stoves.filter(s => s.done).length;
  return { waiting, eating, totalGuests: waiting + eating, activeStoves, readyStoves, billCount: bills.length };
}
function go(m, x, y, force = false) {
  if (fadeTo || modal) return;
  if (map === 'quan' && m !== 'quan' && !force) {
    const st = quanBusyStats();
    if (st.waiting > 0 || st.eating > 0 || st.activeStoves > 0) {
      P.path = null;
      if (P.y < 100) P.y += 12; else if (P.y > 220) P.y -= 12;
      UI.leaveWarn(m, x, y, st);
      return;
    }
  }
  const from = map;
  Snd.switching = true;
  Snd.cutMusic(.14);
  if (from === 'dientho' && m !== 'dientho') Snd.stopShrine();
  fadeTo = () => {
    map = P.map = m; P.x = x; P.y = y; P.path = null;
    P.dir = m === 'cho' ? 'l' : (m === 'lang' && x < 40) ? 'r' : (m === 'dientho' || m === 'hangxom' || (m === 'quan' && y > 200)) ? 'u' : 'd';
    if ((from === 'quan' && m === 'dientho') || (from === 'dientho' && m === 'quan')) { shrineDoorAnim = 1; dienthoDoorAnim = 1; }
    Snd.switchArea(m); UI.hud();
  };
  Snd.sfx('shutter');
}

/* ───────── Nhân viên tự động (30 ngày hợp đồng & tính cách riêng) ───────── */
function tickCrew(dt) {
  for (const e of crew) {
    const st = STAFF[e.id]; if (!st) continue;
    const lv = S.staff[e.id] || 1, sp = (31 + lv * 5.5) * (st.fast || 1) / (st.slow || 1);
    const bk = STAFF_BANK_KEY[e.id];
    if (bk && e.map === map) {
      e.talkCd = (e.talkCd ?? (8 + Math.random() * 14)) - dt;
      if (e.talkCd <= 0 && !e.mv) {
        e.talkCd = 18 + Math.random() * 18;
        const msg = bankPick('staff', bk, FALLBACK_DIALOGUE.staff[bk] || ['Để em phụ tay nhé!']);
        pop(e.map, e.x, e.y - 42, shortPopText(msg, 24), '#FFE9A8');
      }
    }
    step(e, dt, sp); if (e.path) continue; if (e.wait > 0) { e.wait -= dt; continue; }
    if (st.role === 'waiter') {
      if (e.item) {
        const c = cust.find(c => c.by === e && c.map === 'quan' && c.st === 'wait' && c.ordered) || cust.find(c => c.map === 'quan' && c.st === 'wait' && c.ordered && !c.by && c.dish === e.item.dish);
        if (!c) { e.item = null; continue; }
        c.by = e;
        walk(e, c.seat.x + (c.seat.i === 0 ? -8 : c.seat.i === 1 ? 8 : 14), c.seat.y + 3, () => {
          if (c.st === 'wait') { serve(c, e.item, e.id); e.item = null; }
          e.wait = st.fast ? 1.45 : 2.0;
        });
      } else {
        const i = stoves.findIndex(s => s.done && !s.by && (!(map === 'quan' && P.y < 124) || (s.doneT || 0) >= 1.2) && cust.some(c => c.map === 'quan' && c.st === 'wait' && c.ordered && !c.by && c.dish === s.dish));
        const b = i < 0 ? bills.find(b => !b.by && (b.t || 0) >= (map === 'quan' ? 2.2 : .6)) : null;
        const ask = i < 0 && !b ? cust.filter(c => c.map === 'quan' && c.st === 'wait' && !c.ordered && !c.by && (c.waitT || 0) >= 2.4 && (!c.vipAsk || map !== 'quan' || c.pa / c.pm < .32)).sort((a, b) => a.pa - b.pa)[0] : null;
        if ((i >= 0 || b || ask) && st.forget && Math.random() < st.forget) {
          e.wait = 1.8; pop('quan', e.x, e.y - 42, shortPopText(bankPick('staff', STAFF_BANK_KEY[e.id] || 'tu', ['Ơ quên mất việc rồi…']), 22), '#DCE6FF'); continue;
        }
        if (i >= 0) {
          const s = stoves[i], c = cust.filter(c => c.map === 'quan' && c.st === 'wait' && c.ordered && !c.by && c.dish === s.dish).sort((a, b) => (b.fl === s.fl) - (a.fl === s.fl) || a.pa - b.pa)[0];
          s.by = e; c.by = e;
          walk(e, STOVE_X + i * 42, 97, () => { if (stoves[i] === s && s.done) { e.item = { dish: s.dish, fl: s.fl, q: s.q, bonus50: s.bonus50 }; stoves[i] = {}; e.wait = st.fast ? .6 : .85; } else c.by = 0; });
        } else if (b) {
          b.by = e;
          walk(e, b.seat.x + (b.seat.i === 0 ? -8 : b.seat.i === 1 ? 8 : 14), b.seat.y + 3, () => { collectBill(b, false); e.wait = st.fast ? 1.6 : 2.3; });
        } else if (ask) {
          ask.by = e;
          walk(e, ask.seat.x + (ask.seat.i === 0 ? -8 : ask.seat.i === 1 ? 8 : 14), ask.seat.y + 3, () => {
            const peers = ask.gid ? cust.filter(o => o.gid === ask.gid && !o.onlyPray && !o.gone && !o.ordered) : [ask];
            for (const p of peers) { p.ordered = true; p.by = 0; p.pa = Math.min(p.pm, p.pa + 5); }
            ask.by = 0;
            pop('quan', ask.x, ask.y - 48, peers.length > 1 ? `Ghi ${peers.length} món!` : 'Đã ghi món!', '#FFE9A8');
            e.wait = (st.fast ? 1.6 : 2.2) + (peers.length - 1) * .45;
          });
        } else if (Math.hypot(e.x - e.home[0], e.y - e.home[1]) > 6) {
          walk(e, ...e.home, () => { e.dir = 'd'; });
        }
      }
    }
    if (st.role === 'chef') {
      const i = stoves.findIndex((s, idx) => !s.dish && !crew.some(o => o !== e && o.path && o.targetStove === idx));
      if (i < 0) continue;
      const n = {}; for (const s of [...stoves, ...carry, ...crew.map(c => c.item).filter(Boolean)]) if (s.dish) n[s.dish] = (n[s.dish] || 0) + 1;
      const c = cust.filter(c => c.dish && c.ordered && ['wait', 'in', 'fromShrine'].includes(c.st)).sort((a, b) => a.pa - b.pa).find(c => { if (n[c.dish] > 0) { n[c.dish]--; return false; } return canCook(c.dish); });
      if (c) {
        if (st.forget && Math.random() < st.forget) { e.wait = 2.4; pop('quan', e.x, e.y - 42, shortPopText(bankPick('staff', STAFF_BANK_KEY[e.id] || 'dau', ['Quên nhóm lửa mất rồi…']), 22), '#DCE6FF'); continue; }
        e.targetStove = i;
        walk(e, STOVE_X + i * 42 + 8, 99, () => { e.targetStove = -1; e.dir = 'u'; if (!stoves[i].dish) cook(i, c.dish, c.fl, e.id); e.wait = (2.7 - lv * .35) * (st.slow || 1); });
      }
    }
    if (st.role === 'gardener') {
      const i = S.plots.findIndex((p, idx) => S.plotOwned[idx] && p && (ripe(p) || !p.w));
      const egg = i < 0 && S.farm.eggs.length ? S.farm.eggs[0] : null;
      const tIdx = i < 0 && !egg && S.farm.orchard && Array.isArray(S.farm.trees) ? S.farm.trees.findIndex(tr => tr && !tr.dead && !treeRipe(tr) && !tr.w) : -1;
      if (i >= 0) {
        e.sit = 0;
        walk(e, PLOTS[i].x, PLOTS[i].y + 18, () => { e.dir = 'u'; const p = S.plots[i]; if (p) { if (ripe(p)) harvest(i); else if (!p.w) { p.w = 1; S.st.water++; burst('vuon', PLOTS[i].x, PLOTS[i].y - 8, 10, ['#9CE5F4', '#38A3D1']); } } e.wait = 1.5 - lv * .35; });
      } else if (egg) {
        e.sit = 0;
        walk(e, egg.x, Math.min(152, egg.y + 8), () => { e.dir = 'u'; collectEgg(egg.id, true); e.wait = 1.2; });
      } else if (tIdx >= 0) {
        e.sit = 0;
        const sp = FRUIT_SPOTS[tIdx];
        walk(e, sp.x, sp.y + 18, () => { e.dir = 'u'; waterFruitTree(tIdx); e.wait = 1.5; });
      } else if (dog) {
        let tx = clamp(dog.x - 16, 110, 266), ty = clamp(dog.y + 2, 90, 114);
        if (solidAt('vuon', tx, ty)) tx = clamp(dog.x + 16, 110, 266);
        if (solidAt('vuon', tx, ty)) { [tx, ty] = e.home; }
        if (e.sit) {
          if (Math.hypot(dog.x - e.x, dog.y - e.y) > 38 && dog.withHac <= 0) {
            e.sit = 0; e.wait = 1.0;
          } else {
            e.dir = dog.x >= e.x ? 'r' : 'l';
            e.chatT = (e.chatT ?? 7) - dt;
            if (e.chatT <= 0) {
              e.chatT = 11 + Math.random() * 8;
              if (map === 'vuon') {
                const msg = bankPick('staff', 'laohac', FALLBACK_DIALOGUE.staff.laohac);
                pop('vuon', e.x, e.y - 36, shortPopText(msg, 24), '#FFE9A8');
              }
            }
          }
        } else if (Math.hypot(tx - e.x, ty - e.y) > 10) {
          walk(e, tx, ty, () => {
            if (Math.hypot(dog.x - e.x, dog.y - e.y) <= 36) {
              e.sit = 1; e.dir = dog.x >= e.x ? 'r' : 'l';
              e.chatT = 5 + Math.random() * 5;
              dog.withHac = Math.max(dog.withHac || 0, 12 + Math.random() * 6);
              dog.dir = e.x >= dog.x ? 'r' : 'l';
            }
          });
        } else {
          e.sit = 1; e.dir = dog.x >= e.x ? 'r' : 'l';
          e.chatT = 5 + Math.random() * 5;
          dog.withHac = Math.max(dog.withHac || 0, 12 + Math.random() * 6);
          dog.dir = e.x >= dog.x ? 'r' : 'l';
        }
      } else if (Math.hypot(e.x - e.home[0], e.y - e.home[1]) > 6) {
        e.sit = 0; walk(e, ...e.home, () => { e.dir = 'd'; e.sit = 1; });
      }
    }
  }
}

const WALKER_POOL = ['dan1', 'dan2', 'dan3', 'dan4', 'dan5', 'dan6', 'tay', 'muong', 'nung', 'bana', 'lolo'];
function pickStall(w, other = false) {
  const s = other ? (w.stall === 'rau' ? 'thit' : 'rau') : (Math.random() < .52 ? 'rau' : 'thit');
  w.stall = s;
  w.tx = s === 'rau' ? 56 + Math.random() * 92 : 332 + Math.random() * 92;
  w.ty = 174 + Math.random() * 6;
}
function stepOrtho(e, tx, ty, dt, xFirst) {
  const dx = tx - e.x, dy = ty - e.y, d = e.sp * dt;
  const moveX = () => { if (Math.abs(dx) <= 1.5) { e.x = tx; return true; } const m = Math.min(Math.abs(dx), d); e.x += Math.sign(dx) * m; e.dir = dx > 0 ? 'r' : 'l'; e.mv = 1; return false; };
  const moveY = () => { if (Math.abs(dy) <= 1.5) { e.y = ty; return true; } const m = Math.min(Math.abs(dy), d); e.y += Math.sign(dy) * m; e.dir = dy > 0 ? 'd' : 'u'; e.mv = 1; return false; };
  return xFirst ? (moveX() && moveY()) : (moveY() && moveX());
}
function tickLangWalkers(dt) {
  for (const w of walkers) {
    if (w.st === 'rest') {
      w.mv = 0; w.t -= dt;
      if (w.t <= 0) {
        w.d = Math.random() < .5 ? 1 : -1;
        w.x = w.d > 0 ? -34 : 674;
        w.y = 230 + Math.random() * 26;
        w.sp = 18 + Math.random() * 10;
        w.id = WALKER_POOL[Math.random() * WALKER_POOL.length | 0];
        w.st = 'walk'; w.paused = 0;
      }
      continue;
    }
    if (w.st === 'pause') {
      w.mv = 0; w.dir = 'u'; w.t -= dt;
      if (w.t <= 0) w.st = 'walk';
      continue;
    }
    w.x += w.d * w.sp * dt; w.mv = 1; w.dir = w.d > 0 ? 'r' : 'l';
    if (!w.paused && ((w.x > 296 && w.x < 342) || (w.x > 82 && w.x < 116)) && Math.random() < dt * .28) {
      w.st = 'pause'; w.paused = 1; w.t = 2.2 + Math.random() * 2.4; w.mv = 0; w.dir = 'u';
    } else if ((w.d > 0 && w.x > 676) || (w.d < 0 && w.x < -36)) {
      w.st = 'rest'; w.t = 2.5 + Math.random() * 4.5; w.mv = 0;
    }
  }
}
function tickChoWalkers(dt) {
  for (const w of choWalkers) {
    if (w.st === 'rest') {
      w.mv = 0; w.t -= dt;
      if (w.t <= 0) {
        w.roadY = 232 + Math.random() * 14;
        w.x = 494; w.y = w.roadY;
        w.sp = 21 + Math.random() * 7;
        w.id = WALKER_POOL[Math.random() * WALKER_POOL.length | 0];
        w.hops = Math.random() < .38 ? 2 : 1;
        pickStall(w, false);
        w.st = 'toStall';
      }
      continue;
    }
    if (w.st === 'toStall') {
      if (stepOrtho(w, w.tx, w.ty, dt, true)) { w.st = 'browse'; w.t = 4.5 + Math.random() * 3.5; w.mv = 0; w.dir = 'u'; }
    } else if (w.st === 'browse') {
      w.mv = 0; w.dir = 'u'; w.t -= dt;
      if (w.t <= 0) {
        w.hops--;
        if (w.hops > 0) { pickStall(w, true); w.st = 'toStall'; }
        else w.st = 'toRoad';
      }
    } else if (w.st === 'toRoad') {
      if (stepOrtho(w, w.x, w.roadY, dt, false)) w.st = 'exit';
    } else if (w.st === 'exit') {
      w.x += w.sp * dt; w.mv = 1; w.dir = 'r';
      if (w.x > 496) { w.st = 'rest'; w.t = 4 + Math.random() * 5.5; w.mv = 0; }
    }
  }
}

/* ───────── Vòng mô phỏng ───────── */
function update(dt) {
  if (fadeTo) { fade = Math.min(1, fade + dt * 5); if (fade >= 1) { fadeTo(); fadeTo = null; } } else fade = Math.max(0, fade - dt * 4);
  if (photoFx) { photoFx.t += dt; if (photoFx.t >= photoFx.dur) photoFx = null; }
  for (const f of fx) { f.t += dt; if (f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.gv || 130) * dt; } } fx = fx.filter(f => f.t < f.d);
  if (modal) return;
  const prevMin = S.min;
  S.min += dt * MIN_PER_SEC;
  if (prevMin < LUNCH_END && S.min >= LUNCH_END) {
    if (S.open) S.open = false;
    UI.toast('14:00 rồi — Bếp tạm nghỉ ca chiều để đi chợ, chăm vườn, sang Đình hóng gió nhé!', 'leaf');
    UI.hud();
  }
  if (S.open && prevMin < 630 && S.min >= 630) {
    UI.toast('Tới giờ cao điểm trưa (10:30–12:50) rồi — khách kéo về đông, cùng phụ tay cho nhanh nhé!', 'lure');
  }
  if (prevMin < EVENING_START && S.min >= EVENING_START) {
    eveningSpawnT = 5;
    UI.toast('18:00 — Đèn lồng trước điện thờ đã lên ánh, đón bà con ghé lễ tối thôi.', 'lotus');
    UI.hud();
  }
  if (S.min >= DAY_END) { S.min = DAY_END; UI.sleep(); return; }
  tickMarket();
  for (const s of stoves) {
    if (s.dish && !s.done) { s.t += dt; if (s.t >= s.d) { s.done = 1; s.doneT = 0; if (map === 'quan') Snd.sfx('done'); if (mini && stoves[mini.i] === s) mini = null; } }
    else if (s.done) s.doneT = (s.doneT || 0) + dt;
  }
  if (mini) mini.t += dt;
  // Phong
  doorAnim = Math.max(0, doorAnim - dt); shrineDoorAnim = Math.max(0, shrineDoorAnim - dt); dienthoDoorAnim = Math.max(0, dienthoDoorAnim - dt);
  if (lureCd > 0) lureCd = Math.max(0, lureCd - dt);
  if (S.dinh && S.dinh.teaBoostT > 0) S.dinh.teaBoostT = Math.max(0, S.dinh.teaBoostT - dt);
  if (P.bow > 0) P.bow -= dt; else {
    unstuck(P);
    const out = ['lang', 'cho', 'vuon', 'dinh', 'hangxom'].includes(map);
    const hatSpd = out && S.eq && S.eq.hat === 'nonla' ? 1.10 : 1;
    const teaSpd = S.dinh && S.dinh.teaBoostT > 0 ? 1.05 : 1;
    const ax = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), ay = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0), gSpd = ((map === 'vuon' && S.eq && (S.eq.outfitP === 'ao_nausong' || S.eq.outfitP === 'ao_tacdisan')) ? 1.08 : 1) * hatSpd * teaSpd, sp = (keys.shift ? 120 : 78) * gSpd;
    if (ax || ay) { P.path = null; P.cb = null; const l = Math.hypot(ax, ay), nx = P.x + ax / l * sp * dt, ny = P.y + ay / l * sp * dt; if (!solidAt(map, nx, P.y)) P.x = clamp(nx, 5, MAPS[map].w - 5); if (!solidAt(map, P.x, ny)) P.y = clamp(ny, 44, 265); face(P, ax, ay); P.mv = 1; for (const o of MAPS[map].objs(S)) if (['quan', 'vuon', 'lang', 'cho', 'dientho', 'dinh', 'hangxom'].includes(o.id) && Math.abs(P.x - o.at[0]) < 11 && Math.abs(P.y - o.at[1]) < 10 && ((P.y > o.at[1] - 8 && ay > 0 && o.at[1] > 230) || (ay < 0 && o.at[1] < 200) || (ax < 0 && o.at[0] < 12) || (ax > 0 && o.at[0] > MAPS[map].w - 16))) o.act(); }
    else step(P, dt, 92 * gSpd);
  }
  tickCust(dt); tickCrew(dt); tickFarm(dt); tickLangWalkers(dt);
  tickDinhWalkers(dt);
  if (marketOpen()) tickChoWalkers(dt);
  if (S.min >= 900 && S.min < 1080 && S.guestDay !== S.day) {
    const g = GUEST[(S.day - 1) % GUEST.length];
    if (!cust.some(c => c.id === g.id)) {
      S.guestDay = S.day;
      guest = ent(g.id, 'quan', 214, 266, { g, sp: 42 });
      enterQuanAnim(guest);
      walk(guest, 345, 112, () => { guest.dir = 'd'; });
      UI.toast(`${g.n} (${g.r}) ghé quán chơi, đang ở Góc Văn hóa.`, 'heart');
    }
  }
  if (guest) { if (guest.enter) guest.enter = Math.max(0, guest.enter - dt); step(guest, dt); if (guest && S.min > 1140 && !guest.done && !guest.path) { guest.done = 1; walk(guest, 214, 264, () => { doorAnim = Math.max(doorAnim, .75); guest = null; }); } }
  const n = near(); if (n !== hover) hover = n; checkQuest(); tickTutorial(); bob += dt; if (bob > 8) { bob = 0; save(); } UI.tick();
}
/* vật tương tác: khách đang đợi và khách ghé chơi cũng là vật tương tác */
function objs() {
  const o = MAPS[map].objs(S);
  if (map === 'quan') {
    for (const c of cust) if (c.map === 'quan' && c.st === 'wait') o.push({ id: 'cust', r: [c.x - 12, c.y - 56, 24, 56], at: [c.seat.x + (c.seat.i === 0 ? -10 : c.seat.i === 1 ? 10 : 16), c.seat.y + 3], n: !c.ordered ? (c.vipAsk ? '★ Khách muốn gặp Chủ quán hỏi món' : 'Nói chuyện hỏi món') : carry.some(i => i.dish === c.dish) ? 'Mời khách dùng món' : 'Xem lại món gọi', act: () => giveFood(c), c });
    for (const b of bills) o.push({ id: 'bill', r: [b.seat.x - 14, b.seat.y - 44, 28, 46], at: [b.seat.x + (b.seat.i === 0 ? -10 : b.seat.i === 1 ? 10 : 16), b.seat.y + 3], n: `Thu ${b.xu} xu & dọn bàn`, act: () => collectBill(b, true) });
    if (guest && !guest.done && !guest.path) o.push({ id: 'guest', r: [guest.x - 12, guest.y - 40, 24, 42], at: [guest.x, guest.y + 12], n: 'Trò chuyện', act: talkGuest });
  }
  if (map === 'vuon') {
    for (const eg of S.farm.eggs) o.push({ id: 'egg', r: [eg.x - 9, eg.y - 9, 18, 18], at: [eg.x, Math.min(154, eg.y + 8)], n: 'Nhặt Trứng gà quê', act: () => collectEgg(eg.id) });
    if (dog) o.push({ id: 'dog', r: [dog.x - 12, dog.y - 16, 24, 20], at: [clamp(dog.x, 102, 274), clamp(dog.y + 12, 92, 126)], n: 'Vuốt ve Cậu Vàng', act: petDog });
  }
  return o;
}
let nearO = null; function near() { let b = null, bd = 26; for (const o of objs()) { const bonus = o.id === 'cust' && (!o.c.ordered || carry.some(i => i.dish === o.c.dish)) ? (!o.c.ordered && o.c.vipAsk ? 12 : 8) : 0; const d = Math.hypot(P.x - o.at[0], P.y - o.at[1]) - bonus; if (d < bd) { bd = d; b = o; } } return nearO = b; }
const objAt = (x, y) => { let b = null; for (const o of objs()) { const r = o.r; if (x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]) if (!b || ['cust', 'bill', 'dust', 'egg', 'dog'].includes(o.id)) b = o; } return b; };
function tap(x, y) { if (mini) return hitMini(); if (P.bow > 0) return; const o = objAt(x, y); if (o) { if (Math.hypot(P.x - o.at[0], P.y - o.at[1]) < 16) { P.path = null; o.act(); } else walk(P, o.at[0], o.at[1], () => { if (o.r) { face(P, o.r[0] + o.r[2] / 2 - P.x, o.r[1] + o.r[3] / 2 - P.y); } o.act(); }); } else { walk(P, clamp(x, 8, MAPS[map].w - 8), clamp(y, 44, 262)); if (P.path && P.path.length) { const dst = P.path[P.path.length - 1]; fx.push({ k: 'ring', map, x: dst[0], y: dst[1], t: 0, d: .4 }); } } }

/* ───────── Vẽ thế giới ───────── */
const lo = mk(W * RES, H * RES), G = lo.g;
function bubble(g, x, y, c) { const w = 30, u = c.pa / c.pm; R(g, x - w / 2, y - 24, w, 22, C.ink); R(g, x - w / 2 - 1, y - 23, w + 2, 20, C.ink); R(g, x - w / 2, y - 23, w, 20, '#FFFAF0'); PG(g, [[x - 4, y - 4], [x + 4, y - 4], [x, y + 2]], C.ink); PG(g, [[x - 3, y - 4], [x + 3, y - 4], [x, y]], '#FFFAF0'); B(g, icon(c.dish), x - 15, y - 23); g.drawImage(icon(c.fl), x + 2, y - 21, 12, 12); R(g, x - 13, y - 5, 26, 2, '#D9CDBB'); R(g, x - 13, y - 5, 26 * u, 2, u > .5 ? '#3A8E42' : u > .25 ? '#E9A02E' : '#D63A2B'); }
function unaskedBubble(g, x, y, c) {
  const u = c.pa / c.pm, blink = u < .35 && Math.sin(T * 10) > 0;
  const fill = c.vipAsk ? '#FFF0B4' : blink ? '#FFE4B8' : '#FFF8E6';
  const ol = c.vipAsk ? '#8F5B00' : C.ink;
  R(g, x - 9, y - 22, 18, 19, ol); R(g, x - 10, y - 21, 20, 17, ol); R(g, x - 9, y - 21, 18, 17, fill);
  PG(g, [[x - 3, y - 3], [x + 3, y - 3], [x, y + 2]], ol); PG(g, [[x - 2, y - 3], [x + 2, y - 3], [x, y]], fill);
  if (c.vipAsk) { R(g, x - 3, y - 24, 6, 2, '#D4AF37'); R(g, x - 1, y - 26, 2, 2, '#FFE070'); }
  // Dấu chấm hỏi (?) pixel mời nói chuyện hỏi món
  R(g, x - 2, y - 19, 5, 2, '#B5352A'); R(g, x + 2, y - 17, 2, 3, '#B5352A'); R(g, x, y - 15, 2, 2, '#B5352A'); R(g, x, y - 11, 2, 2, '#B5352A');
  R(g, x - 7, y - 6, 14, 2, '#D9CDBB'); R(g, x - 7, y - 6, 14 * u, 2, u > .5 ? '#3A8E42' : u > .25 ? '#E9A02E' : '#D63A2B');
}
const actor = (g, e, t) => drawChar(g, e.id, e.x, e.y, e.dir, e.mv ? walkFr(t * (e.sp > 50 ? 1.1 : .9)) : idleFr(t + e.x));
function drawActorFade(g, e, t) {
  let a = 1, dy = 0;
  if (e.enter > 0) { const p = 1 - Math.min(1, e.enter / .55); a = .2 + .8 * smooth(p); dy = Math.round((1 - p) * 4); }
  else if (e.st === 'out' && e.map === 'quan' && e.y > 246) a = clamp((266 - e.y) / 20, .15, 1);
  const prev = g.globalAlpha; g.globalAlpha = prev * a;
  drawChar(g, e.id, e.x, e.y + dy, e.dir, e.mv ? walkFr(t * (e.sp > 50 ? 1.1 : .9)) : idleFr(t + e.x));
  g.globalAlpha = prev;
}
function drawQuan(g, t) {
  B(g, bgQuan(S), 0, 0); const D = [], add = (y, f) => D.push([y, f]), it = (k, x, y, dy = 0) => add(y + dy, () => { const c = deco(k), cw = c.width / (c.hd || 1), ch = c.height / (c.hd || 1); g.globalAlpha = .22; E(g, x, y, cw * .42, 3, '#2A1638'); g.globalAlpha = 1; B(g, c, x - cw / 2, y - ch + 2); });
  if (doorAnim > 0) {
    const a = smooth(Math.min(1, doorAnim * 1.4));
    g.save(); g.globalAlpha = .35 * a; E(g, 214, 250, 22, 10, '#FFE4A0'); g.restore();
    for (const s of [-1, 1]) { const x = s < 0 ? 192 - Math.round(a * 4) : 229 + Math.round(a * 4); R(g, x, 248, 7, 22, '#8D5524'); R(g, x + 1, 249, 5, 20, '#B5713F'); }
  }
  if (shrineDoorAnim > 0) {
    const a = smooth(Math.min(1, shrineDoorAnim * 1.4));
    g.save(); g.globalAlpha = .35 * a; R(g, 404, 26, 44, 38, '#FFE4A0'); E(g, 426, 66, 24, 10, '#FFD68A'); g.restore();
  }
  stoves.forEach((s, i) => add(86, () => { const x = STOVE_X + i * 42, on = s.dish && !s.done ? 1 : 0; B(g, stove(on, (S.eq && S.eq.stove) || 'def'), x - 17, 42); if (on) { glow(g, x, 75, 24, '#F7803A', .56 + .14 * Math.sin(t * 15 + i)); glow(g, x, 78, 12, '#FFD268', .48 + .1 * Math.sin(t * 19 + i)); for (let k = 0; k < 4; k++) { const ep = (t * 1.4 + i * .4 + k * .25) % 1; g.globalAlpha = .7 * (1 - ep); R(g, x - 5 + Math.sin(ep * 8 + k) * 4, 80 - ep * 12, 1.5, 1.5, '#FFE070'); } g.globalAlpha = 1; steam(g, x, 46, t + i, 26, .6); R(g, x - 14, 90, 28, 4, C.ink); R(g, x - 13, 91, 26 * clamp(s.t / s.d), 2, '#FFC83D'); } if (s.done) { const b = Math.sin(t * 5) * 1.6; R(g, x - 11, 20 + b, 22, 21, C.ink); R(g, x - 10, 21 + b, 20, 19, s.q ? '#FFF0B8' : '#FFFAF0'); B(g, icon(s.dish), x - 9, 22 + b); steam(g, x, 46, t, 12, .5); } }));
  add(86, () => B(g, shelf(), 172, 37));
  TABLES.forEach((tb, i) => { if (tb.lv > S.lv) return; const { x, y } = tb; add(y + 13, () => { g.globalAlpha = .24; E(g, x + 2, y + 15, 26, 5.5, '#161012'); g.globalAlpha = 1; B(g, table(), x - 23, y - 12); cust.filter(c => c.map === 'quan' && c.st === 'eat' && c.seat && c.seat.t === i).forEach(c => { const o = [[-13, 0], [13, 0], [0, -4], [0, 2]][c.seat.i]; g.drawImage(icon(c.food), Math.round(x + o[0] - 7), Math.round(y + o[1] - 13), 14, 14); steam(g, x + o[0], y + o[1] - 10, t + c.seat.i, 12, .4); }); bills.filter(b => b.seat.t === i).forEach(b => { const o = [[-13, 0], [13, 0], [0, -4], [0, 2]][b.seat.i], bx = Math.round(x + o[0]), by = Math.round(y + o[1] - 7); E(g, bx, by, 5, 3, '#E8DCC4'); E(g, bx, by, 3, 1.5, '#CBB89D'); L(g, bx - 4, by - 3, bx + 4, by + 2, '#6B3F22', 1); }); }); });
  SEATS.forEach(s => { if (s.lv <= S.lv) add(s.y - 2, () => B(g, stool(S.decor.includes('ghenhua') ? 1 : 0), s.x - 8, s.y - 11)); });
  add(78, () => drawChar(g, 'me', 264, 78, 'd', idleFr(t))); add(92, () => B(g, counter(), 236, 62));
  for (const k of S.decor) {
    const Dd = DECOR[k];
    if (!Dd || Dd.map === 'dientho' || Dd.artKey || ['hangtrong', 'denlong', 'den_maytre', 'den_hoian', 'den_keoquan', 'den_nonla'].includes(k)) continue;
    if (['floor', 'stove', 'outfitP', 'outfitM', 'outfitBoth'].includes(Dd.slot) || !Dd.at) continue;
    if (Dd.roomLv && S.lv < Dd.roomLv) continue;
    const [x, y] = Dd.at;
    if (k === 'cucvang') add(93, () => { const c = deco('cucvang'), cw = c.width / (c.hd || 1), ch = c.height / (c.hd || 1); g.globalAlpha = .2; E(g, x, y - 1, 6, 1.5, '#2A1638'); g.globalAlpha = 1; B(g, c, x - cw / 2, y - ch + 2); });
    else if (Dd.slot === 'art') add(Math.min(y, 66), () => { const c = deco(k), cw = c.width / (c.hd || 1), ch = c.height / (c.hd || 1); B(g, c, x - cw / 2, y - ch + 2); });
    else it(k, x, y);
  }
  if (S.decor.includes('denlong')) add(999, () => {
    const lxs = [64, 190, 384]; if (S.lv >= 15) lxs.push(546); if (S.lv >= 30) lxs.push(708); if (S.lv >= 50) lxs.push(874);
    const lit = S.min >= 990;
    for (const lx of lxs) { const sw = Math.sin(t * 1.4 + lx) * .8; L(g, lx, 14, lx + sw, 20, '#4A2618', 1); R(g, lx + sw - 3, 20, 7, 1, '#F4D35E'); E(g, lx + sw + .5, 25, 5.5, 4.8, lit ? '#E84A32' : '#D63A2B'); E(g, lx + sw - 1.5, 24, 2, 3, lit ? '#FFE28A' : '#FF9E7A'); R(g, lx + sw - 3, 30, 7, 1, '#F4D35E'); R(g, lx + sw, 31, 1, 4, '#F4D35E'); }
  });
  if (S.decor.includes('den_maytre')) add(999, () => {
    const sw = Math.sin(t * 1.2) * .6, lx = 108;
    L(g, lx, 14, lx + sw, 21, '#4A2618', 1); E(g, lx + sw, 27, 6.5, 5.5, '#C88438'); E(g, lx + sw, 27, 4, 3.5, '#FFE898');
  });
  if (S.decor.includes('den_hoian')) add(999, () => {
    const spots = [[264, '#E8B838'], [345, '#38A388'], [426, '#D63A6A']];
    if (S.lv >= 30) spots.push([668, '#E8B838'], [748, '#D63A6A']);
    for (const [lx, col] of spots) {
      const sw = Math.sin(t * 1.5 + lx * .1) * .9;
      L(g, lx, 14, lx + sw, 21, '#4A2618', 1); R(g, lx + sw - 3, 21, 7, 1, '#D4AF37');
      E(g, lx + sw, 26, 5.5, 5, col); E(g, lx + sw - 1.5, 25, 2, 3, '#FFF8D8'); R(g, lx + sw, 31, 1, 3, '#F4D35E');
    }
  });
  if (S.decor.includes('den_keoquan')) add(999, () => {
    const lx = 304, sw = Math.sin(t * 1.1) * .4, spin = Math.cos(t * 2.4) * 3.5;
    L(g, lx, 14, lx + sw, 19, '#5A3424', 1); R(g, lx + sw - 7, 19, 14, 2, '#B5352A');
    R(g, lx + sw - 6, 21, 12, 13, '#FFE8A0'); R(g, lx + sw - 7, 21, 2, 13, '#6B3F22'); R(g, lx + sw + 5, 21, 2, 13, '#6B3F22');
    R(g, lx + sw + spin - 1.5, 26, 3, 3, '#5A3424'); R(g, lx + sw - 6, 34, 12, 2, '#D4AF37'); R(g, lx + sw, 36, 1, 4, '#C0392B');
  });
  if (S.decor.includes('den_nonla')) add(999, () => {
    const lit = S.min >= 990;
    for (const lx of [150, 214, 426, ...(S.lv >= 15 ? [546] : []), ...(S.lv >= 30 ? [708] : [])]) {
      const sw = Math.sin(t * 1.3 + lx * .05) * .6;
      L(g, lx, 14, lx + sw, 26, '#C0392B', 1);
      for (const dy of [18, 25]) { PG(g, [[lx + sw - 6, dy], [lx + sw, dy - 4], [lx + sw + 6, dy]], lit ? '#F7CE60' : '#E8BA5A'); E(g, lx + sw, dy + 1, 2.5, 1.5, lit ? '#FFFCE0' : '#F4DFB0'); }
    }
  });
  S.dust.forEach((d, i) => d && add(DUST[i][1], () => { const [x, y] = DUST[i]; B(g, dustSpr(), x - 15, y - 13); g.globalAlpha = .45; for (const [a, b] of [[-12, -14], [10, -12], [0, -18]]) L(g, x, y - 3, x + a, y + b, '#D9CDBB'); g.globalAlpha = 1; }));
  for (const c of cust) if (c.map === 'quan' && c.st !== 'queued') add(c.y + (['wait', 'eat', 'doneEat'].includes(c.st) ? (c.seat && c.seat.i === 2 ? -3 : 2) : 0), () => { const sit = ['wait', 'eat', 'doneEat'].includes(c.st); if (sit && c.seat) B(g, charSprite(c.id, c.seat.dir, 6), c.x - 12, c.y - 38 + (c.st === 'eat' && Math.sin(t * 7 + c.x) > .4 ? 1 : 0)); else drawActorFade(g, c, t); });
  for (const e of [...crew.filter(c => c.map === 'quan'), ...(guest ? [guest] : [])]) add(e.y, () => { e === guest ? drawActorFade(g, e, t) : actor(g, e, t); if (e.item) B(g, icon(e.item.dish), e.x - 9, e.y - 52); }); drawP(add, g, t); D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
  for (const c of cust) if (c.map === 'quan') {
    if (c.st === 'wait') {
      const jy = c.pa / c.pm < .25 ? Math.sin(t * 18) : 0;
      if (c.ordered) bubble(g, c.x, c.y - 37 + jy, c);
      else unaskedBubble(g, c.x, c.y - 37 + jy, c);
    } else if (c.love) B(g, icon('heart'), c.x - 9, c.y - 54 - (2.4 - c.love) * 4);
  }
  for (const b of bills) {
    const bx = b.seat.x, by = b.seat.y - 30 + Math.sin(t * 5 + bx) * 2;
    R(g, bx - 17, by - 19, 34, 17, C.ink); R(g, bx - 18, by - 18, 36, 15, C.ink); R(g, bx - 17, by - 18, 34, 15, '#ECF8DF');
    PG(g, [[bx - 4, by - 3], [bx + 4, by - 3], [bx, by + 2]], C.ink); PG(g, [[bx - 3, by - 3], [bx + 3, by - 3], [bx, by]], '#ECF8DF');
    g.drawImage(icon('coin'), bx - 16, by - 17, 13, 13);
    TXT(bx + 7, by - 6, '+' + b.xu, 10, '#1E6B2B', 'center', '#FFFFFF');
  }
  if (guest && !guest.done && !guest.path) { B(g, icon('book'), guest.x - 9, guest.y - 54 + Math.sin(t * 4) * 2); }
  if (mini) { const x = STOVE_X + mini.i * 42, p = miniPos(), wide = S.eq && S.eq.stove === 'noidong'; R(g, x - 34, 102, 68, 14, C.ink); R(g, x - 33, 103, 66, 12, '#6B3F22'); R(g, x - 31, 106, 62, 6, '#D9573C'); R(g, x - 18, 106, 36, 6, '#E9A02E'); R(g, x - (wide ? 7.5 : 6), 106, wide ? 15 : 12, 6, '#FFE070'); R(g, x - 31 + p * 60, 103, 3, 12, '#FFFFFF'); TXT(x, 126, 'Bấm khi vạch vào vùng vàng', 9); }
}
function drawDienTho(g, t) {
  B(g, bgDienTho(S), 0, 0);
  if (dienthoDoorAnim > 0) {
    const a = smooth(Math.min(1, dienthoDoorAnim * 1.4));
    g.save(); g.globalAlpha = .35 * a; E(g, 240, 252, 26, 10, '#FFE4A0'); g.restore();
  }
  const D = [], add = (y, f) => D.push([y, f]);
  // Đôi đệm quỳ gấm vàng & Hòm công đức đặt gọn trên bàn phải (đồng bộ 2× HD)
  for (const x of SHRINE_PADS) add(172, () => B(g, padSpr(), x - 14, 169));
  add(204, () => B(g, meritBoxSpr(), 405, 165));
  // Bát hương đồng chính giữa & hai bát hương ban thờ phụ hai bên kèm nến lung linh
  add(136, () => {
    B(g, censerSpr(1), 228, 88);
    const candles = S.shrine >= 1 ? [166, 204, 276, 314] : [204, 276];
    for (const x of candles) { R(g, x - 1, 94, 3, 9, '#D63A2B'); R(g, x - 2, 102, 5, 2, '#D4AF37'); R(g, x, 90 - (Math.sin(t * 11 + x) > 0), 1, 3, '#FFF0B0'); }
    for (const sx of [69, 411]) {
      B(g, censerSpr(0), sx - 9, 91);
      const p = (t * .5 + sx * .01) % 1; g.globalAlpha = .34 * (1 - p); E(g, sx + Math.sin(p * 6 + t) * 2, 88 - p * 12, 1.2 + p, 1.2 + p, '#F7EFEA'); g.globalAlpha = 1;
    }
  });
  // Đèn lồng cung đình treo đúng vị trí logic: cặp trong treo từ xà trần (y=15), cặp ngoài treo từ giá gỗ cột (y=40)
  add(999, () => {
    for (const [lx, ly, ay] of [[156, 34, 15], [324, 34, 15], [33, 52, 40], [447, 52, 40]]) {
      const sw = Math.sin(t * 1.4 + lx) * .9;
      L(g, lx, ay, lx + sw, ly - 5, '#4A2618', 1);
      R(g, lx + sw - 3, ly - 5, 7, 1, '#F4D35E');
      E(g, lx + sw + .5, ly, 5.5, 4.8, '#D63A2B'); E(g, lx + sw - 1.5, ly - 1, 2, 3, '#FF9E7A');
      R(g, lx + sw - 3, ly + 5, 7, 1, '#F4D35E'); R(g, lx + sw, ly + 6, 1, 4, '#F4D35E');
    }
  });
  // Đồ trang trí riêng Điện thờ (không thay thế 3 bức tranh thờ gốc)
  if (S.decor.includes('sendong')) {
    for (const [vx, vy] of [[155, 224], [325, 224]]) add(vy, () => { const c = deco('sendong'), cw = c.width / (c.hd || 1), ch = c.height / (c.hd || 1); B(g, c, vx - cw / 2, vy - ch + 2); });
  }
  if (S.decor.includes('lucbinh_chudau')) {
    for (const [vx, vy] of [[78, 194], [372, 194]]) add(vy, () => { const c = deco('lucbinh_chudau'), cw = c.width / (c.hd || 1), ch = c.height / (c.hd || 1); B(g, c, vx - cw / 2, vy - ch + 2); });
  }
  if (S.decor.includes('den_cungdinh')) {
    add(999, () => {
      const c = deco('den_cungdinh'), cw = c.width / (c.hd || 1);
      for (const lx of [190, 290]) B(g, c, lx - cw / 2, 12);
    });
  }
  for (const c of cust) if (c.map === 'dientho') add(c.y, () => {
    if (c.st === 'bow') {
      drawChar(g, c.id, c.x, c.y + Math.max(0, Math.sin(t * 2.4)) * 3, 'u', 0);
      const p = (t * .7 + c.x * .01) % 1; g.globalAlpha = .7 * (1 - p); E(g, c.x, c.y - 36 - p * 10, 1.5, 1.5, '#FFE9A8'); g.globalAlpha = 1;
    } else drawActorFade(g, c, t);
  });
  drawP(add, g, t); D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
}
function drawP(add, g, t) { add(P.y, () => { if (P.bow > 0) drawChar(g, 'phong', P.x, P.y + Math.max(0, Math.sin(P.bow * 3)) * 3, 'u', 0); else drawChar(g, 'phong', P.x, P.y, P.dir, P.mv ? walkFr(t * (keys.shift ? 1.6 : 1.1)) : idleFr(t)); carry.forEach((c, i) => { E(g, P.x - 8 + i * 17, P.y - 36, 8, 3, '#C9A05C'); B(g, icon(c.dish), P.x - 17 + i * 17, P.y - 50 + (P.mv ? Math.sin(t * 12 + i) : 0)); }); }); }
function drawVuon(g, t) {
  B(g, bgVuon(S), 0, 0); const D = [], add = (y, f) => D.push([y, f]);
  // Bóng đổ nghiêng + luống đất nâng cao viền tối kiểu Ảnh 3
  PLOTS.forEach((p, i) => {
    const owned = S.plotOwned[i], q = S.plots[i], x = p.x - 18, y = p.y - 14;
    R(g, x + 2, y + 4, 36, 26, 'rgba(22,14,12,0.28)');
    if (!owned) {
      R(g, x, y, 36, 28, '#221611');
      R(g, x + 1, y + 1, 34, 26, '#84AA4A');
      for (const [cx, cy] of [[x + 3, y + 3], [x + 31, y + 3], [x + 3, y + 23], [x + 31, y + 23]]) R(g, cx, cy, 2, 3, '#5A3424');
      add(p.y + 8, () => B(g, buySignSpr(), p.x - 12, p.y - 10));
      return;
    }
    const w = q && q.w;
    R(g, x, y, 36, 28, '#221611');
    R(g, x + 1, y + 1, 34, 26, w ? '#4B2B1A' : '#966236');
    R(g, x + 1, y + 24, 34, 3, w ? '#341D11' : '#6A4122');
    for (let k = 0; k < 3; k++) {
      R(g, x + 2, y + 5 + k * 6.5, 32, 2, w ? '#381F12' : '#7C4E2B');
      R(g, x + 2, y + 3 + k * 6.5, 32, 1.2, w ? '#6E432C' : '#BE8D5A');
    }
    if (!w) {
      for (const [cx, cy, cw, ch] of [[5, 6, 5, .8], [9, 6, .8, 4], [21, 10, 6, .8], [24, 11, .8, 3], [8, 17, 4, .8], [19, 19, 5, .8]]) {
        R(g, x + cx, y + cy, cw, ch, '#563218');
      }
    } else {
      R(g, x + 8, y + 7, 1.8, .8, '#9CE5F4'); R(g, x + 25, y + 14, 1.8, .8, '#9CE5F4');
    }
    if (q && CROPS[q.c]) add(p.y + 10, () => {
      B(g, cropSpr(q.c, plotStage(q)), p.x - 16, p.y - 19 + (Math.sin(t * 1.6 + i) > .8 ? -1 : 0));
      const c = CROPS[q.c], pct = clamp((q.elapsed || 0) / c.growSec), isRipe = ripe(q);
      R(g, p.x - 14, p.y + 11, 28, 4, C.ink);
      R(g, p.x - 13, p.y + 12, 26, 2, '#D9CDBB');
      const fw = Math.max(2, Math.round(26 * pct));
      R(g, p.x - 13, p.y + 12, fw, 2, isRipe ? '#F4D35E' : w ? '#3A8E42' : '#B87A48');
      R(g, p.x - 13, p.y + 12, fw, .7, isRipe ? '#FFF6B8' : w ? '#72CC6A' : '#DDA676');
      if (isRipe) { const b = Math.sin(t * 4 + i) * 1.5; B(g, icon(q.c), p.x - 9, p.y - 35 + b); }
      else if (!w) { const b = Math.sin(t * 3 + i); E(g, p.x, p.y - 20 + b, 3, 3, C.ink); PG(g, [[p.x - 2, p.y - 20 + b], [p.x, p.y - 26 + b], [p.x + 2, p.y - 20 + b]], '#38A3D1'); E(g, p.x, p.y - 20 + b, 2, 2, '#38A3D1'); }
      else {
        const rem = Math.max(0, c.growSec - (q.elapsed || 0));
        const tag = rem >= 3600 ? Math.ceil(rem / 3600) + 'G' : rem >= 60 ? Math.ceil(rem / 60) + 'P' : Math.ceil(rem) + 'S';
        R(g, p.x - 10, p.y - 29, 20, 8, 'rgba(34,22,17,0.82)');
        T5(g, tag, p.x - 6, p.y - 28, '#D8F0A0', 4.6);
      }
    });
  });
  // Trứng gà, đàn gà thả vườn & Cậu Vàng
  for (const eg of S.farm.eggs) add(eg.y, () => B(g, eggSpr(), eg.x - 5, eg.y - 8));
  for (const ch of chickens) add(ch.y, () => {
    g.globalAlpha = .22; E(g, ch.x, ch.y, 4, 1.5, '#2A1638'); g.globalAlpha = 1;
    B(g, chickenSpr(ch.kind, ch.dir, ch.fr, ch.peck > 0), ch.x - 7, ch.y - 12);
  });
  if (dog) add(dog.y, () => {
    g.globalAlpha = .24; E(g, dog.x, dog.y, 7, 2.5, '#2A1638'); g.globalAlpha = 1;
    const fr = dog.pose === 'walk' ? Math.floor(t * 9) : Math.floor(t * (dog.happy > 0 ? 7 : 2.5));
    B(g, dogSpr(dog.dir, dog.pose, fr), dog.x - 11, dog.y - 15);
    if (dog.happy > 0) B(g, icon('heart'), dog.x - 8, dog.y - 30 + Math.sin(t * 6) * 2);
  });
  // Ao sen (giữ nguyên cho Sổ tay Di sản)
  for (let i = 0; i < 7; i++) { const p = (t * .25 + i / 7) % 1; g.globalAlpha = .5 * (1 - p); CV(g, q => [395 + hash(i) * 50 + Math.cos(q * TAU) * p * 11, 204 + hash(i + 5) * 30 + Math.sin(q * TAU) * p * 5], 14, '#CFF2FA'); g.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) { const a = t * .35 + i * 2.1, x = 418 + Math.cos(a) * (22 + i * 5), y = 218 + Math.sin(a) * (13 + i * 3); E(g, x, y, 5, 2, ['#F08A3C', '#FFFFFF', '#E0503A'][i]); R(g, x - Math.sign(-Math.sin(a)) * 6, y - 1, 3, 3, '#F2A04A'); }
  for (let i = 0; i < 4; i++) { if (Math.sin(t * 4 + i * 2.3) > .4) R(g, 392 + hash(i * 9) * 52, 200 + hash(i * 17) * 32, 1.5, .7, '#FFFFFF'); }
  B(g, sen(1), 386, 194); B(g, sen(1), 436, 230); B(g, sen(0), 400, 236); B(g, sen(0), 442, 200);
  // Giếng nước & Khóm tre (2× HD)
  add(76, () => B(g, wellSpr(), 274, 22));
  add(78, () => B(g, bamboo(6), 78, -46));
  if (!S.farm.orchard) {
    add(186, () => B(g, fenceLockSpr(), 466, 146));
  } else {
    FRUIT_SPOTS.forEach((sp, i) => {
      const tr = S.farm.trees && S.farm.trees[i];
      add(sp.y + 8, () => {
        if (!tr) {
          B(g, buySignSpr(), sp.x - 12, sp.y - 12);
        } else {
          const ft = FRUIT_TREES[tr.k], ripeT = treeRipe(tr), need = tr.need || ft.days;
          const stg = tr.dead ? -1 : ripeT ? 2 : tr.g > 0 ? 1 : 0;
          B(g, fruitTreeSpr(tr.k, stg), sp.x - 18, sp.y - 36);
          if (tr.dead) {
            R(g, sp.x - 14, sp.y - 43, 28, 9, 'rgba(92,32,24,0.86)');
            T5(g, 'CẦN ĐÀO', sp.x - 12, sp.y - 42, '#FFD2C0', 4.6);
          } else if (ripeT) {
            const b = Math.sin(t * 4.5 + i) * 1.5;
            B(g, icon(ft.drop), sp.x - 9, sp.y - 46 + b);
          } else if (!tr.w) {
            const b = Math.sin(t * 3 + i);
            E(g, sp.x, sp.y - 32 + b, 3, 3, C.ink);
            PG(g, [[sp.x - 2, sp.y - 32 + b], [sp.x, sp.y - 38 + b], [sp.x + 2, sp.y - 32 + b]], '#38A3D1');
            E(g, sp.x, sp.y - 32 + b, 2, 2, '#38A3D1');
          } else {
            const remD = Math.max(0, need - tr.g);
            R(g, sp.x - 12, sp.y - 42, 24, 9, 'rgba(38,24,18,0.82)');
            T5(g, remD + 'N', sp.x - 5, sp.y - 41, '#D8F0A0', 5.2);
          }
        }
      });
    });
    if (S.farm.neighbor) {
      const nb = S.farm.neighbor;
      add(74, () => {
        drawChar(g, nb.reg, 552, 70, 'd', idleFr(t));
        const b = Math.sin(t * 5) * 1.5;
        E(g, 552, 34 + b, 7, 6, '#FFF6E4'); R(g, 551, 30 + b, 2, 5, '#C0392B'); R(g, 551, 36 + b, 2, 2, '#C0392B');
      });
    }
    if (!S.farm.barn) {
      add(186, () => B(g, fenceLockSpr(), 612, 146));
    } else {
      const pigSt = S.farm.pig, cowSt = S.farm.cow;
      for (let i = 0; i < (pigSt ? pigSt.owned : 0) && i < pigs.length; i++) {
        const p = pigs[i];
        add(p.y, () => {
          g.globalAlpha = .24; E(g, p.x, p.y, 7, 2.5, '#2A1638'); g.globalAlpha = 1;
          B(g, pigSpr(p.dir, p.fr, p.eat > 0), p.x - 11, p.y - 14);
        });
      }
      if (cowActor && cowSt && cowSt.owned) {
        add(cowActor.y, () => {
          g.globalAlpha = .26; E(g, cowActor.x, cowActor.y, 10, 3, '#2A1638'); g.globalAlpha = 1;
          B(g, cowSpr(cowActor.dir, cowActor.fr, cowActor.eat > 0), cowActor.x - 14, cowActor.y - 18);
        });
      }
      for (const [k, bx, by] of [['pig', 688, 66], ['cow', 688, 170]]) {
        const st = S.farm[k];
        add(by + 60, () => {
          if (!st || !st.owned) { B(g, buySignSpr(), bx - 12, by + 26); }
          else if (st.ready) { B(g, icon(LIVESTOCK[k].drop), bx - 9, by + Math.sin(t * 4.5) * 1.5); }
          else if (st.fed) { R(g, bx - 13, by + 2, 26, 9, 'rgba(38,24,18,0.84)'); T5(g, 'MAI', bx - 8, by + 3, '#D8F0A0', 5.0); }
        });
      }
    }
  }
  for (const e of crew) if (e.map === 'vuon') add(e.y, () => {
    if (e.sit && !e.mv) {
      g.globalAlpha = .28; E(g, e.x, e.y, 7, 2.5, '#2A1638'); g.globalAlpha = 1;
      B(g, charSprite(e.id, e.dir, 6), e.x - 12, e.y - 30);
    } else actor(g, e, t);
  });
  drawP(add, g, t); D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
  if (S.min < 1095) for (let i = 0; i < 4; i++) { const x = 240 + Math.sin(t * .5 + i * 2) * 180, y = 120 + Math.cos(t * .7 + i * 3) * 70, f = Math.abs(Math.sin(t * 11 + i)) * 3 + 1; R(g, x - f, y, f, 3, ['#FFFFFF', '#FFD86B', '#F7AFC0', '#9CE5F4'][i]); R(g, x + 1, y, f, 3, ['#FFFFFF', '#FFD86B', '#F7AFC0', '#9CE5F4'][i]); R(g, x, y, 1, 3, C.ink); }
}
function drawHangXom(g, t) {
  B(g, bgHangXom(S), 0, 0);
  const D = [], add = (y, f) => D.push([y, f]);
  const host = currentNeighborHost();
  const hasReq = !!(S.farm && S.farm.neighbor);
  add(124, () => {
    g.globalAlpha = .24; E(g, 240, 124, 7, 2.5, '#2A1638'); g.globalAlpha = 1;
    drawChar(g, host, 240, 124, 'd', idleFr(t));
    if (hasReq) {
      const b = Math.sin(t * 5) * 1.5;
      E(g, 240, 86 + b, 7, 6, '#FFF6E4'); R(g, 239, 82 + b, 2, 5, '#C0392B'); R(g, 239, 88 + b, 2, 2, '#C0392B');
    }
  });
  // Đôi bướm nhỏ bay qua giàn bầu vào ban ngày
  if (S.min < 1095) for (let i = 0; i < 2; i++) {
    const x = 110 + Math.sin(t * .8 + i * 2.5) * 60, y = 138 + Math.cos(t * 1.1 + i * 2) * 18, f = Math.abs(Math.sin(t * 10 + i)) * 2.5 + 1;
    R(g, x - f, y, f, 2, i ? '#FFD86B' : '#FFFFFF'); R(g, x + 1, y, f, 2, i ? '#FFD86B' : '#FFFFFF');
  }
  drawP(add, g, t);
  D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
}
function drawLang(g, t) {
  B(g, bgLang(S), 0, 0); const D = [], add = (y, f) => D.push([y, f]); add(198, () => B(g, banyan(), -4, 24)); add(206, () => B(g, cau(2), 450, 68)); add(204, () => B(g, banana(5), 168, 124)); add(207, () => B(g, bush(3, LEAF, '#F28AA5'), 176, 180)); add(207, () => B(g, bush(5, LEAF, '#FFD86B'), 430, 180)); add(190, () => B(g, bamboo(7), 560, 60));
  add(214, () => { if (S.decor.includes('ghenhua')) B(g, deco('ghenhua'), 232, 186); if (S.decor.includes('chumnuoc')) B(g, deco('chumnuoc'), 392, 182); if (S.decor.includes('cucvang')) { B(g, deco('cucvang'), 272, 178); B(g, deco('cucvang'), 342, 178); } }); for (const w of walkers) if (w.st !== 'rest') add(w.y, () => { if (w.id === 'dan1') { const x = w.x, y = w.y - 17; L(g, x - 22, y + 2, x + 22, y + 2, '#8D5524', 2); for (const s of [-20, 20]) { L(g, x + s, y + 3, x + s - 5, y + 11, '#C9A878'); L(g, x + s, y + 3, x + s + 5, y + 11, '#C9A878'); E(g, x + s, y + 13, 7, 4, '#A06A34'); foliage(g, x + s, y + 10, 6, 3, LEAF, s + 30); } } actor(g, w, t); }); drawP(add, g, t); D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]()); steam(g, 378, 66, t, 36, .35);
}
function drawCho(g, t) {
  const open = marketOpen();
  B(g, bgCho(open ? 1 : 0), 0, 0);
  if (open) {
    drawChar(g, 'cohoa', 100, 138, 'd', idleFr(t));
    drawChar(g, 'bachung', 380, 138, 'd', idleFr(t + .6));
    // vẽ lại mặt trước quầy gỗ phía dưới mặt sạp để không che mẹt rau/thịt
    for (const sx of [22, 302]) {
      R(g, sx, 131, 156, 31, '#8D5524'); R(g, sx + 4, 134, 148, 22, '#6B3F22');
    }
  }
  const D = [], add = (y, f) => D.push([y, f]);
  add(162, () => B(g, marketCat(), 178, 146 + (Math.sin(t * 2.2) > .85 ? -1 : 0)));
  if (open) for (const w of choWalkers) if (w.st !== 'rest') add(w.y, () => {
    if (w.id === 'dan1') {
      const x = w.x, y = w.y - 17; L(g, x - 20, y + 2, x + 20, y + 2, '#8D5524', 2);
      for (const s of [-18, 18]) { L(g, x + s, y + 3, x + s - 4, y + 10, '#C9A878'); L(g, x + s, y + 3, x + s + 4, y + 10, '#C9A878'); E(g, x + s, y + 12, 6, 3.5, '#A06A34'); foliage(g, x + s, y + 9, 5, 2.5, LEAF, s + 30); }
    }
    actor(g, w, t);
  });
  drawP(add, g, t);
  D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
}
/* Người dân ghé Đình Làng: đi đường vòng quanh Ao Bán Nguyệt, dừng thăm sạp/xe hoa/cờ/trò dân gian rồi mới rời đi (không đi lặp lại qua ao) */
const DINH_POIS = [
  { x: 74,  y: 164, dir: 'u' }, // Sạp Chợ Phiên Bà Tám
  { x: 150, y: 166, dir: 'u' }, // Xe Hoa Tươi chụp ảnh
  { x: 268, y: 156, dir: 'u' }, // Bảng Tin Làng
  { x: 378, y: 148, dir: 'u' }, // Cổng Tam Quan Đình
  { x: 444, y: 204, dir: 'r' }, // Bờ Tây Ao Bán Nguyệt (ngoài thành ao)
  { x: 528, y: 254, dir: 'u' }, // Bờ Nam Ao Bán Nguyệt (ngoài thành ao)
  { x: 604, y: 166, dir: 'u' }, // Quán Trà Đá Cô Hoa
  { x: 642, y: 170, dir: 'r' }, // Xem Chiếu Cờ Cụ Lợi
  { x: 748, y: 208, dir: 'd' }  // Sân Trò Dân Gian
];
function stepDinhSafe(w, tx, ty, dt) {
  // Vùng Ao Bán Nguyệt cần né hoàn toàn: x=[454..606], y=[168..248]
  const px1 = 454, px2 = 606, py1 = 168, py2 = 248;
  let gx = tx, gy = ty;
  // Nếu đang đứng ở bờ Nam/Bắc trong khoảng [454..606] mà cần sang phía bên kia theo trục y, ra khỏi miệng ao theo phương ngang trước
  if (w.x >= px1 && w.x <= px2 && ((w.y >= py2 && ty < py2) || (w.y <= py1 && ty > py1))) {
    gx = tx < 530 ? 444 : 614;
    gy = w.y >= py2 ? 254 : 162;
  } else {
    // Kiểm tra có phải đi cắt ngang qua vùng ao từ Tây <-> Đông không
    const crossX = (w.x <= px1 && tx >= px1) || (w.x >= px2 && tx <= px2) || (w.x < px1 && tx > px2) || (w.x > px2 && tx < px1);
    const needCorridor = crossX && Math.max(w.y, ty) > py1 && Math.min(w.y, ty) < py2;
    if (needCorridor) {
      const laneY = (w.y + ty < 414) ? 162 : 254;
      if (Math.abs(w.y - laneY) > 3) { gx = w.x; gy = laneY; }
      else { gy = laneY; }
    } else if (Math.abs(w.y - ty) > 2 && Math.abs(w.x - tx) > 2 && w.x > px1 - 4 && w.x < px2 + 4 && ty >= py1 && ty <= py2) {
      // Đích nằm sát cạnh ngoài ao -> điều chỉnh ra hành lang trước
      gy = w.y;
    }
  }
  const reached = stepOrtho(w, gx, gy, dt, gx === w.x ? false : true);
  // Khóa an toàn cứng: không bao giờ lọt chân vào Ao Bán Nguyệt
  if (w.x > px1 && w.x < px2 && w.y > py1 && w.y < py2) {
    if (Math.abs(w.y - py1) < Math.abs(w.y - py2)) w.y = py1 - 1;
    else w.y = py2 + 1;
  }
  return reached && Math.hypot(w.x - tx, w.y - ty) < 4;
}
function pickNextDinhPoi(w) {
  let nextIdx = (Math.random() * DINH_POIS.length) | 0;
  if (nextIdx === w.poiIdx) nextIdx = (nextIdx + 1 + ((Math.random() * (DINH_POIS.length - 1)) | 0)) % DINH_POIS.length;
  const p = DINH_POIS[nextIdx];
  w.poiIdx = nextIdx;
  let tx = p.x + (Math.random() - .5) * 14;
  let ty = p.y + (Math.random() - .5) * 6;
  // Bảo đảm tọa độ đích không bao giờ rơi vào lòng Ao Bán Nguyệt [454..606, 168..248]
  if (tx > 450 && tx < 610 && ty > 165 && ty < 251) {
    if (p.y <= 168) ty = 162;
    else if (p.y >= 248) ty = 254;
    else tx = p.x < 530 ? 444 : 614;
  }
  w.tx = tx;
  w.ty = ty;
  w.look = p.dir;
}
function tickDinhWalkers(dt) {
  const evening = S.min >= 840;
  const maxActive = evening ? 5 : 2;
  for (const w of dinhWalkers) {
    if (w.st === 'rest') {
      w.mv = 0; w.t -= dt;
      if (w.slot >= maxActive) continue;
      if (w.t <= 0) {
        w.id = WALKER_POOL[Math.random() * WALKER_POOL.length | 0];
        w.sp = 19 + Math.random() * 8;
        w.stops = evening ? (1 + ((Math.random() * 2) | 0)) : 1;
        // Xuất phát ngẫu nhiên từ Cổng Làng trái hoặc Cửa Đình Tam Quan
        if (Math.random() < .65) { w.x = -24; w.y = 224 + Math.random() * 24; }
        else { w.x = 376 + (Math.random() - .5) * 18; w.y = 142; }
        w.poiIdx = -1;
        pickNextDinhPoi(w);
        w.st = 'move';
      }
      continue;
    }
    if (w.st === 'move') {
      if (stepDinhSafe(w, w.tx, w.ty, dt)) {
        w.st = 'idle'; w.mv = 0; w.dir = w.look; w.t = 4.2 + Math.random() * 4.8;
      }
    } else if (w.st === 'idle') {
      w.mv = 0; w.t -= dt;
      if (map === 'dinh') {
        w.chatCd = (w.chatCd ?? (7 + Math.random() * 14)) - dt;
        if (w.chatCd <= 0) {
          w.chatCd = 16 + Math.random() * 16;
          pop('dinh', w.x, w.y - 38, shortPopText(bankPick('dinh', 'danLang', FALLBACK_DIALOGUE.dinh.danLang), 22), '#FFF3D4');
        }
      }
      if (w.t <= 0) {
        if (w.stops > 0) {
          w.stops--;
          pickNextDinhPoi(w);
          w.st = 'move';
        } else {
          w.st = 'exit';
          w.tx = Math.random() < .7 ? -30 : 376;
          w.ty = w.tx < 0 ? (224 + Math.random() * 24) : 142;
        }
      }
    } else if (w.st === 'exit') {
      if (stepDinhSafe(w, w.tx, w.ty, dt)) {
        w.st = 'rest'; w.mv = 0; w.t = 3.5 + Math.random() * 7.5;
      }
    }
  }
}
function drawDinh(g, t) {
  B(g, bgDinh(S), 0, 0);
  const D = [], add = (y, f) => D.push([y, f]), evening = S.min >= 840;
  // Bà Tám bán Chợ Phiên + Dây đèn nón lá đung đưa + khói bếp nhỏ
  add(142, () => drawChar(g, 'dan3', 68, 136, 'd', idleFr(t)));
  steam(g, 110, 118, t, 22, .35);
  // Quán Trà Đá + Cụ Lợi & Chú Hùng ngồi Chiếu Cờ
  add(144, () => drawChar(g, 'cohoa', 606, 138, 'd', idleFr(t + .4)));
  add(146, () => B(g, charSprite('culoi', 'r', 6), 654, 116));
  add(146, () => B(g, charSprite('chuhung', 'l', 6), 690, 116));
  if (evening) add(192, () => drawChar(g, 'dan5', 762, 192, 'l', idleFr(t + 1)));
  // Sóng ao, cá chép bơi & lấp lánh nước bên trong Ao Bán Nguyệt 2.5D
  add(210, () => {
    g.save();
    g.beginPath(); g.ellipse(530, 217, 56, 22, 0, 0, Math.PI * 2); g.clip();
    for (let i = 0; i < 4; i++) {
      const p = (t * .28 + i / 4) % 1;
      g.globalAlpha = .34 * (1 - p);
      CV(g, q => [512 + hash(i + 1) * 44 + Math.cos(q * TAU) * p * 12, 215 + hash(i + 6) * 14 + Math.sin(q * TAU) * p * 5], 14, '#BFECE0');
    }
    g.globalAlpha = .78;
    for (let i = 0; i < 2; i++) {
      const a = t * .42 + i * 3.1, kx = 530 + Math.cos(a) * (24 + i * 8), ky = 217 + Math.sin(a) * (9 + i * 3);
      E(g, kx, ky, 3.6, 1.5, i ? '#FFF4D8' : '#E86832');
      R(g, kx - Math.sign(-Math.sin(a)) * 4.2, ky - .8, 2.2, 2, i ? '#E8B84A' : '#FF964A');
    }
    g.globalAlpha = .55;
    for (let i = 0; i < 3; i++) if (Math.sin(t * 3.5 + i * 2) > .35) R(g, 496 + hash(i * 11) * 66, 210 + hash(i * 7) * 16, 2, .8, '#FFF8E0');
    g.restore();
  });
  // Bướm nhỏ dập dìu quanh Xe Hoa Tươi vào ban ngày
  if (S.min < 1095) add(154, () => {
    const bx = 152 + Math.sin(t * 1.9) * 16, by = 114 + Math.cos(t * 2.7) * 5, fw = Math.abs(Math.sin(t * 12)) * 2 + .8;
    R(g, bx - fw, by, fw, 2, '#FFE070'); R(g, bx + 1, by, fw, 2, '#FFE070');
  });
  add(999, () => {
    const lit = S.min >= 990;
    for (const [lx, dyTop] of [[44, 86], [76, 86], [108, 86], [334, 66], [438, 66]]) {
      const sw = Math.sin(t * 1.5 + lx * .05) * .8;
      L(g, lx, dyTop - 16, lx + sw, dyTop + 18, '#C0392B', 1);
      for (const y of [dyTop, dyTop + 10, dyTop + 20]) {
        PG(g, [[lx + sw - 7, y], [lx + sw, y - 5], [lx + sw + 7, y]], lit ? '#F7CA54' : '#D9A94E');
        if (lit) E(g, lx + sw, y + 1, 3.5, 2, '#FFF8D0');
      }
    }
  });
  for (const w of dinhWalkers) {
    if (w.st === 'rest') continue;
    add(w.y, () => actor(g, w, t));
  }
  drawP(add, g, t);
  D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
}
/* ───────── Khí quyển Ngày–Đêm sống động (Sương sớm · Bóng lá trưa · Nắng hoàng hôn · Đom đóm · Bóng trăng) ───────── */
function drawMistBand(g, x, y, w, h, t, alpha, col = '#FFF6EA', seed = 0) {
  if (alpha <= 0.008) return;
  g.save();
  for (let i = 0; i < 4; i++) {
    const dx = Math.sin(t * (.22 + i * .06) + seed + i * 1.9) * (w * .14);
    const rw = w * (.58 + (i % 2) * .22);
    const rx = x + (w - rw) * .5 + dx;
    const ry = y + (i / 4) * h + Math.cos(t * .3 + i + seed) * 1.2;
    g.globalAlpha = alpha * (.45 + .35 * Math.sin(t * .45 + i * 1.7 + seed));
    E(g, rx + rw * .5, ry, rw * .5, Math.max(2, h * .24), col);
  }
  g.restore();
}
function drawBirds(g, t, count, baseY, spreadY, alpha) {
  if (alpha <= 0.01) return;
  g.save(); g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const speed = 13 + (i % 3) * 4;
    const bx = ((t * speed + hash(i + 7) * 560) % 560) - 40;
    const by = baseY + hash(i + 19) * spreadY + Math.sin(t * 1.7 + i * 2.1) * 4;
    const wing = Math.sin(t * 9.5 + i * 1.9) * 2.4;
    L(g, bx - 3, by + wing, bx, by, '#3D2B24', 1);
    L(g, bx, by, bx + 3, by + wing, '#3D2B24', 1);
  }
  g.restore();
}
function drawDappledShadows(g, t, spots, alpha) {
  if (alpha <= 0.008) return;
  g.save();
  for (let i = 0; i < spots.length; i++) {
    const [sx, sy, rx, ry] = spots[i];
    const ox = Math.sin(t * .75 + i * 1.6) * 2.4;
    const oy = Math.cos(t * .62 + i * 1.2) * 1.0;
    g.globalAlpha = alpha * (.68 + .32 * Math.sin(t * .9 + i * 2.3));
    E(g, sx + ox, sy + oy, rx, ry, '#1B2D18');
  }
  g.restore();
}
function drawGoldenDust(g, t, count, x0, y0, w, h, col, alpha) {
  if (alpha <= 0.008) return;
  g.save();
  for (let i = 0; i < count; i++) {
    const px = x0 + ((hash(i * 3.1) * w + Math.sin(t * .38 + i * 1.7) * 18 + t * (i % 2 ? 3.5 : -2.2)) % w + w) % w;
    const py = y0 + ((hash(i * 7.3) * h - t * (1.8 + (i % 3) * .8)) % h + h) % h;
    const pulse = .5 + .5 * Math.sin(t * 2.1 + i * 2.9);
    g.globalAlpha = alpha * (.35 + .65 * pulse);
    R(g, px, py, i % 3 === 0 ? 1.8 : 1.2, i % 3 === 0 ? 1.8 : 1.2, col);
  }
  g.restore();
}
function drawEmbers(g, t, x, y, spreadX, riseH, count, col = '#FFB85A') {
  g.save();
  for (let i = 0; i < count; i++) {
    const p = (t * (.48 + (i % 3) * .12) + i / count) % 1;
    const ex = x + Math.sin(p * 7.5 + i * 2.1) * spreadX;
    const ey = y - p * riseH;
    g.globalAlpha = .78 * (1 - p) * (.6 + .4 * Math.sin(t * 14 + i * 3));
    R(g, ex, ey, p < .4 ? 1.5 : 1, p < .4 ? 1.5 : 1, p < .3 ? '#FFF2B0' : col);
  }
  g.restore();
}
function drawMoonReflect(g, cx, cy, rx, ry, t, alpha, col = '#FFF4CE') {
  if (alpha <= 0.01) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  // Đĩa trăng nhạt phản chiếu + dải sóng lấp lánh ngang
  g.globalAlpha = alpha * .42;
  E(g, cx, cy - ry * .1, rx * .26, ry * .38, col);
  for (let i = -3; i <= 3; i++) {
    const ly = cy + i * (ry * .22);
    const wave = Math.sin(t * 2.8 + i * 1.4) * 2.5;
    const lw = rx * (.34 - Math.abs(i) * .055) + Math.cos(t * 3.6 + i) * 2;
    g.globalAlpha = alpha * (.62 - Math.abs(i) * .11);
    R(g, cx - lw * .5 + wave, ly, Math.max(3, lw), 1.3, col);
  }
  g.restore();
}
function drawRimGlow(g, dusk, h) {
  if (dusk <= 0.02) return;
  const col = h > 17.5 ? '#FF7B54' : '#FFB05A';
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = dusk * .12;
  R(g, 0, 0, W, 38, col);
  g.globalAlpha = dusk * .07;
  R(g, 0, 38, W, 42, '#FF9E64');
  g.restore();
}
function drawFireflies(g, t, spots, lamp, glOk, pushLights = true) {
  let pushed = 0;
  g.save();
  for (let i = 0; i < spots.length; i++) {
    const [bx, by, rx, ry] = spots[i];
    const fx = bx + Math.sin(t * (.46 + (i % 3) * .14) + i * 2.3) * rx;
    const fy = by + Math.cos(t * (.58 + (i % 4) * .11) + i * 1.7) * ry;
    const wave = Math.sin(t * 2.1 + i * 2.85);
    if (wave <= -.18) continue;
    const bright = clamp((wave + .18) / 1.18);
    g.globalAlpha = lamp * (.45 + .55 * bright);
    R(g, fx, fy, 1.6, 1.6, '#EAFF96');
    g.globalAlpha = lamp * .45 * bright;
    R(g, fx - 1, fy - 1, 3.6, 3.6, '#B8F268');
    if (pushLights && pushed < 6 && i % 2 === 0) {
      pushPointLight(fx - camX, fy, 22, lamp * (.38 + .26 * bright), [0.80, 0.98, 0.42]);
      pushed++;
    }
    if (!glOk) glow(g, fx, fy, 7, '#D8F57A', lamp * .75 * bright);
  }
  g.restore();
}
/* ───────── Ánh sáng Shader WebGL (Color Grading + Vignette + Warm Bloom + UV Pond Ripple + Dynamic Lights) ───────── */
const SHADER_STATE = { time: 0, night: 0, dusk: 0, morn: 0, interior: 0, shrine: 0, bloomGain: .28, vigGain: .14, pond: [0, 0, 0, 0], lights: [] };
function pushPointLight(x, y, r, w, col = [1.0, 0.70, 0.28]) {
  if (SHADER_STATE.lights.length >= 24) return;
  if (x < -r || x > W + r || y < -r || y > H + r) return;
  SHADER_STATE.lights.push({ x: x / W, y: y / H, r: r / W, w, col });
}
function light(g) {
  const glOk = typeof FX !== 'undefined' && FX.init();
  SHADER_STATE.time = T;
  SHADER_STATE.lights.length = 0;
  SHADER_STATE.pond = map === 'dinh'
    ? [(530 - camX) / W, 217 / H, 56 / W, 22 / H]
    : map === 'vuon'
      ? [(418 - camX) / W, 218 / H, 42 / W, 22 / H]
      : [0, 0, 0, 0];
  if (map === 'dientho') {
    const h = S.min / 60, night = clamp((h - 17.5) / 2.2), morn = clamp((9.2 - h) / 3.2);
    SHADER_STATE.night = night * .42; SHADER_STATE.dusk = 0; SHADER_STATE.morn = morn * .35;
    SHADER_STATE.interior = 1; SHADER_STATE.shrine = 1;
    SHADER_STATE.bloomGain = .54 + night * .26; SHADER_STATE.vigGain = .24 + night * .14;
    const pulse = .58 + .09 * Math.sin(T * 5.2);
    const shrineLights = [
      [240, 62, 92, '#FFD678', [1.0, 0.76, 0.34]],
      [204, 94, 44, '#FFAE4A', [1.0, 0.62, 0.22]], [276, 94, 44, '#FFAE4A', [1.0, 0.62, 0.22]],
      [69, 98, 38, '#FFAE4A', [1.0, 0.62, 0.22]], [411, 98, 38, '#FFAE4A', [1.0, 0.62, 0.22]],
      [156, 36, 52, '#F29644', [1.0, 0.56, 0.22]], [324, 36, 52, '#F29644', [1.0, 0.56, 0.22]],
      [33, 54, 42, '#F29644', [1.0, 0.56, 0.22]], [447, 54, 42, '#F29644', [1.0, 0.56, 0.22]]
    ].concat(S.shrine >= 1 ? [[166, 94, 38, '#FFBE58', [1.0, 0.66, 0.26]], [314, 94, 38, '#FFBE58', [1.0, 0.66, 0.26]]] : [])
     .concat(S.decor.includes('den_cungdinh') ? [[190, 32, 58, '#FFE28A', [1.0, 0.80, 0.38]], [290, 32, 58, '#FFE28A', [1.0, 0.80, 0.38]]] : []);
    if (!glOk) tint(g, night > .15 ? '#5E3828' : morn > .1 ? '#FFE4BA' : '#FFF1D4', .06 + night * .24 + morn * .06);
    for (const [x, y, r, col, lc] of shrineLights) {
      pushPointLight(x, y, r * 1.15, .52 + night * .30, lc);
      if (!glOk) glow(g, x, y, r, col, pulse * .65 + night * .26);
    }
    // Tàn hương bay nhẹ từ bát hương chính và 2 bát hương phụ
    drawEmbers(g, T, 240, 88, 6, 40, 5, '#FFCC78');
    drawEmbers(g, T, 69, 88, 3, 24, 2, '#FFBE68');
    drawEmbers(g, T, 411, 88, 3, 24, 2, '#FFBE68');
    drawGoldenDust(g, T, 14, 70, 36, 340, 170, '#FFE9B4', .34 + night * .18);
    dust(g, T, 14, 90, 44, 300, 160);
    return;
  }
  const h = S.min / 60, ins = map === 'quan';
  // 4 khung khí quyển: Bình minh 05:30–09:30 | Trưa/Chiều 09:30–16:30 | Hoàng hôn 16:30–18:45 | Đêm 18:45–23:30
  const morn = h < 9.5 ? smooth(clamp((9.5 - h) / 3.8)) : 0;
  const noon = h >= 9.5 && h < 16.5 ? Math.sin(clamp((h - 9.5) / 7.0) * Math.PI) : 0;
  const dusk = h >= 16.0 && h < 19.0 ? Math.sin(clamp((h - 16.0) / 3.0) * Math.PI) : 0;
  const night = h >= 18.2 ? smooth(clamp((h - 18.2) / 1.9)) : 0;
  const golden = h >= 16.4 && h < 18.85 ? Math.sin(clamp((h - 16.4) / 2.45) * Math.PI) : 0;
  SHADER_STATE.morn = morn; SHADER_STATE.dusk = dusk; SHADER_STATE.night = night;
  SHADER_STATE.interior = ins ? 1 : 0; SHADER_STATE.shrine = 0;
  SHADER_STATE.bloomGain = .24 + dusk * .28 + night * .52;
  SHADER_STATE.vigGain = (ins ? .15 : .11) + dusk * .09 + night * .24;

  // Fallback Canvas2D tint chỉ chạy khi thiết bị không có WebGL
  if (!glOk) {
    if (h < 9.5) {
      tint(g, '#FFDCA8', morn * (ins ? .16 : .26));
      if (!ins && morn > .2) { g.save(); g.globalAlpha = morn * .09; R(g, 0, 0, W, 112, '#FFF4DC'); g.restore(); }
    } else if (h < 16.5) {
      if (noon > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = noon * (ins ? .022 : .042); R(g, 0, 0, W, H, '#FFFBE0'); g.restore(); }
    } else if (h < 18.75) {
      const dk = clamp((h - 17.1) / 1.65);
      tint(g, dk > 0 ? mix('#FFA666', '#6A4E8E', Math.round(dk * 10) / 10) : '#FFB46A', (.18 + golden * .30) * (ins ? .60 : 1));
    } else {
      const ng = smooth(clamp((h - 18.75) / 1.6));
      tint(g, mix('#584A88', '#222B5C', Math.round(ng * 10) / 10), (.50 + ng * .24) * (ins ? .65 : 1));
    }
  }

  // 1. Sáng sớm (05:30–09:30): sương mỏng trên ao sen & ao đình + chim bay nhẹ
  if (!ins && morn > 0.04) {
    g.save(); g.translate(-camX, 0);
    if (map === 'vuon') {
      drawMistBand(g, 368, 194, 102, 46, T, morn * .34, '#FFF7EA', 1.2);
      drawMistBand(g, 74, 46, 120, 24, T, morn * .16, '#F4FBE8', 2.8);
    } else if (map === 'dinh') {
      g.save(); g.beginPath(); g.ellipse(530, 217, 56, 22, 0, 0, TAU); g.clip();
      drawMistBand(g, 474, 196, 112, 40, T, morn * .36, '#F5FCF8', 0.7);
      g.restore();
      drawMistBand(g, 260, 126, 210, 22, T, morn * .14, '#FFF6E8', 4.1);
    } else if (map === 'lang') {
      drawMistBand(g, 18, 160, 180, 28, T, morn * .18, '#FFF8EA', 2.1);
      drawMistBand(g, 450, 162, 160, 24, T, morn * .16, '#F6FBEB', 3.4);
    } else if (map === 'hangxom') {
      drawMistBand(g, 80, 124, 160, 26, T, morn * .20, '#FFF8EB', 1.5);
    }
    g.restore();
    drawBirds(g, T, map === 'lang' ? 4 : 3, 24, 42, morn * .55);
  }

  // 2. Trưa / Chiều (09:30–16:30): bóng lá đung đưa + ánh nắng lấp lánh mặt ao
  if (!ins && noon > 0.05) {
    g.save(); g.translate(-camX, 0);
    if (map === 'lang') drawDappledShadows(g, T, [[74, 196, 36, 9], [190, 192, 24, 6], [472, 196, 20, 6], [588, 184, 24, 7]], noon * .13);
    else if (map === 'vuon') drawDappledShadows(g, T, [[102, 74, 22, 6], [198, 152, 26, 7], [462, 128, 22, 6]], noon * .12);
    else if (map === 'hangxom') drawDappledShadows(g, T, [[118, 152, 32, 8], [332, 148, 24, 6]], noon * .13);
    else if (map === 'dinh') drawDappledShadows(g, T, [[156, 156, 26, 6], [380, 158, 34, 7], [684, 158, 24, 6]], noon * .11);
    // Vệt nắng nhảy trên mặt ao lúc trưa/chiều
    if (map === 'vuon') {
      for (let i = 0; i < 6; i++) if (Math.sin(T * 4.4 + i * 1.9) > .25) R(g, 386 + hash(i * 5) * 66, 200 + hash(i * 11) * 32, 2.2, 1, '#FFFCE6');
    } else if (map === 'dinh') {
      for (let i = 0; i < 6; i++) if (Math.sin(T * 4.6 + i * 2.1) > .22) R(g, 488 + hash(i * 7) * 84, 206 + hash(i * 13) * 20, 2.2, 1, '#FFFCE6');
    }
    g.restore();
  }

  // 3. Tia nắng sáng / trưa / xế chiều qua cửa sổ quán & ngoài trời
  if (h < 18.2) {
    const raysAlpha = h < 9.5 ? (.09 + morn * .05) : h < 16.5 ? .065 : .10 * clamp((18.2 - h) / 1.7);
    const tilt = clamp((h - 5.5) / 12.0, 0, 1);
    const rayCol = h < 9.5 ? '#FFF0BA' : h < 16.5 ? '#FFFCE6' : '#FFB868';
    const breath = .88 + .12 * Math.sin(T * .85);
    if (ins) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = raysAlpha * breath;
      const sx = 24 - camX, ex = 56 - camX + tilt * 38;
      PG(g, [[sx, 26], [sx + 34, 26], [ex + 56, 152], [ex - 6, 152]], rayCol);
      PG(g, [[sx + 48, 26], [sx + 68, 26], [ex + 96, 134], [ex + 64, 134]], rayCol);
      g.restore();
      dust(g, T, 14, 22 - camX, 55, 86, 95);
    } else if (['vuon', 'lang', 'dinh', 'hangxom', 'cho'].includes(map)) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = raysAlpha * .68 * breath;
      for (const rx of [78, 226, 372]) PG(g, [[rx, 0], [rx + 30, 0], [rx + 48 + tilt * 44, 184], [rx - 10 + tilt * 44, 184]], rayCol);
      g.restore();
    }
  }

  // 4. Hoàng hôn (16:30–18:45): ánh viền hổ phách–cam ấm & bụi nắng vàng bay chậm
  if (golden > 0.02) {
    if (!ins) drawRimGlow(g, golden, h);
    drawGoldenDust(g, T, ins ? 16 : 22, ins ? 16 : 0, ins ? 30 : 38, ins ? 420 : W, ins ? 190 : 185, h > 17.6 ? '#FFC478' : '#FFE394', golden * (ins ? .42 : .55));
  }

  // 5. Ánh sáng bếp lò đang nấu + tàn lửa bếp bay nhẹ
  if (ins) {
    stoves.forEach((s, i) => {
      if (s.dish && !s.done) {
        const sx = STOVE_X + i * 42 - camX, pulse = .55 + .15 * Math.sin(T * 16 + i * 2);
        pushPointLight(sx, 74, 58, .72 + night * .28, [1.0, 0.50, 0.18]);
        pushPointLight(sx, 96, 34, .34 + night * .18, [1.0, 0.72, 0.30]);
        drawEmbers(g, T + i * .7, sx, 76, 8, 28, 5, '#FFAE48');
        if (!glOk) { glow(g, sx, 74, 44, '#F47A38', pulse * .72); glow(g, sx, 94, 28, '#FFC458', pulse * .45); }
      }
    });
  }

  // 6. Ánh đèn lồng (lên ánh ấm từ hoàng hôn 16:30+), đom đóm & bóng trăng trên nước (18:45–23:30)
  const lamp = smooth(clamp((h - 16.5) / 2.1));
  if (lamp > 0) {
    const langL = [[318, 174, 88], [92, 166, 52], [378, 134, 46]].concat(S.rank >= 2 ? [[280, 154, 38], [356, 154, 38]] : []).concat(S.rank >= 3 ? [[250, 152, 48], [386, 152, 48]] : []).concat(S.rank >= 4 ? [[318, 96, 66]] : []).map(([x, y, r]) => [x - camX, y, r]);
    const quanL = [[76, 128, 76], [190, 128, 76], [304, 128, 76], [264, 72, 62], [426, 54, 62], [345, 44, 52], [96, 198, 70], [326, 198, 70]]
      .concat(S.decor.includes('denlong') ? [[64, 28, 56], [190, 28, 56], [384, 28, 56]].concat(S.lv >= 15 ? [[546, 28, 56]] : []).concat(S.lv >= 30 ? [[708, 28, 56]] : []).concat(S.lv >= 50 ? [[874, 28, 56]] : []) : [])
      .concat(S.decor.includes('den_maytre') ? [[108, 28, 52]] : [])
      .concat(S.decor.includes('den_hoian') ? [[264, 28, 52], [345, 28, 52], [426, 28, 52]].concat(S.lv >= 30 ? [[668, 28, 52], [748, 28, 52]] : []) : [])
      .concat(S.decor.includes('den_keoquan') ? [[304, 28, 60]] : [])
      .concat(S.decor.includes('den_nonla') ? [[150, 26, 56], [214, 26, 56], [426, 26, 56]].concat(S.lv >= 15 ? [[546, 26, 56]] : []).concat(S.lv >= 30 ? [[708, 26, 56]] : []) : [])
      .concat(S.lv >= 15 ? [[546, 114, 72], [546, 194, 72]] : [])
      .concat(S.lv >= 30 ? [[708, 114, 72], [708, 194, 72]] : [])
      .concat(S.lv >= 50 ? [[874, 114, 74], [874, 194, 74]] : [])
      .map(([x, y, r]) => [x - camX, y, r]);
    const choL = h < 18.2
      ? [[56, 82, 52], [118, 86, 50], [182, 92, 54], [240, 92, 62], [298, 92, 54], [362, 86, 50], [424, 82, 52]]
      : [[100, 108, 54], [380, 108, 54], [240, 198, 58], [446, 210, 62]];
    const vuonL = [[57, 52, 76], [24, 46, 34], [89, 46, 34], [294, 42, 46], [380, 64, 48], [418, 216, 48], [552, 54, 52]].map(([x, y, r]) => [x - camX, y, r]);
    const hangxomL = [[166, 72, 52], [312, 72, 52], [240, 82, 64], [355, 134, 48]];
    // Đầy đủ dây đèn nón lá den_nonla ở Đình Làng [44, 76, 108, 334, 438] + Xe Hoa + Quán Trà + Chiếu Cờ + Sân Trò
    const dinhL = [[44, 92, 54], [76, 92, 54], [108, 92, 54], [152, 132, 54], [334, 72, 66], [385, 86, 74], [438, 72, 66], [530, 214, 56], [604, 136, 64], [682, 136, 66], [752, 146, 58]].map(([x, y, r]) => [x - camX, y, r]);
    const L = ins ? quanL : map === 'vuon' ? vuonL : map === 'hangxom' ? hangxomL : map === 'cho' ? choL : map === 'dinh' ? dinhL : langL;
    for (const [x, y, r] of L) {
      const flick = .88 + .12 * Math.sin(T * 5.6 + x * .17 + y * .11);
      pushPointLight(x, y, r * 1.18, lamp * (ins ? .74 : .94) * flick, [1.0, 0.68, 0.26]);
      if (!glOk) glow(g, x, y, r, '#F5A64A', lamp * .68 * flick);
    }

    // Bóng trăng lấp lánh trên nước (Ao Sen vườn & Ao Bán Nguyệt Đình Làng)
    if (!ins && h >= 18.0) {
      const moonA = smooth(clamp((h - 18.0) / 1.8));
      g.save(); g.translate(-camX, 0);
      if (map === 'vuon') {
        g.save(); g.beginPath(); g.ellipse(418, 218, 42, 22, 0, 0, TAU); g.clip();
        drawMoonReflect(g, 418, 217, 36, 18, T, moonA * .52, '#FFF3C8');
        g.restore();
      } else if (map === 'dinh') {
        g.save(); g.beginPath(); g.ellipse(530, 217, 56, 22, 0, 0, TAU); g.clip();
        drawMoonReflect(g, 530, 216, 48, 19, T, moonA * .58, '#FFF4CE');
        g.restore();
      }
      g.restore();
    }

    // Đàn đom đóm vàng xanh bay lững lờ (18:00+) quanh vườn, đường làng, hàng xóm, ao đình
    if (!ins && h >= 18.0) {
      const ffAlpha = smooth(clamp((h - 18.0) / 1.2));
      const ffSpots = map === 'vuon'
        ? [[418, 212, 54, 24], [392, 198, 28, 18], [446, 226, 30, 14], [180, 148, 60, 32], [284, 108, 36, 22], [116, 118, 38, 26], [492, 152, 42, 26], [568, 116, 48, 30], [244, 206, 56, 24], [340, 176, 32, 20]]
        : map === 'lang'
          ? [[76, 182, 48, 26], [190, 180, 52, 24], [318, 168, 42, 20], [456, 178, 46, 24], [566, 172, 48, 26], [126, 214, 34, 18], [268, 210, 42, 16], [412, 206, 38, 18], [520, 206, 38, 16], [236, 140, 36, 22]]
          : map === 'hangxom'
            ? [[118, 142, 48, 24], [240, 134, 52, 26], [356, 146, 46, 22], [168, 198, 38, 18], [308, 196, 42, 18], [202, 104, 34, 16], [282, 112, 34, 16], [92, 192, 28, 16]]
            : map === 'dinh'
              ? [[530, 212, 62, 24], [472, 198, 28, 18], [588, 202, 32, 18], [534, 238, 44, 12], [152, 136, 42, 22], [78, 132, 36, 18], [380, 126, 46, 22], [652, 152, 48, 22], [748, 182, 44, 24], [278, 168, 46, 20], [428, 164, 32, 18]]
              : [[86, 178, 44, 22], [240, 198, 60, 26], [392, 178, 44, 22], [152, 224, 34, 16], [340, 222, 34, 16]];
      g.save(); g.translate(-camX, 0);
      drawFireflies(g, T, ffSpots, ffAlpha, glOk, true);
      g.restore();
    }
  }
}
function render(t) {
  G.setTransform(RES, 0, 0, RES, 0, 0); G.imageSmoothingEnabled = false;
  texts.length = 0; const g = G; g.globalAlpha = 1;
  if (mode === 'intro') { Intro.render(g, introT); const z = Intro.at, bar = Math.round(22 * smooth(prog(introT, .2, 1.4)) * (introT > z[9] - .6 && introT < z[10] ? 1 - smooth(prog(introT, z[9] - .6, z[9] + .4)) + smooth(prog(introT, z[10] - .8, z[10])) : 1) * (1 - smooth(prog(introT, z[11] + 5.0, z[11] + 6.4)))); if (bar > 0) { R(g, 0, 0, W, bar, '#0B0912'); R(g, 0, H - bar, W, bar, '#0B0912'); } return; }
  if (mode === 'menu') { morning(g, t + 40, 1, 1); const q = t % 7; drawLogo(g, 240, 1, 99, q < 2 ? -150 + q * 190 : null); return; }
  camX = Math.round(clamp(P.x - W / 2, 0, Math.max(0, MAPS[map].w - W))); g.save(); g.translate(-camX, 0); ({ quan: drawQuan, dientho: drawDienTho, vuon: drawVuon, hangxom: drawHangXom, lang: drawLang, cho: drawCho, dinh: drawDinh })[map](g, t);
  const tut = (S.tut ?? 99) < TUT_STEPS.length ? TUT_STEPS[S.tut] : null;
  const q = (tut && tut.at) ? { at: tut.at, id: S.tut === 1 ? 'q_water' : '' } : activeQuests().find(x => !x.ok(S) && x.at);
  if (q && q.at && !modal) { let o; const [m, id] = q.at; if (m === map) { const l = objs().filter(o => o.id === id); o = id === 'plot' ? l.find(o => q.id === 'q_plant' ? !S.plots[o.pi] : q.id === 'q_water' ? S.plots[o.pi] && !S.plots[o.pi].w : S.plots[o.pi] && ripe(S.plots[o.pi])) || l[0] : l[0]; } else o = objs().find(o => o.id === m) || objs().find(o => o.id === 'quan') || objs().find(o => o.id === 'lang'); if (o) { const x = o.r[0] + o.r[2] / 2, y = Math.max(34, o.r[1]) - 5 + Math.sin(t * 5) * 2.5; PG(g, [[x - 7, y - 9], [x + 8, y - 9], [x, y + 2]], C.ink); PG(g, [[x - 5, y - 8], [x + 6, y - 8], [x, y]], '#FFC83D'); } } g.restore();
  light(g); g.save(); g.translate(-camX, 0);
  for (const f of fx) if (f.map === map) { const p = f.t / f.d; if (f.k === 'bit') { g.globalAlpha = 1 - p * p; R(g, f.x, f.y, f.sz || 2, f.sz || 2, f.c); } else if (f.k === 'ring') { g.globalAlpha = 1 - p; CV(g, q => [f.x + Math.cos(q * TAU) * (3 + p * 6), f.y + Math.sin(q * TAU) * (1.5 + p * 3)], 14, '#FFF6E4'); } else { const y = f.y - easeOut(Math.min(1, p * 1.6)) * 14; if (f.ic) B(g, icon(f.ic), f.x - 24, y - 12); TA = p > .7 ? (1 - p) / .3 : 1; TXT(f.x - camX + (f.ic ? -4 : 0), y, f.s, 13, f.c, f.ic ? 'left' : 'center'); TA = 1; } g.globalAlpha = 1; }
  const o = hoverO || nearO; if (o && !modal && !mini) { const y = o.id === 'cust' || o.id === 'bill' ? o.r[1] - 6 : Math.max(38, o.r[1] - 3); TXT(o.r[0] + o.r[2] / 2 - camX, y, (o === nearO || (nearO && o.id === nearO.id && o.n === nearO.n) ? '[E] ' : '') + o.n, 11, '#FFF6E4'); } g.restore();
}
let hoverO = null;

/* ───────── Màn hình: phóng to nguyên khối rồi vẽ tranh gốc Điện Thờ + in chữ nét cao ───────── */
const cv = $('#cv'), cx = cv.getContext('2d'); let mid = null, SC = 1;
function fit() { const b = $('#stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); SC = cv.width / W; const k = Math.min(4, Math.max(RES, Math.ceil(SC / RES - .02) * RES)); mid = SC > RES * 1.05 && SC < RES * 1.85 && Math.abs(SC - k) >= .02 ? mk(W * k, H * k) : null; $('#stage').style.fontSize = clamp(b.width / 66, 11.5, 24) + 'px'; }
function blit() {
  let glOut = null;
  if (typeof FX !== 'undefined' && FX.init()) {
    const p = mode === 'play'
      ? SHADER_STATE
      : mode === 'menu'
        ? { time: T, night: 0, dusk: 0, morn: .42, interior: 0, shrine: 0, bloomGain: .24, vigGain: .14, pond: [0, 0, 0, 0], lights: [] }
        : { time: T, night: 0, dusk: 0, morn: 0, interior: 0, shrine: 0, bloomGain: .22, vigGain: .14, pond: [0, 0, 0, 0], lights: [] };
    glOut = FX.render(lo, cv.width, cv.height, p);
  }
  if (glOut) {
    cx.imageSmoothingEnabled = false;
    cx.drawImage(glOut, 0, 0, cv.width, cv.height);
  } else if (mid) {
    mid.g.imageSmoothingEnabled = false; mid.g.drawImage(lo, 0, 0, mid.width, mid.height); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'medium'; cx.drawImage(mid, 0, 0, cv.width, cv.height);
  } else {
    const intScale = Math.abs(SC - Math.round(SC)) < .03; cx.imageSmoothingEnabled = !intScale; if (!intScale) cx.imageSmoothingQuality = 'medium'; cx.drawImage(lo, 0, 0, cv.width, cv.height);
  }
  if (mode === 'play' && map === 'quan') {
    cx.save();
    cx.imageSmoothingEnabled = false;
    const night = clamp((S.min / 60 - 17.0) / 2.2);
    for (const k in DECOR) {
      const D = DECOR[k];
      if (!D.artKey || !S.decor.includes(k) || (D.roomLv && S.lv < D.roomLv)) continue;
      const im = SHRINE_ART[D.artKey];
      if (!im || !im.complete || !im.naturalWidth) continue;
      const sx = D.at[0] - 12 - camX, sy = D.at[1] - 32;
      if (sx + 26 < 0 || sx > W + 2) continue;
      // Khung gỗ sơn son thếp vàng sắc nét
      cx.fillStyle = '#221611'; cx.fillRect((sx - 2) * SC, (sy - 2) * SC, 28 * SC, 36 * SC);
      cx.fillStyle = '#D4AF37'; cx.fillRect((sx - 1) * SC, (sy - 1) * SC, 26 * SC, 34 * SC);
      cx.drawImage(im, sx * SC, sy * SC, 24 * SC, 32 * SC);
      if (night > 0) {
        cx.fillStyle = `rgba(38, 30, 56, ${(night * .22).toFixed(2)})`;
        cx.fillRect(sx * SC, sy * SC, 24 * SC, 32 * SC);
      }
    }
    cx.restore();
  }
  if (mode === 'play' && map === 'dientho') {
    cx.save();
    cx.imageSmoothingEnabled = false;
    const drawArt = (k, x, y, w, h, flipX = 0) => {
      const im = SHRINE_ART[k]; if (!im || !im.complete || !im.naturalWidth) return;
      if (flipX) { cx.save(); cx.translate((x + w) * SC, y * SC); cx.scale(-1, 1); cx.drawImage(im, 0, 0, w * SC, h * SC); cx.restore(); }
      else cx.drawImage(im, x * SC, y * SC, w * SC, h * SC);
    };
    drawArt('tuphu', 207, 24, 66, 74);
    drawArt('thuongngan', 48, 20, 54, 68);
    drawArt('trantrieu', 378, 20, 54, 68);
    drawArt('binhdao', 108, 88, 28, 30, 0);
    drawArt('binhdao', 344, 88, 28, 30, 1);
    // Ánh ấm nhẹ & khói trầm bay trước bức Tứ Phủ Công Đồng
    const night = clamp((S.min / 60 - 17.5) / 2);
    cx.fillStyle = `rgba(255, 210, 145, ${(.08 + night * .08).toFixed(2)})`;
    for (const [rx, ry, rw, rh] of [[207, 24, 66, 74], [48, 20, 54, 68], [378, 20, 54, 68]]) cx.fillRect(rx * SC, ry * SC, rw * SC, rh * SC);
    for (let i = 0; i < 12; i++) {
      const p = (i / 12 + T * .075) % 1;
      cx.globalAlpha = .28 * (1 - p);
      cx.fillStyle = '#F7EFEA';
      cx.beginPath();
      cx.ellipse((240 + Math.sin(p * 7 + T) * p * 7) * SC, (86 - p * 46) * SC, (1.1 + p * 2) * SC, (1.1 + p * 2) * SC, 0, 0, TAU);
      cx.fill();
    }
    cx.restore();
  }
  // Khung ảnh kỷ niệm ấm áp & ánh flash khi chụp ảnh Xe Hoa Đình Làng
  if (photoFx) {
    const p = photoFx.t / photoFx.dur;
    if (photoFx.t < .45) {
      const fa = (1 - photoFx.t / .45);
      cx.save();
      cx.globalAlpha = fa * fa * .78;
      cx.fillStyle = '#FFF9EA';
      cx.fillRect(0, 0, cv.width, cv.height);
      cx.restore();
    }
    const enter = easeOut(clamp(photoFx.t / .28));
    const exit = p > .78 ? clamp((1 - p) / .22) : 1;
    const cardA = enter * exit;
    if (cardA > .02) {
      const cw = 138 * SC, ch = 108 * SC;
      const px = cv.width - cw * .56 - 14 * SC;
      const py = 54 * SC + (1 - enter) * 18 * SC;
      cx.save();
      cx.globalAlpha = cardA;
      cx.translate(px, py + ch * .5);
      cx.rotate(-0.045);
      // Bóng giấy ấm dưới khung ảnh
      cx.fillStyle = 'rgba(28, 16, 10, 0.36)';
      cx.fillRect(-cw * .5 + 4 * SC, -ch * .5 + 5 * SC, cw, ch);
      // Khung giấy ảnh kem ấm kiểu Polaroid
      cx.fillStyle = '#FDF6E7';
      cx.fillRect(-cw * .5, -ch * .5, cw, ch);
      cx.strokeStyle = '#D4B88E';
      cx.lineWidth = Math.max(1, 1.4 * SC);
      cx.strokeRect(-cw * .5, -ch * .5, cw, ch);
      const ix = -cw * .5 + 7 * SC, iy = -ch * .5 + 7 * SC, iw = 124 * SC, ih = 82 * SC;
      if (photoFx.snap) {
        cx.imageSmoothingEnabled = false;
        cx.drawImage(photoFx.snap, ix, iy, iw, ih);
      } else {
        cx.fillStyle = '#E8D6B8';
        cx.fillRect(ix, iy, iw, ih);
      }
      // Ánh phim nắng vàng ấm nhẹ phủ lên ảnh kỷ niệm
      cx.fillStyle = 'rgba(255, 206, 128, 0.14)';
      cx.fillRect(ix, iy, iw, ih);
      // Chấm hoa góc phải dưới khung ảnh
      cx.fillStyle = '#E86A58';
      cx.beginPath(); cx.arc(cw * .5 - 11 * SC, ch * .5 - 10 * SC, 2.8 * SC, 0, TAU); cx.fill();
      cx.fillStyle = '#FFE070';
      cx.beginPath(); cx.arc(cw * .5 - 11 * SC, ch * .5 - 10 * SC, 1.2 * SC, 0, TAU); cx.fill();
      // Chú thích thời gian thực trong game
      const hh = String(Math.floor(photoFx.min / 60)).padStart(2, '0');
      const mm = String(Math.floor(photoFx.min % 60)).padStart(2, '0');
      cx.fillStyle = '#5A3A24';
      cx.font = `${Math.round(7.4 * SC)}px VT323, "Courier New", monospace`;
      cx.textAlign = 'left';
      cx.fillText(`${photoFx.poseName} · Ng.${photoFx.day} · ${hh}:${mm}`, ix, ch * .5 - 6.5 * SC);
      cx.restore();
    }
  }
  cx.lineJoin = 'round'; for (const [x, y, s, z, c, al, sh, a] of texts) { cx.globalAlpha = a; cx.font = `${Math.round(z * SC)}px VT323, "Courier New", monospace`; cx.textAlign = al; if (sh) { cx.strokeStyle = sh; cx.lineWidth = z * SC * .28; cx.strokeText(s, x * SC, y * SC); } cx.fillStyle = c; cx.fillText(s, x * SC, y * SC); } cx.globalAlpha = 1;
  if (fade > 0) { cx.globalAlpha = fade; cx.fillStyle = '#140C18'; cx.fillRect(0, 0, cv.width, cv.height); cx.globalAlpha = 1; }
}
let last = 0, warmTick = 0; function frame(now) {
  const raw = (now - last) / 1000 || 0, dt = Math.min(mode === 'intro' ? .06 : .05, raw); last = now; T += dt;
  try {
    if ((mode === 'menu' || mode === 'intro') && raw < .025 && (++warmTick % 3 === 0)) Intro.warmStep();
    if (mode === 'intro') {
      introT += dt;
      while (cueI < Intro.cues.length && Intro.cues[cueI][0] <= introT + .08) { const q = Intro.cues[cueI++]; q[1](Math.max(0, q[0] - introT)); }
      UI.sub(Intro.line(introT));
      if (introT > Intro.dur) endIntro();
    }
    if (mode === 'play') update(dt); const night = S.min > 1080, inShrine = mode === 'play' && map === 'dientho'; Snd.tick(mode !== 'intro', mode === 'play' && night, mode === 'play' ? map : 'lang', !marketOpen()); Snd.shrineTick(inShrine, dt); if (mode === 'play') { Snd.envTick(map, S, dt, modal); Snd.ambient('crickets', night && !['quan', 'dientho'].includes(map) ? .09 : night && map === 'quan' ? .03 : 0); Snd.ambient('stove', map === 'quan' && stoves.some(s => s.dish && !s.done) ? .035 : 0); }
    render(T); blit();
  } catch (e) { if (!frame.err) { frame.err = e; console.error(e); } }
  requestAnimationFrame(frame);
}

/* ───────── Chuyển màn ───────── */
function setMode(m) { mode = m; document.body.dataset.mode = m; if (m === 'play') { UI.lm = null; UI.tick(); } if (m === 'menu') $('#bCont').hidden = !hasSave(); }
let introNext = 'play';
function nextIntroCut(t) {
  const stops = [];
  Intro.at.forEach((v, i) => {
    stops.push(v);
    if (i === 9) for (let k = 1; k <= 4; k++) stops.push(v + k * PD); // Tách 4 bức Tứ Phủ + hoa sen
  });
  return stops.find(s => s > t + .15);
}
function skipIntroStep() {
  if (mode !== 'intro') return;
  const nxt = nextIntroCut(introT);
  if (nxt === undefined || nxt >= Intro.dur - .1) { endIntro(); return; }
  introT = nxt;
  Snd.quiet();
  let i = 0; while (i < Intro.cues.length && Intro.cues[i][0] < introT - .02) i++;
  cueI = i;
  Snd.sfx('click');
  UI.sub(Intro.line(introT));
}
function playIntro(next) {
  introNext = next; introT = 0; cueI = 0; Snd.init(); Snd.quiet();
  setMode('intro'); $('#stage').focus();
}
function endIntro() {
  Snd.quiet();
  UI.sub(null);
  if (introNext === 'play') {
    Snd.switchArea('quan');
    setMode('play'); fade = 1; UI.tutorial();
    if (!S.st.me && S.dust.every(Boolean)) UI.say('phong', 'Phong', ['Về tới nhà rồi... Cứ bắt đầu từ những việc nhỏ nhất vậy. Quét sạch mấy góc bụi trong quán trước đã.'], () => UI.tutorial());
  } else {
    Snd.switchArea('lang');
    setMode('menu');
  }
}
function newGame() { S = fresh(); resetWorld(); UI.close(); save(); playIntro('play'); }
function contGame() { Snd.init(); load(); resetWorld(); setMode('play'); fade = 1; }
