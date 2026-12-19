/* art.js — nhân vật, chân dung, món ăn, nội thất, nhà cửa, cây cối */

/* ───────── Nhân vật ───────── */
const LOOK = {
  phong: { hair: 'messy', hc: '#33211F', top: '#2F8F83', pants: '#3C4A6B', apron: '#E9C46A' },
  phongCity: { hair: 'messy', hc: '#2A2230', top: '#5B6A8C', pants: '#2F3550', hood: 1 },
  phongHome: { hair: 'messy', hc: '#33211F', top: '#E8DCC4', pants: '#3C4A6B' },
  me: { hair: 'bun', hc: '#2B1D22', top: '#8A4B3A', pants: '#2E2430', khan: '#7B1E1A', fem: 1, neck: '#F6EFE2' },
  waiter: { hair: 'long', hc: '#2B1D22', top: '#D9574A', pants: '#2E2430', scarf: '#3A8E42', fem: 1 },
  chef: { hair: 'short', hc: '#33211F', top: '#F3EBDD', pants: '#4A4A5E', hat: 'chef', apron: '#C0392B' },
  gardener: { hair: 'short', hc: '#9A948E', top: '#6B4A34', pants: '#3A3340', hat: 'nonla', beard: '#B8B0A6' },
  cotu: { hair: 'bun', hc: '#3A2422', top: '#E88A38', pants: '#2E2430', scarf: '#F4D35E', fem: 1 },
  anhnam: { hair: 'messy', hc: '#2B1D22', top: '#3B7EA8', pants: '#344058', apron: '#F6EFE2' },
  bachai: { hair: 'short', hc: '#5A524E', top: '#F6EFE2', pants: '#3E3A4A', hat: 'chef', apron: '#2F7A3A', beard: '#6B6460' },
  cudau: { hair: 'bun', hc: '#E4DFD6', top: '#6B4A34', pants: '#2E2430', khan: '#5A3A28', apron: '#D9B36C', fem: 1 },
  bacba: { hair: 'short', hc: '#5C5450', top: '#4E7A4A', pants: '#4A3A30', hat: 'coi' },
  culoi: { hair: 'bald', hc: '#E8E2DA', top: '#5A3B6B', pants: '#F0E8DA', hat: 'khanxep', beard: '#F2EEE8' },
  belan: { hair: 'long', hc: '#3A2422', top: '#F7F3EA', pants: '#34507A', fem: 1, scarf: '#E86A58', glasses: 1 },
  chihanh: { hair: 'long', hc: '#241A20', top: '#E8B84A', pants: '#F6EFE2', fem: 1, hat: 'nonla', dress: 1 },
  anhtuan: { hair: 'short', hc: '#33211F', top: '#E9862E', pants: '#3A4256', hat: 'helmet', hatC: '#FFD23F', vest: '#FDE68A' },
  chuhung: { hair: 'short', hc: '#3A3230', top: '#7B1E1A', pants: '#F0E8DA', hat: 'khanxep', dress: 1 },
  comai: { hair: 'long', hc: '#241A20', top: '#8E5BB0', pants: '#F6EFE2', fem: 1, dress: 1, hat: 'nonla' },
  dan1: { hair: 'long', hc: '#2B1D22', top: '#D98CA0', pants: '#2E2430', fem: 1, hat: 'nonla' },
  dan2: { hair: 'short', hc: '#2A2230', top: '#3E6FB0', pants: '#3C3A4A' },
  dan3: { hair: 'bun', hc: '#8C8580', top: '#6B4A34', pants: '#2E2430', fem: 1, khan: '#33211F' },
  dan4: { hair: 'messy', hc: '#4A2C1D', top: '#C0392B', pants: '#34507A', hat: 'helmet', hatC: '#4FB4C8' },
  dan5: { hair: 'bob', hc: '#3A2422', top: '#7CC45A', pants: '#4A3A30', fem: 1 },
  dan6: { hair: 'short', hc: '#33211F', top: '#E8DCC4', pants: '#5A4A3A', glasses: 1 },
  cohoa: { hair: 'bun', hc: '#2B1D22', top: '#5A9E5C', pants: '#2E2430', hat: 'nonla', fem: 1 },
  bachung: { hair: 'bun', hc: '#4A3A34', top: '#B5483A', pants: '#2E2430', khan: '#2D1B14', apron: '#F3E6CC', fem: 1 },
  bo: { hair: 'messy', hc: '#33211F', top: '#E9C46A', pants: '#34507A', kid: 1 },
  hmong: { hair: 'bun', hc: '#241A20', top: '#3E2B5C', pants: '#231C30', dress: 1, fem: 1, hat: 'hmong', silver: 1, brocade: ['#E8548A', '#F4D35E', '#4FB4C8'], sash: '#E8548A' },
  thai: { hair: 'bun', hc: '#241A20', top: '#F6F2EA', pants: '#232028', dress: 1, fem: 1, hat: 'pieu', silver: 1, sash: '#3A8E42', brocade: ['#C0392B', '#F4D35E', '#3A8E42'] },
  dao: { hair: 'long', hc: '#241A20', top: '#242A44', pants: '#1D2238', dress: 1, fem: 1, hat: 'dao', silver: 1, brocade: ['#D63A2B', '#F6EFE2', '#D63A2B'] },
  ede: { hair: 'short', hc: '#241A20', top: '#2E2628', pants: '#241D20', hat: 'band', silver: 1, brocade: ['#C0392B', '#F4D35E', '#D97B3A'], sash: '#C0392B' },
  cham: { hair: 'long', hc: '#241A20', top: '#FAF3E4', pants: '#F2E4CC', dress: 1, fem: 1, hat: 'cham', sash: '#D95A2E', brocade: ['#D95A2E', '#F4C542', '#B5352A'] },
  khmer: { hair: 'bun', hc: '#241A20', top: '#E8B838', pants: '#C98A1E', dress: 1, fem: 1, hat: 'khmer', sash: '#B8362B', brocade: ['#FFE999', '#C0392B', '#FFE999'] },
  tay: { hair: 'bun', hc: '#241A20', top: '#262C40', pants: '#1C2030', dress: 1, fem: 1, hat: 'tay', silver: 1 },
  muong: { hair: 'bun', hc: '#241A20', top: '#F6F2EA', pants: '#2A2630', dress: 1, fem: 1, hat: 'muong', neck: '#38A3D1', brocade: ['#2E6FA8', '#F4D35E', '#C0392B'] },
  nung: { hair: 'bun', hc: '#241A20', top: '#24304C', pants: '#1B2238', fem: 1, hat: 'tay', silver: 1, sash: '#4E6B9C' },
  bana: { hair: 'long', hc: '#2B1D1A', top: '#5A3626', pants: '#3A241C', dress: 1, fem: 1, hat: 'band', silver: 1, brocade: ['#E8A838', '#C0392B', '#F6EFE2'] },
  hoa: { hair: 'bob', hc: '#241A20', top: '#F09BB0', pants: '#4BA8B8', fem: 1, hat: 'twobun', brocade: ['#7CC45A', '#FFE999', '#E8548A'] },
  lolo: { hair: 'bun', hc: '#241A20', top: '#3A2848', pants: '#231C30', dress: 1, fem: 1, hat: 'lolo', silver: 1, brocade: ['#E8475A', '#F4D35E', '#38A3D1'] }
};
for (const k in LOOK) { LOOK[k].id = k; LOOK[k].sk = LOOK[k].sk || (['bacba', 'gardener', 'anhtuan', 'ede', 'bana', 'khmer'].includes(k) ? '#EBAE7C' : '#FFD3A6'); }
const OUTFIT_LOOK = {
  phong: {
    ao_nausong:  { top: '#6B4A34', pants: '#3A2E28', apron: '' },
    ao_gamhoi:   { top: '#C87828', pants: '#2E2A3A', apron: '', scarf: '#F4D35E', brocade: ['#B5352A', '#F4D35E', '#2F8F83'] },
    ao_nguthan:  { top: '#243C6E', pants: '#F0E8DA', apron: '', hat: 'khanxep', dress: 1 },
    ao_tacdisan: { top: '#B5352A', pants: '#F6EFE2', apron: '', hat: 'khanxep', dress: 1, brocade: ['#D4AF37', '#FFF0B0', '#C0392B'], sash: '#F4D35E' }
  },
  me: {
    ao_baba:     { top: '#6A467A', pants: '#221C2A', khan: '#8E385A', neck: '#F6EFE2' },
    ao_tacdisan: { top: '#C0392B', pants: '#F6EFE2', dress: 1, khan: '#D4AF37', neck: '#F4D35E', brocade: ['#D4AF37', '#FFE999', '#B5352A'] }
  }
};
const suitId = id => {
  if (typeof S === 'undefined' || !S || !S.eq) return '';
  if (id === 'phong') {
    const outH = S.eq.hat === 'nonla' && typeof map !== 'undefined' && ['lang', 'cho', 'vuon', 'dinh', 'hangxom'].includes(map) ? '_nl' : '';
    return (S.eq.outfitP || '') + outH;
  }
  return id === 'me' ? (S.eq.outfitM || '') : '';
};
const getLook = (id, sk = suitId(id)) => {
  const base = LOOK[id] || LOOK.phong;
  const hasHat = typeof sk === 'string' && sk.endsWith('_nl');
  const suitKey = hasHat ? sk.slice(0, -3) : sk;
  const ov = suitKey && OUTFIT_LOOK[id] && OUTFIT_LOOK[id][suitKey];
  let res = ov ? Object.assign({}, base, ov) : base;
  if (hasHat) res = Object.assign({}, res, { hat: 'nonla' });
  return res;
};

/* Viền đổi màu (Selective Outlining): sắc nét tông mực #221611 kiểu 16-bit */
function selOutline(c) {
  const w = c.width, h = c.height, d = c.g.getImageData(0, 0, w, h).data, o = mk(w, h);
  const px = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return null;
    const i = (y * w + x) * 4;
    return d[i + 3] > 120 ? [d[i], d[i + 1], d[i + 2]] : null;
  };
  const ink = rgb(C.ink);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (px(x, y)) continue;
    const up = px(x, y - 1), dn = px(x, y + 1), lf = px(x - 1, y), rt = px(x + 1, y);
    const src = up || lf || rt || dn;
    if (!src) continue;
    const k = up ? .96 : (lf || rt) ? .88 : .78;
    o.g.fillStyle = `rgb(${Math.round(lerp(src[0], ink[0], k))},${Math.round(lerp(src[1], ink[1], k))},${Math.round(lerp(src[2], ink[2], k))})`;
    o.g.fillRect(x, y, 1, 1);
  }
  o.g.drawImage(c, 0, 0); if (c.hd) o.hd = c.hd; return o;
}

/* Mũ nón 16-bit (48×72 px) */
function drawHat(g, o, y, dir) {
  if (o.hat === 'nonla') {
    for (let i = 0; i < 16; i++) {
      const w = 2 + i * 1.12;
      const rib = i % 4 === 3;
      R(g, 24 - w, y - 10 + i, w * 2, 1.5, rib ? '#BD8934' : '#E9C96E');
      R(g, 24 - w, y - 10 + i, Math.max(1.5, w * .68), 1.5, rib ? '#D9A74C' : '#FFF1AE');
      if (i > 4 && i % 2 === 0) R(g, 24 + w * .38, y - 10 + i, Math.max(1, w * .52), 1.5, rib ? '#9A6924' : '#CE9F44');
    }
    R(g, 5, y + 6, 38, 2, '#7D511C'); R(g, 6, y + 6, 36, 1, '#DEAB50'); R(g, 22, y - 11, 4, 2, '#FFF3BE');
    if (o.fem && dir === 'd') { R(g, 14, y + 8, 1.5, 7, '#A62D24'); R(g, 32.5, y + 8, 1.5, 7, '#A62D24'); R(g, 15, y + 15, 18, 1, '#D64A38'); }
  }
  if (o.hat === 'coi') {
    E(g, 24, y, 12.5, 7.2, '#6A7E40'); R(g, 12, y, 24, 5, '#596D34');
    E(g, 24, y + 5, 16.5, 3, '#889E54'); R(g, 15, y - 4, 9, 2, '#B4CA7E'); R(g, 12, y + 2, 24, 1.5, '#3E4E24');
    R(g, 14, y + 3, 18, 1, '#C6D490');
  }
  if (o.hat === 'helmet') {
    const c = o.hatC, d = mix(c, C.ink, .36), l = mix(c, '#ffffff', .68);
    E(g, 24, y + 2, 14, 10, c); R(g, 10, y + 2, 28, 6, c); R(g, 10, y + 6, 28, 2, d);
    R(g, 15, y - 4, 8, 2, l); R(g, 17, y - 2, 5, 1.5, l); R(g, 22, y - 7, 4, 10, mix(c, '#FFFFFF', .2));
    if (dir === 'd') { R(g, 13, y + 8, 22, 2, mix(c, C.ink, .5)); R(g, 15, y + 8, 10, 1, d); }
  }
  if (o.hat === 'khanxep') {
    for (let i = 0; i < 4; i++) {
      R(g, 12 + i, y + 4 - i * 2.5, 24 - i * 2, 3, i % 2 ? '#4D426E' : '#26203A');
      R(g, 13 + i, y + 4 - i * 2.5, 22 - i * 2, 1, i % 2 ? '#7A6CA4' : '#423A60');
      R(g, 22, y + 4 - i * 2.5, 4, 2.5, i % 2 ? '#2A233E' : '#584B80');
    }
  }
  if (o.hat === 'chef') {
    E(g, 24, y - 5.5, 13.5, 6.8, '#FFFFFF'); E(g, 17.5, y - 4, 6.5, 5.2, '#F6EFE2'); E(g, 30.5, y - 4, 6.5, 5.2, '#E2D4BE');
    R(g, 14, y - 2, 20, 6.5, '#F4ECDE'); for (let px = 17; px < 32; px += 4) R(g, px, y - 5, 1, 7, '#D4C4AA');
    R(g, 14, y + 4, 20, 2.5, '#C4AE90'); R(g, 15, y + 4, 18, 1, '#FFFDF8');
  }
  if (o.hat === 'pieu') {
    R(g, 12, y - 2, 24, 8, '#241822'); R(g, 15, y - 4, 18, 2, '#D94A6A'); R(g, 14, y + 2, 20, 2, '#56B85C');
    for (let px = 16; px <= 30; px += 4) R(g, px, y, 2, 1.5, '#F4D35E');
    R(g, 11, y + 6, 4, 9, '#241822'); R(g, 33, y + 6, 4, 9, '#241822');
  }
  if (o.hat === 'muong') {
    E(g, 24, y, 12, 7.5, '#F8F4EC'); R(g, 14, y, 20, 6, '#F4EFE4'); R(g, 14, y + 4, 20, 2, '#D6CBB8'); R(g, 17, y - 4, 9, 2, '#FFFFFF');
  }
  if (o.hat === 'khmer') {
    PG(g, [[15, y + 4], [24, y - 14], [33, y + 4]], '#B87B14');
    PG(g, [[18, y + 4], [24, y - 10], [30, y + 4]], '#F4D35E');
    PG(g, [[20, y + 4], [24, y - 6], [24, y + 4]], '#FFF4B8');
    R(g, 22.5, y - 15, 3, 4, '#FFF8D8'); R(g, 14, y + 4, 20, 3, '#E8B838');
    for (let px = 16; px <= 30; px += 4) R(g, px, y + 5, 2, 1, '#FFF8D8');
  }
  if (o.hat === 'hmong') {
    E(g, 24, y, 13.5, 8, '#6B3678'); R(g, 12, y + 2, 24, 2, '#E8548A'); R(g, 14, y - 2, 20, 2, '#F4D35E');
    R(g, 18, y - 6, 12, 2, '#4FB4C8'); R(g, 20, y - 7, 8, 1.5, '#FFFFFF');
    for (let px = 14; px <= 32; px += 6) R(g, px, y + 4, 2, 2, '#FFFFFF');
  }
  if (o.hat === 'dao') {
    R(g, 12, y, 24, 6, '#202642'); R(g, 12, y + 4, 24, 2, '#3C466E');
    for (let px = 12; px <= 32; px += 4) { E(g, px + 1.5, y - 2, 2.2, 2.2, '#C0392B'); R(g, px + 1, y - 3, 1.5, 1.5, '#FF9E88'); }
    R(g, 11, y + 6, 2, 10, '#D63A2B'); R(g, 35, y + 6, 2, 10, '#D63A2B');
  }
  if (o.hat === 'cham') {
    E(g, 24, y + 2, 13, 8, '#FAF3E4'); R(g, 11, y + 2, 4, 18, '#FAF3E4'); R(g, 33, y + 2, 4, 18, '#EDE0C6');
    R(g, 14, y + 4, 20, 2, '#D95A2E'); R(g, 16, y - 2, 12, 2, '#FFFFFF');
  }
  if (o.hat === 'band') {
    R(g, 14, y + 2, 20, 4, '#7B1E1A'); for (const px of [16, 23, 30]) R(g, px, y + 2, 3, 2, '#F4D35E');
    R(g, 15, y + 4, 18, 1, '#E86A24');
  }
  if (o.hat === 'lolo') {
    E(g, 24, y, 12, 7, '#D63A2B'); R(g, 14, y, 20, 2, '#F4D35E'); R(g, 14, y + 4, 20, 2, '#38A3D1');
    R(g, 12, y + 4, 2, 10, '#F4D35E'); R(g, 34, y + 4, 2, 10, '#E8548A');
  }
  if (o.hat === 'tay') {
    E(g, 24, y, 12, 6.5, '#1D2336'); R(g, 14, y, 20, 6, '#1D2336'); R(g, 16, y + 2, 16, 2, '#3E4C76');
    R(g, 17, y + 1, 12, 1, '#5B6E9C');
  }
  if (o.hat === 'twobun') {
    E(g, 13, y, 4.5, 4.5, o.hc); E(g, 35, y, 4.5, 4.5, o.hc);
    R(g, 12, y - 2, 2, 1.5, mix(o.hc, '#FFF6D8', .32)); R(g, 34, y - 2, 2, 1.5, mix(o.hc, '#FFF6D8', .32));
    R(g, 11, y + 2, 4, 2, '#D63A2B'); R(g, 33, y + 2, 4, 2, '#D63A2B');
  }
}

/* Nhân vật 16-bit 48×72 px (c.hd = 2): mắt long lanh, tóc 4 sắc độ, nếp áo bà ba/áo dài & bước chân mượt */
function charSprite(id, dir = 'd', fr = 0, skKey = suitId(id)) {
  if (dir === 'l') return flip(charSprite(id, 'r', fr, skKey));
  return once('ch16_' + id + '_' + skKey + dir + fr, () => {
    const o = getLook(id, skKey), c = mk2(24, 36), g = c.g, sit = fr === 6;
    const bob = sit ? 0 : (fr === 4 ? -2 : (fr === 1 || fr === 3 || fr === 5) ? 2 : 0), y = 12 + bob;
    const sk = o.sk, sk2 = mix(sk, '#B05832', .36), sk3 = mix(sk, '#FFF6E6', .28);
    const tp = o.top, tp2 = mix(tp, '#261430', .34), tp3 = mix(tp, '#FFF4D8', .25), tp0 = mix(tp, '#160B1A', .48);
    const hc = o.hc, hc0 = mix(hc, C.ink, .34), hc2 = mix(hc, '#FFFFFF', .26), hc3 = mix(hc, '#FFF6D8', .42);
    const p = o.pants, p2 = mix(p, '#1A1026', .36), p3 = mix(p, '#FFFFFF', .14);
    const sw = fr === 2 ? 2.5 : fr === 4 ? -2.5 : 0;

    // 1. Chân & giày (y = 50..68)
    if (sit) {
      R(g, 16, 50, 6, 8, p); R(g, 17, 51, 2, 5, p3); R(g, 26, 50, 6, 8, p2);
      R(g, 16, 58, 6, 2.5, '#6B4630'); R(g, 26, 58, 6, 2.5, '#543526');
      R(g, 17, 57, 4, 1, '#A6744C'); R(g, 27, 57, 4, 1, '#8A5D3E');
    } else if (dir === 'r') {
      if (fr === 2 || fr === 4) {
        const fA = fr === 2;
        R(g, 24, 50 + bob, 6, 9, fA ? p : p2); R(g, 26, 58 + bob, 6, 7, fA ? p : p2);
        R(g, 26, 65 + bob, 8, 3, fA ? '#6B4630' : '#543526'); R(g, 27, 65 + bob, 5, 1, '#A6744C');
        R(g, 18, 50 + bob, 6, 9, fA ? p2 : p); R(g, 15, 58 + bob, 6, 7, fA ? p2 : p);
        R(g, 13, 65 + bob, 7, 3, fA ? '#543526' : '#6B4630');
      } else {
        R(g, 18, 50 + bob, 6, 16, p2); R(g, 22, 50 + bob, 6, 16, p); R(g, 23, 52 + bob, 2, 10, p3);
        R(g, 18, 65 + bob, 6, 3, '#543526'); R(g, 22, 65 + bob, 8, 3, '#6B4630'); R(g, 24, 65 + bob, 4, 1, '#A6744C');
      }
    } else {
      const lLift = fr === 2 ? 2.5 : fr === 5 ? 1 : 0, rLift = fr === 4 ? 2.5 : fr === 3 ? 1 : 0;
      R(g, 16, 50 + bob, 6, 16 - lLift, p); R(g, 26, 50 + bob, 6, 16 - rLift, p2);
      R(g, 17, 51 + bob, 2, 11 - lLift, p3); R(g, 27, 52 + bob, 1.5, 9 - rLift, mix(p2, '#FFFFFF', .10));
      R(g, 22, 50 + bob, 4, 4, p2);
      // Gấu quần gập nhẹ
      R(g, 16, 63 + bob - lLift, 6, 1.5, p2); R(g, 26, 63 + bob - rLift, 6, 1.5, mix(p2, C.ink, .25));
      R(g, 16, 65 + bob - lLift, 6, 3, '#6B4630'); R(g, 17, 65 + bob - lLift, 4, 1, '#A6744C');
      R(g, 26, 65 + bob - rLift, 6, 3, '#543526'); R(g, 27, 65 + bob - rLift, 4, 1, '#8A5D3E');
    }

    // 2. Thân, nếp áo bà ba/áo dài & tay (y = 34..52 + bob)
    const ty = y + 22, th = sit ? 16 : 18;
    if (dir === 'r') {
      if (fr === 2 || fr === 4) { R(g, 24 - sw * 1.8, ty + 4, 6, 10, tp2); R(g, 24 - sw * 1.8, ty + 14, 4, 4, sk2); }
      R(g, 18, ty, 12, th, tp); R(g, 18, ty, 4, th, tp3); R(g, 26, ty, 4, th, tp2); R(g, 18, ty + th - 2, 12, 2, tp2);
      R(g, 22, ty + 6, 1.5, 8, tp2);
      if (o.dress) { const ex = (fr === 2 || fr === 4 ? 2.5 : 0); R(g, 16 - ex, ty + 10, 16 + ex, 15, tp); R(g, 26, ty + 10, 4, 15, tp2); R(g, 20, ty + 11, 2.5, 12, tp3); R(g, 16 - ex, ty + 23, 16 + ex, 2, tp0); }
      R(g, 20 + sw * 1.8, ty + 2, 6, 10, tp3); R(g, 21 + sw * 1.8, ty + 10, 5, 2, tp2); R(g, 22 + sw * 1.8, ty + 12, 4, 4, sk);
    } else {
      R(g, 16, ty, 16, th, tp); R(g, 18, ty + 2, 8, 6, tp3); R(g, 28, ty, 4, th, tp2); R(g, 16, ty + th - 2, 16, 2, tp2);
      // Bóng vai & nếp gấp ngực/eo tinh tế
      R(g, 16, ty, 16, 1.5, tp0); R(g, 19, ty + 9, 10, 1.5, tp2); R(g, 23, ty + 3, 1.5, 12, tp2);
      if (o.dress) {
        R(g, 14, ty + 10, 20, 15, tp); R(g, 28, ty + 10, 6, 15, tp2); R(g, 17, ty + 11, 2.5, 13, tp3);
        R(g, 23, ty + 13, 2, 11, tp0); R(g, 14, ty + 23, 20, 2, tp2);
      } else {
        // Đường cài khuy áo bà ba nhẹ
        for (let ky = ty + 4; ky <= ty + 12; ky += 4) R(g, 23.5, ky, 1.5, 1.5, mix(tp, '#FFF8E0', .45));
      }
      R(g, 12, ty + 2 - sw, 4, 10, tp); R(g, 12, ty + 2 - sw, 2, 9, tp3); R(g, 12, ty + 11 - sw, 4, 1.5, tp2); R(g, 12, ty + 12 - sw, 4, 4, sk);
      R(g, 32, ty + 2 + sw, 4, 10, tp2); R(g, 32, ty + 12 + sw, 4, 4, sk2);
    }
    if (dir !== 'u') {
      if (o.apron) {
        const ax = dir === 'r' ? 24 : 18, aw = dir === 'r' ? 6 : 12;
        R(g, ax, ty + 6, aw, 12, o.apron); R(g, ax, ty + 16, aw, 2, mix(o.apron, C.ink, .32));
        R(g, ax + 1.5, ty + 10, aw - 3, 4.5, mix(o.apron, '#FFFDF5', .22));
        R(g, ax + 1.5, ty + 10, aw - 3, 1, mix(o.apron, C.ink, .22));
        R(g, 20, ty + 2, 2, 4, o.apron); R(g, 26, ty + 2, 2, 4, o.apron);
      }
      if (o.vest) { R(g, 18, ty + 2, 2.5, 14, o.vest); R(g, 27.5, ty + 2, 2.5, 14, o.vest); R(g, 16, ty + 10, 16, 2, o.vest); }
      if (o.neck) { PG(g, [[19, ty], [29, ty], [24, ty + 5.5]], o.neck); R(g, 20, ty, 8, 1, '#FFFFFF'); }
      if (o.scarf) { R(g, 18, ty, 12, 4, o.scarf); R(g, 18, ty, 12, 1.5, mix(o.scarf, '#FFFFFF', .32)); R(g, 18, ty + 4, 4, 5.5, mix(o.scarf, C.ink, .18)); R(g, 19, ty + 4, 2, 4, o.scarf); }
      if (o.hood) R(g, 18, ty, 12, 4, tp2);
    } else if (o.apron) { R(g, 16, ty + 8, 16, 2, o.apron); R(g, 22, ty + 8, 4, 6, o.apron); }
    if (o.sash) { const sx = dir === 'r' ? 18 : 16, swd = dir === 'r' ? 12 : 16; R(g, sx, ty + 10, swd, 4, o.sash); R(g, sx, ty + 10, swd, 1, mix(o.sash, '#FFFFFF', .32)); R(g, sx, ty + 13, swd, 1, mix(o.sash, C.ink, .26)); }
    if (o.brocade) {
      const bx = dir === 'r' ? 16 : o.dress ? 14 : 16, bw = dir === 'r' ? 16 : o.dress ? 20 : 16, by = ty + (o.dress ? 16 : 12);
      R(g, bx, by, bw, 2, o.brocade[0]); R(g, bx, by + 2, bw, 2, o.brocade[1]); R(g, bx, by + 4, bw, 2, o.brocade[2]);
      for (let px = bx + 2; px < bx + bw - 2; px += 4) R(g, px, by + 2, 2, 2, o.brocade[0]);
    }
    if (o.silver && dir !== 'u') {
      R(g, 18, ty, 12, 2, '#D8E8F4'); R(g, 20, ty + 2, 8, 2, '#FFFFFF'); R(g, 22, ty + 4, 4, 2, '#B0C8DC');
      for (const px of [19, 23, 27]) R(g, px, ty + 4, 1.5, 2, '#FFFFFF');
    }

    // 3. Cổ (đổ bóng cằm), Vai & Đầu 20×20 (y = 12..31 + bob)
    R(g, 22, y + 20, 4, 2.5, sk2); R(g, 22, y + 20, 4, 1, mix(sk2, C.ink, .25));
    if (o.hair === 'long' && dir !== 'u') { R(g, 12, y + 10, 4, 18 + Math.abs(sw), hc0); R(g, 32, y + 10, 4, 18 + Math.abs(sw), hc); R(g, 33, y + 13, 1.5, 10, hc2); }
    // Khuôn mặt bo tròn 20×20
    for (let r = 0; r < 20; r++) {
      const ins = r === 0 ? 5 : r === 1 ? 3 : r === 2 ? 2 : r <= 4 ? 1 : r >= 18 ? 4 : r >= 16 ? 2 : r === 15 ? 1 : 0;
      R(g, 14 + ins, y + r, 20 - ins * 2, 1, sk);
    }
    // Tai
    if (dir === 'd') { R(g, 12, y + 10, 2, 5, sk); R(g, 34, y + 10, 2, 5, sk2); }
    R(g, 17, y + 4, 9, 4, sk3); R(g, 17, y + 18, 14, 2, sk2);
    const bald = o.hair === 'bald';
    if (dir === 'u') {
      for (let r = 0; r < (o.hair === 'short' ? 16 : 18); r++) {
        const ins = r === 0 ? 5 : r === 1 ? 3 : r === 2 ? 2 : r <= 4 ? 1 : r >= 16 ? 2 : 0;
        R(g, 14 + ins, y + r, 20 - ins * 2, 1, r > 12 ? hc0 : hc);
      }
      R(g, 17, y + 4, 10, 2, hc2); R(g, 19, y + 3, 6, 1.5, hc3);
      if (o.hair === 'long') { R(g, 14, y + 12, 20, 18, hc); R(g, 17, y + 15, 2.5, 13, hc2); R(g, 28, y + 15, 2, 13, hc0); }
      if (o.hair === 'bun') { E(g, 24, y + 12, 6, 5, hc); R(g, 20, y + 9, 4, 2, hc2); R(g, 21, y + 8, 2, 1, hc3); }
    } else if (dir === 'd') {
      if (!bald) {
        for (let r = 0; r < 8; r++) {
          const ins = r === 0 ? 5 : r === 1 ? 3 : r === 2 ? 2 : r <= 4 ? 1 : 0;
          R(g, 14 + ins, y + r, 20 - ins * 2, 1, r >= 6 ? hc0 : hc);
        }
        R(g, 14, y + 8, 2, 6, hc); R(g, 32, y + 8, 2, 6, hc0);
        if (o.hair === 'messy') { R(g, 16, y + 8, 4, 2, hc); R(g, 22, y + 8, 4, 2, hc); R(g, 28, y + 8, 4, 2, hc); R(g, 18, y - 2, 4, 2, hc); R(g, 24, y - 2, 4, 2, hc); }
        else if (o.hair === 'short') R(g, 16, y + 8, 16, 2, hc);
        else if (o.hair === 'bun') { R(g, 16, y + 8, 6, 2, hc); R(g, 26, y + 8, 6, 2, hc); E(g, 24, y - 2, 5, 3.4, hc); R(g, 22, y - 4, 3, 1.5, hc2); R(g, 23, y - 4, 1.5, 1, hc3); }
        else { R(g, 14, y + 8, 6, 2, hc); R(g, 28, y + 8, 6, 2, hc); R(g, 14, y + 10, 2, 8, hc); R(g, 32, y + 10, 2, 8, hc0); }
        R(g, 17, y + 2, 10, 2, hc2); R(g, 19, y + 1, 6, 1.5, hc3);
      }
      if (o.khan) { R(g, 14, y + 2, 20, 4, o.khan); R(g, 16, y + 2, 16, 1.5, mix(o.khan, '#FFFFFF', .32)); R(g, 14, y + 5, 20, 1, mix(o.khan, C.ink, .28)); }
      // Lông mày & đôi mắt 16-bit biểu cảm có 2 điểm sáng
      const browC = o.beard ? '#CFC8C0' : hc0;
      R(g, 17, y + 9, 4, 1, browC); R(g, 27, y + 9, 4, 1, browC);
      R(g, 18, y + 11, 3, 4.2, '#22130F'); R(g, 27, y + 11, 3, 4.2, '#22130F');
      R(g, 18, y + 11, 1.5, 1.5, '#FFFDF6'); R(g, 27, y + 11, 1.5, 1.5, '#FFFDF6');
      R(g, 19.5, y + 13.5, 1.2, 1.2, '#7A4A38'); R(g, 28.5, y + 13.5, 1.2, 1.2, '#7A4A38');
      if (o.fem) { R(g, 16, y + 11, 2, 1, '#22130F'); R(g, 30, y + 11, 2, 1, '#22130F'); }
      // Má hồng, mũi & miệng cười
      R(g, 15.5, y + 15, 3, 2, C.blush); R(g, 29.5, y + 15, 3, 2, C.blush);
      R(g, 23, y + 15, 2, 1, sk2); R(g, 22, y + 17, 4, 1.4, '#B5543F'); R(g, 23, y + 17.5, 2, 1, '#D97864');
      if (o.glasses) { R(g, 16, y + 10, 6, 5, 'rgba(200,235,250,0.28)'); R(g, 26, y + 10, 6, 5, 'rgba(200,235,250,0.28)'); R(g, 16, y + 10, 6, 1, '#4A4A5E'); R(g, 26, y + 10, 6, 1, '#4A4A5E'); R(g, 22, y + 12, 4, 1, '#4A4A5E'); R(g, 17, y + 11, 1.5, 1.5, '#FFFFFF'); R(g, 27, y + 11, 1.5, 1.5, '#FFFFFF'); }
      if (o.beard) { R(g, 18, y + 18, 12, 2, o.beard); R(g, 20, y + 20, 8, 4, o.beard); R(g, 22, y + 21, 4, 2, mix(o.beard, '#FFFFFF', .28)); }
    } else {
      if (!bald) {
        for (let r = 0; r < 8; r++) { const ins = r === 0 ? 5 : r === 1 ? 3 : r === 2 ? 2 : r <= 4 ? 1 : 0; R(g, 14 + ins, y + r, 20 - ins * 2, 1, hc); }
        R(g, 14, y + 8, 8, 6, hc); R(g, 14, y + 14, 6, 4, hc0); R(g, 22, y + 8, 10, 2, hc); R(g, 17, y + 2, 9, 2, hc2); R(g, 19, y + 1, 5, 1.5, hc3);
        if (o.hair === 'messy') { R(g, 18, y - 2, 4, 2, hc); R(g, 24, y - 2, 4, 2, hc); }
        if (o.hair === 'bun') { E(g, 12, y + 10, 4.2, 4.2, hc); R(g, 11, y + 7, 2, 1.5, hc2); }
        if (o.hair === 'long') { R(g, 12 - (fr === 2 || fr === 4 ? 2 : 0), y + 10, 8, 16, hc); R(g, 16, y + 14, 2, 10, hc2); }
      }
      if (o.khan) R(g, 14, y + 2, 20, 4, o.khan);
      R(g, 24, y + 11, 2.5, 4.2, '#22130F'); R(g, 29, y + 11, 2.5, 4.2, '#22130F');
      R(g, 24, y + 11, 1.2, 1.5, '#FFFDF6'); R(g, 29, y + 11, 1.2, 1.5, '#FFFDF6');
      R(g, 25, y + 13.5, 1, 1, '#7A4A38'); R(g, 30, y + 13.5, 1, 1, '#7A4A38');
      R(g, 24, y + 16, 2.5, 2, C.blush); R(g, 28, y + 16, 4, 1.5, '#B5543F');
      if (o.glasses) R(g, 22, y + 10, 10, 1.5, '#4A4A5E');
      if (o.beard) R(g, 24, y + 18, 8, 4, o.beard);
    }
    drawHat(g, o, y, dir);
    if (o.kid) { const k = mk2(24, 36); k.g.drawImage(c, 0, 10, 48, 58, 6, 20, 36, 48); return selOutline(k); }
    return selOutline(c);
  });
}
/* Nạp sprite sheet 4×4 PNG (nếu có trong img/chars/<id>.png sẽ tự ưu tiên dùng thay phôi code) */
const SHEETS = {};
function loadCharSheet(id, src) {
  const im = new Image();
  im.src = src;
  SHEETS[id] = im;
}
function drawSheetChar(g, id, x, y, dir = 'd', fr = 0) {
  const im = SHEETS[id];
  if (!im || !im.complete || !im.naturalWidth) return false;
  const fw = im.naturalWidth / 4, fh = im.naturalHeight / 4;
  const row = { d: 0, u: 1, r: 2, l: 3 }[dir] ?? 0;
  const col = fr >= 2 && fr <= 5 ? (fr - 2) : 0;
  g.globalAlpha *= .28; E(g, x, y - 1, 7, 2.5, '#2A1638'); g.globalAlpha /= .28;
  g.drawImage(im, col * fw, row * fh, fw, fh, Math.round(x - fw / 2), Math.round(y - fh + 2), fw, fh);
  return true;
}
/* vẽ nhân vật với chân đặt tại (x,y) */
function drawChar(g, id, x, y, dir = 'd', fr = 0) {
  if (!suitId(id) && drawSheetChar(g, id, x, y, dir, fr)) return;
  const a = g.globalAlpha; g.globalAlpha = a * .18; E(g, x, y - 1, 7.6, 2.7, '#2A1638'); g.globalAlpha = a * .22; E(g, x, y - 1, 5.2, 1.8, '#2A1638'); g.globalAlpha = a;
  B(g, charSprite(id, dir, fr), x - 12, y - 34);
}
const walkFr = t => 2 + (Math.floor(t * 8) & 3), idleFr = t => Math.floor(t * 1.8) & 1;

/* Chân dung bán thân cỡ S (S=1 ≈ 64 px). ex: smile sad closed talk happy */
function bust(id, sc = 1, ex = 'smile', skKey = suitId(id)) {
  return once('bu' + [id, skKey, sc, ex], () => {
    const o = getLook(id, skKey), w = Math.ceil(72 * sc), h = Math.ceil(74 * sc), c = mk(w, h), g = c.g, X = w / 2, Y = h;
    const e = (x, y, rx, ry, k) => E(g, X + x * sc, Y + y * sc, rx * sc, ry * sc, k), r = (x, y, a, b, k) => R(g, X + x * sc, Y + y * sc, Math.max(1, a * sc), Math.max(1, b * sc), k), p = (q, k) => PG(g, q.map(v => [X + v[0] * sc, Y + v[1] * sc]), k);
    const sk = o.sk, s2 = mix(sk, '#B85C34', .34), s3 = mix(sk, '#FFFDF5', .42), s0 = mix(sk, '#6B2C1B', .42);
    const tp = o.top, t2 = mix(tp, '#241432', .36), t3 = mix(tp, '#FFF2C8', .26), hc = o.hc, h2 = mix(hc, '#C98B6B', .28), h3 = mix(hc, '#FFE4BE', .52);
    if (o.hair === 'long') { e(0, -38, 22, 22, hc); r(-22, -40, 44, 34, hc); }
    if (o.hair === 'bun') { e(0, -62, 8.5, 6.2, hc); e(-2, -64, 4.2, 2.2, h2); e(-1, -64.5, 2, 1, h3); }
    if (o.hair === 'bob') { e(0, -36, 22, 20, hc); }
    // thân & vai có đổ bóng cổ
    e(0, 2, 26, 20, tp); e(9, 5, 17, 17, t2); e(-4, 4, 18, 18, tp); e(-12, -6, 9, 6, t3); e(-10, -4, 8, 6, tp);
    // Nếp gấp tay áo & bóng vai
    p([[-19, -8], [-12, -4], [-14, 4], [-22, 2]], t2); p([[19, -8], [12, -4], [14, 4], [22, 2]], t2);
    r(-5.5, -22, 11, 9, s2); r(-5.5, -22, 11, 3, s0);
    p([[-7.5, -18], [7.5, -18], [0, -7.5]], s2); p([[-9.5, -19], [-5, -18], [1, -8], [-3, -7]], t3); p([[9.5, -19], [5, -18], [-1, -8], [3, -7]], t2);
    if (o.hood) { e(-11, -15, 6, 4, t3); e(11, -15, 6, 4, t2); r(-4, -10, 1.2, 8, '#E8DCC4'); r(3, -10, 1.2, 7, '#E8DCC4'); }
    if (o.apron) { r(-13, -8, 26, 12, o.apron); r(-13, -8, 26, 1.8, mix(o.apron, '#FFFFFF', .42)); r(-12, -16, 3.2, 9, o.apron); r(9, -16, 3.2, 9, mix(o.apron, C.ink, .22)); e(0, -2, 3.2, 2.4, C.red[1]); }
    if (o.neck) { p([[-7.5, -19], [7.5, -19], [0, -8]], o.neck); p([[-5, -20], [5, -20], [0, -12]], s2); }
    if (o.scarf) { r(-11, -18, 22, 5.2, o.scarf); r(-11, -18, 22, 1.4, mix(o.scarf, '#FFFFFF', .32)); r(-9, -14, 5, 9, mix(o.scarf, C.ink, .2)); }
    if (o.vest) { r(-13, -14, 3, 14, o.vest); r(10, -14, 3, 14, o.vest); }
    if (o.silver) { e(0, -14, 10, 5, '#D8E8F0'); e(0, -16, 8, 3, tp); for (const px of [-6, -3, 0, 3, 6]) e(px, -11 + Math.abs(px) * .15, 1.4, 1.4, '#FFFFFF'); }
    if (o.brocade) for (let i = 0; i < 3; i++) r(-13, -6 + i * 2.4, 26, 2, o.brocade[i]);
    if (o.sash) r(-12, -2, 24, 3, o.sash);
    // mặt & bóng dưới cằm
    e(-18, -32, 4, 5, sk); e(18, -32, 4, 5, s2); e(0, -37, 19, 19, sk); e(0, -31, 17, 13, sk); e(-9, -42, 6, 5, s3); e(-8, -40, 7, 6, sk);
    e(0, -19.5, 9, 2.2, s2);
    e(-12, -26, 4.4, 2.4, '#F4A08C'); e(12, -26, 4.4, 2.4, '#F4A08C');
    const ink = '#241410';
    for (const s of [-1, 1]) {
      const x = s * 8;
      if (ex === 'closed' || ex === 'happy') { const up = ex === 'happy' ? 1 : -1; r(x - 3, -32, 1.4, 1.4, ink); r(x + 2, -32, 1.4, 1.4, ink); r(x - 2, -32 - up * 1.4, 4.4, 1.4, ink); }
      else {
        r(x - 2.2, -36.5, 4.4, 7.2, ink); r(x - 2.8, -35.2, 5.6, 5, ink);
        r(x - 1.8, -35.6, 2, 2.2, '#FFFFFF'); r(x + .5, -31.5, 1.4, 1.4, '#B0704E'); r(x + 1, -33.2, 1, 1, '#FFE8D8');
        if (o.fem) { r(x + s * 2.6 - .6, -37, 2.2, 1.3, ink); r(x - 3, -37, 6, 1, ink); }
      }
      if (o.fem && ex !== 'sad') { r(x - 3, -42, 6, 1.1, hc); r(x + s * 3 - .5, -41.2, 1.6, 1, hc); continue; }
      const by = -41.5;
      p(ex === 'sad' ? [[x - s * -4, by + 2], [x - s * 3, by - 1], [x - s * 3, by + .8], [x - s * -4, by + 3.6]] : [[x - 4, by], [x + 4, by], [x + 4, by + 1.5], [x - 4, by + 1.5]], o.beard ? '#CFC8C0' : hc);
    }
    r(-.6, -28.2, 2, 1.3, s2);
    if (ex === 'sad') { r(-2, -23.6, 4.4, 1.2, '#A5503C'); r(-3, -22.6, 1.2, 1.2, '#A5503C'); r(2, -22.6, 1.2, 1.2, '#A5503C'); }
    else if (ex === 'talk') { e(0, -22.6, 3, 2.6, '#8A2F28'); e(0, -21.2, 2, 1, '#F28C7A'); }
    else if (ex === 'happy') { p([[-5, -25], [5, -25], [3, -21], [-3, -21]], '#8A2F28'); r(-4, -25, 8, 1.2, '#FFFFFF'); }
    else { r(-2.4, -23, 5, 1.2, '#A5503C'); r(-3.6, -24, 1.4, 1.2, '#A5503C'); r(2.4, -24, 1.4, 1.2, '#A5503C'); }
    if (o.beard) { e(0, -19, 8, 5, o.beard); p([[-7, -18], [7, -18], [1, -6]], o.beard); r(-6, -25.5, 12, 2.4, o.beard); r(-2, -22, 4, 1.2, '#A5503C'); }
    // tóc trước phân lớp + highlight bóng mượt
    if (o.hair !== 'bald') {
      p([[-20, -32], [-21, -42], [-17, -53], [-8, -59], [4, -60], [14, -56], [20, -47], [20, -32], [17, -34], [16, -42], [10, o.fem ? -48 : -45], [2, o.fem ? -50 : -44], [-6, o.fem ? -49 : -46], [-13, -44], [-17, -37]], hc);
      if (o.hair === 'messy') { p([[-19, -46], [-24, -50], [-17, -54], [-15, -62], [-8, -58], [-2, -65], [4, -59], [12, -62], [14, -55], [22, -54], [19, -45]], hc); p([[-15, -46], [-8, -47], [-11, -37]], hc); p([[-7, -47], [2, -47], [-3, -38]], hc); p([[3, -47], [13, -46], [9, -38]], hc); }
      if (o.hair === 'short') p([[-14, -46], [14, -46], [13, -42], [-13, -42]], hc);
      if (o.fem) { p([[0, -55], [-18, -48], [-19, -33], [-15, -42], [-6, -49]], hc); p([[0, -55], [18, -48], [19, -33], [15, -42], [6, -49]], hc); }
      if (o.hair === 'long') { r(-22, -36, 5, 28, hc); r(17, -36, 5, 28, hc); r(-21, -30, 1.5, 16, h2); r(19, -28, 1.2, 14, h2); }
      p([[-14, -53], [-4, -57.5], [5, -57], [-3, -54], [-10, -50]], h2); p([[-11, -53.5], [-5, -56], [-2, -55], [-9, -51.6]], h3);
    }
    if (o.khan) { p([[-19, -48], [-14, -56], [0, -60], [14, -56], [19, -48], [18, -44], [10, -51], [0, -53], [-10, -51], [-18, -44]], o.khan); p([[-15, -53], [0, -58], [8, -57], [0, -56], [-13, -51]], mix(o.khan, '#FFFFFF', .32)); }
    if (o.glasses) for (const s of [-1, 1]) { const x = s * 8; r(x - 6, -38, 12, 1.2, '#4A4A5E'); r(x - 6, -28, 12, 1.2, '#4A4A5E'); r(x - 6, -38, 1.2, 10, '#4A4A5E'); r(x + 5, -38, 1.2, 10, '#4A4A5E'); r(x - 4.5, -36.5, 2, 1.5, 'rgba(255,255,255,0.55)'); if (s === 1) r(-2, -34, 4, 1.2, '#4A4A5E'); }
    if (o.hat === 'nonla') { for (let i = 0; i < 22; i++) { const q = 2 + i * 1.5; r(-q, -71 + i, q * 2, 1.3, i % 4 === 3 ? '#C8943A' : '#F2D07A'); r(-q, -71 + i, q * .7, 1.3, i % 4 === 3 ? '#E9BE63' : '#FFF2B8'); } r(-35, -49, 70, 1.8, '#8E5E1E'); }
    if (o.hat === 'coi') { e(0, -52, 18, 12, '#7D9150'); r(-18, -52, 36, 6, '#6B7E42'); e(0, -46, 25, 3, '#8DA35C'); e(-6, -58, 7, 3, '#B2C87E'); }
    if (o.hat === 'helmet') { e(0, -48, 21, 15, o.hatC); r(-22, -48, 44, 3, mix(o.hatC, C.ink, .32)); e(-7, -56, 7, 3, mix(o.hatC, '#FFFFFF', .72)); }
    if (o.hat === 'khanxep') { for (let i = 0; i < 4; i++) { r(-19 + i, -50 - i * 3, 38 - i * 2, 3, i % 2 ? '#4A4168' : '#2B2540'); r(-18 + i, -50 - i * 3, 36 - i * 2, 1, i % 2 ? '#786AA2' : '#40385E'); } }
    if (o.hat === 'chef') { e(0, -62, 18, 8, '#FFFFFF'); r(-16, -60, 32, 12, '#F3EBDD'); r(-16, -50, 32, 2.2, '#CBB89D'); }
    if (o.hat === 'pieu') { p([[-20, -48], [-12, -62], [12, -62], [20, -48], [16, -44], [0, -49], [-16, -44]], '#2A1E28'); r(-11, -59, 22, 2.5, '#D94A6A'); r(-14, -54, 28, 2.5, '#56B85C'); r(-21, -46, 5, 18, '#2A1E28'); r(16, -46, 5, 18, '#2A1E28'); }
    if (o.hat === 'muong') { e(0, -55, 20, 11, '#F6F2EA'); r(-18, -53, 36, 6, '#F6F2EA'); r(-17, -48, 34, 2.5, '#DDD4C4'); }
    if (o.hat === 'khmer') { p([[-14, -48], [0, -72], [14, -48]], '#C98A1E'); p([[-10, -48], [0, -67], [10, -48]], '#F4D35E'); e(0, -71, 3, 3, '#FFF6D0'); r(-17, -49, 34, 4, '#E8B838'); }
    if (o.hat === 'hmong') { e(0, -55, 22, 12, '#6E3A7A'); r(-20, -52, 40, 3, '#E8548A'); r(-18, -57, 36, 2.5, '#F4D35E'); r(-12, -63, 24, 2.5, '#4FB4C8'); }
    if (o.hat === 'dao') { r(-19, -54, 38, 10, '#242A44'); for (let px = -16; px <= 16; px += 6) { e(px, -59, 4, 4, '#C0392B'); e(px - 1, -60, 1.5, 1.5, '#FF8A78'); } r(-21, -48, 4, 20, '#D63A2B'); r(17, -48, 4, 20, '#D63A2B'); }
    if (o.hat === 'cham') { p([[-22, -24], [-21, -52], [0, -64], [21, -52], [22, -24], [17, -24], [16, -47], [0, -55], [-16, -47], [-17, -24]], '#FAF3E4'); r(-15, -51, 30, 2, '#D95A2E'); }
    if (o.hat === 'band') { r(-19, -49, 38, 5.5, '#7B1E1A'); for (const px of [-12, 0, 12]) r(px - 2, -48, 4, 3, '#F4D35E'); r(-16, -46, 32, 1.5, '#E86A24'); }
    if (o.hat === 'lolo') { e(0, -55, 20, 11, '#D63A2B'); r(-18, -53, 36, 3, '#F4D35E'); r(-18, -49, 36, 2.5, '#38A3D1'); r(-21, -48, 3, 18, '#F4D35E'); r(18, -48, 3, 18, '#E8548A'); }
    if (o.hat === 'tay') { e(0, -55, 20, 10, '#1E2438'); r(-18, -54, 36, 6, '#1E2438'); r(-16, -50, 32, 2.5, '#384468'); }
    if (o.hat === 'twobun') { e(-16, -54, 7, 7, hc); e(16, -54, 7, 7, hc); r(-20, -49, 6, 3, '#D63A2B'); r(14, -49, 6, 3, '#D63A2B'); }
    return outline(c);
  });
}

/* ───────── Biểu tượng 16×16 ───────── */
const ICON = {
  coin: g => { E(g, 8, 8, 6, 6, C.gold[1]); E(g, 7.5, 7.5, 4, 4, '#F4D35E'); R(g, 6, 6, 4, 4, C.gold[0]); R(g, 7, 7, 2, 2, '#F4D35E'); R(g, 4, 4, 2, 1, '#FFF6D8'); },
  heart: g => { E(g, 5, 6, 3, 3, '#E8475A'); E(g, 11, 6, 3, 3, '#E8475A'); PG(g, [[2, 7], [14, 7], [8, 14]], '#E8475A'); R(g, 4, 4, 2, 2, '#FFC2C8'); },
  star: g => { PG(g, [[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]], '#FFC83D'); R(g, 6, 6, 3, 2, '#FFF0B0'); },
  comque: g => { PG(g, [[1, 8], [15, 8], [12, 14], [4, 14]], '#F6EFE2'); R(g, 2, 10, 12, 1, '#38A3D1'); E(g, 8, 7, 6, 3, '#FFFFFF'); E(g, 8, 5, 4, 2, '#FFFFFF'); R(g, 5, 6, 1, 1, '#CBB89D'); R(g, 9, 5, 1, 1, '#CBB89D'); R(g, 11, 7, 1, 1, '#CBB89D'); R(g, 10, 4, 4, 2, '#A5562B'); R(g, 11, 4, 2, 1, '#D98A4E'); },
  raumuongxao: g => { E(g, 8, 11, 7, 3, '#E8DCC4'); E(g, 8, 10, 6, 2.4, '#FFFFFF'); for (const [x, y, c] of [[3, 8, 0], [5, 6, 1], [8, 5, 2], [10, 7, 1], [4, 9, 2], [7, 8, 1], [9, 9, 0], [11, 9, 2], [6, 10, 1]]) { R(g, x, y, 3, 1, C.green[c]); R(g, x + 1, y + 1, 1, 1, C.green[Math.max(0, c - 1)]); } R(g, 6, 7, 1, 1, '#FFF6D8'); R(g, 10, 8, 1, 1, '#FFF6D8'); R(g, 8, 9, 1, 1, '#C0392B'); },
  canhcai: g => { PG(g, [[1, 7], [15, 7], [12, 14], [4, 14]], '#C0392B'); R(g, 3, 11, 10, 1, '#F4D35E'); E(g, 8, 7, 7, 2.4, '#E8DCC4'); E(g, 8, 7, 6, 2, '#A9CF6A'); R(g, 4, 6, 3, 1, C.green[1]); R(g, 8, 7, 4, 1, C.green[1]); R(g, 9, 5, 3, 1, C.green[2]); },
  trungran: g => { E(g, 8, 10, 7, 4, '#E8DCC4'); E(g, 8, 9, 6, 3, '#FFFFFF'); E(g, 7, 8, 4, 2.4, '#FFC83D'); E(g, 6, 7, 2, 1, '#FFE999'); E(g, 11, 9, 2, 2, '#E04A36'); E(g, 4, 10, 2, 1.4, '#E04A36'); R(g, 9, 6, 2, 1, C.green[2]); R(g, 5, 9, 1, 1, C.green[1]); },
  trungchien: g => { E(g, 8, 10, 7, 4, '#E8DCC4'); E(g, 8, 9, 6, 3, '#FFF8E2'); E(g, 7, 8, 4, 2.6, '#FFD24C'); E(g, 10, 9, 3, 2, '#FFC030'); E(g, 6, 7, 2, 1, '#FFF6D8'); R(g, 9, 7, 1, 1, C.green[2]); R(g, 5, 9, 1, 1, C.green[1]); R(g, 11, 8, 1, 1, '#C0392B'); },
  thitrang: g => { E(g, 8, 10, 7, 4, '#E8DCC4'); E(g, 8, 9, 6, 3, '#FFF6E8'); for (const [x, y] of [[5, 7], [9, 7], [7, 9], [11, 9]]) { R(g, x - 1, y, 4, 2, '#9A4222'); R(g, x, y, 2, 1, '#D97B3A'); R(g, x + 2, y + 1, 1, 1, '#F6E8CC'); } R(g, 6, 6, 2, 1, C.green[2]); R(g, 10, 6, 1, 1, C.green[2]); R(g, 8, 8, 1, 1, '#C0392B'); },
  chekho: g => { E(g, 8, 11, 7, 3.4, '#7B1E1A'); E(g, 8, 10, 6, 3, '#C0392B'); E(g, 8, 8, 5, 3, '#C98A1E'); E(g, 8, 7, 5, 2.6, '#EDBB45'); for (const [x, y] of [[5, 6], [8, 5], [10, 7], [7, 8], [9, 8], [6, 7]]) R(g, x, y, 1, 1, '#FFF6D8'); },
  bundau: g => { E(g, 8, 9, 7, 5.2, '#A5672F'); E(g, 8, 8.5, 6.2, 4.4, '#D9A860'); E(g, 5, 8, 2.5, 2, '#FFFFFF'); R(g, 4, 7, 2, 1, '#F2E8D4'); R(g, 9, 5, 3, 2, '#F4C542'); R(g, 10, 8, 3, 2, '#E89A2E'); R(g, 4, 10, 3, 2, C.green[2]); E(g, 11, 11, 2.2, 1.8, '#5A284A'); E(g, 11, 10.6, 1.5, 1, '#8E3E74'); R(g, 7, 11, 2, 2, C.green[1]); },
  comsuon: g => { E(g, 8, 9, 7, 4.8, '#2C6B35'); E(g, 8, 8.5, 6.2, 4, '#3A8E42'); E(g, 5.5, 7.5, 3, 2.2, '#FFFFFF'); E(g, 10.5, 9, 3.2, 2.2, '#9A4222'); R(g, 9, 8, 3, 1, '#D97B3A'); R(g, 12, 9, 2, 1, '#FFF6E4'); E(g, 7, 10.5, 2.4, 1.6, '#FFFFFF'); E(g, 7, 10.3, 1.2, 1, '#FFC83D'); R(g, 10, 5, 2, 2, '#E0402E'); },
  bunthang: g => { PG(g, [[2, 7], [14, 7], [11.5, 14], [4.5, 14]], '#F6F2EA'); R(g, 4, 11, 8, 1, '#2E6FA8'); E(g, 8, 7, 6, 2.3, '#E8B84A'); R(g, 4, 6, 3, 1, '#FFD84A'); R(g, 9, 6, 3, 1, '#F4A08C'); R(g, 6, 8, 4, 1, '#FFF4E0'); R(g, 7, 5, 2, 1, C.green[2]); R(g, 10, 7, 2, 1, C.green[1]); },
  phobo: g => { PG(g, [[1.5, 7], [14.5, 7], [12, 14], [4, 14]], '#E8DCC4'); R(g, 3, 10, 10, 1, '#2E6FA8'); E(g, 8, 7, 6.5, 2.5, '#C6823E'); R(g, 4, 6, 4, 2, '#FFF8E8'); R(g, 8, 6, 4, 2, '#D9534F'); R(g, 10, 6, 2, 1, '#9C4234'); R(g, 5, 8, 2, 1, C.green[2]); R(g, 9, 8, 2, 1, C.green[1]); R(g, 6, 3, 1, 2, '#FFF6E4'); R(g, 10, 2, 1, 2, '#FFF6E4'); },
  banhchung: g => { R(g, 2, 3, 10, 10, '#1B4A2E'); R(g, 3, 4, 8, 8, C.green[2]); R(g, 4, 5, 2, 2, C.green[3]); L(g, 7, 3, 7, 13, '#F4D35E', 1); L(g, 2, 8, 12, 8, '#F4D35E', 1); PG(g, [[8, 8], [14, 8], [14, 14], [8, 14]], '#C49A45'); R(g, 9, 9, 4, 4, '#EDBB45'); R(g, 10, 10, 2, 2, '#C85A34'); },
  buncha: g => { E(g, 5, 10, 4.2, 3.6, '#F6F2EA'); E(g, 5, 9, 3.4, 2.6, '#FFFFFF'); R(g, 3, 8, 3, 1, '#E8DCC4'); E(g, 11.5, 9.5, 4.2, 3.4, '#C97B3A'); E(g, 11.5, 9, 3.4, 2.4, '#D95A2E'); R(g, 10, 8, 2, 2, '#7A301A'); R(g, 12, 9, 2, 1, '#FF8A50'); R(g, 4, 5, 3, 2, C.green[2]); R(g, 8, 5, 2, 2, '#C0392B'); },
  nemran: g => { E(g, 8, 11, 7, 3.6, '#E8DCC4'); E(g, 8, 10, 6.2, 3, '#FFF8EE'); R(g, 3, 7, 7, 3, '#C97824'); R(g, 4, 7, 5, 2, '#F0A838'); R(g, 6, 5, 7, 3, '#B8641E'); R(g, 7, 5, 5, 2, '#F4BE4A'); R(g, 3, 10, 2, 2, C.green[2]); E(g, 12, 10, 2.2, 1.5, '#D63A2B'); },
  bunbohue: g => { PG(g, [[1.5, 7], [14.5, 7], [12, 14], [4, 14]], '#F6F2EA'); R(g, 3, 10, 10, 1, '#C0392B'); E(g, 8, 7, 6.4, 2.5, '#D85A26'); R(g, 4, 6, 3, 2, '#FFF2E0'); R(g, 8, 6, 3, 2, '#E05A6E'); R(g, 11, 6, 2, 2, '#A5562B'); R(g, 5, 8, 2, 1, C.green[2]); R(g, 9, 8, 2, 1, '#F4C542'); },
  miquang: g => { PG(g, [[1.5, 7], [14.5, 7], [12, 14], [4, 14]], '#E8DCC4'); R(g, 3, 11, 10, 1, '#2F7A3A'); E(g, 8, 7, 6.2, 2.5, '#E8A82A'); R(g, 4, 6, 3, 1, '#FFD84A'); R(g, 9, 6, 3, 2, '#F06A50'); E(g, 7, 8, 1.5, 1.4, '#FFFFFF'); R(g, 11, 4, 3, 3, '#E8C884'); R(g, 4, 8, 2, 1, C.green[2]); },
  banhbeo: g => { E(g, 5, 7, 3, 2.4, '#E8DCC4'); E(g, 5, 6.5, 2.2, 1.6, '#FFFFFF'); R(g, 4, 6, 2, 1, '#F07838'); E(g, 11, 7, 3, 2.4, '#E8DCC4'); E(g, 11, 6.5, 2.2, 1.6, '#FFFFFF'); R(g, 10, 6, 2, 1, '#F07838'); E(g, 8, 11, 3.2, 2.5, '#E8DCC4'); E(g, 8, 10.5, 2.4, 1.7, '#FFFFFF'); R(g, 7, 10, 2, 1, '#F07838'); R(g, 8, 9, 1, 1, C.green[2]); },
  comtam: g => { E(g, 8, 10, 7, 4.4, '#F6F2EA'); E(g, 5.5, 9, 3, 2.4, '#FFFFFF'); R(g, 9, 7, 4, 3, '#9A4222'); R(g, 10, 7, 2, 2, '#D97B3A'); E(g, 7, 11, 2.4, 1.6, '#FFFFFF'); E(g, 7, 11, 1.2, 1, '#FFC83D'); R(g, 4, 6, 2, 2, '#E0402E'); R(g, 11, 11, 2, 1, C.green[2]); },
  canhchua: g => { PG(g, [[1.5, 7], [14.5, 7], [12, 14], [4, 14]], '#4A7A9C'); E(g, 8, 7, 6.2, 2.5, '#D87A2E'); R(g, 4, 6, 3, 2, '#FFF2E0'); R(g, 9, 6, 2, 2, '#D63A2B'); R(g, 7, 8, 2, 1, '#F4D35E'); R(g, 11, 7, 2, 1, C.green[2]); R(g, 5, 5, 2, 1, C.green[3]); },
  banhxeo: g => { E(g, 8, 9, 7, 5, '#A5672F'); E(g, 8, 8.6, 6.2, 4.2, '#D9A860'); PG(g, [[8, 4], [14, 7], [13, 12], [7, 11]], '#E8A81E'); PG(g, [[8, 5], [13, 7], [12, 11], [8, 10]], '#F7D23E'); R(g, 10, 8, 2, 1, '#F06A50'); R(g, 3, 6, 4, 4, C.green[2]); R(g, 4, 5, 2, 2, C.green[3]); E(g, 5, 11, 2, 1.6, '#D95A2E'); },
  thitkhotau: g => { PG(g, [[2, 7], [14, 7], [12, 14], [4, 14]], '#7B341E'); E(g, 8, 7, 5.8, 2.5, '#A84824'); R(g, 4, 6, 3, 2, '#7A2816'); R(g, 9, 6, 3, 2, '#C86434'); E(g, 7, 8, 2.2, 1.8, '#FFF2D8'); R(g, 11, 5, 1, 1, C.green[2]); },
  raumuong: g => { for (let i = 0; i < 4; i++) { L(g, 8, 14, 3 + i * 3, 5, C.green[1]); PG(g, [[1 + i * 3, 6], [4 + i * 3, 1], [6 + i * 3, 6]], C.green[2]); R(g, 3 + i * 3, 3, 1, 3, C.green[3]); } R(g, 6, 11, 4, 2, '#C0392B'); },
  caixanh: g => { E(g, 8, 6, 6, 5, C.green[1]); E(g, 5, 5, 3, 3, C.green[2]); E(g, 11, 5, 3, 3, C.green[2]); PG(g, [[5, 8], [11, 8], [10, 15], [6, 15]], '#EAF5D0'); R(g, 7, 3, 1, 9, '#EAF5D0'); },
  cachua: g => { E(g, 8, 9, 6, 5, '#D63A2B'); E(g, 6, 7, 2, 2, '#FF8A70'); R(g, 5, 4, 6, 1, C.green[1]); R(g, 7, 2, 2, 3, C.green[1]); R(g, 6, 5, 1, 1, C.green[2]); },
  doxanh: g => { PG(g, [[2, 4], [5, 2], [14, 10], [14, 13], [10, 13]], C.green[1]); for (let i = 0; i < 4; i++) E(g, 5 + i * 2.4, 5 + i * 2, 1.4, 1.4, '#B4E07A'); E(g, 4, 12, 2, 1.6, '#9CC04A'); E(g, 8, 13, 1.6, 1.4, '#9CC04A'); },
  trung: g => { R(g, 2, 9, 12, 5, '#B57A42'); R(g, 2, 9, 12, 1, '#D9A060'); for (const [x, y] of [[4, 7], [8, 6], [12, 7], [6, 9], [10, 9]]) { E(g, x, y, 2.2, 2.6, '#FFF4E0'); R(g, x - 1, y - 2, 1, 1, '#FFFFFF'); } },
  thit: g => { E(g, 8, 9, 6.4, 4.6, '#C84846'); E(g, 8, 8, 6, 4, '#E87470'); R(g, 3, 5, 10, 2, '#FFF2E0'); E(g, 9, 9, 2.2, 1.6, '#FFF2E0'); R(g, 5, 8, 2, 2, '#B03434'); },
  giavi: g => { R(g, 4, 2, 3, 2, '#C0392B'); R(g, 3, 4, 5, 10, '#8A421E'); R(g, 3, 7, 5, 3, '#F6EFE2'); R(g, 4, 5, 1, 7, '#C9783A'); R(g, 10, 6, 4, 8, '#D63A2B'); R(g, 10, 5, 4, 2, '#F4D35E'); R(g, 11, 8, 2, 3, '#FFF6E4'); },
  rauthom: g => { for (let i = 0; i < 3; i++) { L(g, 5 + i * 3, 14, 4 + i * 3, 4, C.green[1], 1); R(g, 4 + i * 3, 12, 2, 3, '#FFF6E8'); R(g, 3 + i * 3, 3, 3, 3, C.green[2]); R(g, 4 + i * 3, 2, 1, 2, C.green[3]); } R(g, 5, 10, 6, 1, '#C0392B'); },
  cuqua: g => { PG(g, [[2, 12], [6, 5], [9, 7], [4, 14]], '#E86A24'); R(g, 5, 6, 2, 3, '#FF9E44'); R(g, 7, 3, 2, 2, C.green[2]); E(g, 11, 11, 3.2, 2.5, C.green[1]); E(g, 11, 10.5, 2.2, 1.5, '#B4E07A'); R(g, 10, 10, 1, 1, '#FFF8E0'); },
  bunpho: g => { E(g, 8, 10, 6.4, 4, '#A5672F'); E(g, 8, 9, 5.4, 3.2, '#FFFDF5'); R(g, 4, 7, 8, 2, '#F2EAD8'); R(g, 5, 6, 6, 1, '#FFFFFF'); L(g, 4, 8, 12, 9, '#E0D4BE', 1); },
  botgao: g => { R(g, 3, 4, 10, 10, '#E8DCC4'); R(g, 4, 5, 8, 8, '#FFF8EE'); R(g, 3, 4, 10, 2, '#D9B36C'); R(g, 5, 8, 6, 3, '#E0B07C'); R(g, 6, 9, 4, 1, '#8D5524'); },
  tomca: g => { PG(g, [[2, 11], [6, 8], [11, 11], [6, 14]], '#7BA4B8'); R(g, 4, 10, 5, 2, '#CFE4F0'); PG(g, [[8, 4], [13, 5], [14, 9], [10, 8]], '#E85A38'); R(g, 10, 5, 3, 2, '#FF9878'); R(g, 8, 4, 1, 1, C.ink); },
  duame: g => { E(g, 6, 9, 4.5, 4.5, '#2C6B35'); E(g, 6, 8.5, 3.5, 3, '#FFFFFF'); E(g, 6, 8.5, 2, 1.6, '#E4F4FA'); PG(g, [[9, 6], [13, 4], [14, 9], [10, 11]], '#7A421E'); R(g, 11, 6, 2, 3, '#A56232'); },
  nammien: g => { E(g, 6, 8, 4, 3, '#7A4222'); E(g, 5.5, 7, 2.5, 1.5, '#C68B59'); R(g, 5, 9, 2, 4, '#E8DCC4'); E(g, 11, 7, 3, 2.4, '#4A3632'); R(g, 9, 11, 5, 2, '#E4F0EE'); R(g, 10, 12, 4, 1, '#FFFFFF'); },
  thitbo: g => { E(g, 7.5, 9, 5.5, 4.4, '#8E2424'); E(g, 7.5, 8.4, 4.6, 3.4, '#C83E3E'); R(g, 5, 7, 4, 1, '#FFE8E0'); E(g, 12, 10, 2.8, 2.8, '#E8DCC4'); E(g, 12, 10, 1.4, 1.4, '#D98A4E'); },
  nepthao: g => { PG(g, [[3, 5], [10, 3], [11, 11], [4, 13]], C.green[1]); E(g, 7, 8, 3, 3, '#F4D35E'); R(g, 11, 5, 2, 8, '#8A421E'); E(g, 12, 12, 2, 2, '#C05828'); },
  toiot: g => { E(g, 5, 10, 3.6, 3.6, '#FFF6E8'); R(g, 4, 4, 2, 4, '#FFF6E8'); R(g, 5, 8, 1, 5, '#D9C7AE'); PG(g, [[9, 5], [13, 5], [12, 14], [10, 12]], '#D63A2B'); R(g, 10, 3, 2, 2, C.green[1]); },
  thanhchay: g => { PG(g, [[2, 13], [3, 5], [13, 2], [11, 11]], C.green[2]); L(g, 3, 13, 11, 4, C.green[0]); R(g, 7, 5, 3, 1, C.green[3]); },
  vung: g => { E(g, 8, 11, 6, 3, '#8D5524'); E(g, 8, 10, 5, 2, '#FFF1CF'); for (const [x, y] of [[5, 9], [8, 8], [10, 10], [7, 10], [4, 4], [8, 3], [11, 5]]) R(g, x, y, 1, 2, '#D9B36C'); },
  can: g => { E(g, 7, 9, 5, 4.4, '#6F97B5'); R(g, 3, 5, 8, 2, '#9CC4DA'); L(g, 11, 9, 14, 4, '#6F97B5', 2); R(g, 13, 2, 3, 2, '#9CC4DA'); R(g, 4, 8, 2, 3, '#CFE8F2'); },
  box: g => { R(g, 2, 5, 12, 9, '#C68B59'); R(g, 2, 5, 12, 3, '#E0B07C'); R(g, 7, 5, 2, 9, '#8D5524'); R(g, 2, 13, 12, 1, '#8D5524'); },
  book: g => { R(g, 3, 2, 11, 12, '#7B1E1A'); R(g, 4, 2, 10, 11, '#C0392B'); R(g, 4, 12, 10, 2, '#F6EFE2'); E(g, 9, 7, 3, 3, '#F4D35E'); R(g, 3, 2, 1, 12, '#5A1512'); },
  menu: g => { R(g, 3, 1, 10, 14, '#F6EFE2'); R(g, 5, 0, 6, 2, '#8D5524'); for (let i = 0; i < 4; i++) { R(g, 5, 4 + i * 3, 1, 1, '#C0392B'); R(g, 7, 4 + i * 3, 5, 1, '#8D7B66'); } },
  staff: g => { E(g, 8, 6, 5, 5, '#FFD3A6'); R(g, 3, 1, 10, 4, '#C0392B'); R(g, 2, 4, 12, 1, '#7B1E1A'); R(g, 6, 7, 1, 2, '#2A1712'); R(g, 9, 7, 1, 2, '#2A1712'); R(g, 4, 11, 8, 4, '#2F8F83'); },
  lantern: g => { R(g, 7, 0, 2, 2, '#8D5524'); R(g, 5, 2, 6, 1, C.gold[1]); E(g, 8, 7, 6, 4.6, '#D63A2B'); E(g, 6, 6, 2, 3, '#F28A6C'); R(g, 5, 11, 6, 1, C.gold[1]); R(g, 7, 12, 2, 3, '#F4D35E'); },
  road: g => { R(g, 1, 8, 14, 6, '#D9B36C'); PG(g, [[2, 8], [8, 2], [14, 8]], '#C0392B'); R(g, 4, 8, 8, 4, '#F6EFE2'); R(g, 7, 9, 2, 3, '#8D5524'); },
  cho: g => { PG(g, [[1, 6], [3, 2], [13, 2], [15, 6]], '#C0392B'); for (let i = 3; i < 13; i += 4) R(g, i, 2, 2, 4, '#FFF6E4'); R(g, 2, 6, 12, 2, '#7A4526'); R(g, 3, 8, 2, 6, '#8D5524'); R(g, 11, 8, 2, 6, '#8D5524'); R(g, 2, 10, 12, 4, '#C68B59'); E(g, 6, 9, 2, 2, '#3A8E42'); E(g, 10, 9, 2, 2, '#E0402E'); },
  leaf: g => { R(g, 2, 10, 12, 4, '#6B4226'); L(g, 8, 10, 8, 5, C.green[1], 1); E(g, 5, 5, 3, 2, C.green[2]); E(g, 11, 4, 3, 2, C.green[2]); R(g, 4, 4, 2, 1, C.green[3]); },
  pot: g => { R(g, 3, 6, 10, 7, '#4A4A5E'); R(g, 2, 5, 12, 2, '#6B6B85'); R(g, 0, 7, 2, 2, '#4A4A5E'); R(g, 14, 7, 2, 2, '#4A4A5E'); R(g, 7, 3, 2, 2, '#6B6B85'); R(g, 4, 8, 2, 3, '#8C8CA8'); },
  lotus: g => { PG(g, [[8, 2], [11, 8], [8, 13], [5, 8]], '#F7A8BC'); PG(g, [[1, 6], [7, 8], [8, 13], [4, 12]], '#EE7F9E'); PG(g, [[15, 6], [9, 8], [8, 13], [12, 12]], '#EE7F9E'); R(g, 7, 5, 1, 4, '#FFE0E8'); R(g, 4, 13, 8, 1, C.green[1]); },
  check: g => { L(g, 3, 8, 6, 12, '#3A8E42', 2); L(g, 6, 12, 13, 4, '#3A8E42', 2); },
  broom: g => { L(g, 12, 1, 7, 8, '#8D5524', 2); PG(g, [[4, 8], [9, 9], [9, 14], [1, 14]], '#E0B04A'); R(g, 4, 8, 6, 1, '#C0392B'); },
  sun: g => { E(g, 8, 8, 4, 4, '#FFC83D'); for (let i = 0; i < 8; i++) R(g, 7.5 + Math.cos(i / 8 * TAU) * 6.4, 7.5 + Math.sin(i / 8 * TAU) * 6.4, 2, 2, '#FF9F3D'); },
  moon: g => { E(g, 8, 8, 6, 6, '#FDE68A'); g.globalCompositeOperation = 'destination-out'; E(g, 11, 6, 5, 5); g.globalCompositeOperation = 'source-over'; },
  loc: g => { R(g, 3, 6, 10, 8, '#C0392B'); R(g, 3, 6, 10, 2, '#E86A58'); R(g, 7, 6, 2, 8, '#F4D35E'); E(g, 5, 4, 2, 2, '#F4D35E'); E(g, 11, 4, 2, 2, '#F4D35E'); },
  gear: g => { for (let i = 0; i < 8; i++) R(g, 7 + Math.cos(i / 8 * TAU) * 5.4, 7 + Math.sin(i / 8 * TAU) * 5.4, 3, 3, '#B89B78'); E(g, 8, 8, 5, 5, '#B89B78'); E(g, 8, 8, 2, 2, '#4A2C1D'); },
  lure: g => { PG(g, [[2, 7], [6, 6], [11, 3], [11, 12], [6, 9], [2, 8]], '#C0392B'); R(g, 10, 3, 2, 9, '#F4D35E'); R(g, 4, 8, 2, 5, '#6B3F22'); L(g, 13, 5, 14, 4, '#FFE999', 1); L(g, 13, 8, 15, 8, '#FFE999', 1); L(g, 13, 10, 14, 11, '#FFE999', 1); },
  quest: g => { R(g, 3, 2, 10, 12, '#F6EFE2'); R(g, 3, 2, 10, 2, '#D9B36C'); R(g, 3, 12, 10, 2, '#D9B36C'); R(g, 7, 5, 2, 4, '#C0392B'); R(g, 7, 10, 2, 1, '#C0392B'); },
  rank: g => { E(g, 8, 7, 6, 6, C.gold[1]); E(g, 8, 7, 4, 4, '#C0392B'); PG(g, [[4, 11], [7, 12], [5, 16], [2, 15]], '#C0392B'); PG(g, [[12, 11], [9, 12], [11, 16], [14, 15]], '#C0392B'); PG(g, [[8, 4], [9, 7], [11, 7], [9, 8], [10, 11], [8, 9], [6, 11], [7, 8], [5, 7], [7, 7]], '#FFE999'); }
};
const icon = k => once('ic' + k, () => { if (ICON32[k]) return iconHD(k); const c = mk2(18, 18); c.g.scale(2, 2); c.g.translate(1, 1); ICON[k](c.g); return selOutline(c); });
/* Đồ họa vật phẩm & món ăn 32×32 chi tiết nhiều lớp sáng tối cho Kho, Chợ, Thực đơn, Bếp */
const ICON32 = {
  // 19 Nguyên liệu (16/32-bit crisp pixel art, ánh bóng tươi & nét phân tách #221611)
  cachua: g => {
    E(g, 16, 18.5, 12.2, 10.6, '#841912'); E(g, 15.5, 17.2, 11, 9.4, '#C83226'); E(g, 13.5, 15.2, 7.5, 6.8, '#EA543B');
    E(g, 10.5, 13, 3.4, 2.8, '#FF9E84'); R(g, 9, 12, 2, 2, '#FFF4E8'); R(g, 12, 11, 1.5, 1.2, '#FFD2BE');
    E(g, 22, 23, 3.5, 2.2, '#781410'); R(g, 20, 26, 4, 1.2, '#5E0E0B');
    for (const [a, b] of [[9, 9], [16, 7], [23, 9], [12, 11], [20, 11]]) { L(g, 16, 8, a, b, '#194222', 2.5); L(g, 16, 8, a, b, '#388E40', 1.2); }
    PG(g, [[15, 3], [17.5, 3], [18.5, 8], [13.5, 8]], '#2B6E32'); R(g, 15, 3.5, 1.4, 4, '#88CE5A');
  },
  caixanh: g => {
    E(g, 16, 12, 10.8, 9.2, '#1A4624'); E(g, 10.5, 10, 6.5, 5.8, '#2E7834'); E(g, 21.5, 10, 6.5, 5.8, '#2E7834');
    E(g, 16, 8.2, 7.5, 5.2, '#58A846'); E(g, 12.5, 6.8, 4.2, 2.6, '#96D258'); E(g, 20, 8.5, 3.2, 2.4, '#88C84E');
    R(g, 10, 7, 2, 1.4, '#C8EC88'); R(g, 18, 5, 2, 1.2, '#D8F4A2');
    PG(g, [[9.5, 15], [22.5, 15], [20, 29], [12, 29]], '#B8CC92'); PG(g, [[11.5, 15], [20.5, 15], [18.8, 29], [13.2, 29]], '#F2F7E2');
    R(g, 13, 16, 2, 11, '#FFFFFF');
    for (const [x1, x2] of [[13, 14], [16, 16], [19, 18]]) L(g, x1, 9, x2, 27, '#8CAA64', 1.2);
    R(g, 13.5, 27.5, 5, 2, '#96A876');
  },
  raumuong: g => {
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 3, tx = 6 + i * 4;
      L(g, 16 + (i - 2.5) * 1.6, 29, x, 13, '#194022', 2.4); L(g, 15.5 + (i - 2.5) * 1.4, 29, x, 14, '#3E8F3E', 1.2);
      PG(g, [[tx - 3.2, 13], [tx + 1, 2.8], [tx + 4.2, 12]], i % 2 ? '#36883A' : '#24602E');
      PG(g, [[tx - 1, 11], [tx + 1, 5], [tx + 2.4, 11]], '#6AB64A'); R(g, tx, 5.5, 1.2, 3, '#C2EB84');
    }
    R(g, 10.5, 20.5, 11, 3.8, '#6B3E1C'); R(g, 11, 21, 10, 2.8, '#B87A40'); R(g, 11, 21, 10, 1, '#ECC288');
    R(g, 13, 24, 2, 3, '#9A6232'); R(g, 17, 24, 2, 2.4, '#8A5628');
  },
  rauthom: g => {
    for (let i = 0; i < 4; i++) {
      const bx = 11 + i * 3, tx = 7 + i * 5.5;
      L(g, bx, 29, tx, 11, '#194022', 2.4); R(g, bx - 1.2, 24.5, 2.4, 5, '#FFF8EA'); R(g, bx, 28, 1.2, 2, '#C8B498');
      E(g, tx, 8, 3.8, 3.8, '#1E5228'); E(g, tx - .8, 7, 2.6, 2.5, '#5CAE46'); R(g, tx - 1, 5.5, 1.5, 1.5, '#C0EC82');
    }
    E(g, 16, 12.5, 4.2, 3.2, '#2D7636'); R(g, 14, 11, 2, 1.4, '#A8DE64');
    R(g, 10.5, 20.5, 11, 3, '#7B1E1A'); R(g, 11, 21, 10, 2, '#C83B2B'); R(g, 11, 21, 10, 1, '#FF967C');
  },
  cuqua: g => {
    E(g, 12, 18.5, 9.8, 8.8, '#963812'); E(g, 12, 17.6, 8.6, 8, '#E46620'); E(g, 12, 17.6, 4.8, 7.8, '#F69434');
    R(g, 7.2, 14, 1.2, 8, '#B84A18'); R(g, 15.6, 14, 1.2, 8, '#B84A18');
    E(g, 9.5, 14.5, 2.6, 3, '#FFC870'); R(g, 10.8, 6.5, 2.8, 4.5, '#523420'); R(g, 11.2, 7, 1.2, 3, '#885838'); L(g, 12, 8, 15.5, 5.5, '#3A8E3E', 2);
    PG(g, [[17, 26], [23, 12], [28, 15], [20, 29]], '#B83D12'); PG(g, [[18, 25], [23, 14], [26, 16], [20, 27]], '#FF8E3C');
    R(g, 20, 18, 4, 1, '#C94A18'); R(g, 19, 22, 3.5, 1, '#C94A18');
    L(g, 25, 13, 28, 8.5, '#2E7834', 2); L(g, 26, 13, 30, 10.5, '#6AB64A', 1.2);
    E(g, 24, 25.2, 5.2, 3.6, '#1E5228'); E(g, 24, 24.6, 4.2, 2.6, '#B4E07A'); R(g, 22, 23.6, 2, 1.2, '#FFFCE8');
  },
  doxanh: g => {
    PG(g, [[2.5, 9], [8, 3.5], [27.5, 20], [27.5, 25.5], [20.5, 25.5]], '#163D24');
    PG(g, [[4, 9], [8, 5], [26, 20], [26, 24], [21, 24]], '#3A8E42');
    for (let i = 0; i < 5; i++) { E(g, 8 + i * 3.8, 8.8 + i * 3.2, 2.5, 2.3, '#8AD066'); R(g, 7.5 + i * 3.8, 7.8 + i * 3.2, 1.5, 1.2, '#E2FAAC'); }
    for (const [bx, by] of [[7, 24], [12, 26.2], [16.5, 25], [10.5, 28]]) { E(g, bx, by, 2.7, 2.2, '#1A4426'); E(g, bx, by, 2.1, 1.7, '#6EB84E'); R(g, bx - 1, by - 1, 1.4, 1, '#D8F898'); }
  },
  trung: g => {
    E(g, 16, 22.5, 13.2, 7, '#5E3218'); E(g, 16, 21.2, 12.4, 6, '#B57A42');
    for (let i = 0; i < 5; i++) R(g, 7 + i * 4.2, 20, 2, 6, '#7E4B22');
    R(g, 4, 19, 24, 2.2, '#E4AD68'); R(g, 5, 19, 22, 1, '#F8D49C');
    for (const [x, y, c1, c2] of [[10, 14, '#E0BC92', '#FFF2DC'], [16, 11.8, '#ECCEA8', '#FFFFFF'], [22, 14, '#D8B084', '#FFF0D4'], [13, 17, '#F0DEC0', '#FFFFFF'], [19, 17, '#E0BE90', '#FFF6E4']]) {
      E(g, x, y, 4, 4.8, '#9A6B46'); E(g, x, y, 3.6, 4.3, c1); E(g, x - .5, y - .8, 2.6, 3, c2); R(g, x - 1.5, y - 3, 1.4, 1.6, '#FFFFFF');
    }
  },
  thit: g => {
    PG(g, [[3.5, 15], [13, 7.5], [28.5, 12], [28.5, 21.5], [19, 27.5], [3.5, 23.5]], '#782220');
    PG(g, [[4, 15], [13, 8], [28, 12], [19, 19]], '#FFE4D0');
    PG(g, [[4, 15], [13, 8], [16, 9], [7, 16]], '#D48C50');
    PG(g, [[4, 18], [19, 22], [28, 15], [28, 18], [19, 25], [4, 21]], '#E87470');
    PG(g, [[4, 21], [19, 25], [28, 18], [28, 20.5], [19, 27], [4, 23]], '#FFF6E8');
    E(g, 10, 26, 6.2, 3.2, '#C84844'); E(g, 10, 25.4, 5, 2, '#F6A8A0'); R(g, 8, 24.8, 3, 1, '#FFF8F0');
    R(g, 16, 12.5, 5, 1, '#FFFFFF');
  },
  thitbo: g => {
    E(g, 16, 17.5, 13.2, 9.6, '#4E1010'); E(g, 16, 16.2, 12.2, 8.6, '#961E1E'); E(g, 14, 14.5, 9, 6.2, '#CC4040');
    L(g, 8, 13, 15, 16, '#FFF0E4', 1.4); L(g, 15, 11, 21, 15, '#FFF0E4', 1.2); L(g, 12, 18, 24, 17, '#FFF0E4', 1.4);
    E(g, 22, 18, 2.6, 2, '#FFE8DE'); R(g, 9, 12, 2.4, 1.5, '#FFDCD4'); R(g, 14, 10.5, 2, 1.2, '#FFECE6');
  },
  tomca: g => {
    E(g, 15, 11, 10.8, 4.6, '#364642'); E(g, 15, 10, 9.6, 3.5, '#728E84'); E(g, 15, 12.2, 7.6, 1.6, '#E4EEEC');
    PG(g, [[25, 11], [30, 6.8], [29, 15.2]], '#3B4C48'); R(g, 7, 9.8, 1.8, 1.8, '#FFFFFF'); R(g, 7.2, 10, 1, 1, C.ink);
    for (let x = 11; x <= 21; x += 3) R(g, x, 8.8, 1.5, 2.6, '#2D3A36');
    R(g, 12, 8, 6, 1, '#C4DCD4');
    E(g, 16, 22, 8.4, 5, '#9E321A'); E(g, 16, 21, 7.2, 3.8, '#F27C4E');
    for (let x = 12; x <= 20; x += 2.5) R(g, x, 19, 1.2, 4, '#FFF0E2');
    PG(g, [[23, 21], [28.5, 19], [27, 25]], '#D63A2B'); L(g, 9, 20, 4, 15.5, '#7A381C', 1.2); R(g, 10, 20, 1.5, 1.5, C.ink);
  },
  giavi: g => {
    R(g, 8.5, 2.5, 6, 3.5, '#7B1E1A'); R(g, 9, 3, 5, 2.5, '#C83B2B'); R(g, 10, 6, 3, 4, '#9E4D24');
    R(g, 6.5, 9.5, 10, 20, '#4E1F0D'); R(g, 8, 11, 7, 17, '#A84820'); R(g, 9, 12, 2, 14, '#E8924C'); R(g, 9.2, 12, 1, 8, '#FFF0CE');
    R(g, 8, 16, 7, 6, '#FFF6E4'); R(g, 10, 18, 3, 2, '#C0392B');
    E(g, 23, 24, 5.2, 4.6, '#DCD0BC'); E(g, 22, 23, 3.8, 3.4, '#FFFBF2'); R(g, 22, 18, 2, 3, '#C9B598');
    PG(g, [[17, 28], [22, 25.8], [27.5, 29], [20, 30]], '#C83020'); R(g, 20, 26.8, 3, 1, '#FF9A80'); R(g, 25, 26.8, 2, 1.2, '#3A8E42');
  },
  bunpho: g => {
    E(g, 16, 17.5, 13.6, 10.6, '#6B3E1C'); E(g, 16, 16.5, 12.2, 9.2, '#C68B59');
    for (let x = 7; x <= 25; x += 4) R(g, x, 10, 1.2, 13, '#9E6434');
    E(g, 16, 16, 10.4, 7.8, '#DED4C0'); E(g, 15.5, 15, 9.2, 6.6, '#FFFFFF');
    for (let i = 0; i < 4; i++) { E(g, 13 + i * 2.2, 14 + (i % 2) * 2, 5, 2.2, '#EFE6D2'); E(g, 14 + i * 2, 13.5 + (i % 2) * 2, 4, 1.4, '#FFFFFF'); }
    R(g, 6, 18, 4.2, 3, '#2E7834'); R(g, 6.5, 18, 2.5, 1.4, '#88CE5A');
  },
  botgao: g => {
    R(g, 5.5, 9.5, 21, 20, '#6E4A24'); R(g, 7, 11, 18, 17, '#D9B277'); R(g, 8, 12, 16, 2.2, '#F0D29C');
    R(g, 9, 14, 14, 2, '#8D5524'); E(g, 16, 9, 9.2, 5.2, '#DED4C0'); E(g, 16, 8, 8, 4.2, '#FFFFFF'); R(g, 13, 6, 4, 1.4, '#FFFDF8');
    R(g, 10, 18, 12, 7.2, '#F6EFE2'); R(g, 12, 20, 8, 2.2, '#C0392B');
    L(g, 22, 29, 29, 17, '#B87B14', 2.4); for (let i = 0; i < 4; i++) R(g, 24 + i, 21 - i * 1.5, 2, 2, '#FFE070');
  },
  duame: g => {
    E(g, 12, 16.2, 9.4, 9.4, '#1B4A26'); E(g, 12, 15.5, 8, 8, '#388E40'); E(g, 12, 15.5, 6.6, 6.6, '#FFFFFF'); E(g, 12, 15.5, 4.2, 4, '#D8F2FA');
    R(g, 9.5, 12.8, 2.2, 1.6, '#FFFFFF');
    PG(g, [[17, 25], [21, 16], [27, 11], [29.2, 16], [24, 27]], '#4A2410');
    E(g, 25, 16, 3.3, 3.3, '#8A4822'); E(g, 21, 23, 3.8, 3.4, '#A65C2E'); R(g, 24, 14.8, 2, 1.2, '#D9A06C');
  },
  nammien: g => {
    E(g, 11, 13.2, 7.8, 5.8, '#542A14'); E(g, 10.5, 11.8, 6.2, 4.2, '#A86234'); R(g, 8.5, 9.8, 3.5, 1.6, '#ECC08C');
    R(g, 9, 16, 4.2, 8.2, '#DCD0BC'); R(g, 10, 17, 2, 6, '#FFF8EE');
    E(g, 22, 12, 6.2, 4.6, '#281C1A'); E(g, 21.5, 11.2, 4.4, 2.8, '#664E4A'); R(g, 20, 10, 2, 1.2, '#A48C86');
    E(g, 20, 23, 8.8, 4.4, '#BDD4D0'); E(g, 20, 22, 7.5, 3, '#FFFFFF'); L(g, 14, 22, 26, 23, '#A6C2BE', 1.2);
  },
  nepthao: g => {
    PG(g, [[3.5, 11], [16, 4.5], [21.5, 21], [8.5, 27.5]], '#163D24'); PG(g, [[6, 12], [15, 7], [19, 20], [10, 25]], '#3E9444');
    E(g, 13, 16, 5.8, 5.2, '#D9A222'); E(g, 12.5, 15, 4.2, 3.6, '#FFF2A8');
    L(g, 19, 26, 28, 6.5, '#5CAE46', 2.4); L(g, 22, 26, 29, 11, '#A4D862', 1.2); R(g, 18, 24, 3, 4, '#FFF8EA');
    E(g, 24, 23, 4.6, 3.3, '#B87B48'); R(g, 22, 21.8, 2.2, 2, '#F0CA88'); E(g, 16, 26, 2.6, 2.6, '#7A3818');
  },
  mangnui: g => {
    PG(g, [[7.5, 28], [13, 5.5], [19.5, 28]], '#6E421E'); PG(g, [[10, 27], [13, 9], [17, 27]], '#ECCA6E');
    R(g, 11.5, 10, 2, 14, '#FFF0B4');
    for (let i = 0; i < 4; i++) L(g, 9.5, 14 + i * 3.2, 17.5, 13 + i * 3.2, '#8F5A26', 1.4);
    E(g, 23, 21, 5.6, 5, '#3E2C20'); E(g, 23, 20, 4.2, 3.5, '#7A5842'); R(g, 21, 14, 4, 3, '#C0392B'); R(g, 21.5, 14, 2, 1.2, '#FF8A70');
  },
  chacom: g => {
    E(g, 16, 20.5, 11.4, 7.2, '#5A3218'); E(g, 12, 16, 5.8, 4.8, '#2C6B35'); E(g, 12, 15.6, 5, 4, '#88C454'); E(g, 12, 14.6, 3.4, 2.4, '#D6F298');
    E(g, 21, 16, 5.8, 4.8, '#2C6B35'); E(g, 21, 15.6, 5, 4, '#99D25E'); E(g, 21, 14.6, 3.4, 2.4, '#E4FAAC');
    E(g, 16, 23.2, 6.2, 4.2, '#4A2446'); E(g, 16, 22, 4.6, 3, '#8E4A84'); R(g, 14, 20.8, 2.2, 1.2, '#F0B2D8');
  },
  sentuoi: g => {
    E(g, 16, 21.5, 11.8, 6.6, '#1E5228'); E(g, 16, 20.2, 9.8, 5.2, '#62AE48'); R(g, 11, 18.5, 4, 1.2, '#C8EC88');
    PG(g, [[16, 5.5], [21.5, 14], [16, 21], [10.5, 14]], '#F9B4C6'); PG(g, [[16, 7], [18.5, 14], [16, 19], [13.5, 14]], '#FFE8F0');
    PG(g, [[8.5, 12], [15, 16], [14, 21], [7.5, 18]], '#EC7B9C');
    PG(g, [[23.5, 12], [17, 16], [18, 21], [24.5, 18]], '#EC7B9C');
    E(g, 16, 14, 2.6, 2, '#FFE070'); R(g, 22, 21, 4, 3, '#FFFFFF'); R(g, 22.5, 21, 2, 1.2, '#E8F8FF');
  },

  // 30 Món ăn truyền thống (32×32 HD: sứ vẽ lam/son, khói nghi ngút, hành ngò & ánh bóng)
  comque: g => {
    PG(g, [[3.5, 17], [28.5, 17], [23.5, 28.5], [8.5, 28.5]], '#C8B498'); PG(g, [[5, 17], [27, 17], [22, 27], [10, 27]], '#FBF6EC');
    R(g, 7, 21, 18, 2, '#2E7EB4'); R(g, 8, 21, 16, 1, '#6AC4F0'); R(g, 4, 16.5, 24, 1, C.ink);
    E(g, 16, 14, 10.6, 6, '#EBE2D4'); E(g, 16, 12, 9.2, 5, '#FFFFFF');
    R(g, 11, 11, 2.2, 1.8, '#FFFFFF'); R(g, 14, 9.5, 2, 1.5, '#FFFDF8');
    E(g, 20, 11, 4.2, 2.6, '#7A3218'); R(g, 19, 10, 3.2, 1.6, '#E08242'); R(g, 21.5, 9.5, 1.5, 1.5, '#54A346');
    L(g, 11, 7, 12, 3, '#FFF8EE', 1.2); L(g, 17, 6, 16, 2, '#FFF8EE', 1.2);
  },
  raumuongxao: g => {
    E(g, 16, 20.5, 13.2, 7.2, '#C8B498'); E(g, 16, 19.2, 11.8, 5.8, '#FFFBF2');
    for (const [x, y, c1] of [[10, 16, 0], [14, 13, 1], [19, 14, 2], [22, 17, 1], [12, 18, 2], [17, 17, 1], [20, 19, 0]]) {
      E(g, x, y, 4.2, 2.3, C.green[c1]); R(g, x - 1, y - 1, 2.2, 1.2, C.green[Math.min(3, c1 + 1)]);
    }
    R(g, 12, 14, 2.2, 2, '#FFF6D8'); R(g, 19, 15, 2.2, 2, '#FFF6D8'); R(g, 15, 17, 2.2, 1.6, '#D63A2B');
    R(g, 8, 20, 3, 1, '#FFFFFF'); L(g, 13, 10, 14, 5, '#FFF8EE', 1.2); L(g, 20, 9, 19, 4, '#FFF8EE', 1.2);
  },
  canhcai: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#8A2218'); PG(g, [[4, 14], [28, 14], [23, 27], [9, 27]], '#C83B2B');
    R(g, 6, 20, 20, 2, '#F4D35E'); R(g, 7, 16, 3, 8, '#F28A70');
    E(g, 16, 14, 12.2, 5.2, '#86B44A'); E(g, 16, 13.5, 10.2, 3.8, '#D4EC92');
    E(g, 11, 13, 3.6, 2.1, '#266230'); E(g, 18, 14, 4.2, 2, '#3E8F3E'); R(g, 20, 11, 3.2, 1.5, '#FFF8EA');
    R(g, 13, 12, 1.8, 1.4, '#54A346'); R(g, 15, 14.5, 1.6, 1.2, '#FFF6D8');
    L(g, 12, 9, 13, 3, '#FFFBF0', 1.4); L(g, 20, 8, 19, 2.5, '#FFFBF0', 1.4);
  },
  trungchien: g => {
    E(g, 16, 19.5, 13.2, 7.6, '#C8B498'); E(g, 16, 18.2, 11.6, 6.2, '#FFFFFF');
    E(g, 14, 16, 8.2, 5.2, '#CE8E18'); E(g, 14, 15.2, 6.6, 4, '#FFD64C');
    E(g, 20, 18, 6.2, 4, '#F6B828'); R(g, 11.5, 13, 3.2, 2, '#FFF6D8');
    R(g, 18, 15, 2, 2, '#3A8E42'); R(g, 15, 16.5, 1.6, 1.4, '#7CC45A'); R(g, 11, 17, 2.2, 1.6, '#D63A2B');
    L(g, 14, 9, 15, 4, '#FFF8EE', 1.2);
  },
  buncha: g => {
    E(g, 10, 19.5, 8.6, 7.2, '#D4C4AC'); E(g, 10, 18.2, 7.2, 5.6, '#FFFFFF'); R(g, 7, 16, 5, 2, '#F2EAD8');
    E(g, 22, 19.5, 8.6, 7.2, '#8A401C'); E(g, 22, 18.2, 7.2, 5.6, '#D96B2E');
    E(g, 20, 16, 3.2, 2.6, '#5A1C0E'); E(g, 24, 18, 3.2, 2.2, '#7A2C16'); R(g, 19, 19, 3, 2, '#FF9E44');
    R(g, 22, 14.5, 1.6, 1.4, '#54A346'); R(g, 25, 16, 1.6, 1.2, '#D63A2B');
    E(g, 11, 10, 5.2, 4.2, '#1E5228'); E(g, 13, 9, 3.6, 2.6, '#6EB84E'); R(g, 16, 11, 3, 2, '#C0392B');
    L(g, 21, 12, 22, 6, '#FFF8EE', 1.3);
  },
  comtam: g => {
    E(g, 16, 18.5, 13.6, 9, '#C8B498'); E(g, 16, 17.2, 12.4, 7.8, '#FFFFFF');
    E(g, 10, 15, 5.6, 4.6, '#FFFDF8'); R(g, 8, 13, 3.2, 2, '#E8E0D0');
    PG(g, [[16, 11], [26, 11], [27.2, 19.2], [16, 18.2]], '#642410'); PG(g, [[17, 12], [25, 12], [25, 17], [17, 17]], '#CE6828');
    R(g, 18, 13, 5, 1.2, '#F4A654'); R(g, 19, 15, 3, 1, '#5A1C0E');
    E(g, 14, 21, 5.4, 3.6, '#FFFFFF'); E(g, 14, 20.6, 2.6, 2, '#FFC83D'); R(g, 13, 19.6, 1.2, 1, '#FFF6D8');
    E(g, 9, 20, 2.6, 2, '#D63A2B'); E(g, 23, 21, 3, 2, '#3A8E42'); R(g, 15, 17.5, 1.6, 1.4, '#7CC45A');
  },
  banhbeo: g => {
    for (const [bx, by] of [[10, 12], [22, 12], [16, 22]]) {
      E(g, bx, by + 1.2, 6.2, 4.6, '#C8B498'); E(g, bx, by, 5.6, 4, '#FBF6EC');
      E(g, bx, by - .4, 4, 2.8, '#FFFFFF'); R(g, bx - 2.2, by - 1, 3.2, 2, '#E86A24'); R(g, bx + 1, by, 1.6, 1.6, '#3A8E42');
    }
    E(g, 25, 24, 3.6, 2.6, '#D95A2E'); R(g, 24, 23, 1.5, 1, '#FFF0D8');
  },
  thitkhotau: g => {
    PG(g, [[3.5, 13], [28.5, 13], [24, 28.5], [8, 28.5]], '#4C1C0E'); PG(g, [[5, 13], [27, 13], [23, 27], [9, 27]], '#8A3A20');
    R(g, 8, 16, 2.5, 8, '#C87848');
    E(g, 16, 13, 11.6, 4.8, '#A84824'); R(g, 8, 10, 6.2, 4.6, '#6E2212'); R(g, 9, 10, 4, 2, '#D97B3A');
    R(g, 17, 10, 6.2, 4.6, '#7E2A16'); R(g, 18, 10, 4, 2, '#E8924C');
    E(g, 15, 15, 4.2, 3.4, '#F4DEC0'); E(g, 14.5, 14, 2.6, 2, '#FFFFFF'); R(g, 22, 12, 2, 1.6, '#3A8E42');
    L(g, 12, 8, 13, 3, '#FFF8EE', 1.3); L(g, 19, 7, 18, 2.5, '#FFF8EE', 1.3);
  },
  nemran: g => {
    E(g, 16, 20.5, 13.2, 7.6, '#C8B498'); E(g, 16, 19.2, 11.6, 6.2, '#FFFBF2');
    for (const [rx, ry, rw] of [[7, 15, 13], [12, 11, 13], [10, 18, 12]]) {
      R(g, rx, ry, rw, 5.2, '#9A4E16'); R(g, rx + 1, ry, rw - 2, 3.2, '#EB9B2E'); R(g, rx + 2, ry + 1, rw - 4, 1.2, '#FFDA78');
    }
    E(g, 7, 20, 3.6, 3, '#3A8E42'); R(g, 6, 18.8, 2, 1.2, '#A8DE64'); E(g, 24, 20, 4, 3, '#D63A2B'); R(g, 23, 19, 2, 1.2, '#FF9E7A');
    L(g, 15, 8, 16, 3, '#FFF8EE', 1.2);
  },
  miquang: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#D9C7AE'); R(g, 6, 21, 20, 2, '#2F7A3A'); R(g, 7, 21, 18, 1, '#6AB64A');
    E(g, 16, 14, 12.2, 5.2, '#CC8818'); E(g, 16, 13.5, 10.6, 4, '#FFD644');
    E(g, 11, 13, 3.6, 2.5, '#F06A50'); R(g, 17, 11, 5, 3, '#C85A34'); E(g, 15, 16, 3.2, 2.4, '#FFFFFF');
    PG(g, [[20, 7], [28.5, 7], [26, 14], [19, 13]], '#E8C884'); R(g, 9, 15, 3.2, 2, '#3A8E42');
    R(g, 12, 12, 1.6, 1.2, '#D9A040'); L(g, 13, 8, 14, 3, '#FFF8EE', 1.3);
  },
  canhchua: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#2B506A'); PG(g, [[4, 14], [28, 14], [23, 27], [9, 27]], '#4A7A9C');
    R(g, 7, 17, 2.5, 7, '#9CE5F4');
    E(g, 16, 14, 12.2, 5.2, '#BC5E1A'); E(g, 16, 13.5, 10.6, 4, '#F0923A');
    R(g, 8, 12, 6, 3.6, '#FFF2E0'); E(g, 18, 12, 3.6, 3, '#D63A2B'); R(g, 14, 15, 4, 2.5, '#F4D35E');
    R(g, 21, 13, 3.2, 2, '#3A8E42'); R(g, 11, 10, 3, 2, '#96D258');
    L(g, 12, 8, 13, 3, '#FFFBF0', 1.4); L(g, 20, 7, 19, 2, '#FFFBF0', 1.4);
  },
  banhxeo: g => {
    E(g, 16, 17.5, 13.6, 10.6, '#6B3E1C'); E(g, 16, 16.5, 12.2, 9.2, '#D9A860');
    PG(g, [[14, 7], [28.5, 13], [26, 24.5], [12, 22]], '#BA7610'); PG(g, [[15, 8], [26, 13], [24, 22], [14, 20]], '#FAD642');
    R(g, 18, 13.5, 4.5, 2, '#FFF4B8'); R(g, 20, 17, 4, 2, '#F06A50'); R(g, 16, 18, 2, 1.5, '#C88414');
    E(g, 9, 13, 5.2, 5, '#1E5228'); E(g, 10, 11, 4.2, 3.6, '#6AB64A'); E(g, 9, 21, 4.2, 3.2, '#FFF8EE'); E(g, 9, 20.5, 3, 2, '#E86A2E');
  },
  bunbohue: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#DDD0BC'); R(g, 6, 20, 20, 2, '#C0392B'); R(g, 7, 20, 18, 1, '#F28A70');
    E(g, 16, 14, 12.2, 5.2, '#A82A1E'); E(g, 16, 13.5, 10.6, 4, '#EA682A');
    R(g, 8, 12, 5, 3, '#FFF8EE'); E(g, 16, 12, 4, 3, '#8E3028'); E(g, 22, 13, 3.6, 2.8, '#E0A070');
    R(g, 11, 15, 4, 2, '#3A8E42'); R(g, 19, 15, 3, 1.5, '#F4C542'); R(g, 14, 14.5, 2, 1.2, '#FF9E7A');
    L(g, 12, 8, 13, 2.5, '#FFFBF0', 1.4); L(g, 20, 7, 19, 2, '#FFFBF0', 1.4);
  },
  chekho: g => {
    PG(g, [[3.5, 18], [28.5, 18], [24, 27.5], [8, 27.5]], '#6B1814'); PG(g, [[5, 18], [27, 18], [23, 26], [9, 26]], '#C83B2B');
    R(g, 8, 20, 3, 4, '#FF9A78');
    E(g, 16, 15, 10.8, 5.6, '#BA7C14'); E(g, 16, 13.5, 9.6, 4.8, '#F2C044'); E(g, 15, 12, 6, 2.8, '#FFE680');
    for (const [x, y] of [[11, 12], [16, 10], [20, 13], [14, 15], [18, 15], [13, 13]]) R(g, x, y, 2.2, 1.6, '#FFFBF0');
  },
  phobo: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#DDD0BC'); R(g, 6, 20, 20, 2, '#2E6FA8'); R(g, 7, 20, 18, 1, '#78C4F0');
    E(g, 16, 14, 12.2, 5.2, '#A66626'); E(g, 16, 13.5, 10.6, 4, '#DDA456');
    R(g, 8, 12, 7, 3.5, '#FFFDF5'); R(g, 16, 11, 7, 4, '#7E2822'); R(g, 18, 11, 4, 2, '#CC5C56');
    R(g, 10, 15, 4, 2, '#3A8E42'); R(g, 18, 15, 4, 2, '#2E7834'); R(g, 14.5, 14.5, 2, 1.5, '#96D258');
    L(g, 12, 8.5, 13.5, 2, '#FFFBF0', 1.6); L(g, 20, 7.5, 18.5, 1.5, '#FFFBF0', 1.6);
  },
  banhchung: g => {
    R(g, 4.5, 5.5, 20, 20, '#143822'); R(g, 6, 7, 17, 17, '#3A8E42'); R(g, 8, 9, 5, 4, '#78C45A');
    L(g, 14, 6, 14, 25, '#F4D35E', 2); L(g, 5, 15, 24, 15, '#F4D35E', 2);
    PG(g, [[16, 16], [28.5, 16], [28.5, 28.5], [16, 28.5]], '#A88238'); PG(g, [[17, 17], [27, 17], [27, 27], [17, 27]], '#EAF2DA');
    R(g, 19, 19, 6, 6, '#F2C044'); R(g, 20, 20, 4, 4, '#C85A34');
  },
  xoilac: g => {
    E(g, 16, 20.5, 12.6, 7.2, '#1E5228'); E(g, 16, 19.2, 11, 5.6, '#56A646');
    E(g, 16, 15, 8.6, 5.6, '#DFD2BE'); E(g, 16, 14, 7.6, 4.5, '#FFFBF2');
    for (const [x, y] of [[12, 13], [17, 12], [20, 14], [14, 16]]) { E(g, x, y, 2.2, 1.6, '#A8442C'); R(g, x - .5, y - .6, 1, 1, '#E89070'); }
    R(g, 15, 11, 2.2, 1.6, '#F4C542'); R(g, 19, 12, 2.2, 1.4, '#F4C542');
    L(g, 13, 9, 14, 4, '#FFF8EE', 1.2);
  },
  dauphusothanh: g => {
    E(g, 16, 19.5, 13.2, 7.6, '#C8B498'); E(g, 16, 18.2, 11.6, 6.2, '#FFFFFF');
    for (const [x, y] of [[9, 12], [17, 12], [12, 17], [20, 17]]) {
      R(g, x, y, 6.2, 5, '#B57214'); R(g, x + 1, y, 4.2, 3, '#FFE478');
      R(g, x + 1, y + 1, 2.2, 1.6, '#3A8E42');
    }
    R(g, 15, 15, 2.2, 1.6, '#D63A2B'); L(g, 14, 9, 15, 4, '#FFF8EE', 1.2);
  },
  canhcua: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#DDD0BC'); R(g, 6, 20, 20, 2, '#5A3424');
    E(g, 16, 14, 12.2, 5.2, '#7A421A'); E(g, 16, 13.5, 10.6, 4, '#D07E34');
    for (const [x, y] of [[10, 12], [19, 12], [14, 15], [21, 14]]) R(g, x, y, 4, 2.2, '#2F7836');
    E(g, 16, 12, 3.6, 2.4, '#EE9438'); R(g, 15, 11, 1.5, 1, '#FFE090');
    L(g, 12, 8, 13, 3, '#FFFBF0', 1.3); L(g, 20, 7, 19, 2, '#FFFBF0', 1.3);
  },
  bundau: g => {
    E(g, 16, 17.5, 13.6, 10.6, '#9E6B32'); E(g, 16, 16.5, 12.2, 9.2, '#DFBA74');
    E(g, 10, 14, 5.2, 4, '#FFFFFF'); R(g, 16, 11, 6.2, 4.6, '#E8A824'); R(g, 17, 12, 4, 2.5, '#FFEC8E');
    E(g, 22, 15, 4.6, 3.6, '#7CC45A'); R(g, 10, 19, 5.2, 4, '#C87854');
    E(g, 18, 21, 4.2, 3.2, '#542A50'); R(g, 16.5, 20, 1.6, 1, '#A45A9E'); E(g, 23, 21, 3.6, 2.6, '#2F7A3A');
  },
  comga: g => {
    E(g, 16, 18.5, 13.6, 9, '#C8B498'); E(g, 16, 17.2, 12.4, 7.8, '#FFFBF2');
    E(g, 11, 15, 6.2, 4.8, '#DFAA24'); E(g, 11, 14, 4.8, 3.6, '#FFE670');
    R(g, 17, 12, 8, 5.2, '#BA802C'); R(g, 18, 13, 6, 2.5, '#F8DA90');
    E(g, 20, 20, 4.2, 2.5, '#3A8E42'); E(g, 10, 21, 3, 2, '#D63A2B'); R(g, 15, 16, 1.6, 1.4, '#7CC45A');
  },
  menmen: g => {
    PG(g, [[3.5, 15], [28.5, 15], [24, 28.5], [8, 28.5]], '#5A3218'); PG(g, [[5, 15], [27, 15], [23, 27], [9, 27]], '#8D5524');
    E(g, 16, 14, 11.2, 5.6, '#DFAA22'); E(g, 16, 12.5, 9.6, 4.6, '#FFE668');
    for (const [x, y] of [[12, 12], [18, 13], [14, 15]]) R(g, x, y, 2, 1.6, '#C87C14');
    E(g, 22, 15, 4, 2.5, '#337D3B'); L(g, 14, 8, 15, 3, '#FFF8EE', 1.3);
  },
  hutieu: g => {
    PG(g, [[2.5, 14], [29.5, 14], [24, 28.5], [8, 28.5]], '#F6F2EA'); R(g, 6, 20, 20, 2, '#38A3D1'); R(g, 7, 20, 18, 1, '#9CE5F4');
    E(g, 16, 14, 12.2, 5.2, '#CEB274'); E(g, 16, 13.5, 10.6, 4, '#FFF6CC');
    R(g, 8, 12, 6, 2.6, '#FFFFFF'); E(g, 17, 11.5, 4.2, 2.8, '#F06A50');
    R(g, 21, 13, 4, 2.5, '#D98E70'); R(g, 11, 15, 4, 2, '#3A8E42');
    L(g, 12, 8, 13, 3, '#FFFBF0', 1.4); L(g, 20, 7, 19, 2, '#FFFBF0', 1.4);
  },
  comlam: g => {
    PG(g, [[3.5, 20], [22, 6.5], [26.5, 13], [8, 26.5]], '#1A4624'); PG(g, [[6, 20], [22, 8], [25, 12], [9, 24]], '#58AE48');
    R(g, 11, 16, 10, 1.4, '#A4DA7A'); E(g, 8, 22, 3.6, 3, '#FFFBF2');
    R(g, 16, 18, 11.2, 6.2, '#6A2612'); R(g, 17, 19, 9, 4, '#CE6828');
    R(g, 20, 17, 3, 2, '#F4C542'); R(g, 13, 22, 4, 2.5, '#3A8E42');
  },
  chacalavong: g => {
    E(g, 16, 18.5, 13.2, 8.2, '#282C38'); E(g, 16, 17.5, 11.2, 6.6, '#565E72');
    for (const [x, y] of [[10, 14], [17, 14], [14, 19], [20, 18]]) {
      R(g, x, y, 5.6, 4, '#DC981E'); R(g, x + 1, y, 3.6, 2.5, '#FFE470');
    }
    R(g, 8, 17, 4.2, 2, '#3A8E42'); R(g, 21, 15, 4, 2, '#62B048'); R(g, 25, 16, 5.2, 3.2, '#6B3F22');
    L(g, 13, 9, 14, 4, '#FFF8EE', 1.3); L(g, 20, 8, 19, 3, '#FFF8EE', 1.3);
  },
  comhen: g => {
    PG(g, [[3.5, 15], [28.5, 15], [24, 28.5], [8, 28.5]], '#F6EFE2'); R(g, 6, 21, 20, 2, '#38A3D1'); R(g, 7, 21, 18, 1, '#9CE5F4');
    E(g, 16, 14, 10.2, 5, '#FFFBF2'); E(g, 12, 13, 4.2, 2.8, '#8D5524');
    E(g, 19, 13, 4.2, 2.8, '#C87838'); E(g, 15, 15, 3.6, 2, '#54A346'); R(g, 21, 15, 3, 2, '#F4C542');
  },
  laumam: g => {
    E(g, 16, 19.5, 13.6, 8.6, '#7A3E1A'); R(g, 2, 16, 3.2, 4, '#C88438'); R(g, 27, 16, 3.2, 4, '#C88438');
    E(g, 16, 17, 11.6, 6.2, '#6E2212'); E(g, 16, 16.5, 10.2, 5, '#C04E2A');
    E(g, 11, 15, 3.6, 2.5, '#F06E50'); R(g, 17, 13.5, 5, 3, '#FFF8EE');
    E(g, 21, 16.5, 3.6, 2.5, '#54A346'); E(g, 14, 18.5, 3, 2, '#D63A2B');
    L(g, 12, 10, 13, 4, '#FFFBF0', 1.4); L(g, 20, 9, 19, 3, '#FFFBF0', 1.4);
  },
  banhit: g => {
    E(g, 16, 20.5, 12.6, 7.2, '#D9C7AE'); E(g, 16, 19.2, 11, 5.6, '#FFFBF2');
    PG(g, [[8, 20], [13, 8.5], [18, 20]], '#162418'); PG(g, [[15, 21], [20, 9.5], [25, 21]], '#243824');
    R(g, 12, 13, 2.2, 2, '#547854'); R(g, 19, 14, 2.2, 2, '#547854'); E(g, 16, 21, 3.2, 2, '#F2C044');
  },
  chehatsen: g => {
    PG(g, [[3.5, 15], [28.5, 15], [24, 28.5], [8, 28.5]], '#286296'); R(g, 6, 20, 20, 2, '#F4D35E'); R(g, 7, 17, 3, 8, '#78C4F0');
    E(g, 16, 14, 11.2, 5, '#E4D29E'); E(g, 16, 13.5, 9.6, 3.8, '#FFF8D8');
    for (const [x, y] of [[11, 13], [16, 12], [21, 13.5], [14, 15]]) { E(g, x, y, 2.7, 2.2, '#FFE999'); R(g, x - 1, y - 1, 1.2, 1, '#FFFFFF'); }
    E(g, 18, 15, 2.6, 2.2, '#C88428');
  },
  battran: g => {
    E(g, 16, 18.5, 14.2, 10.2, '#6A1612'); E(g, 16, 17.2, 12.6, 8.6, '#D4AF37'); E(g, 16, 17.2, 11.2, 7.2, '#FFFBF2');
    E(g, 16, 16, 4.6, 3.6, '#C83B2B'); R(g, 14.5, 14.5, 2, 1.4, '#FF9E84');
    E(g, 10, 14, 3.2, 2.6, '#E8B838'); E(g, 22, 14, 3.2, 2.6, '#F06E50');
    E(g, 10, 20, 3.2, 2.6, '#3A8E42'); E(g, 22, 20, 3.2, 2.6, '#C87838');
    L(g, 14, 8, 15, 3, '#FFF8EE', 1.2); L(g, 19, 8, 18, 3, '#FFF8EE', 1.2);
  },

  // 3 Khẩu vị
  toiot: g => {
    E(g, 11, 20.5, 7.2, 7.2, '#D8CCB8'); E(g, 10, 19, 5.6, 5.6, '#FFFBF2'); R(g, 9, 9, 4, 6, '#EAE0D0');
    PG(g, [[18, 11], [25.5, 10], [23, 27.5], [19, 24]], '#A82A1E'); PG(g, [[19, 12], [23, 11], [22, 24], [20, 22]], '#EE623E');
    R(g, 20, 13, 1.5, 7, '#FFB098'); R(g, 20, 7, 4, 4, '#3A8E42');
  },
  thanhchay: g => {
    PG(g, [[3.5, 26], [7, 9.5], [27.5, 3.5], [23, 22.5]], '#1E5228'); PG(g, [[6, 24], [8, 12], [25, 6], [21, 20]], '#6AB64A');
    L(g, 5, 26, 24, 7, '#163D24', 1.6); R(g, 14, 10, 5.5, 2, '#C8F088');
  },
  vung: g => {
    E(g, 16, 21.5, 12.2, 6.2, '#6B3E1C'); E(g, 16, 19.5, 10.2, 4.6, '#FFF5D8');
    for (const [x, y] of [[10, 19], [14, 17], [18, 18], [21, 20], [13, 20], [17, 20], [10, 9], [16, 7], [22, 10]]) R(g, x, y, 2, 2.6, '#C99A48');
  },

  // 24 Biểu tượng HUD/Sổ tay (có rep!) & 9 DINH items
  coin: g => {
    E(g, 16, 16, 12.2, 12.2, '#7D5400'); E(g, 16, 16, 10.6, 10.6, '#D4AF37'); E(g, 15, 15, 8.6, 8.6, '#F8DA68');
    R(g, 13, 13, 6, 6, '#7D5400'); R(g, 14, 14, 4, 4, '#FDE68A'); R(g, 9, 9, 3.2, 2.2, '#FFFCE8'); E(g, 20, 22, 2.2, 1.6, '#A8740C');
  },
  heart: g => {
    E(g, 10.5, 12, 6.2, 6.2, '#9A1C2C'); E(g, 21.5, 12, 6.2, 6.2, '#9A1C2C'); PG(g, [[4.5, 14], [27.5, 14], [16, 27.5]], '#9A1C2C');
    E(g, 10.5, 11.5, 5, 5, '#EC4A5E'); E(g, 21.5, 11.5, 5, 5, '#EC4A5E'); PG(g, [[6, 14], [26, 14], [16, 25]], '#EC4A5E');
    E(g, 9, 10, 2.5, 2.5, '#FFC0C8'); R(g, 8, 9, 2, 1.6, '#FFF4F6');
  },
  star: g => {
    PG(g, [[16, 1.5], [20, 11], [30.5, 12], [22, 18], [25.5, 28.5], [16, 22], [6.5, 28.5], [10, 18], [1.5, 12], [12, 11]], '#B57414');
    PG(g, [[16, 4], [19, 12], [28, 13], [21, 18], [23, 26], [16, 21], [9, 26], [11, 18], [4, 13], [13, 12]], '#FFCC3D');
    PG(g, [[16, 6], [18, 12], [22, 14], [16, 17], [11, 13]], '#FFF6C4');
  },
  can: g => {
    E(g, 14, 18.5, 9.2, 8.6, '#3B607A'); E(g, 14, 17, 7.6, 7, '#6F97B5'); R(g, 7, 10, 14, 3.2, '#A8D0E4');
    L(g, 21, 17, 27.5, 7.5, '#6F97B5', 3.2); R(g, 25, 5, 5.2, 4, '#A8D0E4'); R(g, 9, 15, 3, 6.2, '#DFF2F8');
  },
  box: g => {
    R(g, 3.5, 9.5, 25, 19, '#6B3E1C'); R(g, 5, 11, 22, 16, '#C68B59'); R(g, 4, 10, 24, 6.2, '#E8BA84');
    R(g, 4, 15, 24, 2, '#5A3218'); R(g, 14, 10, 4, 18, '#8D5524'); R(g, 15, 11, 2, 16, '#F0CA94');
  },
  book: g => {
    R(g, 5.5, 3.5, 21, 25, '#4A100E'); R(g, 8, 4, 18, 22, '#C0392B'); R(g, 8, 23, 18, 4.2, '#F6EFE2');
    R(g, 6, 4, 3.2, 24, '#3B0C0A'); E(g, 17, 14, 5.2, 5.2, '#D4AF37'); E(g, 17, 14, 3.2, 3.2, '#FFE888');
  },
  menu: g => {
    R(g, 5.5, 2.5, 21, 27, '#CBB488'); R(g, 7, 4, 18, 24, '#FFFBF2'); R(g, 10, 1, 12, 4.2, '#7A4822'); R(g, 11, 2, 10, 2, '#E8BA84');
    for (let i = 0; i < 4; i++) { R(g, 10, 8 + i * 5, 2.6, 2.6, '#C0392B'); R(g, 14, 9 + i * 5, 9, 2, '#7A6854'); }
  },
  staff: g => {
    E(g, 16, 13, 8.2, 8.2, '#F2B98A'); E(g, 16, 12, 6.8, 6.6, '#FFE0BE'); R(g, 7, 4, 18, 7.2, '#B5352A'); R(g, 6, 9, 20, 2.2, '#7B1E1A');
    R(g, 12, 13, 2, 3, '#221410'); R(g, 18, 13, 2, 3, '#221410'); R(g, 9, 21, 14, 8, '#2F8F83'); R(g, 12, 22, 8, 7, '#F6EFE2');
  },
  rep: g => {
    PG(g, [[16, 2.5], [27.5, 8], [25.5, 21], [16, 29.5], [6.5, 21], [4.5, 8]], '#6B1814');
    PG(g, [[16, 5], [25, 9], [23, 20], [16, 27], [9, 20], [7, 9]], '#D4AF37');
    PG(g, [[16, 8], [22, 11], [20, 19], [16, 24], [12, 19], [10, 11]], '#FFF0A0');
    E(g, 16, 15, 4.2, 4.2, '#C0392B'); E(g, 16, 14.5, 2.2, 2.2, '#FFF6C8');
  },
  lantern: g => {
    R(g, 15, 1, 2, 4, '#5A3218'); R(g, 10, 5, 12, 2.2, '#D4AF37'); E(g, 16, 14, 10.8, 8.8, '#9A1C16');
    E(g, 15.5, 13.5, 9.2, 7.6, '#DC3C2B'); E(g, 12, 12, 4.2, 5.2, '#FFA480'); R(g, 10, 22, 12, 2.2, '#D4AF37'); R(g, 14, 24, 4, 6, '#F4D35E');
  },
  road: g => {
    R(g, 3, 17, 26, 11.2, '#C8A058'); R(g, 4, 18, 24, 9.2, '#FBF6EC'); PG(g, [[1.5, 17], [16, 4.5], [30.5, 17]], '#A82E22');
    PG(g, [[5, 17], [16, 7], [27, 17]], '#DF5C40'); R(g, 13, 19, 6, 8.2, '#8D5524'); R(g, 7, 20, 4, 4, '#FFC870'); R(g, 21, 20, 4, 4, '#FFC870');
  },
  cho: g => {
    PG(g, [[2.5, 12], [6, 4.5], [26, 4.5], [29.5, 12]], '#C0392B'); for (let i = 7; i < 25; i += 6) R(g, i, 5, 3, 7, '#FFF8EA');
    R(g, 5, 12, 22, 3, '#5A3218'); R(g, 6, 15, 3, 12, '#8D5524'); R(g, 23, 15, 3, 12, '#8D5524');
    R(g, 5, 21, 22, 7.2, '#C68B59'); E(g, 11, 18, 3.6, 3, '#3A8E42'); E(g, 16, 18, 3.6, 3, '#F4C542'); E(g, 21, 18, 3.6, 3, '#E0402E');
  },
  leaf: g => {
    R(g, 4.5, 20, 23, 8.2, '#4A2818'); R(g, 6, 21, 20, 6.2, '#8D5524'); L(g, 16, 20, 16, 10, '#245A2E', 2.2);
    E(g, 11, 10, 5.6, 3.6, '#54A346'); E(g, 21, 8, 5.6, 3.6, '#6EB84E'); R(g, 9, 9, 3.2, 1.5, '#C4F084'); R(g, 19, 7, 3.2, 1.5, '#C4F084');
  },
  pot: g => {
    R(g, 6, 12, 20, 14.2, '#2E2E42'); R(g, 7, 13, 18, 12, '#4C4C64'); R(g, 4, 10, 24, 4.2, '#787898'); R(g, 13, 6, 6, 4.2, '#A0A0BC');
    R(g, 2, 14, 3, 4, '#4A4A5E'); R(g, 27, 14, 3, 4, '#4A4A5E'); R(g, 9, 16, 4, 6.2, '#A4A4C0');
  },
  lotus: g => {
    PG(g, [[16, 3.5], [22.5, 16], [16, 26.5], [9.5, 16]], '#F9B4C6'); PG(g, [[2.5, 12], [14, 16], [16, 26], [8, 24]], '#EC7B9C');
    PG(g, [[29.5, 12], [18, 16], [16, 26], [24, 24]], '#EC7B9C'); PG(g, [[16, 7], [19, 15], [16, 22], [13, 15]], '#FFE8F0');
    R(g, 8, 25, 16, 3.2, '#2C6B35'); R(g, 10, 25, 10, 1.5, '#78C45A');
  },
  check: g => { L(g, 6, 16, 13, 23, '#22602C', 4.5); L(g, 13, 23, 26, 8, '#389642', 4.5); L(g, 14, 21, 25, 8, '#88DA62', 2); },
  broom: g => { L(g, 24, 3, 14, 16, '#8D5524', 3.2); PG(g, [[8, 16], [18, 18], [18, 28.5], [2.5, 28.5]], '#DA9E3A'); PG(g, [[9, 18], [16, 19], [16, 26], [5, 26]], '#F8DA68'); R(g, 8, 16, 11, 2.6, '#C0392B'); },
  sun: g => { E(g, 16, 16, 8.2, 8.2, '#FF9F3D'); E(g, 15.5, 15.5, 6.6, 6.6, '#FFD244'); R(g, 12, 12, 3, 2, '#FFF6C8'); for (let i = 0; i < 8; i++) R(g, 14.5 + Math.cos(i / 8 * TAU) * 12, 14.5 + Math.sin(i / 8 * TAU) * 12, 3.6, 3.6, '#FF9F3D'); },
  moon: g => { E(g, 15, 16, 11.2, 11.2, '#E8C050'); E(g, 14, 15.5, 10, 10, '#FDE68A'); g.globalCompositeOperation = 'destination-out'; E(g, 21, 12, 9, 9); g.globalCompositeOperation = 'source-over'; },
  loc: g => { R(g, 6, 12, 20, 16.2, '#A82E22'); R(g, 6, 12, 20, 4, '#EA6E58'); R(g, 14, 12, 4, 16, '#F4D35E'); E(g, 11, 8, 4, 4, '#F4D35E'); E(g, 21, 8, 4, 4, '#F4D35E'); },
  gear: g => { for (let i = 0; i < 8; i++) R(g, 13.5 + Math.cos(i / 8 * TAU) * 10.5, 13.5 + Math.sin(i / 8 * TAU) * 10.5, 5, 5, '#B89B78'); E(g, 16, 16, 9.6, 9.6, '#D9BC8E'); E(g, 16, 16, 4.2, 4.2, '#4A2C1D'); },
  lure: g => { PG(g, [[4, 14], [12, 12], [22, 6], [22, 24], [12, 18], [4, 16]], '#C0392B'); R(g, 20, 6, 4, 18, '#F4D35E'); R(g, 8, 17, 4, 9, '#6B3F22'); L(g, 26, 10, 29, 8, '#FFE999', 2); L(g, 26, 15, 30, 15, '#FFE999', 2); L(g, 26, 20, 29, 22, '#FFE999', 2); },
  quest: g => { R(g, 6, 4, 20, 24, '#FFFBF2'); R(g, 6, 4, 20, 4, '#D9B36C'); R(g, 6, 24, 20, 4, '#D9B36C'); R(g, 14, 10, 4, 8, '#C0392B'); R(g, 14, 20, 4, 2.6, '#C0392B'); },
  rank: g => {
    PG(g, [[8, 20], [14, 22], [10, 30], [5, 28]], '#C0392B'); PG(g, [[24, 20], [18, 22], [22, 30], [27, 28]], '#C0392B');
    E(g, 16, 13, 11.2, 11.2, '#D4AF37'); E(g, 16, 13, 8.6, 8.6, '#B5352A'); E(g, 16, 13, 4.6, 4.6, '#FFF0A0');
  },
  trada: g => {
    PG(g, [[8.5, 9.5], [23.5, 9.5], [21.2, 28.5], [10.8, 28.5]], '#A8DEE6'); PG(g, [[10, 14], [22, 14], [20, 27], [12, 27]], '#C89238');
    R(g, 11, 13, 4.2, 4, '#FFFFFF'); R(g, 16, 12, 4.2, 4, '#E8F8FF'); R(g, 9, 10, 14, 2, '#E8F8FF');
    L(g, 20, 4, 17, 15, '#4A9C40', 2.2); R(g, 18, 5, 4, 2, '#A8DE64');
  },
  keoduong: g => {
    L(g, 8, 28, 18, 16, '#C68B59', 2.2);
    E(g, 19, 13, 8.2, 8.2, '#C87214'); E(g, 19, 13, 6.2, 6.2, '#FAC042'); R(g, 16, 9, 4, 3, '#FFF6C8');
    E(g, 20, 14, 2.5, 2.5, '#B5352A');
  },
  tohe: g => {
    L(g, 16, 29, 16, 16, '#D9B277', 2.2);
    E(g, 16, 13, 6.2, 7.2, '#D63A2B'); E(g, 16, 9, 5.2, 4.6, '#F4C542'); E(g, 11, 12, 3.2, 4.2, '#3A8E42'); E(g, 21, 12, 3.2, 4.2, '#38A3D1');
    R(g, 14, 8, 1.6, 1.6, C.ink); R(g, 17.5, 8, 1.6, 1.6, C.ink);
  },
  huongtram: g => {
    L(g, 11, 28, 19, 8, '#B5352A', 2); L(g, 14, 28, 22, 9, '#B5352A', 2); L(g, 17, 28, 25, 10, '#B5352A', 2);
    L(g, 17, 12, 19, 8, '#6B3F22', 3); L(g, 20, 13, 22, 9, '#6B3F22', 3); L(g, 23, 14, 25, 10, '#6B3F22', 3);
    R(g, 12, 20, 9, 3, '#D4AF37'); R(g, 19, 4, 2, 2, '#E8475A'); L(g, 20, 3, 22, 0.5, '#E8E0D4', 1);
  },
  xehoa: g => {
    // Miniaturized Hanoi flower bike overflowing with bouquets (ref: a3127e3e.jpg)
    L(g, 8, 28, 13, 20, '#3A3E44', 2); L(g, 24, 28, 19, 20, '#3A3E44', 2);
    E(g, 10, 26, 4.2, 4.2, '#2C3036'); E(g, 10, 26, 2.4, 2.4, '#8A949E');
    E(g, 22, 26, 4.2, 4.2, '#2C3036'); E(g, 22, 26, 2.4, 2.4, '#8A949E');
    PG(g, [[5, 18], [27, 18], [24, 23], [8, 23]], '#8A5628'); R(g, 7, 18, 18, 2, '#C89452');
    // Bouquets: sunflowers (kraft wrap), pink roses, white lotus buds, green pods, purple statice
    PG(g, [[10, 11], [15, 3], [22, 3], [24, 11]], '#C69254');
    for (const [fx, fy] of [[13, 6], [19, 5.5], [16, 8]]) { E(g, fx, fy, 3.2, 3.2, '#F4C028'); E(g, fx, fy, 1.4, 1.4, '#4A2814'); }
    E(g, 9, 14, 4, 3.5, '#F496B0'); E(g, 16, 13, 4.2, 3.8, '#FFFDF5'); E(g, 23, 14, 3.8, 3.4, '#7CC45A');
    E(g, 12, 17, 3.4, 2.8, '#8E58B8'); E(g, 19, 17, 3.2, 2.6, '#E87042');
    R(g, 26, 19, 2.2, 4, '#BFE8F6');
  },
  nonla: g => {
    PG(g, [[2.5, 20], [16, 5.5], [29.5, 20]], '#C8943A'); PG(g, [[4, 20], [16, 7], [28, 20]], '#F2D07A');
    PG(g, [[6, 19], [16, 8], [16, 19]], '#FFF4BE'); R(g, 4, 20, 24, 2.2, '#8E5A1E');
    L(g, 11, 21, 16, 28, '#B5352A', 1.6); L(g, 21, 21, 16, 28, '#B5352A', 1.6);
  },
  map: g => {
    R(g, 5, 7, 22, 18, '#D9B36C'); R(g, 6, 8, 20, 16, '#FFFBF2');
    L(g, 9, 20, 16, 14, '#8D5524', 2); L(g, 16, 14, 23, 12, '#8D5524', 2);
    E(g, 11, 19, 2.6, 2.6, '#C0392B'); E(g, 22, 12, 2.6, 2.6, '#2F7A3A');
  },
  chess: g => {
    E(g, 12, 19.5, 7.2, 7.2, '#5E3418'); E(g, 12, 17, 6.6, 6.6, '#ECCA88'); R(g, 10, 15, 4, 4, '#B5352A');
    E(g, 21, 15, 6.6, 6.6, '#1D2230'); E(g, 21, 14, 5.6, 5, '#3E485E'); R(g, 19, 12, 4, 3, '#FFF6E4');
  },
  claypot: g => {
    L(g, 16, 2, 16, 9, '#C09858', 2.2); R(g, 11, 8, 10, 3.2, '#7D3E1C');
    E(g, 16, 19.5, 10.2, 9.6, '#8E401C'); E(g, 16, 18, 9, 8.6, '#CE6A36'); E(g, 13, 15, 3.2, 2.2, '#F0AC74');
  }
};
const iconHD = k => once('ihd' + k, () => { if (!ICON32[k]) return icon(k); const c = mk(34, 34); c.hd = RES; c.g.translate(1, 1); ICON32[k](c.g); return selOutline(c); });
const iconURL = k => once('iu' + k, () => iconHD(k).toDataURL());

/* ───────── Cây cối 16-bit (2× HD) — viền sắc nét #221611, tán tầng & chi tiết dân dã Việt ───────── */
const LEAF = ['#163B28', '#225A30', '#337D3B', '#54A346', '#84C654', '#BBE074'];
const LEAF2 = ['#1E4022', '#2E622A', '#4B8232', '#74A83E', '#A8CB54', '#D6E87C'];
const DUSKL = ['#262234', '#3D3138', '#5E443B', '#8C623E', '#BE8848', '#E5B05E'];
const tree = (s, ramp = LEAF, k = '') => spr2('tree2_' + s + k, 84, 100, g => {
  // Rễ bành & thân gỗ có khe vỏ + cành vươn
  PG(g, [[54, 198], [68, 178], [74, 120], [92, 120], [98, 178], [116, 198], [94, 194], [84, 198], [70, 193]], '#4A2C1D');
  PG(g, [[70, 192], [75, 122], [84, 122], [82, 194]], '#6E4630');
  R(g, 76, 124, 4, 64, '#8A5C3D'); R(g, 90, 128, 4, 64, '#2E1C14');
  for (let i = 0; i < 6; i++) R(g, 75 + i * 3, 124 + (i % 2) * 4, 1.8, 66, i % 2 ? '#7C5036' : '#352016');
  // Cành lớn nâng đỡ tán
  L(g, 80, 134, 46, 98, '#3B2318', 6); L(g, 80, 133, 47, 98, '#6E4630', 3);
  L(g, 88, 130, 120, 94, '#3B2318', 6); L(g, 88, 129, 119, 94, '#6E4630', 3);
  // Tán lá cụm tròn phân tầng ánh sáng trên-trái
  foliage(g, 84, 80, 60, 50, ramp, s);
  foliage(g, 48, 96, 36, 30, ramp, s + 1);
  foliage(g, 120, 92, 38, 32, ramp, s + 2);
  foliage(g, 82, 46, 42, 28, ramp, s + 3);
}, 'sel');
const banyan = () => spr2('banyan2', 190, 180, g => {
  // Gốc rễ cổ thụ xoắn bện rộng xuống thảm cỏ rêu
  PG(g, [[98, 356], [122, 314], [142, 250], [134, 174], [244, 174], [234, 248], [258, 312], [282, 356], [232, 344], [210, 358], [188, 344], [164, 358], [138, 344]], '#3E251A');
  // Rễ bành chính & thớ vỏ cây xoắn bện sáng tối
  for (let i = 0; i < 14; i++) {
    const x = 138 + i * 7.6;
    const f = t => [x + Math.sin(t * 4.5 + i * .9) * 6 + (i - 6.5) * t * t * 11, 176 + t * 176];
    CV(g, f, 20, i % 3 === 0 ? '#2C1912' : i % 2 ? '#6E4832' : '#4E3122', i % 3 === 1 ? 3 : 2.5);
    if (i < 7 && i % 2 === 1) CV(g, t => { const p = f(t); return [p[0] - 1.5, p[1]]; }, 16, '#8E6242', 1.5);
  }
  // Hốc cổ thụ sâu & rêu xanh bám gốc
  E(g, 190, 304, 16, 22, '#241410'); E(g, 188, 306, 10, 16, '#180D0B');
  for (const [mx, my, mw] of [[126, 336, 18], [156, 344, 14], [218, 340, 16], [246, 338, 18]]) {
    E(g, mx, my, mw * .6, 5, '#2E622A'); E(g, mx - 2, my - 2, mw * .4, 3, '#67B04A');
  }
  // Cành đa ngang vươn rộng
  L(g, 144, 192, 62, 148, '#3B2318', 10); L(g, 144, 190, 62, 146, '#6E4832', 4);
  L(g, 232, 192, 314, 148, '#3B2318', 10); L(g, 232, 190, 314, 146, '#6E4832', 4);
  // Rễ phụ rủ thành rèm từ tán xuống
  for (const [x, l, w] of [[58, 128, 2], [74, 96, 1.5], [88, 156, 2.5], [108, 114, 2], [124, 142, 2], [254, 120, 2], [272, 148, 2.5], [296, 162, 2], [322, 114, 2]]) {
    const f = t => [x + Math.sin(t * 5.2 + x * .1) * 3.5, 162 + t * l];
    CV(g, f, 14, '#3A231A', w + 1);
    CV(g, t => { const p = f(t); return [p[0] - 1, p[1]]; }, 14, '#7E563B', Math.max(1, w - .5));
  }
  // Tán lá cổ thụ đa tầng uy nghi
  foliage(g, 190, 124, 138, 86, LEAF, 5, 1.1);
  foliage(g, 84, 150, 78, 48, LEAF, 6, 1.05);
  foliage(g, 300, 148, 74, 52, LEAF, 7, 1.05);
  foliage(g, 184, 66, 98, 48, LEAF, 8, 1.1);
  foliage(g, 200, 162, 62, 28, LEAF, 9, 1.0);
  // Dải lụa đỏ cầu duyên buộc quanh thân & treo nhánh đa (tết/lễ đình làng)
  CV(g, t => [140 + t * 98, 232 + Math.sin(t * Math.PI) * 10], 14, '#7B1E1A', 6);
  CV(g, t => [140 + t * 98, 231 + Math.sin(t * Math.PI) * 10], 14, '#D63A2B', 3.5);
  CV(g, t => [140 + t * 98, 230 + Math.sin(t * Math.PI) * 10], 14, '#FF8A70', 1.2);
  for (const [rx, ry, rl] of [[156, 238, 30], [166, 240, 22], [220, 238, 28], [94, 178, 26], [282, 176, 24]]) {
    CV(g, t => [rx + Math.sin(t * 5 + rx) * 3, ry + t * rl], 8, '#C0392B', 3);
    CV(g, t => [rx - .5 + Math.sin(t * 5 + rx) * 3, ry + t * rl], 8, '#F07058', 1);
    R(g, rx - 1 + Math.sin(5 + rx) * 3, ry + rl, 2.5, 4, '#F4D35E');
  }
}, 'sel');
const bamboo = (s, ramp = LEAF2, k = '') => spr2('bamboo2_' + s + k, 90, 130, g => {
  const r = rng(s), n = ramp.length;
  const c0 = ramp[0], c1 = ramp[Math.min(n - 1, 1)], c2 = ramp[Math.min(n - 1, 2)], c3 = ramp[Math.min(n - 1, 3)], c4 = ramp[Math.min(n - 1, 4)];
  const stems = [];
  for (let i = 0; i < 12; i++) {
    const x = 54 + i * 6.4, b = (i - 5.5) * 8.5 + r() * 10, hh = 172 + r() * 68;
    const f = t => [x + b * t * t, 256 - hh * t];
    stems.push([i, f]);
    // Thân tre phân đốt rõ nét: cạnh tối, lõi xanh, viền nắng & khoanh đốt sáng-tối
    CV(g, f, 20, i % 2 ? c1 : c0, 5.5);
    CV(g, t => { const p = f(t); return [p[0] - .5, p[1]]; }, 18, i % 2 ? c2 : c1, 3);
    CV(g, t => { const p = f(t); return [p[0] - 1.5, p[1]]; }, 16, c3, 1.2);
    for (let j = 1; j < 10; j++) {
      const q = f(j / 10);
      R(g, q[0] - 2.5, q[1] - .5, 6, 1.8, c4);
      R(g, q[0] - 2.5, q[1] + 1.2, 6, 1.5, mix(c0, C.ink, .5));
    }
  }
  // Lớp lá tre nghiêng tầng (lớp tối phía sau -> lớp sáng rủ phía trước)
  for (const [i, f] of stems) {
    for (let j = 0; j < 18; j++) {
      const t = .38 + r() * .62, q = f(Math.min(1, t));
      const side = r() < .5 ? -1 : 1, len = 14 + r() * 20, drop = 4 + r() * 12;
      const dx = side * len, dy = drop * (r() < .25 ? -.4 : 1);
      const col = j < 7 ? c0 : j < 13 ? c1 : c2;
      PG(g, [[q[0], q[1]], [q[0] + dx * .45, q[1] + dy * .2 - 2.2], [q[0] + dx, q[1] + dy], [q[0] + dx * .5, q[1] + dy * .55 + 2.6]], col);
      if (j >= 11) L(g, q[0] + dx * .15, q[1] + dy * .08, q[0] + dx * .75, q[1] + dy * .6, j >= 15 ? c4 : c3, 1);
    }
  }
}, 'sel');
const banana = s => spr2('banana2_' + s, 70, 80, g => {
  // Bẹ thân chuối xếp lớp có vân ngang & bóng đất
  PG(g, [[60, 158], [64, 72], [78, 72], [82, 158]], '#5C7038');
  R(g, 64, 72, 14, 86, '#7C944E'); R(g, 65, 72, 4.5, 86, '#B4CC7E'); R(g, 74, 76, 4, 82, '#44582A');
  for (let y = 78; y < 154; y += 9) { R(g, 63, y, 16, 1.5, '#3E5026'); R(g, 64, y + 1.5, 6, 1, '#C4DC8E'); }
  // Buồng chuối & hoa chuối đỏ thẫm rủ dưới tán
  L(g, 74, 78, 88, 92, '#4E6E2E', 3);
  for (let row = 0; row < 3; row++) {
    const by = 92 + row * 8, bx = 86 + row * 1;
    for (let f = -2; f <= 2; f++) {
      E(g, bx + f * 3.2, by, 2.2, 4.8, row === 2 ? '#8AB83E' : '#C8C43A');
      R(g, bx + f * 3.2 - .8, by - 2.5, 1.2, 3, '#F4EC7A');
    }
  }
  L(g, 88, 114, 88, 126, '#5A3424', 2);
  PG(g, [[83, 126], [88, 122], [93, 126], [89, 138], [87, 138]], '#7B1E2E');
  PG(g, [[85, 126], [88, 124], [89, 135]], '#C84256');
  // Tàu lá chuối rộng có sống lá & vết rách tự nhiên
  const r = rng(s);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (.06 + i * .11), l = 50 + r() * 18;
    const isDark = i % 3 === 0, cMain = isDark ? '#245E30' : '#388C3C', cHi = isDark ? '#54A346' : '#8AD05E';
    for (let k = 0; k < l; k++) {
      const t = k / l, x = 70 + Math.cos(a) * k, y = 76 + Math.sin(a) * k * 1.05 + t * t * 44;
      const w = Math.sin(t * 2.95) * 11.5;
      const tear = k > 12 && k < l - 6 && ((k + i * 3) % 11 === 0);
      if (tear) continue;
      R(g, x - 2, y - w * .7, 3.2, w * 1.45, cMain);
      R(g, x - 1, y - w * .7, 2.2, w * .52, cHi);
      R(g, x - 1, y + w * .28, 2, w * .45, '#1B4624');
      // Sống lá sáng chính giữa
      R(g, x, y - 1, 2.4, 2, '#C8EE88');
    }
  }
}, 'sel');
const cau = s => spr2('cau2_' + s, 60, 140, g => {
  // Thân cau cao thanh mảnh có khoanh đốt sáng-tối đều đặn
  for (let y = 68; y < 276; y++) {
    const sx = 56 + Math.sin(y / 80) * 4;
    const ring = y % 12 < 2;
    R(g, sx, y, 8, 1, ring ? '#5E4B3C' : '#9E8B72');
    R(g, sx, y, 2.4, 1, ring ? '#8C7A64' : '#C8B69C');
    R(g, sx + 6, y, 2, 1, ring ? '#3E3026' : '#645444');
  }
  // Bẹ cau xanh mướt & buồng cau xanh-cam trĩu quả
  R(g, 54, 46, 11, 24, '#5E9E44'); R(g, 55, 46, 3.5, 24, '#A8DE78'); R(g, 62, 48, 3, 22, '#346E30');
  L(g, 54, 68, 48, 76, '#7C944E', 2); L(g, 65, 68, 72, 76, '#7C944E', 2);
  for (const [bx, by, c1, c2] of [[49, 76, '#D96A1E', '#FFC468'], [53, 81, '#E89228', '#FFE084'], [46, 82, '#54A346', '#B4E07A'], [69, 76, '#E89A2E', '#FFE084'], [73, 82, '#D96A1E', '#FFC468'], [66, 82, '#4E9640', '#A8DE78']]) {
    E(g, bx, by, 3.6, 4.4, c1); R(g, bx - 1.2, by - 2, 1.8, 2, c2);
  }
  // Tàu lá cau mảnh vươn cong nhiều lớp
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * (i / 10);
    const f = t => [60 + Math.cos(a) * 54 * t, 48 + Math.sin(a) * 42 * t + t * t * 30];
    CV(g, f, 18, '#1B4624', 3.5); CV(g, f, 18, '#4E9E44', 1.6);
    for (let k = 3; k < 18; k++) {
      const t = k / 18, p = f(t);
      L(g, p[0], p[1], p[0] + Math.cos(a) * 4.5, p[1] + 12, k % 2 ? '#36883A' : '#78C454', 2);
      if (k % 3 === 0) L(g, p[0], p[1], p[0] + Math.cos(a) * 2.5, p[1] + 7, '#B4E478', 1);
    }
  }
}, 'sel');
const bush = (s, ramp = LEAF, fl = '') => spr2('bush2_' + s + fl + ramp[0], 44, 30, g => {
  foliage(g, 44, 36, 36, 20, ramp, s, 1.05);
  foliage(g, 24, 40, 20, 16, ramp, s + 1, 1.0);
  foliage(g, 66, 40, 18, 16, ramp, s + 2, 1.0);
  const r = rng(s + 9);
  if (fl) {
    for (let i = 0; i < 15; i++) {
      const x = 12 + r() * 64, y = 20 + r() * 26;
      E(g, x, y, 3.2, 3.2, mix(fl, C.ink, .2));
      E(g, x, y, 2.5, 2.5, fl);
      R(g, x - 1, y - 1, 1.8, 1.8, '#FFF4B0');
    }
  } else {
    // Quả dại & nụ hoa li ti tự nhiên trên bụi cây
    for (let i = 0; i < 6; i++) {
      const x = 16 + r() * 54, y = 24 + r() * 20;
      E(g, x, y, 2.2, 2.2, i % 2 ? '#E84A42' : '#FFE27A');
      R(g, x - 1, y - 1, 1, 1, '#FFFFFF');
    }
  }
}, 'sel');
const sen = (p = 0) => spr2('sen2_' + p, 22, 20, g => {
  E(g, 20, 30, 18.5, 6.4, '#1B4A26'); E(g, 19, 29, 15.5, 5.2, '#3B8E3E'); E(g, 15, 28, 9.5, 3, '#82CE5E');
  R(g, 18, 28, 7, 1.4, '#183E20'); R(g, 11, 27, 2.2, 1.4, '#E8F8FF');
  if (p) {
    PG(g, [[20, 3.5], [26.5, 16], [20, 26], [13.5, 16]], '#FBC2D0');
    PG(g, [[20, 6], [23.2, 15], [20, 22], [16.8, 15]], '#FFF0F5');
    PG(g, [[3.5, 12], [18, 16], [20, 28], [10, 24]], '#EC7B9B');
    PG(g, [[36.5, 12], [22, 16], [20, 28], [30, 24]], '#EC7B9B');
    R(g, 17, 22, 6, 3, '#FFD86B'); R(g, 18, 22, 2, 1.5, '#FFF6C8');
  }
}, 'sel');

/* ───────── Mặt tiền quán 16-bit (2× HD) ───────── */
const tile = (g, x0, x1, y, h, f, off) => {
  R(g, x0, y, x1 - x0, h, f('#6E2318'));
  for (let x = Math.floor(x0 / 14) * 14 + off; x < x1; x += 14) {
    const a = Math.max(x0, x), b = Math.min(x1, x + 12); if (b - a < 2) continue;
    const k = hash(x * 3.1 + y * 7.7);
    R(g, a, y, b - a, h - 2, f(k < .2 ? '#A63D28' : k < .75 ? '#BF4B2E' : '#D05F38'));
    R(g, a, y, b - a, 2, f('#E9905C'));
    R(g, a, y + 2, b - a, 1, f('#D56E42'));
    if (b - a > 7) { R(g, a + 1, y + h - 4, 2, 2, f('#6E2318')); R(g, b - 3, y + h - 4, 2, 2, f('#6E2318')); }
  }
};
/* mái ngói vảy cá 16-bit (tọa độ 2×) — có đường viền ngói đậm & bóng đổ hiên */
function roof(g, x, y, w, h, inset, f, plain = 0) {
  const rows = Math.max(2, Math.round(h / 10)), up = t => plain ? 0 : Math.round(14 * Math.max(0, 1 - t / 32) ** 2);
  // Dải bóng đổ đậm dưới mái hiên
  R(g, x + 2, y + 4, w - 4, 12, 'rgba(22, 14, 12, 0.34)');
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1), i = inset * (1 - t) ** 1.35;
    tile(g, x + i, x + w - i, y - h + r * 10, 10, f, r % 2 ? 6 : 0);
    R(g, x + i, y - h + r * 10 + 9, w - i * 2, 1.5, f('#3B1510'));
  }
  for (let i = 0; i < w; i += 2) {
    const u = up(Math.min(i, w - i));
    R(g, x + i, y - u, 2, 9, f('#2A140F'));
    R(g, x + i, y - u, 2, 3, f('#F0A66C'));
    R(g, x + i, y - u + 3, 2, 4, f('#8A3520'));
  }
  if (!plain) for (const s of [0, 1]) {
    const sx = s ? x + w : x, d = s ? 1 : -1;
    CV(g, t => [sx + d * t * 16, y - 12 - t * t * 20], 10, f('#2A140F'), 7);
    CV(g, t => [sx + d * t * 16, y - 12 - t * t * 20], 10, f('#E8DCC4'), 4);
    R(g, sx + d * 16 - 2, y - 36, 6, 6, f('#FFF6D8'));
    CV(g, t => [(s ? x + w - inset : x + inset) + d * t * inset * .96, y - h + 2 + t ** 1.5 * (h - 16)], 28, f('#2A140F'), 7);
    CV(g, t => [(s ? x + w - inset : x + inset) + d * t * inset * .96, y - h + 2 + t ** 1.5 * (h - 16)], 28, f('#D9C7A0'), 4);
    CV(g, t => [(s ? x + w - inset : x + inset) + d * t * inset * .96 + 2, y - h + 6 + t ** 1.5 * (h - 16)], 28, f('#A08D6A'), 2);
  }
  R(g, x + inset - 12, y - h - 10, w - inset * 2 + 24, 16, f('#2A140F'));
  R(g, x + inset - 10, y - h - 8, w - inset * 2 + 20, 12, f(plain ? '#7A5440' : '#E8DCC4'));
  R(g, x + inset - 10, y - h + 2, w - inset * 2 + 20, 2, f(plain ? '#4A2C1D' : '#A08D6A'));
  R(g, x + inset - 10, y - h - 8, w - inset * 2 + 20, 2, f(plain ? '#A5785A' : '#FFF6D8'));
  if (!plain) for (let i = 0; i < w - inset * 2; i += 16) R(g, x + inset + i + 4, y - h - 4, 6, 2, f('#B99F74'));
}
const SHOP_W = 236, SHOP_H = 172;
/* o: old (quán cũ), lit (đèn sáng), open (cửa mở), lv (1..4 cấp nhà) */
function shop(o = {}) {
  return once('shop2_' + JSON.stringify(o), () => {
    const c = mk2(SHOP_W, SHOP_H), g = c.g, lv = o.lv || 1, f = k => o.old ? mix(k, '#7D7468', .34) : lv === 1 ? mix(k, '#6E5A4C', .22) : k;
    const w = SHOP_W * 2, b = (SHOP_H - 4) * 2, wl = 44, wr = w - 44;
    // nền thềm đá
    R(g, wl - 20, b - 10, wr - wl + 40, 14, lv >= 4 && !o.old ? '#6D7E8A' : f('#A99B8A'));
    R(g, wl - 20, b - 10, wr - wl + 40, 2, lv >= 4 && !o.old ? '#F4D35E' : f('#D9CDBB'));
    R(g, wl - 20, b + 2, wr - wl + 40, 2, '#5E544C');
    for (let x = wl - 12; x < wr + 16; x += 34) R(g, x, b - 8, 2, 12, lv >= 4 && !o.old ? '#485660' : f('#7D7064'));
    // tường vôi & vữa
    const wt = b - 152;
    R(g, wl, wt, wr - wl, 142, f('#EBD3A0'));
    R(g, wl, wt, wr - wl, 24, f('#B98F5C'));
    R(g, wl, b - 40, wr - wl, 30, lv >= 4 && !o.old ? '#9C2A20' : f('#C99A62'));
    R(g, wl, b - 42, wr - wl, 2, f('#8D5524'));
    const r = rng(4);
    for (let i = 0; i < 120; i++) R(g, wl + r() * (wr - wl - 8), wt + 28 + r() * 80, 4 + r() * 6, 2, f(r() < .5 ? '#F7E4B8' : '#DDC08A'));
    if (o.old || lv === 1) for (let i = 0; i < (o.old ? 12 : 6); i++) { const x = wl + 16 + r() * (wr - wl - 60), y = b - 52 - r() * 48; E(g, x, y, 7 + r() * 9, 3 + r() * 4, o.old ? '#9E8466' : '#C9AE82'); }
    // cửa chính
    const cx = w / 2, dw = 108, dt = b - 116;
    R(g, cx - dw / 2 - 8, dt - 8, dw + 16, 114, f('#4A2C1D')); R(g, cx - dw / 2, dt, dw, 106, o.lit ? '#FFC46B' : '#3A2420');
    if (o.open) {
      R(g, cx - dw / 2, dt, dw, 44, o.lit ? '#E99A4A' : '#5A3A2A'); R(g, cx - dw / 2, dt + 68, dw, 38, o.lit ? '#B5703A' : '#4A2C1D');
      R(g, cx - 36, dt + 52, 28, 4, '#5A2A1E'); R(g, cx - 32, dt + 56, 4, 16, '#5A2A1E'); R(g, cx - 16, dt + 56, 4, 16, '#5A2A1E');
      R(g, cx + 10, dt + 44, 32, 6, '#5A2A1E'); R(g, cx + 12, dt + 50, 28, 28, '#7A3D28'); E(g, cx, dt + 16, 10, 8, '#FFF0B0');
      for (const s of [-1, 1]) {
        const dx = cx + s * (dw / 2 - 10) - 10;
        R(g, dx, dt, 20, 106, f('#8D5524')); R(g, dx + 2, dt + 4, 16, 48, f('#6B3F22')); R(g, dx + 2, dt + 58, 16, 42, f('#A5672F'));
        for (let k = 0; k < 4; k++) R(g, dx + 4 + k * 4, dt + 6, 2, 44, f('#C68B59'));
      }
    } else for (let i = 0; i < 4; i++) {
      const dx = cx - dw / 2 + i * 27;
      R(g, dx, dt, 26, 106, f(i % 2 ? '#8D5524' : '#97602D'));
      R(g, dx + 4, dt + 6, 18, 44, f('#5A3520'));
      for (let k = 0; k < 4; k++) R(g, dx + 6 + k * 4, dt + 6, 2, 44, f('#B07A45'));
      R(g, dx + 4, dt + 24, 18, 2, f('#B07A45'));
      R(g, dx + 4, dt + 58, 18, 40, f('#A86E38'));
      R(g, dx + 4, dt + 58, 18, 2, f('#C68B59'));
    }
    // cửa sổ chấn song & bồn hoa
    for (const sx of [wl + 26, wr - 26 - 68]) {
      R(g, sx - 6, wt + 42, 80, 64, f('#5A3520')); R(g, sx, wt + 48, 68, 52, o.lit ? '#FFC46B' : '#4B3A3A');
      if (o.lit) E(g, sx + 34, wt + 68, 22, 14, '#FFE2A0');
      for (let k = 0; k < 6; k++) R(g, sx + 4 + k * 12, wt + 48, 4, 52, f('#8D5524'));
      R(g, sx, wt + 72, 68, 4, f('#8D5524'));
      R(g, sx - 10, wt + 104, 88, 6, f('#A5672F')); R(g, sx - 10, wt + 104, 88, 2, f('#E0B07C'));
      if (!o.old && lv >= 2) {
        for (let k = 0; k < 12; k++) {
          E(g, sx - 2 + k * 6.5, wt + 100 - (k % 2) * 2, 4.5, 4, LEAF[1 + k % 3]);
          if (k % 2) { E(g, sx - 2 + k * 6.5, wt + 94, 3, 3, ['#F28AA5', '#FFD86B', '#E8475A'][k % 3]); R(g, sx - 3 + k * 6.5, wt + 93, 2, 2, '#FFF6D8'); }
        }
      }
    }
    // cột gỗ & chân tảng đá
    for (const px of [wl - 4, wl + 118, wr - 132, wr - 10]) {
      R(g, px, wt + 4, 14, 138, lv >= 4 && !o.old ? '#8E241C' : f('#7A4526'));
      R(g, px + 2, wt + 4, 4, 138, lv >= 4 && !o.old ? '#E86A58' : f('#B5713F'));
      R(g, px + 10, wt + 4, 4, 138, f('#4A2C1D'));
      R(g, px - 4, b - 18, 22, 10, lv >= 4 && !o.old ? '#D9CDBB' : f('#A99B8A'));
      R(g, px - 4, b - 18, 22, 2, lv >= 4 && !o.old ? '#F4D35E' : f('#E0D5C3'));
    }
    R(g, wl - 8, wt + 12, wr - wl + 16, 14, lv >= 4 && !o.old ? '#7B1E1A' : f('#7A4526'));
    R(g, wl - 8, wt + 12, wr - wl + 16, 2, lv >= 3 && !o.old ? '#F4D35E' : f('#C68B59'));
    for (let x = wl + 4; x < wr; x += 20) { R(g, x, wt + 16, 10, 6, lv >= 4 && !o.old ? '#C0392B' : f('#B5713F')); R(g, x + 4, wt + 18, 2, 2, lv >= 3 && !o.old ? '#FFE9A8' : '#E0B07C'); }
    // mái ngói phân 4 cấp
    if (!o.old && lv >= 4) {
      roof(g, 16, b - 148, w - 32, 84, 44, f, 0);
      R(g, 112, b - 244, w - 224, 32, '#6E1E1A'); R(g, 112, b - 244, w - 224, 4, '#F4D35E');
      for (let x = 128; x < w - 132; x += 36) { R(g, x, b - 238, 20, 20, '#FFD86B'); R(g, x + 4, b - 234, 12, 12, '#B8362B'); }
      roof(g, 80, b - 232, w - 160, 56, 48, f, 0);
    } else {
      roof(g, 16, b - 148, w - 32, 120, 68, f, o.old || lv === 1);
    }
    R(g, wl - 8, b - 138, wr - wl + 16, 6, mix(f('#B98F5C'), '#2A1638', .5));
    // mặt nguyệt & mây nóc
    if (!o.old && lv >= 3) {
      const my = lv >= 4 ? 38 : 66;
      E(g, cx, my, 16, 14, '#F4D35E'); E(g, cx, my, 10, 8, '#E8862E');
      CV(g, t => [cx - 20 - t * 32, my + 4 - Math.sin(t * 3.4) * 10], 12, lv >= 4 ? '#FFE9A8' : '#E8DCC4', 4);
      CV(g, t => [cx + 20 + t * 32, my + 4 - Math.sin(t * 3.4) * 10], 12, lv >= 4 ? '#FFE9A8' : '#E8DCC4', 4);
    }
    if (o.old || lv === 1) {
      for (const [x, y] of [[120, 120], [300, 104], [344, 156], [180, 164]]) R(g, x, y, 18, 10, o.old ? '#3E2A26' : '#7A422E');
      if (o.old) for (let i = 0; i < 40; i++) R(g, 80 + r() * 320, 100 + r() * 80, 5, 3, '#7C8158');
    }
    // biển hiệu chữ nét 2×
    const tw = W5('QUÁN ĂN NHÀ PHONG') * 2, sx = cx - tw / 2 - 16, sy = b - 180;
    if (!o.old && lv >= 3) R(g, sx - 4, sy - 4, tw + 40, 42, '#F4D35E');
    if (!o.old && lv === 2) R(g, sx - 2, sy - 2, tw + 36, 38, '#E0B07C');
    R(g, sx, sy, tw + 32, 34, o.old ? '#6E5F52' : lv === 1 ? '#6B4028' : '#9C2A20');
    R(g, sx, sy, tw + 32, 4, o.old ? '#857565' : lv === 1 ? '#A5672F' : '#C9432F');
    R(g, sx + 4, sy + 30, tw + 24, 2, o.old ? '#5A4D42' : lv >= 2 ? '#F4D35E' : '#4A2C1D');
    g.save(); g.translate(sx + 16, sy + 11); g.scale(2, 2);
    T5(g, 'QUÁN ĂN NHÀ PHONG', 0, 0, o.old ? '#A89A86' : lv === 1 ? '#E8DCC4' : '#FFE9A8');
    g.restore();
    // đèn lồng & câu đối & chậu hoa
    if (!o.old && lv >= 2) {
      const ls = [[cx - 76, b - 104], [cx + 76, b - 104]]
        .concat(lv >= 3 ? [[wl + 12, b - 104], [wr - 12, b - 104]] : [])
        .concat(lv >= 4 ? [[108, b - 208], [w - 108, b - 208]] : []);
      for (const [lx, ly] of ls) {
        R(g, lx, ly - 20, 2, 8, C.ink); R(g, lx - 6, ly - 12, 14, 2, '#F4D35E');
        E(g, lx + 1, ly, 12, 10, '#D63A2B'); E(g, lx - 3, ly - 2, 4, 6, '#FF9A78');
        R(g, lx + 7, ly - 6, 2, 12, '#8A2018');
        R(g, lx - 6, ly + 10, 14, 2, '#F4D35E'); R(g, lx, ly + 12, 2, 8, '#F4D35E');
      }
    }
    if (!o.old && lv >= 3) for (const px of [wl + 126, wr - 124]) {
      R(g, px - 6, b - 92, 14, 60, '#9C2A20'); R(g, px - 4, b - 90, 10, 56, '#C9432F');
      for (let k = 0; k < 4; k++) R(g, px - 2, b - 84 + k * 14, 6, 6, '#FFE9A8');
    }
    if (!o.old && lv >= 4) {
      for (const px of [wl - 16, wr - 8]) {
        PG(g, [[px, b - 20], [px + 24, b - 20], [px + 20, b - 4], [px + 4, b - 4]], '#38A3D1');
        R(g, px, b - 22, 24, 4, '#F6F2EA'); foliage(g, px + 12, b - 30, 14, 10, LEAF, px);
        R(g, px + 8, b - 38, 4, 4, '#F7A8BC'); R(g, px + 14, b - 34, 4, 4, '#FFD86B');
      }
    }
    return selOutline(c);
  });
}

/* ───────── Xe khách 16-bit (2× HD) ───────── */
const bus = () => spr2('bus2', 176, 74, g => {
  E(g, 28, 68, 20, 52, '#E8DCC4'); R(g, 16, 16, 316, 100, '#E8DCC4'); R(g, 20, 10, 300, 8, '#CBB89D'); R(g, 16, 16, 316, 6, '#FFF6E4');
  R(g, 16, 76, 316, 24, '#C0392B'); R(g, 16, 76, 316, 4, '#E86A58'); R(g, 16, 100, 316, 16, '#7B1E1A'); PG(g, [[120, 76], [168, 76], [140, 116], [92, 116]], '#F4D35E');
  for (let i = 0; i < 6; i++) {
    R(g, 36 + i * 44, 28, 38, 38, '#4A3A44'); R(g, 38 + i * 44, 30, 34, 34, '#FFCB7A'); R(g, 38 + i * 44, 30, 34, 8, '#FFE4B0');
    PG(g, [[60 + i * 44, 30], [68 + i * 44, 30], [52 + i * 44, 64], [44 + i * 44, 64]], '#FFE9C4'); R(g, 40 + i * 44, 54, 30, 10, '#9B5A4A');
  }
  R(g, 300, 26, 28, 80, '#4A3A44'); R(g, 302, 28, 24, 44, '#B8D8E4'); R(g, 302, 76, 24, 28, '#8C9AA8'); R(g, 312, 28, 2, 76, '#4A3A44');
  for (const x of [76, 264]) { E(g, x, 120, 22, 20, '#3A2A30'); E(g, x, 122, 16, 16, '#1E1620'); E(g, x, 122, 8, 8, '#A99B8A'); R(g, x - 2, 120, 4, 4, '#4A3A44'); }
  R(g, 326, 92, 10, 10, '#FFF0B0'); R(g, 12, 88, 8, 12, '#E8475A'); R(g, 40, 2, 120, 10, '#8D5524'); R(g, 52, -4, 36, 12, '#6E8FA8'); R(g, 100, 0, 40, 10, '#B5713F');
}, 'sel');

/* ───────── Đồ trang trí 16-bit (2× HD) — chất liệu gốm/gỗ/đồng/lụa sắc nét ───────── */
const DECO = {
  ghenhua: [44, 30, g => {
    for (const x of [8, 48]) {
      R(g, x, 24, 32, 10, '#C83526'); R(g, x, 24, 32, 3, '#FF967A'); R(g, x, 32, 32, 2, '#7D1E14');
      PG(g, [[x + 2, 34], [x + 10, 34], [x + 6, 56], [x - 2, 56]], '#A8291E'); R(g, x + 3, 34, 2, 22, '#E85A42');
      PG(g, [[x + 22, 34], [x + 30, 34], [x + 34, 56], [x + 26, 56]], '#A8291E'); R(g, x + 28, 34, 2, 22, '#7D1E14');
      R(g, x + 4, 46, 24, 4, '#B83024'); R(g, x + 12, 26, 8, 2.5, '#6B1812');
    }
    R(g, 16, 8, 16, 16, '#3D1E18'); R(g, 18, 10, 12, 12, '#623426'); R(g, 16, 6, 16, 4.5, '#D8F2F8'); R(g, 18, 6.5, 6, 2, '#FFFFFF'); R(g, 22, 0, 2.5, 10, '#F6EFE2');
  }],
  cucvang: [22, 34, g => {
    PG(g, [[12, 40], [32, 40], [36, 56], [28, 66], [16, 66], [8, 56]], '#ECE2D0');
    R(g, 13, 41, 6, 22, '#FFFFFF'); R(g, 28, 43, 4, 18, '#C8B8A2'); R(g, 10, 50, 24, 4, '#2E7EB4'); R(g, 12, 51, 20, 1.5, '#82D4F4');
    foliage(g, 22, 30, 16, 10, LEAF, 3);
    for (const [x, y] of [[10, 16], [22, 10], [34, 18], [16, 24], [28, 26]]) {
      E(g, x, y, 6.2, 6.2, '#D98E1A'); E(g, x, y, 4.6, 4.4, '#FFD84A'); R(g, x - 1.5, y - 1.5, 2, 2, '#FFF8DC'); R(g, x, y, 2, 2, '#B56212');
    }
  }],
  chumnuoc: [30, 32, g => {
    E(g, 30, 40, 24, 22, '#643824'); E(g, 28, 39, 20, 19, '#885034'); E(g, 23, 35, 11, 14, '#B5744C'); E(g, 19, 29, 4, 6, '#E4B284');
    E(g, 30, 18, 20, 6.5, '#4A281A'); E(g, 30, 18, 16, 4.2, '#2B8AB8'); R(g, 22, 16, 8, 2, '#A8ECFA');
    L(g, 40, 16, 56, 2, '#B87B48', 4.5); L(g, 40, 15, 56, 1, '#E4B280', 1.5); E(g, 38, 16, 6, 4, '#7A4524');
  }],
  denlong: [58, 34, g => {
    R(g, 0, 4, 116, 3, '#4E3222'); R(g, 0, 4, 116, 1, '#8C6244');
    for (const [x, c, d] of [[20, '#D63A2B', '#FFA07C'], [58, '#E8862E', '#FFD890'], [96, '#D63A2B', '#FFA07C']]) {
      const y = x === 58 ? 36 : 30;
      R(g, x, 6, 2, y - 16, '#4E3222'); R(g, x - 6, y - 14, 14, 3, '#D4AF37'); R(g, x - 5, y - 14, 12, 1, '#FFF0A0');
      E(g, x + 1, y, 14, 12, c); E(g, x - 3, y - 2, 5, 8.5, d); E(g, x - 4, y - 3, 2, 4, '#FFF8E0');
      R(g, x + 5, y - 9, 2, 19, mix(c, C.ink, .35)); R(g, x - 7, y - 7, 1.5, 15, mix(c, C.ink, .25));
      R(g, x - 6, y + 12, 14, 3, '#D4AF37'); R(g, x, y + 15, 2.5, 12, '#F4D35E');
    }
  }],
  trauba: [28, 44, g => {
    PG(g, [[12, 60], [44, 60], [38, 86], [18, 86]], '#DCD0BC'); R(g, 14, 62, 6, 22, '#FFFFFF'); R(g, 36, 62, 4, 22, '#B5A28A');
    R(g, 10, 56, 36, 8, '#CBB89D'); R(g, 11, 56, 34, 2, '#FFF8EE');
    const r = rng(9);
    for (let i = 0; i < 24; i++) {
      const x = 8 + r() * 38, y = 8 + r() * 48;
      L(g, 28, 58, x + 2, y + 4, '#1B4A26', 2.4); E(g, x, y, 6.2, 5.2, '#1A4624');
      E(g, x, y, 5.2, 4.4, i % 3 ? '#337D3B' : '#58A846'); R(g, x - 2, y - 2, 4, 2, '#96D864');
    }
  }],
  sen: [34, 42, g => {
    PG(g, [[24, 48], [44, 48], [52, 66], [44, 82], [24, 82], [16, 66]], '#F6F2EA'); R(g, 20, 52, 6, 24, '#FFFFFF');
    for (let i = 0; i < 5; i++) R(g, 20 + i * 6, 64 + (i % 2) * 2, 4, 6, '#2E6FA8'); R(g, 24, 50, 20, 2.5, '#2E6FA8');
    for (const [x, y] of [[16, 20], [34, 10], [52, 22]]) {
      L(g, 34, 50, x, y + 8, '#245E2E', 2.5);
      PG(g, [[x, y - 12], [x + 8, y], [x, y + 10], [x - 8, y]], '#FBC2D0');
      PG(g, [[x, y - 9], [x + 4, y], [x, y + 7], [x - 4, y]], '#FFF0F5');
      PG(g, [[x - 12, y - 4], [x, y + 2], [x, y + 12], [x - 8, y + 8]], '#EC7B9B');
      PG(g, [[x + 12, y - 4], [x, y + 2], [x, y + 12], [x + 8, y + 8]], '#EC7B9B');
    }
    E(g, 16, 40, 12, 4, '#245E2E'); E(g, 14, 39, 8, 2.4, '#6EB84E'); E(g, 54, 40, 10, 4, '#54A346');
  }],
  hangtrong: [54, 44, g => {
    R(g, 0, 0, 108, 88, '#4E2C1A'); R(g, 2, 2, 104, 2.5, '#C68B59'); R(g, 6, 6, 96, 76, '#F4E4BC');
    for (const [x, c, d] of [[8, '#B83226', '#F4A08C'], [32, '#2F7A3A', '#B8E47C'], [56, '#E8F2F2', '#38A3D1'], [80, '#DA9E22', '#FFF2B8']]) {
      R(g, x, 8, 20, 72, c); E(g, x + 10, 24, 6, 6, d); R(g, x + 8, 22, 3, 3, '#FFFFFF');
      for (let k = 0; k < 4; k++) E(g, x + 6 + k % 2 * 8, 44 + k * 10, 6, 3, d);
      R(g, x, 8, 20, 2, C.ink); R(g, x, 74, 20, 2.5, C.ink);
    }
  }],
  cucmamxoi: [26, 26, g => {
    PG(g, [[12, 32], [40, 32], [36, 50], [16, 50]], '#7A3E1C'); R(g, 16, 34, 5, 14, '#B56A3C'); R(g, 10, 29, 32, 4.5, '#B56E38');
    E(g, 26, 22, 20.5, 14.5, '#C47A10'); E(g, 26, 20, 18.5, 12.5, '#F8BC28');
    for (const [x, y] of [[18, 18], [26, 12], [34, 18], [22, 24], [30, 24], [26, 18]]) {
      E(g, x, y, 4.6, 4.2, '#FFE668'); R(g, x - 1, y - 1, 2, 2, '#FFF8E0');
    }
  }],
  daophat: [26, 40, g => {
    PG(g, [[16, 48], [36, 48], [40, 64], [34, 78], [18, 78], [12, 64]], '#ECE4D2'); R(g, 17, 50, 5, 24, '#FFFFFF');
    R(g, 16, 56, 20, 4, '#2E6FA8'); L(g, 26, 48, 18, 20, '#4E2C1E', 3.5); L(g, 20, 30, 40, 14, '#4E2C1E', 2.5);
    for (const [x, y] of [[16, 20], [22, 14], [32, 18], [38, 14], [28, 26], [12, 28]]) {
      E(g, x, y, 4.6, 4.2, '#F798B6'); R(g, x - 1, y - 1, 2, 2, '#FFE8F0');
    }
  }],
  maivang: [26, 40, g => {
    PG(g, [[16, 48], [36, 48], [40, 64], [34, 78], [18, 78], [12, 64]], '#A82E22'); R(g, 17, 50, 5, 24, '#E86A58');
    R(g, 16, 56, 20, 4, '#F4D35E'); L(g, 26, 48, 28, 14, '#4E2C1E', 3.5); L(g, 26, 30, 12, 18, '#4E2C1E', 2.5);
    for (const [x, y] of [[14, 18], [26, 12], [36, 20], [20, 26], [32, 28]]) {
      E(g, x, y, 5.2, 4.6, '#F4B818'); R(g, x - 1, y - 1, 2.5, 2.5, '#FFF498');
    }
  }],
  sendong: [30, 42, g => {
    R(g, 12, 62, 36, 20, '#3B2216'); R(g, 14, 62, 32, 4, '#9E6234');
    PG(g, [[20, 36], [40, 36], [44, 50], [38, 62], [22, 62], [16, 50]], '#7D4822');
    E(g, 25, 48, 6.5, 8.5, '#E49848'); R(g, 23, 44, 2.5, 7, '#FFE088'); R(g, 20, 40, 20, 2.5, '#F4C542');
    for (const [x, y] of [[20, 18], [30, 10], [40, 20]]) {
      L(g, 30, 36, x, y + 8, '#7D4822', 2.4); E(g, x, y, 6.2, 5.2, '#D9963A'); R(g, x - 2, y - 2, 3, 2.2, '#FFE894');
    }
  }],
  lucbinh_chudau: [32, 46, g => {
    PG(g, [[22, 28], [42, 28], [38, 42], [48, 60], [42, 86], [22, 86], [16, 60], [26, 42]], '#F8F4EC');
    R(g, 20, 28, 24, 3.5, '#2E6FA8'); E(g, 32, 62, 10.5, 14.5, '#2E6FA8'); E(g, 32, 62, 6.2, 9.2, '#F8F4EC');
    R(g, 21, 50, 4.5, 24, '#FFFFFF'); L(g, 32, 28, 22, 12, '#245E2E', 2.4); E(g, 20, 10, 6.2, 5.2, '#FBC2D0'); E(g, 40, 14, 5.2, 4.2, '#F7A8BC');
  }],
  den_maytre: [24, 28, g => {
    R(g, 23, 0, 2.5, 12, '#4E2C1A'); E(g, 24, 28, 16.2, 14.2, '#8F561E'); E(g, 24, 28, 13.2, 11.2, '#ECB258');
    for (let x = 14; x <= 34; x += 4) L(g, x, 16, x, 40, '#7A4418', 1.2);
    E(g, 24, 28, 6.5, 6.5, '#FFF6C4'); R(g, 18, 42, 12, 3.2, '#5A321C');
  }],
  den_hoian: [48, 32, g => {
    R(g, 0, 4, 96, 3, '#4E3222'); R(g, 0, 4, 96, 1, '#8C6244');
    for (const [x, y, c, l] of [[18, 30, '#E8B838', '#FFF6B0'], [48, 36, '#38A388', '#A8F6E0'], [78, 30, '#D63A6A', '#FFB0CA']]) {
      R(g, x, 6, 2, y - 16, '#4E3222'); R(g, x - 6, y - 12, 14, 2.5, '#D4AF37');
      E(g, x + 1, y, 12.2, 11.2, c); E(g, x - 3, y - 2, 4.4, 7.2, l); R(g, x - 5, y + 11, 12, 2.5, '#D4AF37'); R(g, x, y + 13, 2.5, 10, '#F4D35E');
    }
  }],
  den_keoquan: [28, 36, g => {
    R(g, 27, 0, 2, 10, '#4E2C1A'); PG(g, [[12, 12], [44, 12], [48, 18], [8, 18]], '#A82E22');
    R(g, 12, 18, 32, 34, '#FFEC9C'); R(g, 10, 18, 4, 34, '#5A321C'); R(g, 42, 18, 4, 34, '#5A321C');
    R(g, 26, 18, 4, 34, '#8D5524'); E(g, 20, 35, 5.2, 4.2, '#4E2C1A'); E(g, 36, 33, 4.2, 3.2, '#4E2C1A');
    PG(g, [[10, 52], [46, 52], [42, 58], [14, 58]], '#D4AF37'); R(g, 27, 58, 2.5, 12, '#C0392B');
  }],
  den_cungdinh: [34, 38, g => {
    R(g, 33, 0, 2.5, 10, '#D4AF37'); R(g, 14, 10, 40, 4.2, '#D4AF37');
    PG(g, [[18, 14], [50, 14], [54, 48], [14, 48]], '#6E1814'); R(g, 22, 18, 24, 26, '#FFEC9C');
    R(g, 32, 18, 4, 26, '#D4AF37'); E(g, 28, 30, 5.2, 6.2, '#FFFCE8');
    R(g, 14, 48, 40, 4.2, '#D4AF37'); R(g, 20, 52, 4, 14, '#C0392B'); R(g, 44, 52, 4, 14, '#C0392B');
  }],
  tranh_dongho: [28, 24, g => {
    R(g, 0, 0, 56, 48, '#4E2C1A'); R(g, 2, 2, 52, 2, '#9A6842'); R(g, 4, 4, 48, 40, '#F6DE8A');
    E(g, 24, 26, 12.2, 9.2, '#E8706A'); E(g, 22, 24, 6, 4, '#FFFFFF'); E(g, 38, 18, 6, 6, '#C0392B'); R(g, 8, 8, 12, 4.2, '#3A8E42');
  }],
  tranh_kimhoang: [26, 30, g => {
    R(g, 0, 0, 52, 60, '#3E2216'); R(g, 2, 2, 48, 2, '#8A5638'); R(g, 4, 4, 44, 52, '#D63A2B');
    E(g, 26, 34, 12.2, 12.2, '#FFF4B8'); E(g, 24, 24, 7.2, 7.2, '#F4B818'); PG(g, [[20, 18], [26, 12], [30, 18]], '#7B1E1A');
  }],
  tranh_langsinh: [30, 26, g => {
    R(g, 0, 0, 60, 52, '#5A3420'); R(g, 2, 2, 56, 2, '#A87048'); R(g, 4, 4, 52, 44, '#F6EFE2');
    R(g, 10, 10, 16, 32, '#2E6FA8'); R(g, 34, 10, 16, 32, '#C0392B'); E(g, 30, 26, 7.2, 7.2, '#F4D35E');
  }],
  tranh_tubinh: [56, 32, g => {
    R(g, 0, 0, 112, 64, '#3E2216');
    for (const [x, c, b] of [[4, '#3A8E42', '#F4EFE2'], [31, '#D9A82E', '#FFF8D8'], [58, '#2F7A3A', '#EAF2DA'], [85, '#E87898', '#FFE8EE']]) {
      R(g, x, 4, 23, 56, b); R(g, x + 2, 6, 19, 52, mix(b, '#D4AF37', .16));
      L(g, x + 11, 50, x + 11, 14, '#5A3424', 2.2); E(g, x + 11, 20, 6.2, 6.2, c);
    }
  }],
  tranh_lieuhanh: [30, 38, g => {
    R(g, 0, 0, 60, 76, '#4A1612'); R(g, 3, 3, 54, 70, '#D4AF37'); R(g, 6, 6, 48, 64, '#7B1E1A');
    E(g, 30, 24, 12.2, 12.2, '#FFF2B0'); E(g, 30, 24, 6, 6, '#FFD3A6'); R(g, 26, 16, 8, 3.2, '#D4AF37');
    PG(g, [[16, 64], [24, 34], [36, 34], [44, 64]], '#D63A2B'); R(g, 24, 36, 12, 26, '#F4D35E');
  }],
  tranh_tamtoa: [62, 42, g => {
    R(g, 0, 0, 124, 84, '#241210'); R(g, 3, 3, 118, 78, '#D4AF37'); R(g, 6, 6, 112, 72, '#4A1818');
    for (const [x, c] of [[28, '#3A8E42'], [62, '#D63A2B'], [96, '#F6F2EA']]) {
      E(g, x, 26, 11.2, 11.2, '#FFE890'); E(g, x, 26, 5, 5, '#FFD3A6'); PG(g, [[x - 14, 72], [x - 7, 36], [x + 7, 36], [x + 14, 72]], c);
    }
    R(g, 14, 10, 96, 4.2, '#9CE5F4');
  }],
  tranh_thuongthien: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#3A1810'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#F4EAD2');
    E(g, 26, 22, 10.2, 10.2, '#FFE484'); E(g, 26, 22, 5, 5, '#FFD3A6'); PG(g, [[12, 56], [20, 30], [32, 30], [40, 56]], '#C0392B');
    R(g, 21, 32, 10, 22, '#F4D35E');
  }],
  tranh_diatien: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#3A1810'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#F4EAD2');
    E(g, 26, 22, 10.2, 10.2, '#FFE484'); E(g, 26, 22, 5, 5, '#FFD3A6'); PG(g, [[12, 56], [20, 30], [32, 30], [40, 56]], '#D99B26');
    R(g, 21, 32, 10, 22, '#F4D35E');
  }],
  tranh_mauthoai: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#263844'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#E8F2F6');
    E(g, 26, 22, 10.2, 10.2, '#BCE6F4'); E(g, 26, 22, 5, 5, '#FFD3A6'); PG(g, [[12, 56], [20, 30], [32, 30], [40, 56]], '#F6F4EE');
    R(g, 10, 48, 32, 10, '#38A3D1');
  }],
  tranh_thuongngan: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#1A3422'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#EEF2E4');
    E(g, 26, 22, 10.2, 10.2, '#C8E89E'); E(g, 26, 22, 5, 5, '#FFD3A6'); PG(g, [[12, 56], [20, 30], [32, 30], [40, 56]], '#2F7A3A');
    R(g, 21, 32, 10, 22, '#7CC45A');
  }],
  tranh_nguho: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#2D1B14'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#F4EAD2');
    for (const [hx, hy, hc] of [[26, 30, '#E8B838'], [14, 24, '#C0392B'], [38, 24, '#2F7A3A'], [16, 46, '#262228'], [36, 46, '#DCE4E8']]) {
      E(g, hx, hy, 6.6, 5.6, hc); R(g, hx - 2, hy - 1, 1.5, 1.5, '#221611'); R(g, hx + 1, hy - 1, 1.5, 1.5, '#221611');
    }
  }],
  tranh_congdong: [26, 34, g => {
    R(g, 0, 0, 52, 68, '#3A1412'); R(g, 3, 3, 46, 62, '#D4AF37'); R(g, 6, 6, 40, 56, '#F4EAD2');
    E(g, 26, 16, 9.2, 8.2, '#FFE484');
    for (const [hx, hc] of [[12, '#C0392B'], [21, '#D99B26'], [31, '#F6F4EE'], [40, '#2F7A3A']]) {
      PG(g, [[hx - 4, 48], [hx - 2, 28], [hx + 2, 28], [hx + 4, 48]], hc);
    }
    R(g, 10, 50, 32, 8, '#7B1E1A');
  }],
  san_datnung: [32, 24, g => {
    R(g, 2, 4, 60, 40, '#6B341E');
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) {
      R(g, 4 + x * 19, 6 + y * 18, 17, 16, (x + y) % 2 ? '#B05E3E' : '#964C30');
      R(g, 4 + x * 19, 6 + y * 18, 17, 2.2, '#D68660');
      R(g, 4 + x * 19, 20 + y * 18, 17, 2, '#6A321C');
    }
  }],
  san_battrang: [32, 24, g => {
    R(g, 2, 4, 60, 40, '#541A12');
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) {
      R(g, 4 + x * 19, 6 + y * 18, 17, 16, (x + y) % 2 ? '#BC382C' : '#9C2A20');
      R(g, 5 + x * 19, 7 + y * 18, 7, 4, '#EA6E5C');
      R(g, 4 + x * 19, 20 + y * 18, 17, 2, '#681E16');
    }
  }],
  san_gachbong: [32, 24, g => {
    R(g, 2, 4, 60, 40, '#3C2E24');
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const bx = 4 + x * 28, by = 6 + y * 18;
      R(g, bx, by, 26, 16, '#F4ECD8'); R(g, bx, by, 26, 1.5, '#FFFFFF');
      R(g, bx + 4, by + 3, 18, 10, '#2F685A'); E(g, bx + 13, by + 8, 5, 4, '#E8A838');
    }
  }],
  san_golim: [32, 24, g => {
    R(g, 2, 4, 60, 40, '#2A160C');
    for (let y = 0; y < 4; y++) {
      R(g, 4, 6 + y * 9, 56, 7, y % 2 ? '#623822' : '#4E2C1A');
      R(g, 4, 6 + y * 9, 56, 1.5, '#8C5838');
      R(g, 4, 13 + y * 9, 56, 2, '#D4AF37');
    }
  }],
  noibot: [30, 26, g => {
    E(g, 30, 32, 20.5, 14.5, '#643218'); E(g, 30, 22, 18.2, 8.2, '#B06236'); E(g, 30, 16, 10.2, 4.2, '#E09058');
    R(g, 6, 28, 6.2, 4.2, '#4E2814'); R(g, 48, 28, 6.2, 4.2, '#4E2814');
  }],
  chaogang: [32, 26, g => {
    E(g, 24, 34, 18.5, 10.2, '#242832'); E(g, 24, 32, 14.5, 7.2, '#525A6C'); R(g, 40, 32, 18, 4.2, '#6B3F22');
    R(g, 14, 12, 22, 14.2, '#C89E4A'); R(g, 14, 10, 22, 4.2, '#F2D280');
  }],
  noidong: [30, 28, g => {
    E(g, 30, 34, 20.5, 14.5, '#8A441A'); E(g, 30, 32, 17.5, 11.2, '#DC8038'); E(g, 24, 28, 6.2, 6.2, '#FFE894');
    E(g, 30, 18, 18.2, 6.2, '#B8642A'); R(g, 8, 28, 5.2, 6.2, '#D4AF37'); R(g, 47, 28, 5.2, 6.2, '#D4AF37');
  }],
  noihoangtrieu: [32, 28, g => {
    E(g, 32, 34, 20.5, 14.5, '#246658'); E(g, 32, 32, 16.5, 10.2, '#5CB49E'); R(g, 12, 28, 40, 3.2, '#D4AF37');
    E(g, 32, 16, 14.2, 5.2, '#D4AF37'); R(g, 28, 10, 8, 4.2, '#FFF0A0');
  }],
  ao_nausong: [26, 30, g => {
    PG(g, [[8, 16], [18, 10], [34, 10], [44, 16], [40, 52], [12, 52]], '#5E3E2A'); R(g, 20, 12, 12, 36, '#8D5524'); R(g, 25, 14, 2, 32, '#4A2E1E');
  }],
  ao_baba: [26, 30, g => {
    PG(g, [[8, 16], [18, 10], [34, 10], [44, 16], [40, 52], [12, 52]], '#6A467A'); R(g, 18, 10, 16, 4.2, '#F6EFE2'); R(g, 14, 34, 24, 4.2, '#9A3860');
  }],
  ao_gamhoi: [26, 30, g => {
    PG(g, [[8, 16], [18, 10], [34, 10], [44, 16], [40, 52], [12, 52]], '#C87828'); R(g, 18, 12, 16, 4.2, '#F4D35E'); R(g, 14, 36, 24, 6.2, '#B5352A');
  }],
  ao_nguthan: [26, 30, g => {
    PG(g, [[8, 16], [18, 10], [34, 10], [44, 16], [40, 56], [12, 56]], '#243C6E'); R(g, 20, 12, 12, 6.2, '#F0E8DA');
    E(g, 26, 6, 10.2, 4.2, '#2A233E');
  }],
  ao_tacdisan: [28, 32, g => {
    PG(g, [[6, 18], [18, 10], [38, 10], [50, 18], [44, 58], [12, 58]], '#B5352A'); R(g, 14, 36, 28, 6.2, '#D4AF37');
    E(g, 28, 24, 6.2, 6.2, '#FFE999'); E(g, 28, 5, 11.2, 4.2, '#D4AF37');
  }],
  den_nonla: [56, 36, g => {
    R(g, 0, 4, 112, 3, '#4E2C1A'); R(g, 0, 4, 112, 1, '#8C6244');
    for (const lx of [24, 56, 88]) {
      R(g, lx, 6, 2.2, 56, '#C0392B');
      for (const dy of [16, 34, 52]) {
        PG(g, [[lx - 16, dy], [lx, dy - 12], [lx + 16, dy]], '#B87A24');
        PG(g, [[lx - 13, dy], [lx, dy - 10], [lx + 13, dy]], '#F4CE6A');
        E(g, lx, dy + 2, 6.2, 3.2, '#FFF6B8');
      }
    }
  }]
};
const deco = k => spr2('dc2_' + k, DECO[k][0] + 2, DECO[k][1] + 2, g => { g.translate(2, 2); DECO[k][2](g); }, 'sel');

/* Cây trồng 16-bit (2× HD) — đất ẩm, hạt sương sớm & 6 loại rau quả viền sắc nét */
const cropSpr = (k, s) => spr2('cr3_' + k + s, 32, 30, g => {
  const r = rng(s * 7 + k.length), G = LEAF, spots = [[12, 30], [32, 30], [52, 30], [12, 50], [32, 50], [52, 50]];
  if (s === 0) {
    for (const [x, y] of spots) {
      E(g, x, y + .5, 6.2, 2.8, '#2C180F'); E(g, x, y - .4, 5, 2.1, '#4A2B1B'); R(g, x - 2, y - 1, 3, 1, '#6B422C');
      R(g, x - 1, y - 8, 2, 7.5, G[1]); R(g, x - 5, y - 7.5, 4.2, 3, G[3]); R(g, x + 1, y - 8.5, 4.2, 3, G[4]);
      R(g, x - 4, y - 7.5, 2, 1.2, '#D4F69C'); R(g, x + 3, y - 8, 1.5, 1.2, '#E8FAFF');
    }
    return;
  }
  for (const [x, y] of spots) {
    E(g, x, y + 1.2, 7.4, 3.2, '#2B160E'); E(g, x, y + .4, 5.8, 2.3, '#4A2B1B');
    if (k === 'raumuong') {
      const n = s === 1 ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const dx = (i - (n - 1) / 2) * 3.2, t = (s === 1 ? 10 : 17) + r() * 3;
        L(g, x, y, x + dx, y - t, '#16361E', 3.2);
        L(g, x, y, x + dx, y - t, G[1 + (i % 2)], 2);
        PG(g, [[x + dx - 4.2, y - t + 3], [x + dx, y - t - 5.2], [x + dx + 4.2, y - t + 3]], G[2 + i % 3]);
        if (i % 2 === 0 && s === 2) R(g, x + dx, y - t - 2, 1.4, 1.2, '#E8FAFF');
      }
    }
    if (k === 'caixanh') {
      const a = s === 1 ? 7.2 : 10.6;
      E(g, x, y - a * .5, a + 1.8, a * .86 + 1.6, '#15341E');
      E(g, x, y - a * .5, a, a * .82, G[1]);
      E(g, x - 3, y - a * .65, a * .64, a * .54, G[3]);
      E(g, x + 3, y - a * .45, a * .54, a * .48, G[2]);
      E(g, x - 1, y - a * .8, a * .4, a * .28, '#EFF8D0');
      if (s === 2) { R(g, x - 3, y - a * .7, 1.5, 1.5, '#E8FAFF'); R(g, x + 2, y - a * .55, 1.2, 1.2, '#C8EC88'); }
    }
    if (k === 'rauthom') {
      const n = s === 1 ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const dx = (i - (n - 1) / 2) * 3.2, t = (s === 1 ? 10 : 18);
        R(g, x + dx - 1, y - 4, 2, 4, '#FFF8EA');
        L(g, x + dx, y - 4, x + dx, y - t, '#16361E', 3.2);
        L(g, x + dx, y - 4, x + dx, y - t, G[2 + i % 2], 1.6);
        R(g, x + dx - 2.2, y - t - 1.2, 4.4, 3.2, G[4]);
        if (i === 2 && s === 2) R(g, x + dx, y - t - 1, 1.4, 1.2, '#E8FAFF');
      }
    }
    if (k === 'cachua') {
      const t = s === 1 ? 13 : 20;
      R(g, x - 1, y - t, 3, t, '#6B4024'); R(g, x - 1, y - t, 1.2, t, '#9A643E');
      foliage(g, x, y - t * .6, s === 1 ? 6.8 : 9.2, s === 1 ? 5.6 : 7.2, [G[0], G[1], G[3], G[4]], x + 1);
      if (s === 1) { E(g, x - 2, y - 10, 1.8, 1.8, '#FFE858'); E(g, x + 3, y - 7, 1.6, 1.6, '#FFE858'); }
      if (s === 2) for (const [a, b] of [[-4, -6], [4, -9], [0, -14]]) {
        E(g, x + a, y + b, 4, 4, '#5E1410');
        E(g, x + a, y + b, 3.2, 3.2, '#EA422E');
        R(g, x + a - 1.5, y + b - 1.8, 1.6, 1.6, '#FFD2BE');
      }
    }
    if (k === 'cuqua') {
      foliage(g, x, y - 6, s === 1 ? 6.8 : 8.8, s === 1 ? 4.6 : 6.2, [G[0], G[1], G[3], G[4]], x + 5);
      if (s === 1) E(g, x + 2, y - 8, 2, 1.8, '#FFE858');
      if (s === 2) {
        E(g, x, y - 3, 5.8, 4.8, '#5A2410');
        E(g, x, y - 3, 4.8, 4, '#EC7228');
        R(g, x - 1, y - 6, 1.2, 6, '#B84A18');
        R(g, x - 2.2, y - 5.2, 2.2, 2, '#FFD288');
      }
    }
    if (k === 'doxanh') {
      const t = s === 1 ? 12 : 19;
      R(g, x - 1, y - t, 2.5, t, '#4A6E24');
      foliage(g, x, y - t * .55, s === 1 ? 6.8 : 8.8, s === 1 ? 5.2 : 6.8, G, x + 3);
      if (s === 2) for (const [a, b] of [[-5, -6], [4, -9], [-1, -13]]) {
        R(g, x + a - .5, y + b - .5, 4.2, 8.2, '#344012');
        R(g, x + a, y + b, 3, 7, '#DDE868');
        R(g, x + a, y + b, 1.2, 5, '#FAFFC8');
      }
    }
  }
}, 'sel');

/* ───────── Nông trại 16-bit (2× HD): Chuồng gà, kho rơm, nhà Cậu Vàng, gà, trứng, biển MUA ───────── */
const coopSpr = () => spr2('fcoop2', 60, 44, g => {
  R(g, 16, 34, 88, 48, '#B57B48'); R(g, 20, 38, 80, 40, '#C88D55');
  for (let y = 40; y < 80; y += 8) { R(g, 20, y, 80, 2, '#996034'); R(g, 20, y + 2, 80, 1, '#D9A06C'); }
  for (const x of [16, 56, 98]) { R(g, x, 34, 6, 50, '#6B3F22'); R(g, x, 34, 2, 50, '#9A6034'); }
  PG(g, [[4, 40], [24, 10], [96, 10], [116, 40]], '#D49834');
  PG(g, [[10, 34], [28, 12], [92, 12], [110, 34]], '#ECC05A');
  R(g, 24, 8, 72, 6, '#F8DA7E');
  for (let x = 12; x < 108; x += 6) R(g, x, 34, 3, 6, '#9E6822');
  for (let x = 22; x < 96; x += 10) L(g, x, 14, x - 6, 32, '#C88E2E', 1);
  // Cửa chuồng & cầu thang gỗ
  E(g, 40, 58, 12, 12, '#3D2216'); R(g, 28, 58, 24, 22, '#3D2216');
  R(g, 28, 78, 24, 4, '#D9A070'); R(g, 30, 82, 20, 4, '#A5672F'); R(g, 32, 80, 4, 6, '#6B3F22'); R(g, 44, 80, 4, 6, '#6B3F22');
  // Ô cửa sổ lưới
  R(g, 70, 44, 22, 16, '#4A2C1D'); R(g, 72, 46, 18, 12, '#5E3824');
  for (let x = 76; x < 90; x += 5) R(g, x, 46, 2, 12, '#D9B277'); R(g, 72, 52, 18, 2, '#D9B277');
}, 'sel');
const haystackSpr = () => spr2('fhay2', 42, 34, g => {
  E(g, 42, 48, 34, 16, '#A67022'); E(g, 42, 42, 32, 20, '#D49E35'); E(g, 40, 30, 24, 18, '#E8BA4C'); E(g, 40, 18, 14, 12, '#F8D872');
  for (const [x, y, w] of [[20, 46, 12], [48, 50, 14], [26, 32, 16], [44, 26, 12], [34, 14, 10]]) R(g, x, y, w, 2, '#FFF2AE');
  for (const [x, y] of [[12, 62], [28, 64], [56, 62], [70, 60]]) R(g, x, y, 8, 2, '#E8BA4C');
}, 'sel');
const doghouseSpr = () => spr2('fdoghouse2', 54, 34, g => {
  R(g, 12, 28, 56, 36, '#B87A48'); R(g, 16, 32, 48, 28, '#CE9058');
  for (let y = 32; y < 62; y += 6) { R(g, 16, y, 48, 2, '#9A5F34'); R(g, 16, y + 2, 48, 1, '#E0A870'); }
  PG(g, [[4, 32], [40, 4], [76, 32]], '#9E382A'); PG(g, [[10, 28], [40, 8], [70, 28]], '#C84E3A');
  L(g, 40, 8, 12, 28, '#E87058', 2); R(g, 38, 4, 4, 4, '#F4D35E');
  E(g, 40, 46, 12, 12, '#3B1E14'); R(g, 28, 46, 24, 18, '#3B1E14');
  R(g, 30, 18, 20, 8, '#F4D35E'); R(g, 32, 20, 16, 4, '#8D5524');
  // Bát sứ & cục xương
  E(g, 90, 58, 14, 6, '#3A6B88'); R(g, 78, 50, 24, 8, '#4B86A8'); E(g, 90, 50, 12, 5, '#D9EFF6');
  R(g, 84, 48, 12, 4, '#FFF8EA'); E(g, 84, 48, 3, 3, '#FFF8EA'); E(g, 96, 48, 3, 3, '#FFF8EA');
}, 'sel');
function dogSpr(dir = 'r', pose = 'idle', fr = 0) {
  if (dir === 'l') return flip(dogSpr('r', pose, fr));
  const f = fr & 1, key = 'fdog16_' + pose + '_' + f;
  return once(key, () => {
    const c = mk2(22, 18), g = c.g;
    const fur = '#E6A036', fur2 = '#B56E1E', fur3 = '#F8C668', light = '#FDF0C8';
    const sit = pose === 'sit', happy = pose === 'happy', walk = pose === 'walk';
    // Đuôi cong xù vẫy vui
    const tx = sit ? 5 : 7, ty = (happy || f) ? 9 : 13;
    L(g, sit ? 10 : 12, sit ? 24 : 18, tx, ty, fur2, 4.5); E(g, tx + .5, ty, 3, 2.8, light);
    if (sit) {
      PG(g, [[10, 26], [22, 14], [30, 14], [26, 28]], fur);
      E(g, 23, 21, 5, 6, light); R(g, 24, 15, 5, 3, fur3);
      R(g, 10, 24, 8, 6, fur2); R(g, 12, 30, 6, 2.2, light);
      R(g, 24, 22, 4.2, 8, fur); R(g, 24, 30, 6.2, 2.2, light);
    } else {
      const s = walk ? (f ? 2.5 : -2.5) : 0;
      E(g, 20, 20, 11.2, 6.6, fur); E(g, 19, 16.5, 7.5, 2.8, fur3); R(g, 14, 22, 12, 4.2, light);
      R(g, 10 + s, 24, 4.2, 8, fur2); R(g, 14 - s, 24, 4.2, 8, fur);
      R(g, 24 - s, 24, 4.2, 8, fur2); R(g, 28 + s, 24, 4.2, 8, fur);
      R(g, 10 + s, 30, 4.4, 2.2, light); R(g, 28 + s, 30, 4.4, 2.2, light);
    }
    // Đầu Cậu Vàng, vòng cổ đỏ + chuông vàng bóng, mắt sáng, mũi ướt & lưỡi hồng
    const hx = sit ? 26 : 28, hy = sit ? 10 : 12 - (happy && f ? 2 : 0);
    R(g, hx - 6, hy + 5, 10.5, 3.2, '#B52E24'); R(g, hx - 5, hy + 5, 9, 1, '#EE6858');
    E(g, hx + 2.5, hy + 8.5, 2.2, 2.2, '#F4C838'); R(g, hx + 1.5, hy + 7.5, 1.2, 1, '#FFF8D0');
    E(g, hx, hy, 7.2, 6.6, fur); E(g, hx - 1, hy - 3, 4.2, 2.6, fur3);
    PG(g, [[hx - 5, hy - 3], [hx - 3, hy - 8], [hx, hy - 4]], fur2);
    PG(g, [[hx - 4, hy - 3], [hx - 2.8, hy - 6], [hx - 1, hy - 4]], '#E8A08A');
    R(g, hx + 4, hy, 6.2, 4.2, light); R(g, hx + 8, hy, 2.4, 2.2, C.ink); R(g, hx + 8.2, hy, 1, 1, '#FFFFFF');
    R(g, hx + 2, hy - 2.2, 2.2, 2.8, C.ink); R(g, hx + 2.2, hy - 2.2, 1.2, 1.2, '#FFFFFF');
    if (happy) { R(g, hx + 4.5, hy + 4, 4, 4.2, '#EE6A7A'); R(g, hx + 5.5, hy + 4.5, 1.5, 2.5, '#FFB2BC'); }
    return selOutline(c);
  });
}
function chickenSpr(kind = 0, dir = 'r', fr = 0, peck = 0) {
  if (dir === 'l') return flip(chickenSpr(kind, 'r', fr, peck));
  const f = fr & 1, p = peck ? 2 : 0;
  return once('fchk16_' + kind + '_' + f + '_' + p, () => {
    const c = mk2(14, 14), g = c.g;
    if (kind === 3) {
      E(g, 14, 16 + p, 5.8, 5, '#F7D856'); E(g, 14, 13.8 + p, 3.2, 2.2, '#FFF8C4');
      E(g, 18 + p, 12 + p * 2, 4.2, 3.8, '#FFEC80');
      R(g, 22 + p, 12 + p * 2, 4, 2.2, '#E8862E'); R(g, 18 + p, 10 + p * 2, 2, 2, C.ink); R(g, 18 + p, 10 + p * 2, 1, 1, '#FFFFFF');
      R(g, 12 + (f ? 2 : 0), 20, 2, 4, '#D97B24'); R(g, 16 - (f ? 2 : 0), 20, 2, 4, '#D97B24');
      return selOutline(c);
    }
    const cols = ['#A85C34', '#ECC052', '#F4EDE0'][kind] || '#A85C34';
    const wing = ['#7A3E20', '#C48A28', '#C95A2E'][kind] || '#7A3E20';
    const hi = mix(cols, '#FFF8E0', .30);
    E(g, 12, 16, 7.4, 5.4, cols); E(g, 11, 13.8, 4.2, 2.2, hi);
    E(g, 12, 16.2, 4.8, 3, wing); R(g, 9, 17, 6, 1.2, mix(wing, C.ink, .25));
    PG(g, [[3.5, 14], [8, 9.5], [10.5, 16]], kind === 2 ? '#2B5A4E' : wing);
    R(g, 10 + (f ? 2 : 0), 20, 2, 4, '#D97B24'); R(g, 14 - (f ? 2 : 0), 20, 2, 4, '#D97B24');
    const hx = 18 + p, hy = 10 + p * 3;
    E(g, hx, hy, 4.2, 4.2, cols); R(g, hx - 2, hy - 6.2, 4.5 + (kind === 2 ? 2 : 0), 4.2, '#D63A2B'); R(g, hx - 1, hy - 5.5, 2, 1.5, '#FF9E84');
    R(g, hx, hy + 2, 2.2, 3, '#D63A2B'); R(g, hx + 4, hy, 4.2, 2.2, '#F4A62A');
    R(g, hx, hy - 2, 2, 2, C.ink); R(g, hx, hy - 2, 1, 1, '#FFFFFF');
    return selOutline(c);
  });
}
const eggSpr = () => spr2('fegg2', 10, 11, g => {
  L(g, 2, 18, 16, 18, '#D49E35', 2); L(g, 4, 16, 14, 20, '#E8BA4C', 2);
  E(g, 10, 10, 5.6, 7, '#FFF3E0'); E(g, 8, 8, 2.4, 3.6, '#FFFFFF');
}, 'sel');
const buySignSpr = () => spr2('fbuysign2', 24, 20, g => {
  R(g, 22, 22, 4, 16, '#5A3424'); R(g, 22, 22, 2, 16, '#8D5524');
  R(g, 2, 4, 44, 20, '#4A2C1D'); R(g, 4, 6, 40, 16, '#B87A48'); R(g, 4, 6, 40, 2, '#DDA06D'); R(g, 4, 20, 40, 2, '#8A5228');
  g.save(); g.scale(2, 2); T5(g, 'MUA', 4, 5, '#FFF6E4', 5.5); g.restore();
}, 'sel');

/* Sprite Heo Quê, Bò Vàng, Cây Ăn Quả 3 giai đoạn & Hàng rào khóa khu nông trại (2× HD) */
function pigSpr(dir = 'r', fr = 0, eat = 0) {
  if (dir === 'l') return flip(pigSpr('r', fr, eat));
  const f = fr & 1, p = eat ? 2 : 0;
  return once('fpig16v2_' + f + '_' + p, () => {
    const c = mk2(24, 18), g = c.g;
    const body = '#F7B0AC', hi = '#FFDCDA', sh = '#CB7A78', snout = '#EC928E', hoof = '#462A22';
    const s = f ? 1 : -1;
    // Chân sau khuất (vẽ trước để tạo chiều sâu)
    R(g, 11 - s, 21, 4, 8, sh); R(g, 11 - s, 27, 4, 2.2, hoof);
    R(g, 25 + s, 21, 4, 8, sh); R(g, 25 + s, 27, 4, 2.2, hoof);
    // Đuôi xoăn nhỏ phía sau
    L(g, 9, 17, 5, 15 + f, sh, 2.2); R(g, 3, 13 + f, 3, 2, sh); R(g, 4, 16 + f, 2, 2, body);
    // Thân heo ỉ quê tròn mũm mĩm, có đốm lưng sẫm đặc trưng
    E(g, 20, 18, 12.6, 8.4, body);
    E(g, 19, 13.5, 7.6, 3.2, hi);
    E(g, 20, 24, 8.8, 2.4, sh);
    E(g, 17, 15.5, 5.4, 3.8, '#4E3A38');
    E(g, 16.5, 14, 2.8, 1.6, '#705856');
    // Chân trước gần (có móng guốc rõ ràng)
    R(g, 14 + s, 22, 4.5, 8, body); R(g, 14 + s, 28, 4.5, 2.2, hoof);
    R(g, 27 - s, 22, 4.5, 8, body); R(g, 27 - s, 28, 4.5, 2.2, hoof);
    // Đầu hướng tới trước, tai cụp bầu bĩnh & mõm dẹt bầu dục hồng có 2 lỗ mũi
    const hx = 32, hy = 16 + p;
    E(g, hx, hy, 7.4, 6.4, body);
    E(g, hx - 1, hy - 3.6, 4.4, 2.0, hi);
    PG(g, [[hx - 5, hy - 4], [hx - 1, hy - 8.2], [hx + 1, hy - 2], [hx - 4, hy - 1]], sh);
    PG(g, [[hx - 4, hy - 4], [hx - 1.5, hy - 6.6], [hx, hy - 3]], '#F5A2A0');
    E(g, hx + 6.5, hy + 1.5, 4, 3.1, snout);
    E(g, hx + 6.2, hy + 0.5, 2.5, 1.2, '#FFCBC8');
    R(g, hx + 5.1, hy + 0.8, 1.4, 2.2, '#5E2422');
    R(g, hx + 7.7, hy + 0.8, 1.4, 2.2, '#5E2422');
    R(g, hx + 1.5, hy - 2.2, 2.4, 2.6, C.ink);
    R(g, hx + 1.7, hy - 2.0, 1.1, 1.1, '#FFFFFF');
    E(g, hx + 2.5, hy + 2.2, 2, 1.1, '#F0888E');
    return selOutline(c);
  });
}
function cowSpr(dir = 'r', fr = 0, eat = 0) {
  if (dir === 'l') return flip(cowSpr('r', fr, eat));
  const f = fr & 1, p = eat ? 2 : 0;
  return once('fcow16_' + f + '_' + p, () => {
    const c = mk2(28, 20), g = c.g;
    const coat = '#CC863C', hi = '#EBB068', sh = '#8E541E', muzzle = '#F8E6CC';
    // Đuôi phất có chùm lông
    L(g, 8, 16, 4, 26 + f * 2, sh, 2.2); E(g, 4, 28 + f * 2, 2.8, 3.2, '#4A2C1D');
    // Thân bò vàng quê có u vai đặc trưng & bụng sáng
    E(g, 24, 19, 15.2, 8.8, coat); E(g, 31, 12.5, 5.2, 3.2, coat); E(g, 30, 11.5, 3, 1.6, hi);
    E(g, 23, 14, 9.2, 3.2, hi); R(g, 16, 23, 14, 4.2, '#ECC99A');
    // Chân
    const s = f ? 2 : -1;
    R(g, 12 + s, 25, 4.2, 11, sh); R(g, 17 - s, 25, 4.2, 11, coat);
    R(g, 29 - s, 25, 4.2, 11, sh); R(g, 34 + s, 25, 4.2, 11, coat);
    R(g, 12 + s, 35, 4.2, 2.2, '#341E14'); R(g, 34 + s, 35, 4.2, 2.2, '#341E14');
    // Đầu, cặp sừng cong ngà, tai & mõm sáng
    const hx = 39, hy = 13 + p;
    E(g, hx, hy, 7.2, 6.4, coat); E(g, hx - 1, hy - 3, 4, 2.2, hi);
    PG(g, [[hx - 3, hy - 4], [hx - 1.5, hy - 9.5], [hx, hy - 4]], '#F2E6CE');
    PG(g, [[hx + 1.5, hy - 4], [hx + 3, hy - 9.5], [hx + 4.5, hy - 4]], '#EFE2C6');
    E(g, hx - 5.2, hy - 2, 3.2, 2, sh); E(g, hx - 5, hy - 2, 2, 1, '#E8A89A');
    E(g, hx + 5, hy + 2, 4.6, 3.8, muzzle); R(g, hx + 3, hy + 0.2, 3, 1, '#FFF8EE');
    R(g, hx + 4, hy + 1, 1.5, 2.1, '#5A3424'); R(g, hx + 7, hy + 1, 1.5, 2.1, '#5A3424');
    R(g, hx + 1, hy - 2.2, 2.2, 2.6, C.ink); R(g, hx + 1.2, hy - 2.2, 1.1, 1.1, '#FFFFFF');
    return selOutline(c);
  });
}
function fruitTreeSpr(kind, stage = 2) {
  const ft = FRUIT_TREES[kind] || FRUIT_TREES.chanh;
  return once('ftree_' + kind + '_' + stage, () => {
    const c = mk2(36, 44), g = c.g;
    // Bóng đất đổ mềm kiểu RPG 16-bit
    E(g, 36, 78, 22, 6.5, 'rgba(28,18,12,0.28)');
    if (stage === 0) {
      R(g, 33, 52, 6, 26, '#6E4224'); R(g, 34, 52, 2.5, 26, '#AA7244');
      foliage(g, 36, 46, 15, 12, LEAF, 11, .95);
      return selOutline(c);
    }
    const dead = stage === -1;
    const ramp = dead ? ['#524A2E', '#6C603A', '#887846', '#A6955E'] : LEAF;
    // Cây dừa xiêm / cây chuối có hình dáng thân và tán riêng biệt
    if (!dead && kind === 'dua') {
      for (let y = 30; y < 78; y++) {
        const sx = 33 + Math.sin(y / 14) * 3.5;
        R(g, sx, y, 7, 1, y % 5 === 0 ? '#5E4432' : '#967858');
        R(g, sx, y, 2.2, 1, y % 5 === 0 ? '#8C7054' : '#C4A882');
      }
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI * (i / 7);
        CV(g, t => [36 + Math.cos(a) * 28 * t, 28 + Math.sin(a) * 22 * t + t * t * 18], 10, '#245E2E', 3.5);
        CV(g, t => [36 + Math.cos(a) * 28 * t, 27 + Math.sin(a) * 22 * t + t * t * 18], 10, i % 2 ? '#54A346' : '#78C454', 1.8);
      }
      if (stage >= 2) for (const [fx, fy] of [[31, 34], [38, 35], [34, 39]]) {
        E(g, fx, fy, 4.2, 4.6, '#2E7834'); E(g, fx - 1, fy - 1, 2.6, 2.8, '#7CC45A'); R(g, fx - 1.5, fy - 2, 1.4, 1.4, '#E8FFCC');
      }
      return selOutline(c);
    }
    if (!dead && kind === 'chuoi') {
      R(g, 32, 42, 8, 36, '#7C944E'); R(g, 33, 42, 3, 36, '#B4CC7E');
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (.08 + i * .14);
        CV(g, t => [36 + Math.cos(a) * 26 * t, 40 + Math.sin(a) * 20 * t + t * t * 20], 10, '#2C6B35', 5);
        CV(g, t => [36 + Math.cos(a) * 26 * t, 39 + Math.sin(a) * 20 * t + t * t * 20], 10, '#74BE52', 2.4);
      }
      if (stage >= 2) {
        for (const [fx, fy] of [[39, 44], [43, 46], [40, 50], [44, 52]]) { E(g, fx, fy, 2, 3.6, '#E8C832'); R(g, fx - 1, fy - 1, 1, 2, '#FFF6A8'); }
        PG(g, [[40, 54], [43, 54], [41.5, 61]], '#8A2232');
      }
      return selOutline(c);
    }
    // Thân gỗ chắc chắn có rễ bành
    R(g, 31, 44, 10, 34, dead ? '#523828' : '#5E361E'); R(g, 34, 44, 3.8, 34, dead ? '#73543E' : '#9E643A');
    R(g, 38, 46, 3, 32, '#341D12'); R(g, 26, 74, 20, 4.5, '#4A2B18'); R(g, 28, 74, 6, 2, '#8A5634');
    // Tán lá phân biệt rõ từng loại cây ăn quả
    if (kind === 'buoi') {
      foliage(g, 36, 31, 25, 21, ramp, 66, dead ? .88 : 1.15);
      foliage(g, 22, 35, 14, 12, ramp, 77, dead ? .75 : 1.0);
      foliage(g, 50, 35, 14, 12, ramp, 88, dead ? .75 : 1.0);
    } else if (kind === 'quat') {
      foliage(g, 36, 36, 20, 18, dead ? ramp : LEAF2, 91, 1.1);
      foliage(g, 25, 42, 11, 10, dead ? ramp : LEAF2, 92, .95);
      foliage(g, 47, 42, 11, 10, dead ? ramp : LEAF2, 93, .95);
    } else if (kind === 'nhan') {
      foliage(g, 36, 28, 28, 17, ramp, 51, 1.1);
      foliage(g, 21, 34, 15, 12, ramp, 52, 1.0);
      foliage(g, 51, 34, 15, 12, ramp, 53, 1.0);
    } else {
      foliage(g, 36, 32, 24, 20, ramp, kind.charCodeAt(0) + 20, dead ? .88 : 1.1);
      foliage(g, 24, 36, 14, 12, ramp, kind.charCodeAt(0) + 33, dead ? .75 : .95);
      foliage(g, 48, 36, 14, 12, ramp, kind.charCodeAt(0) + 47, dead ? .75 : .95);
    }
    if (dead) {
      for (const [lx, ly] of [[22, 72], [32, 76], [48, 74], [42, 79]]) R(g, lx, ly, 4, 2, '#8C7D4C');
    } else if (stage >= 2) {
      if (kind === 'buoi') {
        for (const [fx, fy] of [[23, 28], [39, 20], [49, 30], [31, 40], [44, 41]]) {
          E(g, fx, fy, 5, 5.2, '#B89614'); E(g, fx, fy, 4.4, 4.6, '#F4CC38'); R(g, fx - 1.5, fy - 2.2, 2, 2, '#FFFCE0'); R(g, fx - .5, fy - 5.2, 2, 1.8, '#2C6B35');
        }
      } else if (kind === 'quat') {
        for (const [fx, fy] of [[24, 34], [32, 26], [41, 29], [48, 36], [35, 38], [28, 44], [43, 44]]) {
          E(g, fx, fy, 3.2, 3.2, '#D95A18'); E(g, fx, fy, 2.5, 2.5, '#FF9E2C'); R(g, fx - 1, fy - 1.5, 1.2, 1.2, '#FFF4B0');
        }
      } else if (kind === 'khe') {
        for (const [fx, fy] of [[25, 28], [40, 23], [48, 33], [33, 39], [43, 41]]) {
          PG(g, [[fx, fy - 4.5], [fx + 3.5, fy], [fx, fy + 4.5], [fx - 3.5, fy]], '#D8A818');
          PG(g, [[fx - 3.5, fy - 2], [fx + 3.5, fy - 2], [fx, fy + 3]], '#FCE044');
          R(g, fx - 1, fy - 2, 1.5, 1.5, '#FFFCE0');
        }
      } else if (kind === 'nhan') {
        for (const [fx, fy] of [[22, 31], [36, 25], [49, 32], [29, 38], [43, 39]]) {
          E(g, fx - 2, fy, 2.4, 2.4, '#8A5622'); E(g, fx + 2, fy + 1, 2.4, 2.4, '#B87832'); E(g, fx, fy + 3, 2.4, 2.4, '#D99E48');
          R(g, fx - 2.5, fy - 1, 1, 1, '#FFE8A0');
        }
      } else {
        const pts = [[24, 28], [38, 22], [48, 30], [30, 38], [44, 40], [34, 30]];
        for (const [fx, fy] of pts) {
          E(g, fx, fy, 4.2, 4.2, mix(ft.col, C.ink, .25)); E(g, fx, fy, 3.6, 3.6, ft.col);
          R(g, fx - 1, fy - 2, 2, 1.6, '#FFFCE0');
        }
      }
    }
    return selOutline(c);
  });
}
const fenceLockSpr = () => spr2('ffencelock2', 24, 52, g => {
  for (let y = 6; y < 96; y += 18) { R(g, 8, y, 8, 16, '#7A4A28'); R(g, 10, y, 3, 16, '#B87C4C'); }
  R(g, 4, 24, 16, 4, '#5A3424'); R(g, 4, 68, 16, 4, '#5A3424');
  R(g, 2, 36, 44, 20, '#4A2C1D'); R(g, 4, 38, 40, 16, '#C68B59'); R(g, 4, 38, 40, 2, '#E8B880');
  g.save(); g.scale(2, 2); T5(g, 'MỞ', 5, 21, '#FFF6E4', 6); g.restore();
}, 'sel');

/* Ảnh gốc độ phân giải cao cho Điện Thờ & Bộ 6 Tranh Tứ Phủ Hàng Trống (vẽ trực tiếp trong blit) */
const assetUrl = p => (typeof __ASSET__ === 'function' ? __ASSET__(p) : p);
const SHRINE_ART = {};
for (const k of ['tuphu', 'thuongngan', 'trantrieu', 'binhdao', 'tp_thuongthien', 'tp_diatien', 'tp_mauthoai', 'tp_thuongngan', 'tp_nguho', 'tp_congdong']) {
  const im = new Image();
  im.src = assetUrl('assets/shrine/' + k + '.png');
  SHRINE_ART[k] = im;
}
