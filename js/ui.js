/* ui.js — khung gỗ và giấy dó: thanh cấp độ, nhiệm vụ 5 bậc, bảng sáng tạo bí ẩn & 7 nhân viên */
const ic = (k, c = '') => `<img class="ic ${c}" src="${iconURL(k)}" alt="">`;
const stars = n => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';
const needTxt = d => Object.entries(DISH[d].need).map(([k, n]) => `<span class="${(S.inv[k] || 0) >= n ? '' : 'lack'}">${ic(k)}${S.inv[k] || 0}/${n}</span>`).join('') || '<span>Gạo sẵn trong bếp</span>';
const tierTag = d => { const t = TIERS[DISH[d].tier || 1]; return `<span class="tier ${t.cls}">${t.n}</span>`; };
const regTag = d => { const r = DISH[d].reg; return r ? `<span class="reg-tag">${r}</span>` : ''; };
const qDiffTag = df => { const q = QDIFF[df] || QDIFF[1]; return `<span class="qd ${q.cls}">${q.n}</span>`; };
const fmtClock = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

const rarityTag = r => { const R = RARITY[r || 1] || RARITY[1]; return `<span class="rar ${R.cls}">${R.n}</span>`; };
const UI = {
  cur: null, sel: { sttab: 'all', qtab: 'main', dtab: 'all', qFold: false }, sayQ: null,
  lureBtn() {
    const l = $('#lure'); if (!l) return;
    l.hidden = mode !== 'play' || S.min >= LUNCH_END;
    if (l.hidden) return;
    const cd = Math.ceil(lureCd);
    l.disabled = cd > 0 || !S.open;
    l.querySelector('b').textContent = cd > 0 ? `Đợi ${cd}s` : 'Mời khách';
  },
  questBox() {
    const box = $('#qBox'); if (!box || mode !== 'play') return;
    const list = activeQuests(), readyN = list.filter(q => q.ok(S)).length;
    const hqReady = typeof HIDDEN_QUESTS !== 'undefined' ? HIDDEN_QUESTS.filter(q => !(S.hqClaim || []).includes(q.id) && q.ok(S)).length : 0;
    const key = (this.sel.qFold ? '1' : '0') + '|' + hqReady + '|' + list.map(q => q.id + ':' + (q.ok(S) ? 'R' : q.pr ? q.pr(S).join('/') : '0')).join(',');
    if (this.lqKey === key) return;
    this.lqKey = key;
    box.innerHTML = `<div class="q-head">
      <button data-a="nhiemvu" title="Mở bảng Nhiệm vụ đầy đủ">${ic('quest')}<span>Nhiệm vụ (${readyN ? `${readyN} xong!` : `${list.length} đang làm`})</span></button>
      ${hqReady ? `<button class="q-hq-btn" data-a="hqopen" title="Có ${hqReady} nhiệm vụ ẩn vừa mở!">★+${hqReady}</button>` : ''}
      <button class="q-fold" data-a="qfold" aria-label="Thu gọn hoặc mở rộng">${this.sel.qFold ? '▼' : '▲'}</button>
    </div>` + (this.sel.qFold ? '' : `<div class="q-list">${list.map(q => {
      const done = q.ok(S), pr = q.pr ? q.pr(S) : [done ? 1 : 0, 1], pct = clamp(pr[0] / (pr[1] || 1)) * 100;
      return `<div class="q-item ${done ? 'ready' : ''}" title="${q.d}">
        <div class="q-top">${qDiffTag(q.diff)}<b>${q.t}</b></div>
        <div class="q-bot">
          <span class="q-bar"><i style="width:${pct}%"></i></span>
          <small>${Math.min(pr[0], pr[1])}/${pr[1]} · +${q.exp} EXP</small>
          ${done ? `<button class="q-claim" data-a="qclaim:${q.id}">Nhận</button>` : ''}
        </div>
      </div>`;
    }).join('')}</div>`);
  },
  hud() {
    if (mode !== 'play') return;
    const xn = xpNeed(S.lv);
    $('#coins').textContent = S.coins;
    $('#fund').textContent = S.fund;
    const rep = typeof S.rep === 'number' ? S.rep : REP_INIT;
    const rp = $('#repPill');
    if (rp) {
      $('#repVal').textContent = rep;
      rp.classList.toggle('low', rep < REP_MIN_OPEN);
      rp.classList.toggle('warn', rep >= REP_MIN_OPEN && rep < 60);
    }
    $('#lvBadge').textContent = `Lv.${S.lv}`;
    $('#rankN').textContent = RANKS[S.rank - 1].n;
    $('#xpFill').style.width = (S.lv >= MAX_LV ? 100 : clamp(S.xp / (xn || 1)) * 100) + '%';
    $('#xpTxt').textContent = S.lv >= MAX_LV ? 'Tối đa Lv.50' : `${S.xp}/${xn} EXP`;
    const b = $('#sign'), repLock = rep < REP_MIN_OPEN;
    b.dataset.on = S.open ? 1 : 0;
    b.classList.toggle('rep-lock', repLock);
    b.querySelector('b').textContent = repLock ? 'Đình chỉ (<50)' : S.open ? 'Đang mở' : S.min >= EVENING_START ? 'Chỉ lễ điện' : S.min >= LUNCH_END ? 'Nghỉ chiều' : 'Đóng cửa';
    document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.map === map));
    this.quanAlert();
    this.questBox();
    this.tutorial();
    this.lureBtn();
    this.tray();
  },
  quanAlert() {
    const qa = $('#quanAlert'), qb = $('#nav button[data-map="quan"]');
    if (!qa || mode !== 'play') { if (qa) qa.hidden = true; return; }
    const st = typeof quanBusyStats === 'function' ? quanBusyStats() : { totalGuests: 0, waiting: 0, activeStoves: 0, readyStoves: 0 };
    const busy = map !== 'quan' && (st.waiting > 0 || st.eating > 0 || st.activeStoves > 0);
    if (qb) qb.classList.toggle('quan-warn', busy);
    qa.hidden = !busy;
    if (!busy) return;
    const parts = [];
    if (st.totalGuests > 0) parts.push(`${st.totalGuests} khách`);
    if (st.readyStoves > 0) parts.push(`${st.readyStoves} món chín`);
    else if (st.activeStoves > 0) parts.push(`${st.activeStoves} bếp`);
    qa.textContent = `Quán: ${parts.join(' · ')} đợi!`;
  },
  leaveWarn(m, x, y, st) {
    const names = { cho: 'Chợ Quê', lang: 'Đường Làng', dientho: 'Điện Thờ', vuon: 'Nông Trại', hangxom: 'Nhà Hàng Xóm', dinh: 'Đình Làng' };
    const bits = [];
    if (st.waiting > 0) bits.push(`<b>${st.waiting}</b> khách đang chờ phục vụ`);
    if (st.eating > 0) bits.push(`<b>${st.eating}</b> khách đang ăn`);
    if (st.readyStoves > 0) bits.push(`<b>${st.readyStoves}</b> món chín trên bếp`);
    else if (st.activeStoves > 0) bits.push(`<b>${st.activeStoves}</b> bếp đang nấu`);
    this.cur = null;
    this.show(`<div class="scroll">${ic('rep', 'huge')}<h2>Quán đang có khách!</h2><p>Hiện còn ${bits.join(', ')} tại Quán.</p><p>Nếu rời đi sang <b>${names[m] || m}</b> lâu quá, khách có thể bỏ về và quán bị trừ <b>-2 Uy tín/khách</b>.</p><div class="btns"><button class="first" data-a="close">Ở lại quán</button><button data-a="goconfirm:${m}:${x}:${y}">Vẫn đi</button></div></div>`, 'codex');
  },
  tutorial() {
    const bar = $('#tutBar'); if (!bar) return;
    if (mode !== 'play' || typeof TUT_STEPS === 'undefined' || (S.tut ?? 99) >= TUT_STEPS.length || modal) { bar.hidden = true; return; }
    const step = TUT_STEPS[S.tut];
    bar.hidden = false;
    const key = S.tut + ':' + step.t;
    if (this.ltut === key) return;
    this.ltut = key;
    bar.innerHTML = `<b>Chỉ dẫn ${S.tut + 1}/${TUT_STEPS.length}</b><span>${step.t}</span><button data-a="skiptut">Bỏ qua</button>`;
  },
  tray() {
    const b = $('#tray'); if (!b) return;
    if (mode !== 'play' || !carry.length) { b.hidden = true; b.innerHTML = ''; return; }
    b.hidden = false;
    b.innerHTML = carry.map((it, i) => `<div class="tray-slot ${it.q ? 'perfect' : ''}" title="${DISH[it.dish].n} · ${FLAV[it.fl].n}${it.q ? ' · Tuyệt hảo' : ''}">${ic(it.dish)}${ic(it.fl, 'fl-ic')}<div><b>${DISH[it.dish].n}${it.q ? ' ★' : ''}</b><small>${FLAV[it.fl].s}</small></div><button class="tray-drop" data-a="drop:${i}" aria-label="Bỏ ${DISH[it.dish].n} khỏi khay" title="Đặt món xuống">×</button></div>`).join('');
  },
  tick() {
    const m = Math.floor(S.min / 10) * 10, s = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const per = m < 570 ? 'Sáng' : m < 870 ? 'Trưa' : m < 1080 ? 'Chiều' : 'Tối';
    if (this.lm !== s + S.day + per) {
      this.lm = s + S.day + per; $('#clock').textContent = s; $('#day').textContent = `Ngày ${S.day} · ${per}`;
      $('#cicon').src = iconURL(S.min > 1080 ? 'moon' : 'sun'); $('#rest').hidden = S.min < 1080; this.hud();
    }
    const ls = Math.ceil(lureCd) + ':' + S.open + ':' + (S.min >= LUNCH_END);
    if (this.ll !== ls) { this.ll = ls; this.lureBtn(); }
    this.quanAlert();
    this.touchSync();
  },
  _touchPref() { try { return localStorage.getItem('nhaphong_touch') || 'auto'; } catch (e) { return 'auto'; } },
  _isTouchDevice() {
    return !!(window.Capacitor || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
  },
  _touchEnabled() {
    const p = this._touchPref();
    return p === 'on' ? true : p === 'off' ? false : this._isTouchDevice();
  },
  touchSync() {
    const pad = $('#touchPad'), act = $('#btnAct');
    if (!pad || !act) return;
    const show = mode === 'play' && !modal && !this.sayQ && this._touchEnabled();
    const isMini = !!mini, nr = !isMini && typeof near === 'function' ? !!near() : false;
    const key = (show ? 1 : 0) + ':' + (isMini ? 1 : 0) + ':' + (nr ? 1 : 0);
    if (this._lTouch === key) return;
    this._lTouch = key;
    pad.hidden = !show;
    document.body.classList.toggle('touch-force', this._touchPref() === 'on');
    act.textContent = isMini ? 'Lửa!' : 'E';
    act.classList.toggle('ready', isMini || nr);
  },
  toast(t, k) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = k ? ic(k) : ''; e.append(t); const b = $('#toasts'); b.append(e); while (b.children.length > 3) b.firstChild.remove(); setTimeout(() => e.remove(), 4200); },
  sub(l) {
    const e = $('#sub'), txt = l ? (l[3] || '') : '', k = l ? `${l[0]}|${txt}` : '';
    if (this.ls === k) return;
    this.ls = k;
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    e.innerHTML = l ? `<p>${l[2] ? `<b>${esc(l[2])}</b>` : ''}${esc(txt)}</p>` : '';
  },
  show(h, cls = '', keepScroll = false) {
    modal = true;
    const m = $('#modal'), prevBody = m.querySelector('.panel-body');
    if (this._shownCur && this._shownCur !== this.cur) {
      this._stopMinigameLoops();
    }
    if (!m.hidden && prevBody && (keepScroll || (this.cur && this.cur === this._shownCur))) {
      const st = prevBody.scrollTop;
      prevBody.innerHTML = h;
      prevBody.scrollTop = st;
      return;
    }
    m.innerHTML = `<div class="panel ${cls}" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="Đóng">×</button><div class="panel-body">${h}</div></div>`;
    m.hidden = false;
    this._shownCur = this.cur;
    const f = m.querySelector('.first') || m.querySelector('.x');
    f && f.focus({ preventScroll: true });
  },
  _stopMinigameLoops() {
    if (this._nieuRaf) { cancelAnimationFrame(this._nieuRaf); this._nieuRaf = null; }
    if (this._wmapRaf) { cancelAnimationFrame(this._wmapRaf); this._wmapRaf = null; }
    if (this._aiTimer) { clearTimeout(this._aiTimer); this._aiTimer = null; }
    if (this._oaqTimers && this._oaqTimers.length) {
      for (const id of this._oaqTimers) clearTimeout(id);
      this._oaqTimers = [];
    }
    this._oaqBusy = false;
    this._aiBusy = false;
  },
  close() {
    this._stopMinigameLoops();
    $('#modal').hidden = true; $('#modal').innerHTML = ''; modal = !!this.sayQ; this.cur = null; this._shownCur = null; Snd.stopSpeak && Snd.stopSpeak(); this.hud();
  },
  open(k) { this._shownCur = null; this.cur = k; Snd.sfx('open'); this[k](); },

  nhiemvu(tab = this.sel.qtab || 'main') {
    this.sel.qtab = tab;
    const hqList = typeof HIDDEN_QUESTS !== 'undefined' ? HIDDEN_QUESTS : [];
    const hqClaim = S.hqClaim || [], hqReady = hqList.filter(q => !hqClaim.includes(q.id) && q.ok(S)).length;
    const tabs = `<div class="seg fl">
      <button data-a="qtab:main" aria-pressed="${tab === 'main'}">Nhiệm vụ chính (${S.qClaim.length}/${QUESTS.length})</button>
      <button data-a="qtab:hidden" aria-pressed="${tab === 'hidden'}">Nhiệm vụ ẩn (${hqClaim.length}/${hqList.length})${hqReady ? ` · +${hqReady}!` : ''}</button>
    </div>`;
    if (tab === 'hidden') {
      const sorted = [...hqList].sort((a, b) => {
        const ra = !hqClaim.includes(a.id) && a.ok(S) ? 0 : !hqClaim.includes(a.id) ? 1 : 2;
        const rb = !hqClaim.includes(b.id) && b.ok(S) ? 0 : !hqClaim.includes(b.id) ? 1 : 2;
        return ra - rb;
      });
      this.show(`<h2>${ic('star')} Nhiệm vụ ẩn <small>Đã mở ${hqClaim.length + hqReady}/${hqList.length} bí mật</small></h2>
        ${tabs}
        <p class="note">Những cột mốc ẩn tự kích hoạt khi bạn chăm chỉ gây dựng quán. Phần thưởng xu và EXP giữ bí mật tới lúc đạt ngưỡng.</p>
        <div class="list">${sorted.map(q => {
          const claimed = hqClaim.includes(q.id), done = !claimed && q.ok(S);
          if (!claimed && !done) {
            return `<div class="row off hq-myst">${ic('book', 'big myst')}<div><b>??? · Bí mật [${q.cat}]</b><small>${q.clue}</small></div><span class="hq-lock">Ẩn số</span></div>`;
          }
          return `<div class="row ${done ? 'ready' : 'hq-done'}">${ic('star', 'big')}<div><b>${q.t}</b><span class="reg-tag">${q.cat}</span><small>${q.d}</small><small>Thưởng: <b>+${q.xu} xu</b> · <b>+${q.exp} EXP</b></small></div>${done ? `<button data-a="hqclaim:${q.id}">Nhận thưởng<em>${ic('coin')}${q.xu}</em></button>` : '<span class="done">Đã nhận</span>'}</div>`;
        }).join('')}</div>`, 'tall');
      return;
    }
    const list = activeQuests();
    this.show(`<h2>${ic('quest')} Bảng Nhiệm vụ <small>Cấp ${S.lv}/${MAX_LV} · Đã xong ${S.qClaim.length}/${QUESTS.length} việc chính</small></h2>
      ${tabs}
      <div class="q-legend">${Object.values(QDIFF).map(q => `<span class="qd ${q.cls}">${q.n}</span>`).join('')}</div>
      <div class="list">${list.map(q => {
        const done = q.ok(S), pr = q.pr ? q.pr(S) : [done ? 1 : 0, 1];
        return `<div class="row ${done ? 'ready' : ''}">${ic(q.rep ? 'star' : 'quest', 'big')}<div><b>${q.t}</b> ${qDiffTag(q.diff)}${q.rep ? '<span class="reg-tag">Xoay vòng</span>' : ''}<small>${q.d}</small><small>Tiến độ: <b>${Math.min(pr[0], pr[1])}/${pr[1]}</b> · Thưởng: <b>+${q.exp} EXP</b>${q.xu ? `, +${q.xu} xu` : ''}</small></div>${done ? `<button data-a="qclaim:${q.id}">Nhận thưởng<em>+${q.exp} EXP</em></button>` : `<span class="m-out">${Math.min(pr[0], pr[1])}/${pr[1]}</span>`}</div>`;
      }).join('')}</div>`, 'tall');
  },

  kho() {
    const gardenKeys = Object.keys(CROPS), marketKeys = Object.keys(ITEMS).filter(k => !CROPS[k]);
    const card = k => {
      const it = ITEMS[k], on = it.lv <= S.lv;
      return `<div class="card ${on ? '' : 'off'}">${ic(k, 'big')}<b>${it.n}</b>${on ? `<span>Còn ${S.inv[k] || 0}</span>` : `<span class="lock-tag">Mở ở Lv.${it.lv}</span>`}</div>`;
    };
    this.show(`<h2>Kho bếp <small>${Object.keys(ITEMS).length} nguyên liệu vùng miền</small></h2>
      <h3>Nông sản Vườn &amp; Chợ (${gardenKeys.length} loại)</h3>
      <div class="grid">${gardenKeys.map(card).join('')}</div>
      <h3>Nguyên liệu Chợ Quê (${marketKeys.length} loại)</h3>
      <div class="grid">${marketKeys.map(card).join('')}</div>`, 'tall');
  },

  openMarket(tab = 'all') { this._shownCur = null; this.cur = 'cho'; Snd.sfx('open'); this.cho(tab); },
  cho(tab = 'all') {
    this.sel.stall = tab;
    const open = marketOpen();
    const keys = Object.keys(MARKET).filter(k => tab === 'all' || MARKET[k].stall === tab);
    const unlockedKeys = Object.keys(MARKET).filter(k => MARKET[k].lv <= S.lv);
    const leftTotal = unlockedKeys.reduce((a, k) => a + (S.market[k] ? S.market[k].q : MARKET[k].max), 0);
    const maxTotal = unlockedKeys.reduce((a, k) => a + MARKET[k].max, 0);
    this.show(`<h2>${ic('cho')} Chợ Quê</h2>
      <div class="m-head">
        <span>${open ? '<b>Đang họp chợ</b> · 06:00 – 18:00' : '<b>Chợ đã tan</b> · Mở lại lúc 06:00 sáng mai'}</span>
        <span>Hàng đang bày: <b>${open ? leftTotal : 0}/${maxTotal}</b> món</span>
      </div>
      <div class="seg fl">
        <button data-a="mtab:all" aria-pressed="${tab === 'all'}">Tất cả</button>
        <button data-a="mtab:rau" aria-pressed="${tab === 'rau'}">Rau &amp; Trứng (15p)</button>
        <button data-a="mtab:thit" aria-pressed="${tab === 'thit'}">Thịt &amp; Hải sản (1g)</button>
        <button data-a="mtab:kho" aria-pressed="${tab === 'kho'}">Bún, Bột &amp; Gia vị</button>
      </div>
      <div class="list">${keys.map(k => {
        const m = MARKET[k], on = m.lv <= S.lv, slot = S.market[k] || { q: m.max, at: 0 };
        const q = open ? slot.q : 0, wait = Math.max(1, Math.ceil(slot.at - S.min));
        let act = '';
        if (!on) act = `<small class="lock-tag">Mở ở Lv.${m.lv}</small>`;
        else if (!open) act = `<button disabled>Chợ đóng cửa</button>`;
        else if (q > 0) act = `<button data-a="mbuy:${k}" ${S.coins >= m.price ? '' : 'disabled'}>Mua 1<em>${ic('coin')}${m.price}</em></button>`;
        else if (slot.at > 0 && slot.at < EVENING_START) act = `<div class="m-out">Tạm hết<small>Hồi sau ${wait}p (${fmtClock(slot.at)})</small></div>`;
        else act = `<div class="m-out">Hết hôm nay<small>Hẹn 06:00 mai</small></div>`;
        return `<div class="row ${on ? '' : 'off'}">${ic(k, 'big')}<div><b>${m.n}</b><span class="m-tag ${m.rare ? 'rare' : ''}">${m.rare ? 'Hiếm · hồi 1 giờ' : `Hồi ${m.restock} phút`}</span><small>${on ? `Còn ${q}/${m.max} trên sạp · Trong kho: ${S.inv[k] || 0}` : `Mở bán khi quán đạt Cấp ${m.lv}`}</small></div>${act}</div>`;
      }).join('')}</div>`, 'tall');
  },

  thucdon() {
    this.show(`<h2>Thực đơn 3 miền <small>${unlocked().length}/${Object.keys(DISH).length} món</small></h2>
      <div class="list">${Object.keys(DISH).map(d => {
        const D = DISH[d], tr = TIERS[D.tier || 1], lvOk = D.lv <= S.lv, got = S.crafted.includes(d), on = lvOk && got, s = starOf(d);
        const title = on ? D.n : `??? · Đặc sản ${D.reg}`;
        return `<div class="row ${on ? '' : 'off'}">${ic(d, on ? 'big' : 'big myst')}<div><b>${title}</b>${regTag(d)}${tierTag(d)}${on ? `<span class="st">${stars(s)}</span>` : ''}<small>${on ? `Giá bán ${price(d)} xu · Góp ${D.pt + (s - 1) * STAR_PT} điểm Thực đơn` : lvOk ? 'Công thức bí ẩn — mở khám phá ở bảng Sáng tạo' : `Mở khóa ở Cấp ${D.lv} (${tr.n})`}</small>${on ? `<small class="need">${needTxt(d)}</small>` : ''}</div>${on ? s < 3 ? `<button data-a="star:${d}">Nâng ★${s + 1}<em>${ic('coin')}${starCost(d, s)}</em></button>` : '<span class="done">Đủ sao</span>' : lvOk ? `<button data-a="sangtao">Khám phá</button>` : `<span class="lock-tag">Lv.${D.lv}</span>`}</div>`;
      }).join('')}</div>`, 'tall');
  },

  sangtao(tab = this.sel.sttab || 'all') {
    this.sel.sttab = tab;
    const mix = this.sel.mix || (this.sel.mix = []);
    const openIngs = Object.keys(ITEMS).filter(k => ITEMS[k].lv <= S.lv);
    const list = Object.keys(DISH).filter(k => !DISH[k].start && (tab === 'all' || (tab === 'locked' ? !S.crafted.includes(k) : tab === 'other' ? !['Miền Bắc', 'Miền Trung', 'Miền Nam'].includes(DISH[k].reg) : DISH[k].reg === tab)));
    this.show(`<h2>${ic('pot')} Sáng tạo món ăn bí ẩn</h2>
      <p class="note">Phối 4 nguyên liệu để thử chế biến (${MIX_COST} xu). Sai hao 1 nguyên liệu; gần đúng sẽ lưu manh mối.</p>
      <div class="mix-box">
        <div class="mix-slots">${[0, 1, 2, 3].map(i => {
          const k = mix[i];
          return k ? `<button class="mix-slot on" data-a="mixrm:${i}" title="Bỏ ${ITEMS[k].n}">${ic(k, 'mid')}</button>` : `<span class="mix-slot">?</span>`;
        }).join('')}
          <button class="mix-go" data-a="mixgo" ${mix.length === 4 ? '' : 'disabled'}>Thử chế biến<em>${ic('coin')}${MIX_COST}</em></button>
          <button class="mix-clr" data-a="mixclr" ${mix.length ? '' : 'disabled'}>Xóa</button>
        </div>
        <div class="mix-picks">${openIngs.map(k => `<button data-a="mixadd:${k}" ${((S.inv[k] || 0) > mix.filter(x => x === k).length) && mix.length < 4 ? '' : 'disabled'}>${ic(k)}<span>${ITEMS[k].n}</span><small>(${S.inv[k] || 0})</small></button>`).join('')}</div>
      </div>
      <div class="seg fl">
        ${[['all', 'Tất cả'], ['Miền Bắc', 'Miền Bắc'], ['Miền Trung', 'Miền Trung'], ['Miền Nam', 'Miền Nam'], ['other', 'Vùng cao & Di sản'], ['locked', 'Chưa mở']].map(([v, lbl]) => `<button data-a="sttab:${v}" aria-pressed="${tab === v}">${lbl}</button>`).join('')}
      </div>
      <div class="list">${list.map(d => {
        const D = DISH[d], tr = TIERS[D.tier], got = S.crafted.includes(d), lvOk = S.lv >= D.lv;
        if (got) {
          return `<div class="row">${ic(d, 'big')}<div><b>${D.n}</b>${regTag(d)}${tierTag(d)}<small>Đã giải mã · Bán ${D.price} xu · Góp ${D.pt} điểm Thực đơn</small><small class="need">${needTxt(d)}</small></div><span class="done">Đã sáng tạo</span></div>`;
        }
        const clues = S.clues[d] || [], left = unrevealedClues(d).length, allFound = left === 0;
        const pips = [0, 1, 2, 3].map(i => clues[i] ? `<span class="clue-pip on" title="${ITEMS[clues[i]].n}">${ic(clues[i])}</span>` : '<span class="clue-pip">?</span>').join('');
        let btn = `<span class="lock-tag">Mở ở Lv.${D.lv}</span>`;
        if (lvOk && allFound) btn = `<button data-a="craft:${d}" ${canCook(d) && S.coins >= tr.cost ? '' : 'disabled'}>Chế biến ngay<em>${ic('coin')}${tr.cost}</em></button>`;
        else if (lvOk) btn = `<button data-a="clue:${d}" ${S.coins >= HINT_COST ? '' : 'disabled'}>Hỏi Mẹ<em>${ic('coin')}${HINT_COST}</em></button>`;
        return `<div class="row ${lvOk ? '' : 'off'}">${ic(d, 'big myst')}<div><b>??? · Đặc sản ${D.reg}</b>${tierTag(d)}<small>${lvOk ? D.hint : `Đạt Cấp ${D.lv} (${tr.n}) để mở nghiên cứu món này.`}</small>${lvOk ? `<div class="clue-row">${pips}<small>${clues.length}/4 manh mối</small></div>` : ''}</div>${btn}</div>`;
      }).join('')}</div>`, 'tall');
  },

  discovered(d) {
    const D = DISH[d];
    this.show(`<div class="scroll">${ic(d, 'huge')}<h2>Khám phá: ${D.n}</h2><p>${regTag(d)} ${tierTag(d)}</p><p>${D.hint}</p><p class="note">Món đã lên Thực đơn! Giá bán ${D.price} xu · Thưởng +${40 + D.tier * 25} EXP.</p><button class="first" data-a="close">Tuyệt quá</button></div>`, 'codex');
  },

  levelUp(lv, unlocks, rankObj) {
    this.show(`<div class="scroll">${ic('rank', 'huge')}<h2>Lên Cấp ${lv}!</h2>
      ${rankObj ? `<p>Quán thăng hạng <b>${rankObj.n}</b> (${rankObj.house}) · Thưởng mừng <b>+${rankObj.gift} xu</b>!</p>` : '<p>Quán ăn ngày càng đông khách và uy tín hơn.</p>'}
      ${unlocks.length ? `<h3>Vật phẩm &amp; tính năng vừa mở khóa</h3><div class="unlock-grid">${unlocks.map(u => `<div class="unlock-it">${ic(u.ic, 'mid')}<div><b>${u.n}</b><small>${u.cat}</small></div></div>`).join('')}</div>` : ''}
      <button class="first" data-a="close">Tiếp tục kinh doanh</button></div>`, 'codex');
  },

  nhanvien() {
    const groups = [['waiter', 'Chạy bàn'], ['gardener', 'Làm vườn'], ['chef', 'Phụ bếp']];
    this.show(`<h2>Nhân viên quán <small>Hợp đồng 30 ngày / người</small></h2>
      <p class="note">Hợp đồng 30 ngày/người. Thuê thêm người cùng bộ phận tăng 35% phí.</p>
      ${groups.map(([role, title]) => `<h3>${title}</h3><div class="list">${Object.keys(STAFF).filter(k => STAFF[k].role === role).map(k => {
        const D = STAFF[k], l = S.staff[k] || 0, days = S.staffDays[k] || 0, expired = l > 0 && days <= 0;
        const nextLv = l + 1, needLv = l < 3 ? D.upLv[nextLv - 1] : 99, lvOk = S.lv >= needLv;
        const mul = staffMul(k), mulPct = Math.round((mul - 1) * 100);
        let btn = '<span class="done">Bậc cao nhất</span>';
        if (expired) btn = `<button data-a="hire:${k}">Gia hạn 30n<em>${ic('coin')}${staffCost(k, l - 1)}</em></button>`;
        else if (l < 3) btn = lvOk ? `<button data-a="hire:${k}">${l ? 'Lên bậc ' + nextLv : 'Thuê 30 ngày'}<em>${ic('coin')}${staffCost(k, nextLv - 1)}</em></button>` : `<span class="lock-tag">Cần Lv.${needLv}</span>`;
        return `<div class="row ${l === 0 && S.lv < D.lv ? 'off' : ''}"><img class="face" src="${once('fu' + k, () => bust(k, .9).toDataURL())}" alt=""><div><b>${D.n}</b> <small class="in">${D.r}${l ? ', bậc ' + l : ''}</small><small>${D.d}</small><div><span class="trait-tag">${D.trait}</span>${l > 0 ? `<span class="contract-tag ${expired ? 'exp' : ''}">${expired ? 'Hết hợp đồng 30 ngày' : `Còn ${days}/30 ngày`}</span>` : ''}${mulPct > 0 && l < 3 ? `<span class="lock-tag">Phụ phí đội ngũ +${mulPct}%</span>` : ''}</div><small>${l && !expired ? `Đang góp ${D.pt[l - 1]} điểm Phục vụ` : `Góp ${D.pt[0]} điểm Phục vụ`}</small></div>${btn}</div>`;
      }).join('')}</div>`).join('')}`, 'tall');
  },

  trangtri(tab = this.sel.dtab || 'all') {
    this.sel.dtab = tab;
    const eq = S.eq || {};
    const eqSlots = ['floor', 'stove', 'outfitP', 'outfitM', 'outfitBoth'];
    const isEq = (k, D) => {
      if (D.slot === 'floor') return eq.floor === k;
      if (D.slot === 'stove') return eq.stove === k;
      if (D.slot === 'outfitP') return eq.outfitP === k;
      if (D.slot === 'outfitM') return eq.outfitM === k;
      if (D.slot === 'outfitBoth') return eq.outfitP === k || eq.outfitM === k;
      return false;
    };
    const groups = [
      ['all', 'Tất cả'],
      ['vase', 'Lọ hoa & Gốm'],
      ['lamp', 'Đèn & Ánh sáng'],
      ['art', 'Tranh & Tứ Phủ'],
      ['arch', 'Sàn & Bếp'],
      ['outfit', 'Trang phục']
    ];
    const matchTab = (k, D) => tab === 'all' ? true
      : tab === 'vase' ? ['Lọ hoa & Gốm', 'Nhà quê Bắc Bộ', 'Hiện đại ấm cúng', 'Góc Văn hóa'].includes(D.set) && D.slot !== 'art'
      : tab === 'lamp' ? D.slot === 'lamp'
      : tab === 'art' ? D.slot === 'art'
      : tab === 'arch' ? ['floor', 'stove'].includes(D.slot)
      : ['outfitP', 'outfitM', 'outfitBoth'].includes(D.slot);
    const tabs = `<div class="seg fl">${groups.map(([id, n]) => `<button data-a="dtab:${id}" aria-pressed="${tab === id}">${n}</button>`).join('')}</div>`;
    const allKeys = Object.keys(DECOR).filter(k => matchTab(k, DECOR[k]));
    const sets = [...new Set(allKeys.map(k => DECOR[k].set))];
    this.show(`<h2>Trang trí &amp; Kiến trúc quán <small>${S.decor.length}/${Object.keys(DECOR).length}</small></h2>
      <p class="note">Sắm đồ mới cộng <b>+1 đ Uy tín</b> và điểm <b>Trang trí</b> mở hạng quán (không cộng thẳng EXP lên cấp). Sàn, Bếp &amp; Trang phục có thể bật/tắt tùy ý.</p>${tabs}${sets.map(s => `<h3>${s}</h3><div class="grid wide">${allKeys.filter(k => DECOR[k].set === s).map(k => {
        const D = DECOR[k], has = S.decor.includes(k), lvOk = S.lv >= D.lv, canEq = eqSlots.includes(D.slot), onEq = has && canEq && isEq(k, D);
        const btn = has
          ? (canEq ? `<button class="${onEq ? 'eq-on' : ''}" data-a="equip:${k}">${onEq ? 'Đang dùng ✓' : 'Trang bị'}</button>` : '<span class="done">Đã bày trong quán</span>')
          : lvOk ? `<button data-a="buy:${k}">Mua<em>${ic('coin')}${D.c}</em></button>` : `<span class="lock-tag">Mở ở Lv.${D.lv}</span>`;
        return `<div class="card ${has ? 'has' : lvOk ? '' : 'off'}"><img class="dc" src="${D.img ? assetUrl(D.img) : once('du' + k, () => deco(k).toDataURL())}" alt=""><b>${D.n}</b><div>${rarityTag(D.rarity)}${D.map === 'dientho' ? ' <span class="reg-tag">Điện thờ</span>' : D.roomLv ? ` <span class="reg-tag">Phòng Lv.${D.roomLv}</span>` : ''}</div><span>+${D.pt} điểm Trang trí</span>${D.perk ? `<span class="perk-tag">${D.perk}</span>` : D.d ? `<small>${D.d}</small>` : ''}${btn}</div>`;
      }).join('')}</div>`).join('')}`, 'tall');
  },

  hang() {
    const s = score(), xn = xpNeed(S.lv), nxt = nextUnlocks(), rep = typeof S.rep === 'number' ? S.rep : REP_INIT, repOk = rep >= REP_MIN_OPEN;
    this.show(`<h2>${ic('rank')} Cấp độ &amp; Uy tín</h2>
      <div class="bar"><span>Cấp ${S.lv}/${MAX_LV}</span><i><b style="width:${S.lv >= MAX_LV ? 100 : clamp(S.xp / (xn || 1)) * 100}%;background:#3A8E42"></b></i><em>${S.lv >= MAX_LV ? 'Tối đa' : `${S.xp}/${xn}`}</em></div>
      ${nxt ? `<h3>Sắp mở khóa ở Cấp ${nxt.lv}</h3><div class="unlock-grid">${nxt.list.map(u => `<div class="unlock-it">${ic(u.ic)}<div><b>${u.n}</b><small>${u.cat}</small></div></div>`).join('')}</div>` : '<p class="note">Đã mở khóa toàn bộ nội dung tới Cấp 50!</p>'}
      <h3>Thanh Uy tín vận hành (Mốc mở cửa ≥ ${REP_MIN_OPEN}đ)</h3>
      <div class="bar"><span>Uy tín</span><i class="rep-bar-wrap"><span class="rep-mark" title="Ngưỡng 50đ"></span><b style="width:${clamp(rep / 100) * 100}%;background:${repOk ? (rep >= 60 ? '#3A8E42' : '#E9A02E') : '#B5352A'}"></b></i><em>${rep}/100</em></div>
      <div class="rep-status ${repOk ? 'ok' : 'bad'}">${repOk ? 'Quán đang hoạt động bình thường. (+1đ khi nấu ngon/phục vụ tốt/sắm đồ; -2đ nếu sai món, sai vị hoặc để khách bỏ về)' : `TẠM ĐÌNH CHỈ (< ${REP_MIN_OPEN}đ · Đã phạt -${REP_FINE} xu)! Hãy mua đồ trang trí, nâng sao món ăn, thắp hương hoặc chia lộc để đạt ≥ ${REP_MIN_OPEN}đ rồi mở lại quán.`}</div>
      <h3>4 Hạng kiến trúc quán</h3>
      <ol class="ranks">${RANKS.map((r, i) => `<li class="${i + 1 < S.rank ? 'past' : i + 1 === S.rank ? 'now' : ''}"><b>${r.n}</b><small class="house-tag">${r.house}</small><small class="lv-pill">Mốc Lv.${r.lv}${S.lv >= r.lv ? ' ✓' : ''}</small><small>${i + 1 === S.rank ? 'Hạng hiện tại' : i + 1 < S.rank ? 'Đã đạt' : r.open}</small></li>`).join('')}</ol>
      <h3>Phòng mở rộng (Lv.15 · Lv.30 · Lv.50)</h3>
      <div class="room-grid">${ROOMS.map(rm => { const on = S.lv >= rm.lv; return `<div class="room-it ${on ? 'on' : ''}"><b>${rm.n}</b><small class="lv-pill">${on ? `Đã mở (Lv.${rm.lv}) ✓` : `Mở ở Lv.${rm.lv}`}</small><small>${rm.d}</small></div>`; }).join('')}</div>
      <h3>Thành tích phát triển quán <small>(Chỉ xếp hạng · Không cộng vào EXP cấp độ)</small></h3>
      ${['Trang trí', 'Thực đơn', 'Phục vụ'].map((t, i) => `<div class="bar"><span>${t}</span><i><b style="width:${clamp(s[i] / 260) * 100}%"></b></i><em>${s[i]} đ</em></div>`).join('')}
      <h3>Khách quen</h3>
      <div class="grid wide">${Object.keys(REG).map(k => { const r = REG[k], h = S.heart[k] || 0; return `<div class="card row2"><img class="face" src="${once('fu' + k, () => bust(k, .9).toDataURL())}" alt=""><div><b>${r.n}</b><small>${r.r}</small><small class="need">${ic(r.like)}${ic(r.fl)}<span>${ic('heart')}${h}</span></small></div></div>`; }).join('')}</div>`, 'tall');
  },

  so() { const k = Object.keys(CODEX); this.show(`<h2>Sổ tay Di sản <small>${S.codex.length}/${k.length} trang</small></h2><div class="grid wide">${k.map(c => { const on = S.codex.includes(c); return on ? `<button class="card pg" data-a="page:${c}">${ic(CODEX[c][1], 'big')}<b>${CODEX[c][0]}</b></button>` : `<div class="card pg off"><b>Trang chưa mở</b><small>${CODEX[c][3]}</small></div>`; }).join('')}</div>`, 'tall'); },
  page(k) { const c = CODEX[k]; this.show(`<div class="scroll">${ic(c[1], 'huge')}<h2>${c[0]}</h2><p>${c[2]}</p><button class="first" data-a="${this.cur === 'so' ? 'so' : 'close'}">Gấp sổ lại</button></div>`, 'codex'); },
  art(src, title, desc) {
    if (!title) {
      const dk = DECOR[src] ? src : DECOR['tranh_' + src] ? 'tranh_' + src : null;
      if (dk) { src = DECOR[dk].img ? assetUrl(DECOR[dk].img) : deco(dk).toDataURL(); title = DECOR[dk].n; desc = DECOR[dk].d || ''; }
    }
    Snd.sfx('page');
    this.show(`<div class="scroll art-view"><img src="${src}" alt="${title}"><h2>${title}</h2><p>${desc}</p><button class="first" data-a="close">Đóng</button></div>`, 'codex');
  },
  dien() {
    const u = SHRINE[S.shrine], used = S.locDay === S.day;
    const p = S.pouch || {}, incOn = S.dinh && S.dinh.incenseDay === S.day;
    this.show(`<h2>Quỹ công đức &amp; Dâng lễ</h2><p class="fund">${ic('lotus', 'big')} <b>${S.fund}</b> trong hòm</p><p class="note">Quỹ công đức giữ riêng với tiền quán, dùng để chia lộc và tu sửa điện.</p><div class="list">
      <div class="row">${ic('loc', 'big')}<div><b>Chia lộc cho dân làng</b><small>Oản, hoa quả sau lễ san sẻ cho bà con. Mỗi ngày một lần.</small></div><button data-a="loc" ${S.fund < 30 || used ? 'disabled' : ''}>${used ? 'Hôm nay đã chia' : 'Chia lộc<em>30 quỹ</em>'}</button></div>
      <div class="row">${ic('huongtram', 'big')}<div><b>Thắp Hương trầm Đình Làng</b><small>Túi còn <b>${p.huongtram || 0}</b> bó · Cộng +3 Quỹ Công đức &amp; +2 đ Uy tín (1 lần/ngày).</small></div><button data-a="dinhinc" ${incOn || (p.huongtram || 0) <= 0 ? 'disabled' : ''}>${incOn ? 'Đã dâng hôm nay' : 'Thắp hương'}</button></div>
      ${u ? `<div class="row">${ic('lantern', 'big')}<div><b>${u.n}</b><small>Tu sửa điện thờ, bước ${S.shrine + 1}/3.</small></div><button data-a="fix" ${S.fund < u.c ? 'disabled' : ''}>Tu sửa<em>${u.c} quỹ</em></button></div>` : '<p class="note">Điện thờ đã được tu sửa khang trang.</p>'}
    </div>`, 'tall');
  },
  custAct(c) {
    this._giftCust = c; this.cur = null;
    const p = S.pouch || {}, r = REG[c.reg], nm = r ? r.n : 'Khách quán';
    const pct = Math.max(0, Math.round(c.pa / (c.pm || 1) * 100));
    this.show(`<h2>Tiếp đãi ${nm}</h2>
      <p class="note">Khách đang chờ món <b>${DISH[c.dish].n}</b> (${FLAV[c.fl].s}) · Kiên nhẫn còn <b>${pct}%</b>.</p>
      <div class="list">
        <div class="row">${ic('keoduong', 'big')}<div><b>Tặng Kẹo đường &amp; Kẹo kéo</b><small>Túi còn <b>${p.keoduong || 0}</b> · Tăng +1 tim thân thiết &amp; hồi nhẹ kiên nhẫn.</small></div><button data-a="cgift:keoduong" ${(p.keoduong || 0) > 0 ? '' : 'disabled'}>Tặng kẹo</button></div>
        <div class="row">${ic('tohe', 'big')}<div><b>Tặng Tò he nghệ nhân</b><small>Túi còn <b>${p.tohe || 0}</b> · Hồi ngay +35% kiên nhẫn &amp; +2 tim thân thiết.</small></div><button data-a="cgift:tohe" ${(p.tohe || 0) > 0 ? '' : 'disabled'}>Tặng tò he</button></div>
      </div>
      <div class="btns"><button class="first" data-a="close">Quay lại nấu bếp</button></div>`);
  },
  _wmapTime() {
    if (typeof S !== 'undefined' && S && typeof S.min === 'number') return S.min;
    if (typeof G !== 'undefined' && G && typeof G.t === 'number') return G.t * 60;
    return 540;
  },
  _wmapPhase(m) {
    if (m < 570) return { id: 'dawn', n: 'Sương mai vàng dịu', skyTop: '#9AC6DE', skyMid: '#F5CCA2', skyBot: '#FDE8C4', water1: '#5FA7B8', water2: '#89C8CE', waterGlint: '#FFE6B0', grass1: '#7DB24E', grass2: '#669B3D', rice1: '#C9C455', rice2: '#A3A83E', roof: '#C44D36', nightK: 0.12, lantern: 0.25, fog: 0.42 };
    if (m < 990) return { id: 'day', n: 'Trưa nắng xanh mướt', skyTop: '#56A4DC', skyMid: '#92CFF0', skyBot: '#D2F0FA', water1: '#3F98C4', water2: '#6BC0E0', waterGlint: '#E9FAFF', grass1: '#6FB846', grass2: '#569B36', rice1: '#DEC842', rice2: '#B8A830', roof: '#BE442E', nightK: 0, lantern: 0, fog: 0 };
    if (m < 1110) return { id: 'dusk', n: 'Hoàng hôn hồng cam', skyTop: '#54346C', skyMid: '#C85652', skyBot: '#F7AC62', water1: '#78486B', water2: '#C76D66', waterGlint: '#FFD294', grass1: '#5E883E', grass2: '#466A2E', rice1: '#C98A3A', rice2: '#9E682A', roof: '#983226', nightK: 0.35, lantern: 0.78, fog: 0.18 };
    return { id: 'night', n: 'Đêm trăng đèn lồng', skyTop: '#0F1530', skyMid: '#1C254B', skyBot: '#2E3B68', water1: '#152544', water2: '#233B63', waterGlint: '#E8E4A8', grass1: '#23462E', grass2: '#1A3422', rice1: '#4C5A34', rice2: '#374426', roof: '#5A2422', nightK: 0.85, lantern: 1, fog: 0.15 };
  },
  _wmapLocs() {
    const base = (typeof WORLD_LOCS !== 'undefined' && Array.isArray(WORLD_LOCS)) ? WORLD_LOCS.slice() : [];
    const coords = {
      cho: [12, 58],
      lang: [37, 68],
      quan: [33, 31],
      dientho: [56, 20],
      vuon: [63, 52],
      dinh: [87, 58]
    };
    const out = base.map(l => ({
      id: l.id, n: l.n, sub: l.sub, ic: l.ic,
      x: coords[l.id] ? coords[l.id][0] : l.x,
      y: coords[l.id] ? coords[l.id][1] : l.y,
      at: l.at
    }));
    if (!out.some(l => l.id === 'hangxom')) {
      const orchardOn = !!(typeof S !== 'undefined' && S && S.farm && S.farm.orchard);
      out.splice(5, 0, {
        id: 'hangxom', n: 'Nhà Bác Hưng',
        sub: orchardOn ? 'Đổi gia vị · Chuyện hàng xóm' : 'Mở cùng Vườn Cây (Lv.12)',
        ic: 'heart', x: 76, y: 31, at: [240, 242], locked: !orchardOn
      });
    }
    return out;
  },
  _renderWorldMap(t = 0) {
    const cvW = $('#wmapCanvas'); if (!cvW) return;
    const ctx = cvW.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W_ = cvW.width, H_ = cvW.height;
    const min = this._wmapTime(), ph = this._wmapPhase(min);
    const rr = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
    const ell = (cx, cy, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx | 0, cy | 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

    // 1. Bầu trời pixel dải màu theo giờ trong ngày
    const bands = 14, skyH = 74;
    for (let i = 0; i < bands; i++) {
      const k = i / (bands - 1);
      const col = k < 0.5 ? this._lerpHex(ph.skyTop, ph.skyMid, k * 2) : this._lerpHex(ph.skyMid, ph.skyBot, (k - 0.5) * 2);
      rr(0, Math.floor(i * skyH / bands), W_, Math.ceil(skyH / bands) + 1, col);
    }

    // Sao trời ban đêm
    if (ph.id === 'night') {
      const stars = [[24, 10], [64, 22], [112, 8], [156, 26], [198, 12], [244, 19], [286, 9], [336, 24], [382, 11], [418, 22], [468, 10], [498, 28], [88, 36], [312, 34], [442, 38]];
      stars.forEach(([sx, sy], i) => {
        const tw = 0.45 + 0.55 * Math.sin(t * 2.4 + i * 1.7);
        ctx.globalAlpha = tw;
        rr(sx, sy, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2, '#FFF9CC');
      });
      ctx.globalAlpha = 1;
      // Trăng tròn dịu sáng
      ell(438, 24, 18, 18, 'rgba(255,244,185,0.16)');
      ell(438, 24, 11, 11, '#FFF3B8');
      ell(435, 21, 3, 3, '#E8D994');
      ell(441, 26, 2, 2, '#E8D994');
    } else {
      // Mặt trời theo giờ
      const sunX = ph.id === 'dawn' ? 76 : ph.id === 'dusk' ? 426 : 258;
      const sunY = ph.id === 'dawn' ? 48 : ph.id === 'dusk' ? 52 : 24;
      const sunCol = ph.id === 'dawn' ? '#FFE4A0' : ph.id === 'dusk' ? '#FF9A52' : '#FFF6B0';
      ell(sunX, sunY, 22, 22, ph.id === 'dusk' ? 'rgba(255,140,70,0.28)' : 'rgba(255,240,160,0.26)');
      ell(sunX, sunY, 12, 12, sunCol);
      // Mây trôi nhẹ
      const cOff = (t * 6) % (W_ + 80);
      const drawCloud = (cx, cy, s) => {
        const x = ((cx + cOff) % (W_ + 80)) - 40;
        const cc = ph.id === 'dusk' ? '#FFCEA4' : ph.id === 'dawn' ? '#FFF1DC' : '#FFFFFF';
        rr(x, cy, 28 * s, 7 * s, cc);
        rr(x + 6 * s, cy - 5 * s, 16 * s, 6 * s, cc);
      };
      drawCloud(40, 22, 1); drawCloud(210, 14, 0.85); drawCloud(360, 28, 1.15);
      // Chim nhỏ bay xa
      ctx.fillStyle = ph.id === 'dusk' ? '#4A2B38' : '#2C3D4A';
      for (let i = 0; i < 3; i++) {
        const bx = ((t * 14 + i * 165) % (W_ + 40)) - 20;
        const by = 22 + i * 10 + Math.sin(t * 5 + i) * 2;
        const wy = Math.sin(t * 9 + i * 2) > 0 ? -2 : 1;
        rr(bx - 3, by + wy, 3, 2, ctx.fillStyle);
        rr(bx, by, 2, 2, ctx.fillStyle);
        rr(bx + 2, by + wy, 3, 2, ctx.fillStyle);
      }
    }

    // 2. Núi đồi xa Bắc Bộ nhiều lớp
    const hillCol1 = ph.id === 'night' ? '#1E3148' : ph.id === 'dusk' ? '#7E4D5D' : '#6DA391';
    const hillCol2 = ph.id === 'night' ? '#1B3635' : ph.id === 'dusk' ? '#6D4C42' : '#589460';
    for (let x = 0; x < W_; x += 4) {
      const h1 = 68 - Math.round(Math.sin(x * 0.015) * 14 + Math.cos(x * 0.032) * 8);
      rr(x, h1, 4, skyH + 14 - h1, hillCol1);
      const h2 = 72 - Math.round(Math.sin(x * 0.022 + 1.8) * 9 + Math.cos(x * 0.04) * 5);
      rr(x, h2, 4, skyH + 18 - h2, hillCol2);
    }

    // 3. Thảm cỏ đồng quê
    rr(0, 68, W_, H_ - 68, ph.grass1);
    for (let y = 76; y < H_; y += 16) {
      for (let x = (y % 32) ? 10 : 22; x < W_; x += 44) {
        rr(x, y, 10, 3, ph.grass2);
      }
    }

    // 4. Ruộng lúa chín bậc thang (dưới trái & dưới phải)
    const drawPaddy = (px, py, pw, ph_, cols) => {
      rr(px - 2, py - 2, pw + 4, ph_ + 4, ph.id === 'night' ? '#2A3022' : '#857042');
      rr(px, py, pw, ph_, ph.rice1);
      const sw = Math.sin(t * 2.2 + px * 0.05) > 0 ? 1 : 0;
      for (let r = 0; r < ph_; r += 5) {
        rr(px, py + r, pw, 2, r % 10 === 0 ? ph.rice2 : ph.rice1);
      }
      for (let c = 1; c < cols; c++) {
        rr(px + Math.round(pw * c / cols), py, 2, ph_, ph.id === 'night' ? '#2A3022' : '#7D6A3B');
      }
      for (let x = px + 4; x < px + pw - 4; x += 9) {
        rr(x + sw, py + 2, 2, 3, ph.id === 'night' ? '#6D7A48' : '#FFE87A');
      }
    };
    drawPaddy(14, 186, 134, 48, 3);
    drawPaddy(264, 196, 136, 40, 3);

    // 5. Dòng sông uốn khúc + ánh phản chiếu & cầu gỗ
    ctx.strokeStyle = ph.water1;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, 128);
    ctx.bezierCurveTo(105, 132, 118, 224, 214, 214);
    ctx.bezierCurveTo(286, 206, 286, 148, 356, 168);
    ctx.bezierCurveTo(404, 182, 434, 228, 514, 218);
    ctx.stroke();

    ctx.strokeStyle = ph.water2;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(10, 128);
    ctx.bezierCurveTo(105, 132, 118, 224, 214, 214);
    ctx.bezierCurveTo(286, 206, 286, 148, 356, 168);
    ctx.bezierCurveTo(404, 182, 434, 228, 514, 218);
    ctx.stroke();

    // Lấp lánh mặt nước theo thời gian
    const ripples = [[54, 133], [98, 152], [134, 190], [174, 211], [232, 204], [276, 178], [322, 162], [372, 178], [418, 208], [468, 219]];
    ripples.forEach(([rx, ry], i) => {
      const ox = Math.round(Math.sin(t * 2 + i * 1.4) * 4);
      rr(rx + ox, ry, 10 + (i % 2) * 4, 2, ph.waterGlint);
    });
    if (ph.id === 'night') {
      rr(416, 206, 14, 2, '#FFF3B8');
      rr(420, 211, 8, 2, '#FFE888');
    }

    // 6. Đường làng đất nện nối các khu
    const roadC = ph.id === 'night' ? '#584838' : ph.id === 'dusk' ? '#B98A5B' : '#DFB97E';
    const roadE = ph.id === 'night' ? '#3B2E24' : '#9B6C3E';
    // Đường ngang chính
    rr(38, 152, 424, 12, roadE);
    rr(38, 154, 424, 8, roadC);
    // Nhánh lên Quán & Điện Thờ
    rr(166, 86, 12, 70, roadE); rr(168, 86, 8, 70, roadC);
    rr(172, 72, 124, 10, roadE); rr(172, 74, 124, 6, roadC);
    // Nhánh xuống Vườn & Hàng Xóm
    rr(322, 86, 10, 72, roadE); rr(324, 86, 6, 72, roadC);
    rr(322, 84, 78, 8, roadE); rr(322, 86, 78, 4, roadC);
    // Cầu gỗ vắt qua sông dưới Đường Làng
    rr(180, 198, 28, 26, '#4B2B1A');
    for (let y = 200; y < 222; y += 4) rr(182, y, 24, 3, '#A66E3C');
    rr(180, 198, 3, 26, '#6E4226'); rr(205, 198, 3, 26, '#6E4226');
    // Cầu nhỏ nối sang Đình
    rr(288, 150, 20, 16, '#4B2B1A');
    for (let x = 290; x < 306; x += 4) rr(x, 152, 3, 12, '#B67A44');

    // 7. Helper vẽ tre, cây đa, đèn lồng & khói
    const drawBamboo = (bx, by, h = 26) => {
      const sway = Math.round(Math.sin(t * 2 + bx * 0.2) * 1.2);
      for (const ox of [-5, 0, 5]) {
        rr(bx + ox, by - h, 2, h, ph.id === 'night' ? '#1E4629' : '#3E7E36');
        rr(bx + ox + sway, by - h - 5, 6, 6, ph.id === 'night' ? '#2A5C35' : '#63AC48');
        rr(bx + ox - 3 + sway, by - h + 2, 7, 5, ph.id === 'night' ? '#214A2C' : '#4C923C');
      }
    };
    const drawLantern = (lx, ly) => {
      if (ph.lantern > 0.1) {
        const pulse = 0.8 + 0.2 * Math.sin(t * 4.5 + lx * 0.1);
        const rad = Math.round((12 + ph.lantern * 8) * pulse);
        const g = ctx.createRadialGradient(lx + 1, ly + 2, 1, lx + 1, ly + 2, rad);
        g.addColorStop(0, `rgba(255,212,102,${(0.65 * ph.lantern * pulse).toFixed(2)})`);
        g.addColorStop(1, 'rgba(255,140,42,0)');
        ctx.fillStyle = g;
        ctx.fillRect(lx - rad, ly - rad, rad * 2 + 2, rad * 2 + 2);
      }
      rr(lx - 1, ly, 4, 5, '#D93B2B');
      rr(lx, ly + 1, 2, 3, ph.lantern > 0.2 ? '#FFE999' : '#F48C56');
    };
    const drawSmoke = (sx, sy, col = '#EFECE4', seed = 0) => {
      for (let i = 0; i < 4; i++) {
        const p = ((t * 0.55 + i * 0.25 + seed) % 1);
        const px = sx + Math.sin(t * 2 + i * 1.6) * 4 + p * 6;
        const py = sy - p * 22;
        const sz = 3 + Math.round(p * 4);
        ctx.globalAlpha = (1 - p) * (ph.id === 'night' ? 0.35 : 0.72);
        rr(px, py, sz, sz, col);
      }
      ctx.globalAlpha = 1;
    };

    // Lũy tre quanh làng
    drawBamboo(12, 108, 30); drawBamboo(28, 100, 26); drawBamboo(96, 86, 24);
    drawBamboo(238, 86, 24); drawBamboo(368, 128, 22); drawBamboo(498, 118, 30);
    drawBamboo(486, 136, 24); drawBamboo(238, 232, 22);

    // 8. Ao Bán Nguyệt ở Đình Làng (hình bán nguyệt xanh ngọc)
    ell(450, 178, 34, 15, '#3E6B42');
    ell(450, 179, 30, 12, ph.water1);
    ell(448, 179, 24, 9, ph.water2);
    // Lá sen & hoa sen hồng
    ell(438, 179, 4, 3, '#3E8A42'); ell(456, 181, 5, 3, '#4B9B4C'); ell(466, 177, 4, 2, '#3E8A42');
    rr(437, 176, 3, 2, '#FF9EB5'); rr(457, 178, 3, 2, '#FFB7C8');
    rr(444 + Math.round(Math.sin(t * 2) * 2), 175, 8, 1.5, ph.waterGlint);

    // 9. Các địa danh nổi bật
    // --- CHỢ QUÊ (trái) ---
    const drawStall = (x, y, awning1, awning2) => {
      rr(x, y + 8, 24, 12, '#6E4526');
      rr(x + 2, y + 12, 20, 6, '#C99B62');
      rr(x - 2, y, 28, 9, '#3B2216');
      for (let i = 0; i < 4; i++) rr(x + i * 7, y + 1, 7, 7, i % 2 ? awning2 : awning1);
    };
    drawStall(26, 118, '#C9382E', '#FFF3DA');
    drawStall(58, 114, '#2E8B7A', '#FFF3DA');
    drawStall(42, 134, '#E09A2E', '#FFF3DA');
    rr(48, 146, 5, 4, '#E4523C'); rr(56, 147, 5, 3, '#6AB04C');
    drawLantern(28, 128); drawLantern(82, 124);

    // --- QUÁN ĂN NHÀ PHONG (giữa trái trên) ---
    rr(140, 66, 62, 30, '#4E301D');
    rr(142, 68, 58, 26, '#F2DFC0');
    rr(163, 78, 14, 16, '#5A321C');
    rr(148, 76, 10, 8, ph.lantern > 0.2 ? '#FFDC76' : '#855A38');
    rr(184, 76, 10, 8, ph.lantern > 0.2 ? '#FFDC76' : '#855A38');
    // Mái ngói đất nung
    rr(134, 52, 74, 16, '#3B2216');
    rr(136, 54, 70, 12, ph.roof);
    for (let x = 138; x < 204; x += 6) rr(x, 54, 2, 12, '#8F2E1E');
    rr(132, 50, 78, 4, '#6A2218');
    // Biển hiệu đỏ quán
    rr(158, 66, 26, 7, '#B5352A'); rr(160, 68, 22, 3, '#FFE999');
    drawLantern(143, 68); drawLantern(198, 68);
    drawSmoke(152, 48, '#F6F2EA', 0.1);

    // --- ĐIỆN THỜ (giữa trên) ---
    rr(268, 46, 48, 26, '#6E3224');
    rr(272, 48, 40, 22, '#D9A844');
    rr(276, 52, 32, 18, '#7A1E1A');
    rr(286, 56, 12, 14, ph.lantern > 0.15 ? '#FFE57F' : '#C98A2E');
    // Mái cong đao vàng
    rr(258, 36, 68, 12, '#3B2216');
    rr(260, 38, 64, 9, '#9C2620');
    rr(254, 34, 8, 5, '#F4C542'); rr(322, 34, 8, 5, '#F4C542');
    rr(284, 31, 16, 5, '#F4C542'); rr(290, 26, 4, 6, '#FFE999');
    // Bậc đá & khói hương
    rr(282, 70, 20, 5, '#C8C0B4');
    drawLantern(270, 56); drawLantern(314, 56);
    drawSmoke(292, 46, '#E8E2F4', 0.5);

    // --- VƯỜN QUÊ / NÔNG TRẠI (giữa phải) ---
    rr(304, 114, 52, 34, ph.id === 'night' ? '#362D20' : '#7D5B34');
    for (let r = 0; r < 3; r++) {
      rr(308, 118 + r * 10, 44, 6, '#4B321A');
      for (let c = 0; c < 6; c++) rr(310 + c * 7, 119 + r * 10, 5, 4, r % 2 ? '#78C24E' : '#5AA640');
    }
    // Chuồng gà nhỏ & Cậu Vàng chấm vàng
    rr(344, 102, 18, 13, '#8F582A'); rr(342, 99, 22, 5, '#D49A4A');
    rr(340, 124, 5, 4, '#E8A842'); // Cậu Vàng!
    // Hàng rào tre quanh vườn
    for (let x = 302; x <= 358; x += 6) rr(x, 148, 2, 6, '#A67A40');
    rr(302, 150, 58, 2, '#C89B54');

    // --- NHÀ BÁC HƯNG / HÀNG XÓM (trên phải) ---
    rr(376, 68, 42, 24, '#F0DFC2');
    rr(372, 56, 50, 14, ph.roof);
    rr(370, 54, 54, 4, '#7E2A1E');
    rr(392, 78, 10, 14, '#5A321C');
    rr(381, 76, 7, 6, ph.lantern > 0.2 ? '#FFE070' : '#6A4E36');
    // Giàn bầu xanh
    rr(418, 72, 16, 18, '#4E7C32'); rr(420, 74, 12, 4, '#7CC45A');
    drawLantern(382, 72);
    drawSmoke(404, 52, '#F2EEE6', 0.8);

    // --- ĐÌNH LÀNG & CÂY ĐA CỔ THỤ (phải) ---
    // Cây đa cổ thụ lớn bên trái đình
    rr(424, 114, 12, 34, '#4E301F');
    rr(420, 142, 20, 6, '#4E301F');
    ell(430, 102, 26, 18, ph.id === 'night' ? '#1E4629' : '#3C7E32');
    ell(422, 98, 18, 14, ph.id === 'night' ? '#275933' : '#559E40');
    ell(440, 104, 15, 11, ph.id === 'night' ? '#224E2E' : '#4C8E38');
    // Mái đình cổ cong vút
    rr(438, 126, 52, 26, '#6E3224');
    rr(442, 128, 44, 22, '#9C2B22');
    rr(456, 134, 16, 16, ph.lantern > 0.2 ? '#FFDC76' : '#5A2A1A');
    rr(430, 114, 68, 14, '#3B2216');
    rr(432, 116, 64, 10, '#B53828');
    rr(426, 112, 8, 6, '#F4C542'); rr(494, 112, 8, 6, '#F4C542');
    rr(456, 108, 16, 5, '#F4C542');
    // Dây đèn nón lá sân đình
    for (let i = 0; i < 4; i++) drawLantern(442 + i * 14, 126 + (i % 2));

    // 10. Sương sớm lướt mặt sông & đom đóm ban đêm
    if (ph.fog > 0.05) {
      ctx.globalAlpha = ph.fog * 0.45;
      const fx = Math.sin(t * 0.8) * 14;
      ell(120 + fx, 146, 54, 10, '#FFF8EA');
      ell(448 - fx * 0.7, 176, 44, 9, '#FFF8EA');
      ctx.globalAlpha = 1;
    }
    if (ph.id === 'night') {
      const flies = [[64, 168], [136, 104], [244, 118], [326, 132], [354, 116], [428, 168], [462, 182], [298, 184], [190, 206], [412, 92]];
      flies.forEach(([fx0, fy0], i) => {
        const fx = fx0 + Math.sin(t * 1.4 + i * 2.1) * 9;
        const fy = fy0 + Math.cos(t * 1.8 + i * 1.5) * 6;
        const br = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1 + i * 1.3));
        ctx.globalAlpha = br;
        rr(fx - 1, fy - 1, 4, 4, 'rgba(218,255,112,0.45)');
        rr(fx, fy, 2, 2, '#F4FF94');
      });
      ctx.globalAlpha = 1;
    }

    // 11. Viền khung cổ điển trong canvas
    ctx.strokeStyle = 'rgba(34,22,17,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W_ - 2, H_ - 2);
  },
  _lerpHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  },
  _startWorldMapLoop() {
    if (this._wmapRaf) { cancelAnimationFrame(this._wmapRaf); this._wmapRaf = null; }
    const start = performance.now();
    const tick = now => {
      if (this.cur !== 'worldmap' || !$('#wmapCanvas')) { this._wmapRaf = null; return; }
      this._renderWorldMap((now - start) / 1000);
      this._wmapRaf = requestAnimationFrame(tick);
    };
    this._wmapRaf = requestAnimationFrame(tick);
  },
  worldmap() {
    const busy = typeof quanBusyStats === 'function' ? quanBusyStats() : { waiting: 0, eating: 0, totalGuests: 0, activeStoves: 0, readyStoves: 0 };
    const busyTotal = (busy.totalGuests || 0) + (busy.activeStoves || 0);
    const hatOn = S.eq && S.eq.hat === 'nonla', teaT = S.dinh ? Math.ceil(S.dinh.teaBoostT || 0) : 0;
    const wonToday = S.dinh ? (S.dinh.gamesWonToday || 0) : 0;
    const ph = this._wmapPhase(this._wmapTime());
    const locs = this._wmapLocs();
    this.show(`<h2>${ic('map')} Bản đồ Tổng quan Làng Quê <small>${fmtClock(this._wmapTime())} · ${ph.n}</small></h2>
      <p class="note">Chạm trực tiếp vào địa danh trên bản đồ pixel art để dịch chuyển nhanh (phím tắt <b>M</b>). Toàn cảnh tự động chuyển sáng tối theo giờ trong game.</p>
      <div class="wmap-box">
        <canvas id="wmapCanvas" width="520" height="250" aria-label="Bản đồ pixel art toàn cảnh Làng Quê"></canvas>
        <div class="wmap-badge ${ph.id}">${ph.id === 'night' ? '🌙' : ph.id === 'dusk' ? '🌇' : ph.id === 'dawn' ? '🌅' : '☀'} ${ph.n}</div>
        ${locs.map(loc => {
          const isCur = loc.id === map;
          const isWarn = loc.id === 'quan' && busyTotal > 0 && !isCur;
          const badge = isWarn ? `<span class="wmap-alert">${busy.totalGuests || 0} khách${busy.readyStoves ? ` · ${busy.readyStoves} chín` : busy.activeStoves ? ` · ${busy.activeStoves} bếp` : ''}</span>` : '';
          const pinSub = isCur ? 'Đang đứng đây' : loc.locked ? 'Khóa Lv.12' : '';
          return `<button class="wmap-node ${isCur ? 'cur' : isWarn ? 'warn' : loc.locked ? 'locked' : ''}" style="left:${loc.x}%;top:${loc.y}%" data-a="wmapGo:${loc.id}" title="${loc.n} — ${loc.sub}">${badge}${isCur ? '<span class="wmap-pulse"></span>' : ''}${ic(loc.ic)}<b>${loc.n}</b>${pinSub ? `<small>${pinSub}</small>` : ''}</button>`;
        }).join('')}
      </div>
      <div class="list">
        ${locs.map(loc => `<div class="row ${loc.id === map ? 'ready' : loc.locked ? 'off' : ''}">${ic(loc.ic, 'big')}<div><b>${loc.n}</b><small>${loc.sub}</small></div>${loc.id === map ? '<span class="done">Đang đứng tại đây</span>' : `<button data-a="wmapGo:${loc.id}" ${loc.locked ? 'disabled' : ''}>${loc.locked ? 'Chưa mở' : 'Đi tới'}</button>`}</div>`).join('')}
      </div>
      <p class="note">Trang bị: <b>${hatOn ? 'Đang đội Nón lá (+10% tốc độ ngoài trời)' : 'Chưa đội Nón lá'}</b>${teaT > 0 ? ` · <b>Trà đá mát (${teaT}s)</b>` : ''} · Thưởng Cờ/Dân gian hôm nay: <b>${Math.min(3, wonToday)}/3</b>.</p>`, 'tall');
    this._renderWorldMap(0);
    this._startWorldMapLoop();
  },
  dinhshop() {
    const p = S.pouch || {}, hatHas = S.decor.includes('nonla'), hatOn = S.eq && S.eq.hat === 'nonla';
    const dLamp = DECOR.den_nonla, lampHas = S.decor.includes('den_nonla'), lampLvOk = S.lv >= dLamp.lv;
    this.show(`<h2>${ic('tohe')} Chợ Phiên Cổng Đình <small>Gánh Hàng Bà Tám</small></h2>
      <p class="note">Họp rộn ràng nhất từ <b>14:00 – 22:00</b> trước Cổng Đình. Ghé Xe Đạp Hoa Tươi ngay bên cạnh để chụp ảnh kỷ niệm miễn phí!</p>
      <div class="list">
        ${Object.keys(DINH_SHOP).map(k => {
          const it = DINH_SHOP[k], cnt = p[k] || 0;
          let right = `<button data-a="dbuy:${k}" ${S.coins >= it.c ? '' : 'disabled'}>Mua<em>${ic('coin')}${it.c}</em></button>`;
          if (k === 'trada') right = `<button data-a="dbuy:trada" ${S.coins >= it.c ? '' : 'disabled'}>Uống ngay<em>${ic('coin')}${it.c}</em></button>`;
          else if (k === 'nonla') right = hatHas
            ? `<button class="${hatOn ? 'eq-on' : ''}" data-a="dbuy:nonla">${hatOn ? 'Đang đội ✓' : 'Đội Nón lá'}</button>`
            : `<button data-a="dbuy:nonla" ${S.coins >= it.c ? '' : 'disabled'}>Mua đội<em>${ic('coin')}${it.c}</em></button>`;
          return `<div class="row ${k === 'nonla' && hatHas ? 'ready' : ''}">${ic(it.ic, 'big')}<div><b>${it.n}</b>${it.act === 'pouch' ? ` <span class="reg-tag">Túi: ${cnt}</span>` : ''}<small>${it.d}</small></div>${right}</div>`;
        }).join('')}
        <div class="row ${lampHas ? 'ready' : lampLvOk ? '' : 'off'}"><img class="dc" src="${once('duden_nonla', () => deco('den_nonla').toDataURL())}" alt=""><div><b>${dLamp.n}</b> <span class="reg-tag">+${dLamp.pt} Trang trí</span><small>${dLamp.d} (Treo tại Quán, sáng rực từ 16:40)</small></div>${lampHas ? '<span class="done">Đã treo tại Quán</span>' : lampLvOk ? `<button data-a="dbuydecor:den_nonla" ${S.coins >= dLamp.c ? '' : 'disabled'}>Mua treo<em>${ic('coin')}${dLamp.c}</em></button>` : `<span class="lock-tag">Mở ở Lv.${dLamp.lv}</span>`}</div>
      </div>`, 'tall');
  },
  photobooth(flt = this.sel.pflt || 'day') {
    this.sel.pflt = flt;
    const photos = (S.dinh && S.dinh.photos) || 0, gotRep = S.dinh && S.dinh.photoDay === S.day;
    const hatOn = S.eq && S.eq.hat === 'nonla';
    const filters = [['day', 'Nắng sáng Đình cổ'], ['dusk', 'Chiều vàng rơm phơi'], ['night', 'Đêm đèn nón lá']];
    this.show(`<h2>${ic('xehoa')} Chụp Ảnh Kỷ Niệm Bên Xe Hoa</h2>
      <p class="note">Xe Đạp Hoa Tươi bên Cổng Đình là điểm check-in lưu giữ kỷ niệm (đã chụp <b>${photos}</b> tấm · ${gotRep ? 'Đã nhận +1 đ Uy tín hôm nay' : 'Chụp hôm nay tặng +1 đ Uy tín'}).${hatOn ? ' Phong đang đội <b>Nón lá</b> cực hợp khung hình!' : ''}</p>
      <div class="seg fl">${filters.map(([id, n]) => `<button data-a="pfilter:${id}" aria-pressed="${flt === id}">${n}</button>`).join('')}</div>
      <div class="chess-wrap">
        <div class="photo-card ${this._flashPhoto ? 'flash' : ''}">
          <canvas id="photoCv" width="360" height="232" aria-label="Ảnh kỷ niệm Xe Hoa Đình Làng"></canvas>
          <div class="photo-cap"><span>Đình Làng · Ngày ${S.day}</span><span>Quán Nhà Phong</span></div>
        </div>
        <div class="btns">
          <button class="first" data-a="psnap">Chụp ảnh kỷ niệm!</button>
          <button data-a="psave">Tải ảnh (.png)</button>
        </div>
      </div>`, 'tall');
    this._flashPhoto = false;
    this._renderPhotoCanvas(flt);
  },
  _renderPhotoCanvas(flt) {
    const cvP = $('#photoCv'); if (!cvP) return;
    const ctx = cvP.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const bg = bgDinh(S);
    // Cắt cận cảnh Xe Hoa + Cây Đa + góc mái Tam Quan (tỉ lệ 2× HD gốc)
    ctx.drawImage(bg, 150, 44, 480, 310, 0, 0, 360, 232);
    // Vẽ Phong đứng tạo dáng tươi tắn ngay bên cạnh Xe Hoa (trên nền đã crop: x ~ 202, y ~ 196)
    const pSpr = charSprite(suitId('phong'), 'd', 6);
    ctx.drawImage(pSpr, 178, 134, 48, 68);
    // Áp hiệu ứng buổi & ánh đèn
    if (flt === 'dusk') {
      ctx.fillStyle = 'rgba(255, 148, 56, 0.24)'; ctx.fillRect(0, 0, 360, 232);
      ctx.fillStyle = 'rgba(255, 224, 140, 0.16)';
      ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(130, 0); ctx.lineTo(250, 232); ctx.lineTo(90, 232); ctx.fill();
    } else if (flt === 'night') {
      ctx.fillStyle = 'rgba(34, 38, 86, 0.48)'; ctx.fillRect(0, 0, 360, 232);
      for (const [lx, ly, lr] of [[56, 98, 42], [116, 136, 48], [260, 56, 54], [322, 118, 40]]) {
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, lr);
        g.addColorStop(0, 'rgba(255, 218, 110, 0.65)'); g.addColorStop(1, 'rgba(255, 180, 70, 0)');
        ctx.fillStyle = g; ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      }
    }
    // Hoa rơi nhẹ quanh khung hình
    ctx.fillStyle = flt === 'night' ? '#FFE888' : '#FFC4D4';
    for (const [fx, fy] of [[68, 46], [124, 82], [164, 58], [250, 94], [290, 142], [92, 170]]) ctx.fillRect(fx, fy, 4, 4);
  },
  _cuLoiFallback: {
    start: ['Lâu rồi không ai chịu ngồi đánh cờ với lão. Con đi trước đi!', 'Rót chén trà đá cho mát rồi khai cuộc nhé, Phong!', 'Ngồi xuống chiếu cờ sân đình nào, xem hôm nay tay cờ con tiến bộ chưa!'],
    playerMove: ['Nước này coi bộ cũng kín kẽ đấy chứ.', 'Ừm… đi thế này là đang tính đường dài phải không?', 'Chà, lão phải mở mắt cho kỹ rồi đây.'],
    playerCap: ['Ái chà! Mất một quân của lão rồi!', 'Nhanh tay đấy! Con chớp thời cơ tốt lắm.', 'Hơi chủ quan rồi… lão phải cẩn thận hơn mới được.'],
    playerCheck: ['Ối giời, chiếu Tướng à! Gắt thế nhỉ!', 'Khá lắm! Đang dồn lão vào thế bí đây.', 'Khoan đã, để lão xem còn đường lui nào không…'],
    aiMove: ['Tới lượt con rồi đấy, cứ thong thả mà tính.', 'Lão đi quân này giữ thế trước đã.', 'Cờ cũng như nấu ăn, vội quá dễ khê lắm con ạ.'],
    aiCap: ['Hehe, cho lão xin quân này nhé!', 'Chút sơ hở thôi là lão chộp liền đấy.', 'Đừng buồn, gỡ lại được ngay ấy mà!'],
    aiCheck: ['Chiếu nhé! Để xem con đỡ nước này thế nào.', 'Coi chừng mặt Tướng đấy, đừng mải tấn công quá!', 'Lão nhắc nhẹ thôi: vua đang gặp nguy rồi kia!'],
    win: ['Hay quá! Tuổi trẻ tài cao, lão phục con thật đấy!', 'Chiếu bí đẹp mắt lắm! Xứng đáng chủ quán giỏi nhất làng.', 'Thắng lão rồi nhé, hôm nay làm thêm ván nữa không?'],
    lose: ['Haha, gừng càng già càng cay mà! Làm lại ván mới đi con.', 'Còn chút nữa là con thắng rồi đấy. Lão mời ván phục thù!', 'Thua keo này ta bày keo khác, cứ rèn thêm vài nước là quen tay ngay.'],
    draw: ['Bất phân thắng bại! Hòa cờ là đẹp nhất trên đời.', 'Hai chú cháu mình cân sức quá nhỉ!', 'Ván này khéo thật, chẳng ai chịu nhường ai.'],
    hint: ['Lão mách nước này nhé, thử ngắm kỹ xem sao!', 'Nếu là lão ở thế này, lão sẽ đi nước đó đấy.', 'Mượn mắt lão nhìn thử một nhịp nhé con.'],
    undo: ['Ừ thì đi lại, chơi vui là chính chứ có thi đấu đâu!', 'Hoãn binh à? Thoải mái đi, lão chờ.', 'Sửa nước mới rồi tính kỹ hơn nhé con.'],
    pass: ['Bỏ lượt rồi à? Vậy để lão xem đất đã kín chưa.', 'Chậm mà chắc, cờ vây phải biết khi nào dừng.']
  },
  _cuLoiSay(ev = 'start', custom = '') {
    const bank = (typeof DIALOGUE_BANK !== 'undefined' && DIALOGUE_BANK && DIALOGUE_BANK.cuLoi) ? DIALOGUE_BANK.cuLoi : null;
    const bankKeyMap = {
      start: 'open',
      playerMove: 'playerGood',
      playerCap: 'capture',
      playerCheck: 'check',
      aiMove: 'playerGood',
      aiCap: 'playerBlunder',
      aiCheck: 'check',
      win: 'win',
      lose: 'lose',
      draw: 'draw',
      hint: 'hint',
      undo: 'open',
      pass: 'playerGood'
    };
    const bKey = bankKeyMap[ev] || ev;
    const pool = (bank && Array.isArray(bank[bKey]) && bank[bKey].length)
      ? bank[bKey]
      : (this._cuLoiFallback[ev] || this._cuLoiFallback.start);
    const txt = custom || pool[(Math.random() * pool.length) | 0];
    const exMap = { win: 'happy', lose: 'smile', playerCap: 'sad', playerCheck: 'sad', aiCap: 'happy', aiCheck: 'happy', hint: 'talk', undo: 'closed', draw: 'smile', start: 'smile' };
    this._cuLoiMood = { txt, ex: exMap[ev] || 'talk', ev };
    return this._cuLoiMood;
  },
  _dinhSay(key, fallback) {
    const bank = (typeof DIALOGUE_BANK !== 'undefined' && DIALOGUE_BANK && DIALOGUE_BANK.dinh) ? DIALOGUE_BANK.dinh : null;
    const pool = (bank && Array.isArray(bank[key]) && bank[key].length) ? bank[key] : null;
    return pool ? pool[(Math.random() * pool.length) | 0] : fallback;
  },
  _chessFx: null,
  _triggerChessFx(kind) {
    this._chessFx = { kind, at: performance.now() };
  },
  _soloState(tab) {
    this._solo = this._solo || {};
    if (!this._solo[tab]) {
      if (tab === 'tuong') this._solo[tab] = XQ.newGame();
      else if (tab === 'vua') this._solo[tab] = CHESS.newGame();
      else this._solo[tab] = GO9.newGame();
    }
    return this._solo[tab];
  },
  _capTrayHtml(tab, mine, opp) {
    if (tab === 'vay') return '';
    const chip = (p, cls) => tab === 'tuong'
      ? `<span class="cap-chip ${p[0]} ${cls}">${XQ.LABEL[p[1]][0]}</span>`
      : `<span class="cap-chip cv ${p[0]} ${cls}">${CHESS.GLYPH[p]}</span>`;
    const valOf = list => list.reduce((a, p) => a + (tab === 'tuong' ? (XQ.VAL[p[1]] || 0) : (CHESS.VAL[p[1]] || 0)), 0);
    const diff = valOf(mine) - valOf(opp);
    const advMine = diff > 0 ? `<em class="cap-adv">+${tab === 'tuong' ? diff : Math.round(diff / 100)}</em>` : '';
    const advOpp = diff < 0 ? `<em class="cap-adv">+${tab === 'tuong' ? -diff : Math.round(-diff / 100)}</em>` : '';
    return `<div class="cap-trays">
      <div class="cap-tray"><span>Cụ Lợi ăn (${opp.length})${advOpp}:</span><div class="cap-list">${opp.length ? opp.map(p => chip(p, 'opp')).join('') : '<small>Chưa có</small>'}</div></div>
      <div class="cap-tray"><span>Bạn ăn (${mine.length})${advMine}:</span><div class="cap-list">${mine.length ? mine.map(p => chip(p, 'mine')).join('') : '<small>Chưa có</small>'}</div></div>
    </div>`;
  },
  chieuco(tab = this.sel.ctab || 'tuong') {
    this.sel.ctab = tab;
    const st = this._soloState(tab), modeInfo = (typeof CHESS_MODES !== 'undefined' && CHESS_MODES[tab]) ? CHESS_MODES[tab] : { n: tab, d: '' };
    const won = S.dinh ? (S.dinh.gamesWonToday || 0) : 0;
    const diff = this.sel.cdiff || 'easy';
    const hint = this._chessHint && this._chessHint.tab === tab ? this._chessHint : null;
    const mood = this._cuLoiMood || this._cuLoiSay('start');
    const fxActive = this._chessFx && (performance.now() - this._chessFx.at < 750) ? this._chessFx.kind : '';
    const tabs = `<div class="seg fl">
      <button data-a="ctab:tuong" aria-pressed="${tab === 'tuong'}">Cờ Tướng (9×10)</button>
      <button data-a="ctab:vua" aria-pressed="${tab === 'vua'}">Cờ Vua (8×8)</button>
      <button data-a="ctab:vay" aria-pressed="${tab === 'vay'}">Cờ Vây (9×9)</button>
    </div>`;
    const diffBar = `<div class="chess-top-bar">
      <div class="seg mini-seg">
        <button data-a="chieucoDiff:easy" aria-pressed="${diff === 'easy'}">Thư thả</button>
        <button data-a="chieucoDiff:hard" aria-pressed="${diff === 'hard'}">Chắc tay</button>
      </div>
      <button class="hint-btn" data-a="chieucoHint" ${st.over || this._aiBusy ? 'disabled' : ''}>Gợi ý nước</button>
    </div>`;
    const cuLoiHtml = `<div class="culoi-box">
      <img class="culoi-face ${this._aiBusy ? 'think' : fxActive ? 'react' : ''}" src="${once('bu_culoi_' + mood.ex, () => bust('culoi', 1.05, mood.ex).toDataURL())}" alt="Cụ Lợi">
      <div class="culoi-bubble"><b>Cụ Lợi</b><p>${mood.txt}</p></div>
    </div>`;
    let boardHtml = '', statusExtra = '';
    if (tab === 'tuong') {
      const sel = typeof this.sel.xq === 'number' ? this.sel.xq : -1;
      const leg = sel >= 0 && st.turn === 'r' && !st.over ? XQ.legalFor(st.b, sel) : [];
      const chkSide = XQ.inCheck(st.b, st.turn) ? st.turn : '';
      const svgLines = (() => {
        const lines = [];
        for (let y = 0; y < 10; y++) lines.push(`<line x1="50" y1="${50 + y * 100}" x2="850" y2="${50 + y * 100}"/>`);
        for (let x = 0; x < 9; x++) {
          if (x === 0 || x === 8) lines.push(`<line x1="${50 + x * 100}" y1="50" x2="${50 + x * 100}" y2="950"/>`);
          else {
            lines.push(`<line x1="${50 + x * 100}" y1="50" x2="${50 + x * 100}" y2="450"/>`);
            lines.push(`<line x1="${50 + x * 100}" y1="550" x2="${50 + x * 100}" y2="950"/>`);
          }
        }
        lines.push(`<line x1="350" y1="50" x2="550" y2="250"/><line x1="550" y1="50" x2="350" y2="250"/>`);
        lines.push(`<line x1="350" y1="750" x2="550" y2="950"/><line x1="550" y1="750" x2="350" y2="950"/>`);
        // Điểm đánh dấu Pháo & Tốt
        const marks = [[1, 2], [7, 2], [0, 3], [2, 3], [4, 3], [6, 3], [8, 3], [1, 7], [7, 7], [0, 6], [2, 6], [4, 6], [6, 6], [8, 6]];
        for (const [mx, my] of marks) {
          const cx = 50 + mx * 100, cy = 50 + my * 100, d = 14, g = 7;
          if (mx > 0) {
            lines.push(`<path class="xq-mark" d="M${cx - g - d} ${cy - g}h${d}v-${d}M${cx - g - d} ${cy + g}h${d}v${d}"/>`);
          }
          if (mx < 8) {
            lines.push(`<path class="xq-mark" d="M${cx + g} ${cy - g - d}v${d}h${d}M${cx + g} ${cy + g + d}v-${d}h${d}"/>`);
          }
        }
        return `<svg class="xq-svg" viewBox="0 0 900 1000" aria-hidden="true"><rect x="46" y="454" width="808" height="92" class="xq-river"/>${lines.join('')}<text x="235" y="514">Sở Hà</text><text x="665" y="514">Hán Giới</text></svg>`;
      })();
      const cells = [];
      for (let i = 0; i < 90; i++) {
        const pc = st.b[i], isSel = i === sel, isLeg = leg.includes(i), isCap = isLeg && !!pc;
        const isLastF = st.last && st.last[0] === i, isLastT = st.last && st.last[1] === i;
        const isHintF = hint && hint.from === i, isHintT = hint && hint.to === i;
        const isChk = chkSide && pc === chkSide + 'K';
        const cls = ['xq-pt', isSel ? 'sel' : '', isLeg ? 'leg' : '', isCap ? 'cap-tgt' : '', isLastF ? 'last-from' : '', isLastT ? 'last-to' : '', isHintF ? 'hint-from' : '', isHintT ? 'hint-to' : '', isChk ? 'chk' : ''].filter(Boolean).join(' ');
        const sub = pc && XQ.SUB ? XQ.SUB[pc] : '';
        const pcHtml = pc ? `<span class="pc ${pc[0] === 'r' ? 'r' : 'b'}"><span class="pc-han">${sub}</span><b>${XQ.LABEL[pc[1]]}</b></span>` : '';
        cells.push(`<button class="${cls}" data-a="ccell:${i}" aria-label="${pc ? XQ.LABEL[pc[1]] : 'Giao điểm'}">${pcHtml}${isLeg ? (isCap ? '<span class="cap-ring"></span>' : '<span class="move-dot"></span>') : ''}</button>`);
      }
      boardHtml = `<div class="xq-board ${fxActive ? 'fx-' + fxActive : ''}">${svgLines}<div class="xq-grid">${cells.join('')}</div></div>`;
      statusExtra = this._capTrayHtml('tuong', st.capR, st.capB);
    } else if (tab === 'vua') {
      const sel = typeof this.sel.cv === 'number' ? this.sel.cv : -1;
      const leg = sel >= 0 && st.turn === 'w' && !st.over ? CHESS.legalFor(st, sel) : [];
      const chkSide = CHESS.inCheck(st.b, st.turn) ? st.turn : '';
      const files = 'abcdefgh';
      const cells = [];
      for (let i = 0; i < 64; i++) {
        const x = i % 8, y = (i / 8) | 0, dark = ((x + y) & 1), pc = st.b[i];
        const isSel = i === sel, isLeg = leg.includes(i), isCap = isLeg && (!!pc || (i === st.ep && sel >= 0 && st.b[sel] && st.b[sel][1] === 'P'));
        const isLastF = st.last && st.last[0] === i, isLastT = st.last && st.last[1] === i;
        const isHintF = hint && hint.from === i, isHintT = hint && hint.to === i;
        const isChk = chkSide && pc === chkSide + 'K';
        const coord = `${y === 7 ? `<em class="cv-f">${files[x]}</em>` : ''}${x === 0 ? `<em class="cv-r">${8 - y}</em>` : ''}`;
        const pcHtml = pc ? `<span class="pc ${pc[0] === 'w' ? 'w' : 'bk'}">${CHESS.GLYPH[pc]}</span>` : '';
        cells.push(`<button class="cv-cell ${dark ? 'dark' : ''} ${isSel ? 'sel' : ''} ${isLastF ? 'last-from' : ''} ${isLastT ? 'last-to' : ''} ${isHintF ? 'hint-from' : ''} ${isHintT ? 'hint-to' : ''} ${isChk ? 'chk' : ''}" data-a="ccell:${i}">${coord}${pcHtml}${isLeg ? (isCap ? '<span class="cap-ring"></span>' : '<span class="move-dot"></span>') : ''}</button>`);
      }
      boardHtml = `<div class="chess-grid cv-board ${fxActive ? 'fx-' + fxActive : ''}">${cells.join('')}</div>`;
      statusExtra = this._capTrayHtml('vua', st.capW, st.capB) + `<p class="note">Tốt lên cuối bàn tự phong Hậu · Hỗ trợ nhập thành &amp; bắt tốt qua đường</p>`;
    } else {
      const lines = [];
      for (let k = 0; k < 9; k++) {
        lines.push(`<line x1="50" y1="${50 + k * 100}" x2="850" y2="${50 + k * 100}"/>`);
        lines.push(`<line x1="${50 + k * 100}" y1="50" x2="${50 + k * 100}" y2="850"/>`);
      }
      const stars = GO9.STARS.map(s => `<circle cx="${50 + (s % 9) * 100}" cy="${50 + ((s / 9) | 0) * 100}" r="12" fill="#3B2014"/>`).join('');
      const cells = [];
      for (let i = 0; i < 81; i++) {
        const s = st.b[i], isLast = st.last === i, isHint = hint && hint.idx === i;
        cells.push(`<button class="go9-pt ${isLast ? 'last-to' : ''} ${isHint ? 'hint-to' : ''}" data-a="ccell:${i}" aria-label="Điểm ${(i % 9) + 1},${((i / 9) | 0) + 1}">${s ? `<span class="go-stone ${s}"></span>` : (isHint ? '<span class="hint-dot"></span>' : '')}</button>`);
      }
      boardHtml = `<div class="go9-board ${fxActive ? 'fx-' + fxActive : ''}"><svg class="go9-svg" viewBox="0 0 900 900" aria-hidden="true">${lines.join('')}${stars}</svg><div class="go9-grid">${cells.join('')}</div></div>`;
      statusExtra = `<div class="cap-trays">
        <div class="cap-tray"><span>Quân Đen bắt:</span><b class="go-cnt">${st.capB}</b></div>
        <div class="cap-tray"><span>Cụ Lợi (Trắng) bắt:</span><b class="go-cnt">${st.capW}</b></div>
        <div class="cap-tray"><span>Komi cho Trắng:</span><b class="go-cnt">+5.5</b></div>
      </div>`;
    }
    this.show(`<h2>${ic('chess')} Chiếu Cờ Đình Làng · ${modeInfo.n} <small>(${Math.min(3, won)}/3 thưởng hôm nay)</small></h2>
      ${tabs}
      ${diffBar}
      <div class="chess-wrap">
        ${cuLoiHtml}
        <div class="chess-msg ${st.inChk ? 'is-chk' : st.over === 'win' ? 'is-win' : ''}">${st.msg}</div>
        ${boardHtml}
        ${statusExtra}
        <div class="btns">
          <button data-a="cundo" ${!st.hist.length || this._aiBusy ? 'disabled' : ''}>Đi lại</button>
          ${tab === 'vay' && !st.over ? `<button data-a="cpass" ${st.turn !== 'B' || this._aiBusy ? 'disabled' : ''}>Bỏ lượt (Pass)</button><button data-a="cscore" ${this._aiBusy ? 'disabled' : ''}>Chấm điểm</button>` : ''}
          <button class="${st.over ? 'first' : ''}" data-a="creset">Ván mới</button>
        </div>
      </div>`, 'tall');
  },
  _initOaq() {
    this._oaq = {
      b: [10, 5, 5, 5, 5, 5, 10, 5, 5, 5, 5, 5],
      my: 0, ai: 0, pick: null, done: false,
      hl: -1, hand: 0, badge: null, lastTurn: '',
      log: 'Chọn 1 trong 5 ô hàng dưới của bạn rồi chọn hướng rải quân!'
    };
    return this._oaq;
  },
  _oaqTrace(b0, start, dir) {
    const b = b0.slice(), steps = [];
    let idx = start, gain = 0, quanHit = 0, guard = 0;
    let hand = b[idx]; b[idx] = 0;
    steps.push({ b: b.slice(), hl: idx, hand, badge: null });
    while (guard++ < 80) {
      while (hand > 0) {
        idx = (idx + dir + 12) % 12;
        b[idx]++; hand--;
        steps.push({ b: b.slice(), hl: idx, hand, badge: null });
      }
      const nxt = (idx + dir + 12) % 12;
      if (nxt !== 0 && nxt !== 6 && b[nxt] > 0) {
        hand = b[nxt]; b[nxt] = 0; idx = nxt;
        steps.push({ b: b.slice(), hl: idx, hand, badge: { i: idx, txt: 'Bốc tiếp!' } });
        continue;
      }
      let emptyIdx = nxt;
      while (b[emptyIdx] === 0) {
        const cap = (emptyIdx + dir + 12) % 12;
        if (b[cap] > 0) {
          const v = b[cap];
          const isQ = (cap === 0 || cap === 6);
          if (isQ) quanHit++;
          gain += v; b[cap] = 0;
          steps.push({ b: b.slice(), hl: cap, hand: 0, badge: { i: cap, txt: isQ ? `+${v} QUAN!` : `+${v} dân!`, cap: 1 } });
          emptyIdx = (cap + dir + 12) % 12;
        } else break;
      }
      break;
    }
    return { b, gain, quanHit, steps };
  },
  _oaqRun(b, start, dir) {
    const tr = this._oaqTrace(b, start, dir);
    for (let i = 0; i < 12; i++) b[i] = tr.b[i];
    return tr.gain;
  },
  _oaqCheckReseed(b, pts, indices) {
    if (indices.some(i => b[i] > 0)) return pts;
    if (pts < 5) return -1;
    indices.forEach(i => b[i] = 1);
    return pts - 5;
  },
  _oaqPebbles(cnt, isQuan = false) {
    if (cnt <= 0) return '<span class="oaq-empty">0</span>';
    const pieces = [];
    if (isQuan) {
      if (cnt >= 5) pieces.push('<span class="oaq-bigstone"></span>');
      const small = Math.min(cnt >= 5 ? cnt - 5 : cnt, 8);
      for (let k = 0; k < small; k++) pieces.push(`<span class="oaq-pebble p${k % 4}"></span>`);
    } else {
      const show = Math.min(cnt, 9);
      for (let k = 0; k < show; k++) pieces.push(`<span class="oaq-pebble p${k % 4}"></span>`);
    }
    return `<div class="oaq-peb-wrap ${isQuan ? 'quan' : ''}">${pieces.join('')}</div><em class="oaq-num">${cnt}</em>`;
  },
  _playOaqSteps(steps, onDone) {
    this._oaqTimers = this._oaqTimers || [];
    for (const id of this._oaqTimers) clearTimeout(id);
    this._oaqTimers = [];
    const st = this._oaq; if (!st) { onDone(); return; }
    this._oaqBusy = true;
    const stepMs = steps.length > 18 ? 78 : steps.length > 10 ? 110 : 145;
    steps.forEach((sp, k) => {
      const tid = setTimeout(() => {
        if (this.cur !== 'dangian' || this.sel.dgtab !== 'oaq' || !this._oaq) { this._oaqBusy = false; return; }
        st.b = sp.b.slice();
        st.hl = sp.hl;
        st.hand = sp.hand;
        st.badge = sp.badge;
        if (sp.badge && sp.badge.cap) Snd.sfx('coin');
        else Snd.sfx('click');
        this.dangian('oaq');
      }, k * stepMs);
      this._oaqTimers.push(tid);
    });
    const endId = setTimeout(() => {
      this._oaqBusy = false;
      if (this._oaq) { this._oaq.hl = -1; this._oaq.hand = 0; this._oaq.badge = null; }
      onDone();
    }, steps.length * stepMs + 80);
    this._oaqTimers.push(endId);
  },
  _initNieu() {
    this._nieu = {
      pos: 50, ang: 0, phase: 0.4, speed: 1.55,
      potAlive: true, respawnT: 0,
      hits: 0, tries: 5, combo: 0, maxCombo: 0, done: false,
      swingT: 0, shakeT: 0, flashT: 0, cheerT: 0, lastHitTxt: '',
      shards: [], coins: [], pops: [],
      msg: 'Chờ niêu đung đưa vào chính giữa rồi bấm Vung gậy (hoặc phím Space)! Trúng 2/5 lượt là thắng.'
    };
    return this._nieu;
  },
  _spawnNieuBreak(st, px, py, perfect) {
    st.shards = []; st.coins = [];
    const shardCols = ['#B85B32', '#9A4322', '#D87C4A', '#6E2E18'];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2, sp = 75 + Math.random() * 145;
      st.shards.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, sz: 4 + Math.random() * 6, col: shardCols[i % shardCols.length], life: 1 });
    }
    const coinN = perfect ? 10 : 6;
    for (let i = 0; i < coinN; i++) {
      const a = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7, sp = 65 + Math.random() * 110;
      st.coins.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, life: 1, col: i % 3 === 0 ? '#FF8095' : '#FFE066' });
    }
    st.pops.push({ x: px, y: py - 12, txt: st.combo >= 2 ? `CHOANG! COMBO ×${st.combo}` : (perfect ? 'CHÍNH TÂM!' : 'CHOANG! VỠ RỒI!'), col: st.combo >= 2 ? '#FFE066' : '#FFF6E4', life: 1.1 });
  },
  _renderNieuCanvas(st, t) {
    const cvN = $('#nieuCanvas'); if (!cvN) return;
    const ctx = cvN.getContext('2d');
    const W_ = cvN.width, H_ = cvN.height;
    ctx.save();
    if (st.shakeT > 0) {
      const mag = st.shakeT * 10;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Nền sân đình ngày hội
    const sky = ctx.createLinearGradient(0, 0, 0, 125);
    sky.addColorStop(0, '#8AD0E6'); sky.addColorStop(1, '#FCE7BE');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W_, 126);
    // Mái đình phía xa
    ctx.fillStyle = '#8F2D22'; ctx.fillRect(0, 48, 84, 18); ctx.fillRect(W_ - 84, 48, 84, 18);
    ctx.fillStyle = '#4B2A1B'; ctx.fillRect(0, 64, 84, 62); ctx.fillRect(W_ - 84, 64, 84, 62);
    // Sân gạch đỏ
    ctx.fillStyle = '#C48150'; ctx.fillRect(0, 126, W_, H_ - 126);
    ctx.fillStyle = '#A8673C';
    for (let y = 128; y < H_; y += 14) ctx.fillRect(0, y, W_, 2);
    // Dây cờ hội tam giác
    const flagCols = ['#E04338', '#F4C542', '#3B9C58', '#E04338', '#FFE066'];
    ctx.strokeStyle = '#4A2C1D'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(W_ / 2, 30, W_, 14); ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const fx = 22 + i * 41, fy = 17 + Math.sin(i / 10 * Math.PI) * 9;
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx + 10, fy); ctx.lineTo(fx, fy + 16); ctx.closePath(); ctx.fill();
    }

    // Dây thừng treo niêu
    ctx.strokeStyle = '#5C3A21'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, 38); ctx.lineTo(W_ - 28, 38); ctx.stroke();
    ctx.fillStyle = '#6B3F22'; ctx.fillRect(22, 34, 10, 96); ctx.fillRect(W_ - 32, 34, 10, 96);

    // Vùng ngắm vàng ở giữa sân
    const zoneW = 104;
    ctx.fillStyle = 'rgba(244,197,66,0.22)'; ctx.fillRect(W_ / 2 - zoneW / 2, 40, zoneW, 86);
    ctx.strokeStyle = '#E09A12'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.strokeRect(W_ / 2 - zoneW / 2, 40, zoneW, 86); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,235,140,0.45)'; ctx.fillRect(W_ / 2 - 2, 40, 4, 86);

    // Vị trí niêu đất đung đưa
    const pivotX = W_ / 2 + Math.sin(st.phase) * 145;
    const potX = pivotX + Math.sin(st.ang) * 12;
    const potY = 92;
    st.pos = ((potX - 42) / (W_ - 84)) * 100;

    if (st.potAlive) {
      // Dây treo niêu
      ctx.strokeStyle = '#7A4F2B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pivotX, 38); ctx.lineTo(potX, potY - 14); ctx.stroke();
      // Bóng dưới đất
      ctx.fillStyle = 'rgba(45,27,20,0.22)';
      ctx.beginPath(); ctx.ellipse(potX, 146, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Thân niêu đất nung
      ctx.save();
      ctx.translate(potX, potY);
      ctx.rotate(st.ang * 0.5);
      const inZone = Math.abs(potX - W_ / 2) <= zoneW / 2;
      if (inZone) {
        ctx.fillStyle = 'rgba(255,232,120,0.45)';
        ctx.beginPath(); ctx.ellipse(0, 2, 27, 23, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#B8542D'; ctx.beginPath(); ctx.ellipse(0, 4, 21, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#923C1E'; ctx.beginPath(); ctx.ellipse(5, 7, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D97B4B'; ctx.beginPath(); ctx.ellipse(-7, -2, 6, 8, -0.4, 0, Math.PI * 2); ctx.fill();
      // Miệng niêu & viền dây đỏ
      ctx.fillStyle = '#6E2A14'; ctx.fillRect(-13, -15, 26, 7);
      ctx.fillStyle = '#C96838'; ctx.fillRect(-15, -17, 30, 5);
      ctx.fillStyle = '#E04338'; ctx.fillRect(-19, -2, 38, 3);
      ctx.restore();
    }

    // Phong bịt mắt đứng cầm gậy gỗ
    const fx = W_ / 2, fy = 156;
    const sw = st.swingT > 0 ? Math.sin((1 - st.swingT / 0.28) * Math.PI) : 0;
    ctx.fillStyle = 'rgba(34,22,17,0.32)'; ctx.beginPath(); ctx.ellipse(fx, fy + 16, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Chân & thân
    ctx.fillStyle = '#2F3E5C'; ctx.fillRect(fx - 10, fy - 4, 8, 18); ctx.fillRect(fx + 2, fy - 4, 8, 18);
    ctx.fillStyle = '#2F8F83'; ctx.fillRect(fx - 13, fy - 24, 26, 22);
    ctx.fillStyle = '#E9C46A'; ctx.fillRect(fx - 8, fy - 18, 16, 14);
    // Đầu & khăn bịt mắt đỏ
    ctx.fillStyle = '#FFD3A6'; ctx.beginPath(); ctx.arc(fx, fy - 33, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33211F'; ctx.fillRect(fx - 12, fy - 45, 24, 9);
    ctx.fillStyle = '#D63A2B'; ctx.fillRect(fx - 13, fy - 35, 26, 6);
    ctx.fillRect(fx + 11, fy - 32, 9, 3); ctx.fillRect(fx + 12, fy - 28, 7, 3);
    // Gậy gỗ vung lên
    ctx.save();
    ctx.translate(fx + 10, fy - 16);
    ctx.rotate(-0.85 - sw * 1.45);
    ctx.fillStyle = '#7A4A24'; ctx.fillRect(-3, -46, 6, 48);
    ctx.fillStyle = '#C99658'; ctx.fillRect(-2, -46, 2, 48);
    if (sw > 0.25) {
      ctx.strokeStyle = `rgba(255,244,180,${(sw * 0.85).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 44, -1.9, -1.1); ctx.stroke();
    }
    ctx.restore();

    // Dân làng đứng xem cổ vũ hai bên
    const crowd = [[42, '#D9574A'], [76, '#4E7A4A'], [114, '#E8A838'], [346, '#8E5BB0'], [384, '#3B7EA8'], [418, '#C96A3A']];
    crowd.forEach(([cx, col], i) => {
      const hop = st.cheerT > 0 ? Math.abs(Math.sin(t * 16 + i)) * 9 : Math.sin(t * 3 + i) * 1.5;
      const cy = 166 - hop;
      ctx.fillStyle = col; ctx.fillRect(cx - 7, cy - 16, 14, 18);
      ctx.fillStyle = '#FFD3A6'; ctx.beginPath(); ctx.arc(cx, cy - 22, 6, 0, Math.PI * 2); ctx.fill();
      if (st.cheerT > 0) {
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 6, cy - 12); ctx.lineTo(cx - 12, cy - 28); ctx.moveTo(cx + 6, cy - 12); ctx.lineTo(cx + 12, cy - 28); ctx.stroke();
      }
    });

    // Mảnh gốm & xu thưởng bay ra
    for (const sh of st.shards) {
      ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
      ctx.globalAlpha = Math.max(0, sh.life);
      ctx.fillStyle = sh.col; ctx.fillRect(-sh.sz / 2, -sh.sz / 3, sh.sz, sh.sz * 0.65);
      ctx.restore();
    }
    for (const cn of st.coins) {
      ctx.globalAlpha = Math.max(0, cn.life);
      ctx.fillStyle = cn.col; ctx.beginPath(); ctx.arc(cn.x, cn.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF9D0'; ctx.fillRect(cn.x - 1, cn.y - 2, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Lóe sáng va chạm & chữ pop
    if (st.flashT > 0) {
      ctx.fillStyle = `rgba(255,248,200,${(st.flashT * 0.6).toFixed(2)})`;
      ctx.fillRect(0, 0, W_, H_);
    }
    ctx.textAlign = 'center';
    for (const p of st.pops) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
      ctx.font = 'bold 20px VT323, monospace';
      ctx.fillStyle = '#221611'; ctx.fillText(p.txt, p.x + 2, p.y + 2);
      ctx.fillStyle = p.col; ctx.fillText(p.txt, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  },
  _startNieuLoop() {
    if (this._nieuRaf) { cancelAnimationFrame(this._nieuRaf); this._nieuRaf = null; }
    let last = performance.now();
    const step = now => {
      if (this.cur !== 'dangian' || this.sel.dgtab !== 'nieu' || !this._nieu) { this._nieuRaf = null; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const st = this._nieu;
      if (!st.done && st.potAlive) {
        const spd = st.speed + st.combo * 0.45 + st.hits * 0.25;
        st.phase += spd * dt;
        st.ang = Math.cos(st.phase) * 0.34;
      } else if (!st.done && !st.potAlive) {
        st.respawnT -= dt;
        if (st.respawnT <= 0) { st.potAlive = true; st.phase = Math.random() < 0.5 ? 0.2 : Math.PI - 0.2; }
      }
      if (st.swingT > 0) st.swingT = Math.max(0, st.swingT - dt);
      if (st.shakeT > 0) st.shakeT = Math.max(0, st.shakeT - dt);
      if (st.flashT > 0) st.flashT = Math.max(0, st.flashT - dt);
      if (st.cheerT > 0) st.cheerT = Math.max(0, st.cheerT - dt);
      st.shards = st.shards.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 380 * dt; s.rot += s.vr * dt; s.life -= dt * 1.15; return s.life > 0; });
      st.coins = st.coins.filter(c => { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 260 * dt; c.life -= dt * 1.05; return c.life > 0; });
      st.pops = st.pops.filter(p => { p.y -= 28 * dt; p.life -= dt * 0.9; return p.life > 0; });
      this._renderNieuCanvas(st, now / 1000);
      const curEl = $('#nieuCur');
      if (curEl) curEl.style.left = `calc(${clamp(st.pos, 2, 98).toFixed(1)}% - 3px)`;
      if (st.done && !st.shards.length && !st.coins.length && !st.pops.length && st.cheerT <= 0 && st.swingT <= 0) {
        this._nieuRaf = null; return;
      }
      this._nieuRaf = requestAnimationFrame(step);
    };
    this._nieuRaf = requestAnimationFrame(step);
  },
  dangian(tab = this.sel.dgtab || 'oaq') {
    this.sel.dgtab = tab;
    if (this._nieuRaf && tab !== 'nieu') { cancelAnimationFrame(this._nieuRaf); this._nieuRaf = null; }
    if (tab !== 'oaq' && this._oaqTimers && this._oaqTimers.length) {
      for (const id of this._oaqTimers) clearTimeout(id);
      this._oaqTimers = []; this._oaqBusy = false;
    }
    const won = S.dinh ? (S.dinh.gamesWonToday || 0) : 0;
    const tabs = `<div class="seg fl">
      <button data-a="dgtab:oaq" aria-pressed="${tab === 'oaq'}">Ô Ăn Quan</button>
      <button data-a="dgtab:nieu" aria-pressed="${tab === 'nieu'}">Đập Niêu Đất</button>
    </div>`;
    if (tab === 'nieu') {
      const st = this._nieu || this._initNieu();
      const bannerCls = st.done ? (st.hits >= 2 ? 'is-win' : 'is-lose') : '';
      this.show(`<h2>${ic('claypot')} Sân Trò Dân Gian <small>Đập Niêu Đất (${Math.min(3, won)}/3 thưởng hôm nay)</small></h2>
        ${tabs}
        <div class="chess-wrap">
          <div class="chess-msg ${bannerCls}">${st.msg}</div>
          <div class="nieu-stage">
            <canvas id="nieuCanvas" width="460" height="190" aria-label="Sân đình trò chơi Đập Niêu Đất"></canvas>
            ${st.combo >= 2 ? `<span class="nieu-combo">COMBO ×${st.combo}</span>` : ''}
          </div>
          <div class="nieu-bar"><div class="nieu-zone"></div><div class="nieu-mid"></div><div class="nieu-cur" id="nieuCur" style="left:calc(${clamp(st.pos, 2, 98).toFixed(1)}% - 3px)"></div></div>
          <div class="nieu-stats">
            <span>Trúng: <b>${st.hits}/2 niêu</b></span>
            <span>Còn: <b>${st.tries} lượt</b></span>
            <span>Chuỗi đẹp nhất: <b>×${st.maxCombo}</b></span>
          </div>
          <div class="btns">
            ${st.done ? `<button class="first" data-a="nieureset">Chơi ván mới</button>` : `<button class="first" data-a="nieuHit">Vung gậy Đập Niêu! (Space)</button><button data-a="nieureset">Đặt lại</button>`}
          </div>
        </div>`, 'tall');
      this._renderNieuCanvas(st, performance.now() / 1000);
      this._startNieuLoop();
      return;
    }
    const st = this._oaq || this._initOaq();
    const topPits = [11, 10, 9, 8, 7], botPits = [1, 2, 3, 4, 5];
    const total = Math.max(1, st.my + st.ai);
    const myPct = Math.round(st.my / total * 100);
    const badgeHtml = i => (st.badge && st.badge.i === i) ? `<span class="oaq-pop ${st.badge.cap ? 'cap' : ''}">${st.badge.txt}</span>` : '';
    const bannerCls = st.done ? (st.my > st.ai ? 'is-win' : st.my === st.ai ? '' : 'is-lose') : '';
    this.show(`<h2>${ic('chess')} Sân Trò Dân Gian <small>Ô Ăn Quan (${Math.min(3, won)}/3 thưởng hôm nay)</small></h2>
      ${tabs}
      <div class="chess-wrap">
        <div class="chess-msg ${bannerCls}">${st.log}</div>
        <div class="oaq-score-bar">
          <span class="lbl-ai">Cụ Lợi <b>${st.ai}</b></span>
          <div class="oaq-track"><i style="width:${st.my + st.ai === 0 ? 50 : myPct}%"></i></div>
          <span class="lbl-me"><b>${st.my}</b> Bạn</span>
        </div>
        ${st.hand > 0 ? `<div class="oaq-hand">Đang cầm trên tay: <b>${st.hand}</b> hạt sỏi…</div>` : ''}
        <div class="oaq-board">
          <div class="oaq-quan ${st.hl === 0 ? 'hl' : ''}" title="Ô Quan Trái">${this._oaqPebbles(st.b[0], true)}${badgeHtml(0)}</div>
          ${topPits.map(i => `<div class="oaq-pit ai ${st.hl === i ? 'hl' : ''}" title="Ô Cụ Lợi">${this._oaqPebbles(st.b[i], false)}${badgeHtml(i)}</div>`).join('')}
          <div class="oaq-quan ${st.hl === 6 ? 'hl' : ''}" title="Ô Quan Phải">${this._oaqPebbles(st.b[6], true)}${badgeHtml(6)}</div>
          ${botPits.map(i => `<button class="oaq-pit mine ${st.pick === i ? 'pick' : ''} ${st.hl === i ? 'hl' : ''}" data-a="oaqpick:${i}" ${st.done || this._oaqBusy || st.b[i] <= 0 ? 'disabled' : ''}>${this._oaqPebbles(st.b[i], false)}${badgeHtml(i)}</button>`).join('')}
        </div>
        <div class="btns">
          ${st.pick && !st.done && !this._oaqBusy ? `<button class="first" data-a="oaqdir:-1">↺ Rải sang Trái</button><button class="first" data-a="oaqdir:1">Rải sang Phải ↻</button>` : ''}
          <button data-a="oaqreset">Ván mới</button>
        </div>
      </div>`, 'tall');
  },
  caidat() {
    const tp = this._touchPref();
    const tpTxt = tp === 'on' ? 'Luôn bật' : tp === 'off' ? 'Tắt' : 'Tự động';
    const fsTxt = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    this.show(`<h2>Tạm nghỉ</h2><label class="set">Âm lượng <input type="range" id="vol" min="0" max="1" step=".05" value="${Snd.vol}"></label><label class="set"><input type="checkbox" id="vOn" ${Snd.voiceOn ? 'checked' : ''}> Âm thanh giọng thoại nhân vật</label><label class="set"><input type="checkbox" id="ttsOn" ${Snd.ttsOn ? 'checked' : ''}> Giọng đọc tiếng Việt miền Bắc (khi trình duyệt hỗ trợ)</label><p class="note">${Snd.voiceInfo()}</p><div class="set"><button data-a="vtest:me">Thử giọng Mẹ (Bắc)</button><button data-a="vtest:phong">Thử giọng Phong (Bắc)</button></div><div class="set"><button data-a="fullscreen">${fsTxt}</button><button data-a="touchToggle">Phím ảo di động: ${tpTxt}</button></div><p class="note">06:00–14:00 Mở quán · 14:00–22:00 Chợ, Vườn &amp; Lễ điện · Tự động lưu (kèm bản sao dự phòng).</p><div class="keys"><b>WASD</b> / phím ảo hoặc chạm để đi · <b>E</b> tương tác · <b>Shift</b> / nút Chạy · <b>Cách</b> đảo lửa / qua cảnh Intro · <b>Esc</b> / nút Back Android đóng bảng</div><div class="btns"><button class="first" data-a="close">Chơi tiếp</button><button data-a="menu">Về màn hình chính</button></div>`);
  },

  cook(i) {
    const w = cust.filter(c => c.st === 'wait' && c.ordered), unasked = cust.filter(c => c.st === 'wait' && !c.ordered).length;
    const seen = {}, od = w.filter(c => { const k = c.dish + c.fl; return seen[k] ? (seen[k]++, 0) : seen[k] = 1; }), f = this.sel.fl || 'toiot'; this.sel.i = i; this.cur = null;
    this.show(`<h2>Bếp lò ${i + 1}</h2>${od.length ? `<h3>Nấu theo đơn đã hỏi (${w.length})</h3><div class="orders">${od.map(c => `<button data-a="order:${c.dish}:${c.fl}" ${canCook(c.dish) ? '' : 'disabled'}><img class="face s" src="${once('fs' + c.id, () => bust(c.id, .6).toDataURL())}" alt="">${ic(c.dish, 'mid')}<span>${DISH[c.dish].n}${tierTag(c.dish)}<small>${FLAV[c.fl].s}</small></span>${ic(c.fl)}</button>`).join('')}</div>` : unasked ? `<p class="note">Có ${unasked} khách đang ngồi chờ gọi món — lại bàn nói chuyện hỏi đơn trước rồi mới biết khách ăn gì nhé!</p>` : ''}<h3>Tự chọn món</h3><div class="seg fl">${Object.keys(FLAV).map(k => `<button data-a="fl:${k}" aria-pressed="${k === f}">${ic(k)}${FLAV[k].n}</button>`).join('')}</div><div class="grid">${unlocked().map(d => `<button class="card" data-a="cook:${d}" ${canCook(d) ? '' : 'disabled'}>${ic(d, 'big')}<b>${DISH[d].n}</b>${tierTag(d)}<small class="need">${needTxt(d)}</small></button>`).join('')}</div>`);
  },
  seed(i) {
    this.sel.p = i;
    this.show(`<h2>Gieo hạt</h2><div class="grid">${Object.keys(CROPS).map(k => {
      const c = CROPS[k], on = c.lv <= S.lv, free = (S.farm && S.farm.seeds && S.farm.seeds[k]) || 0;
      return `<button class="card ${on ? '' : 'off'}" data-a="seed:${k}" ${on && (free > 0 || S.coins >= c.cost) ? '' : 'disabled'}>${ic(k, 'big')}<b>${c.n}</b><small>${on ? `${c.spd}<br>Thu ${c.yield}${(c.maxH || 1) > 1 ? (c.regrow ? `, tái thu ${c.maxH} lứa` : `, hái ${c.maxH} lứa`) : ''}` : `Mở ở Cấp ${c.lv}`}</small>${on ? (free > 0 ? `<em>Miễn phí (${free} hạt)</em>` : `<em>${ic('coin')}${c.cost}</em>`) : `<span class="lock-tag">Lv.${c.lv}</span>`}</button>`;
    }).join('')}</div><p class="note">Tưới nước để cây bắt đầu đếm giờ lớn (5 phút · 30 phút · 1 tiếng thực). Ngủ qua đêm cộng thêm 30 phút tiến độ cho luống đã tưới.</p>`);
  },
  buyPlot(i) {
    const cost = plotBuyCost(), cur = plotCount(S);
    this.show(`<div class="scroll">${ic('leaf', 'huge')}<h2>Mở rộng Nông Trại</h2>
      <p>Mua thêm ô đất trồng trọt #${i + 1} để trồng thêm rau củ quanh nhà (đang có <b>${cur}/${PLOTS.length}</b> ô).</p>
      <div class="btns"><button class="first" data-a="buyplot:${i}" ${S.coins >= cost ? '' : 'disabled'}>Mua ô đất (${cost} xu)</button><button data-a="close">Để sau</button></div></div>`, 'codex');
  },
  unlockZone(z) {
    const Z = FARM_ZONES[z]; if (!Z) return;
    const ok = S.lv >= Z.lv && S.coins >= Z.cost;
    this.show(`<div class="scroll">${ic('leaf', 'huge')}<h2>${Z.n}</h2>
      <p>${Z.d}</p>
      <p class="note">Yêu cầu: <b>Cấp ${Z.lv}</b> (hiện Lv.${S.lv}) · Chi phí: <b>${Z.cost} xu</b>.</p>
      <div class="btns"><button class="first" data-a="unlockzone:${z}" ${ok ? '' : 'disabled'}>Dọn rào mở khu (${Z.cost} xu)</button><button data-a="close">Để sau</button></div></div>`, 'codex');
  },
  fruitSpot(slot, confirmUproot = false) {
    const tr = S.farm.trees && S.farm.trees[slot];
    if (!tr) {
      this.show(`<h2>Hố trồng Cây Ăn Quả #${slot + 1}</h2><p class="note">Tưới nước mỗi ngày để cây ra quả (tối đa 4 vụ/cây). Hết vụ có thể đào gốc trồng cây mới.</p><div class="grid">${Object.keys(FRUIT_TREES).map(k => {
        const ft = FRUIT_TREES[k], on = S.lv >= ft.lv;
        return `<button class="card ${on ? '' : 'off'}" data-a="planttree:${slot}:${k}" ${on && S.coins >= ft.cost ? '' : 'disabled'}>${ic(ft.drop, 'big')}<b>${ft.n}</b><small>${on ? ft.d : `Mở ở Cấp ${ft.lv}`}</small>${on ? `<em>${ic('coin')}${ft.cost}</em>` : `<span class="lock-tag">Lv.${ft.lv}</span>`}</button>`;
      }).join('')}</div>`);
      return;
    }
    const ft = FRUIT_TREES[tr.k], ripeT = treeRipe(tr), need = tr.need || ft.days, remD = Math.max(0, need - tr.g);
    const left = typeof tr.left === 'number' ? tr.left : ft.maxH;
    const statusText = tr.dead
      ? 'Cây đã già cỗi hết vụ — hãy đào bỏ để trồng cây mới!'
      : ripeT
        ? 'Quả đã chín trĩu cành! (Thu vào Kho nguyên liệu bếp)'
        : tr.w
          ? `Đã tưới hôm nay — còn ${remD} ngày nữa chín`
          : `Chưa tưới hôm nay — tưới ngay để lớn thêm (còn ${remD} ngày)`;
    const fundOk = tr.k === 'buoi' && S.farm.buoiFundDay !== S.day;
    this.show(`<div class="scroll">${ic(ft.drop, 'huge')}<h2>${ft.n}</h2>
      <p>${ft.d}</p>
      <p>Trạng thái: <b>${statusText}</b> · Vụ còn lại: <b>${left}/${ft.maxH}</b></p>
      ${confirmUproot && !tr.dead ? `<p class="note"><b>Xác nhận đào bỏ ${ft.n}?</b> Cây cũ sẽ mất và hố #${slot + 1} sẽ trống để trồng cây mới.</p>` : ''}
      <div class="btns">
        ${tr.dead ? `<button class="first" data-a="uproottree:${slot}">Đào bỏ & trồng mới</button>` : ''}
        ${!tr.dead && ripeT ? `<button class="first" data-a="harvesttree:${slot}:inv">Hái vào Kho (+${ft.yield} ${ITEMS[ft.drop].n})</button>${tr.k === 'buoi' ? `<button data-a="harvesttree:${slot}:fund" ${fundOk ? '' : 'disabled'}>${fundOk ? 'Dâng Điện (+2 Công đức)' : 'Đã dâng hôm nay'}</button>` : ''}` : ''}
        ${!tr.dead && !ripeT && !tr.w ? `<button class="first" data-a="watertree:${slot}">Tưới nước hôm nay</button>` : ''}
        ${!tr.dead ? (confirmUproot ? `<button data-a="uproottree:${slot}">Chắc chắn đào bỏ</button>` : `<button data-a="uprootask:${slot}">Đào bỏ trồng lại</button>`) : ''}
        <button data-a="close">Đóng</button>
      </div></div>`, 'codex');
  },
  livestockPanel(kind) {
    const lv = LIVESTOCK[kind], st = S.farm[kind]; if (!lv || !st) return;
    const canBuy = st.owned < lv.max && S.lv >= lv.lv && S.coins >= lv.buy;
    const vegHave = (S.inv.raumuong || 0) + (S.inv.caixanh || 0);
    const hasVeg = kind === 'pig' && vegHave >= 2;
    this.cur = 'livestock_' + kind;
    this.show(`<div class="scroll">${ic(lv.drop, 'huge')}<h2>Chuồng ${lv.n} (${st.owned}/${lv.max})</h2>
      <p>${lv.d}</p>
      <p>Trạng thái: <b>${!st.owned ? 'Chuồng đang trống' : st.ready ? 'Đã sẵn sàng thu hoạch nguyên liệu!' : st.fed ? 'Đã ăn no — sáng hôm sau sẽ có thu hoạch' : 'Đang đói — hãy cho ăn để sáng mai thu hoạch'}</b>${st.owned ? ` · Lứa còn lại: <b>${st.left ?? lv.maxH * st.owned}</b>` : ''}</p>
      <div class="btns">
        ${st.owned < lv.max ? `<button class="first" data-a="buystock:${kind}" ${canBuy ? '' : 'disabled'}>Đón ${lv.n} (${lv.buy} xu · Lv.${lv.lv})</button>` : ''}
        ${st.owned && !st.fed && !st.ready ? `<button class="first" data-a="feedstock:${kind}:0" ${S.coins >= lv.feedCost ? '' : 'disabled'}>Cho ăn (${lv.feedCost} xu)</button>${kind === 'pig' ? `<button data-a="feedstock:pig:1" ${hasVeg ? '' : 'disabled'}>Cho ăn 2 rau vườn</button>` : ''}` : ''}
        ${st.ready ? `<button class="first" data-a="collectstock:${kind}">Thu nguyên liệu (+${lv.yield * st.owned} ${ITEMS[lv.drop].n}${kind === 'pig' ? ' & +1 Nấm' : ''})</button>` : ''}
        <button data-a="close">Đóng</button>
      </div></div>`, 'codex');
  },
  neighborYard() {
    const nb = S.farm && S.farm.neighbor;
    const host = currentNeighborHost(), R_ = REG[host];
    const traded = S.farm && S.farm.neighborTradeDay === S.day;
    const vegHave = (S.inv.raumuong || 0) + (S.inv.caixanh || 0);
    if (nb) {
      const it = ITEMS[nb.item], have = S.inv[nb.item] || 0;
      this.show(`<div class="scroll">${ic(nb.item, 'huge')}<h2>${REG[nb.reg].n} (Hàng xóm)</h2>
        <p>“${nb.line}”</p>
        <p class="note">Kho hiện có: <b>${have}</b> ${it.n}. Tặng miễn phí nhận <b>+2 Uy tín</b>, <b>+2 Tim</b> và quà đáp lễ sáng hôm sau!</p>
        <div class="btns">
          <button class="first" data-a="neighborans:1" ${have >= 1 ? '' : 'disabled'}>Tặng ngay 1 ${it.n}</button>
          <button data-a="neighborans:0">Khất khéo (Quán cũng hết)</button>
          <button data-a="nbtrade" ${!traded && vegHave >= 2 ? '' : 'disabled'}>${traded ? 'Đã đổi gia vị hôm nay' : 'Đổi 2 rau → Gia vị & Rau thơm'}</button>
        </div></div>`, 'codex');
      return;
    }
    this.show(`<div class="scroll">${ic('heart', 'huge')}<h2>Sân Nhà ${R_.n}</h2>
      <p>“Phong sang chơi đấy à! Nhà đang sẵn gia vị sạch với rau thơm, cháu có dư 2 bó rau vườn thì đổi cho vui nhé.”</p>
      <p class="note">Rau vườn hiện có: <b>${vegHave}</b> bó (Rau muống + Cải xanh). Mỗi ngày đổi được 1 lần: <b>2 rau vườn → +1 Gia vị mắm muối, +1 Rau thơm & +1 Tim</b>.</p>
      <div class="btns">
        <button class="first" data-a="nbtrade" ${!traded && vegHave >= 2 ? '' : 'disabled'}>${traded ? 'Hôm nay đã đổi rồi' : 'Đổi 2 rau → +1 Gia vị & +1 Rau thơm'}</button>
        <button data-a="close">Chào bác về</button>
      </div></div>`, 'codex');
  },
  neighborVisit() { this.neighborYard(); },
  sleep() {
    const t = S.today, act = Object.keys(STAFF).filter(staffActive), soon = act.filter(k => S.staffDays[k] === 1).map(k => STAFF[k].n);
    this.show(`<div class="scroll">${ic('moon', 'huge')}<h2>Hết ngày ${S.day}</h2><div class="sum"><span><b>${t.served}</b>lượt khách</span><span><b>${t.xu}</b>xu thu về</span><span><b>${S.fund}</b>quỹ công đức</span></div><p>${t.sad ? `Có ${t.sad} khách về sớm. Mai nấu sẵn vài món cho kịp nhé.` : 'Ai ra về cũng vui. Mẹ tắt bếp, để phần cơm trên mâm.'}</p>${act.length ? `<p class="note">Nhân viên đang hợp đồng: <b>${act.map(k => `${STAFF[k].n} (${S.staffDays[k] - 1}n)`).join(', ')}</b>.${soon.length ? ` Lưu ý: ${soon.join(', ')} sẽ hết hạn sau đêm nay.` : ''}</p>` : ''}<button class="first" data-a="sleep">Ngủ một giấc</button></div>`, 'codex nox');
  },
  say(id, name, lines, cb) { modal = true; this.sayQ = { id, name, lines, i: 0, cb }; this.sayStep(); },
  sayStep() {
    const q = this.sayQ, b = $('#say'); if (!q) return;
    if (q.i >= q.lines.length) {
      this.sayQ = null; b.hidden = true; modal = !$('#modal').hidden;
      clearTimeout(this.ty); Snd.stopSpeak(); this.tutorial(); q.cb && q.cb(); return;
    }
    const s = q.lines[q.i]; b.hidden = false;
    b.innerHTML = `<img src="${once('fb' + q.id + '_' + suitId(q.id), () => bust(q.id, 1.5, 'smile').toDataURL())}" alt=""><div><b>${q.name}</b><p></p></div><i>▼</i>`;
    const p = b.querySelector('p'); clearTimeout(this.ty); this.full = false;
    const myI = q.i;
    const spk = Snd.speak(q.id, s, {
      onProgress: ch => { if (this.sayQ === q && q.i === myI && !this.full) p.textContent = s.slice(0, ch); },
      onDone: () => { if (this.sayQ === q && q.i === myI) { this.full = true; p.textContent = s; } }
    });
    if (spk.mode === 'tts') return;
    const tokens = s.match(/\S+\s*/g) || [s];
    let ti = 0, pos = 0;
    const step = () => {
      if (this.sayQ !== q || q.i !== myI || this.full) return;
      const tok = tokens[ti++] || '';
      pos += tok.length;
      p.textContent = s.slice(0, pos);
      Snd.voiceSyllable(q.id, tok);
      if (ti >= tokens.length) { this.full = true; return; }
      const prof = VOICE_PROF[q.id] || VOICE_PROF.phong;
      const pause = /[.!?…]$/.test(tok.trim()) ? 240 : /[,;:—]$/.test(tok.trim()) ? 145 : 0;
      this.ty = setTimeout(step, (prof.wordMs || 120) + pause);
    };
    this.ty = setTimeout(step, 40);
  },
  sayNext() {
    const q = this.sayQ; if (!q) return;
    if (!this.full) { clearTimeout(this.ty); this.full = true; $('#say p').textContent = q.lines[q.i]; }
    else { q.i++; Snd.stopSpeak(); Snd.sfx('click'); this.sayStep(); }
  }
};

const ACT = {
  close: () => UI.close(), so: () => UI.open('so'), page: k => UI.page(k), menu: () => { save(); UI.close(); Snd.quiet(); setMode('menu'); }, loc: chiaLoc, sleep: () => { nextDay(); UI.close(); fade = 1; },
  fix: () => { const u = SHRINE[S.shrine]; if (S.fund >= u.c) { S.fund -= u.c; S.shrine++; Snd.bell(0, .15, 520); UI.dien(); save(); } },
  star: d => { const s = starOf(d); if (spend(starCost(d, s))) { S.star[d] = s + 1; Snd.sfx('done'); repDelta(1); checkQuest(); UI.thucdon(); save(); } },
  hire: k => hireStaff(k),
  dtab: t => { Snd.sfx('click'); UI._shownCur = null; UI.trangtri(t); },
  equip: k => {
    const D = DECOR[k]; if (!D || !S.decor.includes(k)) return;
    S.eq = S.eq || { floor: '', stove: '', outfitP: '', outfitM: '' };
    if (D.slot === 'floor') S.eq.floor = S.eq.floor === k ? '' : k;
    else if (D.slot === 'stove') S.eq.stove = S.eq.stove === k ? '' : k;
    else if (D.slot === 'outfitP') S.eq.outfitP = S.eq.outfitP === k ? '' : k;
    else if (D.slot === 'outfitM') S.eq.outfitM = S.eq.outfitM === k ? '' : k;
    else if (D.slot === 'outfitBoth') {
      const on = S.eq.outfitP === k && S.eq.outfitM === k;
      S.eq.outfitP = on ? '' : k; S.eq.outfitM = on ? '' : k;
    }
    Snd.sfx('click'); UI.trangtri(); save();
  },
  buy: k => {
    const D = DECOR[k]; if (!D || S.lv < D.lv) { UI.toast(`Cần đạt Cấp ${D ? D.lv : 1} để mua món này.`); Snd.sfx('bad'); return; }
    if (spend(D.c)) {
      S.decor.push(k);
      S.eq = S.eq || { floor: '', stove: '', outfitP: '', outfitM: '' };
      if (D.slot === 'floor') S.eq.floor = k;
      else if (D.slot === 'stove') S.eq.stove = k;
      else if (D.slot === 'outfitP') S.eq.outfitP = k;
      else if (D.slot === 'outfitM') S.eq.outfitM = k;
      else if (D.slot === 'outfitBoth') { S.eq.outfitP = k; S.eq.outfitM = k; }
      repDelta(1);
      checkQuest(); UI.trangtri(); save();
      if (k === 'hangtrong') setTimeout(() => learn('hangtrong'), 500);
    }
  },
  goconfirm: (m, x, y) => { UI.close(); go(m, +x, +y, true); },
  goquan: () => { if (!modal) go('quan', 214, 120); },
  skiptut: () => { S.tut = 99; UI.ltut = null; save(); UI.tutorial(); },
  fl: k => { UI.sel.fl = k; Snd.sfx('click'); UI.cook(UI.sel.i); }, cook: d => { if (cook(UI.sel.i, d, UI.sel.fl || 'toiot')) UI.close(); }, order: (d, f) => { if (cook(UI.sel.i, d, f)) UI.close(); },
  seed: k => { if (!CROPS[k] || S.lv < CROPS[k].lv) { UI.toast(`Hạt giống mở ở Cấp ${CROPS[k] ? CROPS[k].lv : 1}.`); Snd.sfx('bad'); return; } plant(UI.sel.p, k); checkQuest(); UI.close(); },
  buyplot: i => buyPlot(+i),
  unlockzone: z => unlockFarmZone(z),
  planttree: (s, k) => plantFruitTree(+s, k),
  watertree: s => waterFruitTree(+s),
  uprootask: s => UI.fruitSpot(+s, true),
  uproottree: s => uprootFruitTree(+s),
  harvesttree: (s, m) => harvestFruitTree(+s, m),
  buystock: k => buyLivestock(k),
  feedstock: (k, v) => feedLivestock(k, v === '1'),
  collectstock: k => collectLivestock(k),
  neighborans: g => answerNeighbor(g === '1'),
  nbtrade: () => tradeNeighborSpice(),
  drop: i => dropCarry(+i), mtab: t => { Snd.sfx('click'); UI._shownCur = null; UI.cho(t); }, mbuy: k => buyMarket(k),
  sangtao: () => UI.open('sangtao'), sttab: t => { Snd.sfx('click'); UI._shownCur = null; UI.sangtao(t); }, craft: d => craftDish(d, true), clue: d => buyClue(d),
  mixadd: k => { UI.sel.mix = UI.sel.mix || []; if (UI.sel.mix.length < 4) { UI.sel.mix.push(k); UI.sangtao(); } },
  mixrm: i => { if (UI.sel.mix) { UI.sel.mix.splice(+i, 1); UI.sangtao(); } },
  mixclr: () => { UI.sel.mix = []; UI.sangtao(); },
  mixgo: () => mixRecipe(UI.sel.mix),
  nhiemvu: () => UI.open('nhiemvu'),
  qfold: () => { UI.sel.qFold = !UI.sel.qFold; UI.lqKey = null; UI.questBox(); },
  qclaim: id => claimQuest(id),
  qtab: t => { Snd.sfx('click'); UI._shownCur = null; UI.nhiemvu(t); },
  hqopen: () => { UI._shownCur = null; UI.cur = 'nhiemvu'; Snd.sfx('open'); UI.nhiemvu('hidden'); },
  hqclaim: id => claimHiddenQuest(id),
  worldmap: () => UI.open('worldmap'),
  wmapGo: id => {
    if (id === 'hangxom') {
      if (!(S.farm && S.farm.orchard)) { UI.toast('Mở khóa Vườn Cây Ăn Quả (Lv.12) để sang thăm Nhà Bác Hưng nhé!', 'heart'); Snd.sfx('bad'); return; }
      UI.close(); if (map !== 'hangxom') go('hangxom', 240, 242); return;
    }
    const loc = WORLD_LOCS.find(l => l.id === id); if (!loc) return;
    UI.close(); if (id !== map) go(id, ...loc.at);
  },
  wgo: id => ACT.wmapGo(id),
  bantin: () => UI.open('bantin'),
  chieuco: () => UI.open('chieuco'),
  dangian: () => UI.open('dangian'),
  dinhshop: () => UI.open('dinhshop'),
  dbuy: k => buyDinhItem(k),
  dbuydecor: k => { buyDecor(k); if (UI.cur === 'dinhshop') UI.dinhshop(); },
  dinhinc: () => offerIncenseDinh(),
  pfilter: f => { Snd.sfx('click'); UI.photobooth(f); },
  psnap: () => { takeFlowerPhoto(UI.sel.pflt || 'day'); UI._flashPhoto = true; UI.photobooth(UI.sel.pflt || 'day'); },
  psave: () => {
    const cvP = $('#photoCv'); if (!cvP) return;
    const a = document.createElement('a');
    a.download = `KyNiem_DinhLang_Ngay${S.day}.png`;
    a.href = cvP.toDataURL('image/png');
    a.click(); Snd.sfx('page');
  },
  cgift: k => { if (UI._giftCust) useGiftOnCustomer(UI._giftCust, k); },
  chieucoDiff: d => {
    Snd.sfx('click');
    UI.sel.cdiff = d === 'hard' ? 'hard' : 'easy';
    UI._cuLoiSay(d === 'hard' ? 'aiMove' : 'start', d === 'hard' ? 'Chà, muốn lão đánh chắc tay à? Lão không nương đâu nhé!' : 'Được rồi, chú cháu mình đánh thư thả cho vui thôi!');
    UI.chieuco(UI.sel.ctab || 'tuong');
  },
  chieucoHint: () => {
    const t = UI.sel.ctab || 'tuong', st = UI._soloState(t);
    if (st.over || UI._aiBusy) return;
    const h = t === 'tuong' ? XQ.getHint(st.b, st.turn) : t === 'vua' ? CHESS.getHint(st) : GO9.getHint(st);
    if (!h) { UI.toast('Không tìm thấy nước gợi ý.', 'chess'); return; }
    UI._chessHint = Object.assign({ tab: t }, h);
    if (t === 'tuong' && h.from >= 0) UI.sel.xq = h.from;
    if (t === 'vua' && h.from >= 0) UI.sel.cv = h.from;
    UI._cuLoiSay('hint', h.reason);
    Snd.sfx('pick');
    UI.chieuco(t);
  },
  ctab: t => {
    Snd.sfx('click');
    if (UI._aiTimer) { clearTimeout(UI._aiTimer); UI._aiTimer = null; }
    UI._aiBusy = false;
    UI._chessHint = null;
    UI._cuLoiSay('start');
    UI.chieuco(t);
  },
  creset: () => {
    Snd.sfx('click');
    if (UI._aiTimer) { clearTimeout(UI._aiTimer); UI._aiTimer = null; }
    UI._aiBusy = false;
    UI._chessHint = null;
    const t = UI.sel.ctab || 'tuong';
    UI._solo = UI._solo || {};
    UI._solo[t] = t === 'tuong' ? XQ.newGame() : t === 'vua' ? CHESS.newGame() : GO9.newGame();
    UI.sel.xq = -1; UI.sel.cv = -1;
    UI._cuLoiSay('start');
    UI.chieuco(t);
  },
  cundo: () => {
    const t = UI.sel.ctab || 'tuong', st = UI._soloState(t);
    if (!st.hist.length || UI._aiBusy) return;
    Snd.sfx('click');
    const popCount = (t === 'tuong' && st.turn === 'r' || t === 'vua' && st.turn === 'w' || t === 'vay' && st.turn === 'B') && st.hist.length >= 2 ? 2 : 1;
    let snap = null;
    for (let k = 0; k < popCount && st.hist.length; k++) snap = st.hist.pop();
    if (snap) Object.assign(st, snap, { over: null });
    UI.sel.xq = -1; UI.sel.cv = -1;
    UI._chessHint = null;
    UI._cuLoiSay('undo');
    UI.chieuco(t);
  },
  cpass: () => {
    const st = UI._soloState('vay');
    if (st.over || st.turn !== 'B' || UI._aiBusy) return;
    Snd.sfx('click');
    UI._chessHint = null;
    GO9.play(st, -1);
    if (st.over) {
      UI._cuLoiSay(st.over);
      if (st.over === 'win') rewardDinhGame('Cờ Vây');
      UI.chieuco('vay'); return;
    }
    UI._cuLoiSay('pass');
    UI._aiBusy = true; UI.chieuco('vay');
    UI._aiTimer = setTimeout(() => {
      UI._aiBusy = false;
      if (UI.cur !== 'chieuco' || UI.sel.ctab !== 'vay' || st.over) return;
      const aiIdx = GO9.pickAiMove(st, UI.sel.cdiff || 'easy');
      const r = GO9.play(st, aiIdx);
      Snd.sfx('chess');
      if (st.over) { UI._cuLoiSay(st.over); if (st.over === 'win') rewardDinhGame('Cờ Vây'); }
      else UI._cuLoiSay(r.captured > 0 ? 'aiCap' : aiIdx < 0 ? 'pass' : 'aiMove');
      UI.chieuco('vay');
    }, 260);
  },
  cscore: () => {
    const st = UI._soloState('vay');
    if (st.over || UI._aiBusy) return;
    const res = GO9.scoreArea(st.b, st.capB, st.capW);
    st.over = res.win;
    st.msg = `Chấm điểm Khu vực · Đen ${res.bPts} – Trắng ${res.wPts} (Komi +5.5): ${res.win === 'win' ? 'Bạn thắng!' : 'Cụ Lợi thắng!'}`;
    UI._cuLoiSay(res.win);
    if (res.win === 'win') rewardDinhGame('Cờ Vây'); else Snd.sfx('chess');
    UI.chieuco('vay');
  },
  ccell: k => {
    const idx = +k, t = UI.sel.ctab || 'tuong', st = UI._soloState(t);
    if (st.over || UI._aiBusy) return;
    const diff = UI.sel.cdiff || 'easy';
    if (t === 'vay') {
      if (st.turn !== 'B') return;
      const r = GO9.play(st, idx);
      if (!r.ok) { Snd.sfx('bad'); if (r.reason) st.msg = r.reason; UI.chieuco('vay'); return; }
      UI._chessHint = null;
      if (r.captured > 0) { Snd.sfx('pick'); UI._triggerChessFx('cap'); UI._cuLoiSay('playerCap'); }
      else { Snd.sfx('chess'); UI._cuLoiSay('playerMove'); }
      UI._aiBusy = true; UI.chieuco('vay');
      UI._aiTimer = setTimeout(() => {
        UI._aiBusy = false;
        if (UI.cur !== 'chieuco' || UI.sel.ctab !== 'vay' || st.over) return;
        const aiIdx = GO9.pickAiMove(st, diff);
        const ar = GO9.play(st, aiIdx);
        if (ar.captured > 0) { Snd.sfx('thud'); UI._triggerChessFx('cap'); UI._cuLoiSay('aiCap'); }
        else { Snd.sfx('chess'); UI._cuLoiSay(aiIdx < 0 ? 'pass' : 'aiMove'); }
        if (st.over) { UI._cuLoiSay(st.over); if (st.over === 'win') rewardDinhGame('Cờ Vây'); }
        UI.chieuco('vay');
      }, 260);
      return;
    }
    if (t === 'tuong') {
      if (st.turn !== 'r') return;
      const pc = st.b[idx], sel = typeof UI.sel.xq === 'number' ? UI.sel.xq : -1;
      if (pc && pc[0] === 'r') { UI.sel.xq = sel === idx ? -1 : idx; Snd.sfx('click'); UI.chieuco('tuong'); return; }
      if (sel >= 0 && XQ.legalFor(st.b, sel).includes(idx)) {
        UI.sel.xq = -1; UI._chessHint = null;
        XQ.applyMove(st, sel, idx);
        if (st.lastEv === 'check') { Snd.sfx('drumBig'); UI._triggerChessFx('chk'); UI._cuLoiSay('playerCheck'); }
        else if (st.lastEv === 'cap') { Snd.sfx('thud'); UI._triggerChessFx('cap'); UI._cuLoiSay('playerCap'); }
        else { Snd.sfx('chess'); UI._cuLoiSay('playerMove'); }
        if (st.over) { UI._cuLoiSay(st.over); if (st.over === 'win') rewardDinhGame('Cờ Tướng'); UI.chieuco('tuong'); return; }
        UI._aiBusy = true; UI.chieuco('tuong');
        UI._aiTimer = setTimeout(() => {
          UI._aiBusy = false;
          if (UI.cur !== 'chieuco' || UI.sel.ctab !== 'tuong' || st.over) return;
          const m = XQ.pickAiMove(st.b, diff);
          if (m) XQ.applyMove(st, m.from, m.to);
          if (st.over) UI._cuLoiSay(st.over);
          else if (st.lastEv === 'check') { Snd.sfx('horn'); UI._triggerChessFx('chk'); UI._cuLoiSay('aiCheck'); }
          else if (st.lastEv === 'cap') { Snd.sfx('thud'); UI._triggerChessFx('cap'); UI._cuLoiSay('aiCap'); }
          else { Snd.sfx('chess'); UI._cuLoiSay('aiMove'); }
          UI.chieuco('tuong');
        }, 280);
      } else if (sel >= 0) { UI.sel.xq = -1; Snd.sfx('bad'); UI.chieuco('tuong'); }
      return;
    }
    if (t === 'vua') {
      if (st.turn !== 'w') return;
      const pc = st.b[idx], sel = typeof UI.sel.cv === 'number' ? UI.sel.cv : -1;
      if (pc && pc[0] === 'w') { UI.sel.cv = sel === idx ? -1 : idx; Snd.sfx('click'); UI.chieuco('vua'); return; }
      if (sel >= 0 && CHESS.legalFor(st, sel).includes(idx)) {
        UI.sel.cv = -1; UI._chessHint = null;
        CHESS.applyMove(st, sel, idx);
        if (st.lastEv === 'check') { Snd.sfx('drumBig'); UI._triggerChessFx('chk'); UI._cuLoiSay('playerCheck'); }
        else if (st.lastEv === 'cap') { Snd.sfx('thud'); UI._triggerChessFx('cap'); UI._cuLoiSay('playerCap'); }
        else { Snd.sfx('chess'); UI._cuLoiSay('playerMove'); }
        if (st.over) { UI._cuLoiSay(st.over); if (st.over === 'win') rewardDinhGame('Cờ Vua'); UI.chieuco('vua'); return; }
        UI._aiBusy = true; UI.chieuco('vua');
        UI._aiTimer = setTimeout(() => {
          UI._aiBusy = false;
          if (UI.cur !== 'chieuco' || UI.sel.ctab !== 'vua' || st.over) return;
          const m = CHESS.pickAiMove(st, diff);
          if (m) CHESS.applyMove(st, m.from, m.to);
          if (st.over) UI._cuLoiSay(st.over);
          else if (st.lastEv === 'check') { Snd.sfx('horn'); UI._triggerChessFx('chk'); UI._cuLoiSay('aiCheck'); }
          else if (st.lastEv === 'cap') { Snd.sfx('thud'); UI._triggerChessFx('cap'); UI._cuLoiSay('aiCap'); }
          else { Snd.sfx('chess'); UI._cuLoiSay('aiMove'); }
          UI.chieuco('vua');
        }, 280);
      } else if (sel >= 0) { UI.sel.cv = -1; Snd.sfx('bad'); UI.chieuco('vua'); }
    }
  },
  dgtab: t => { Snd.sfx('click'); UI.dangian(t); },
  oaqpick: i => {
    const st = UI._oaq || UI._initOaq();
    if (st.done || UI._oaqBusy) return;
    const idx = +i;
    if (st.b[idx] > 0) { st.pick = idx; st.hl = idx; st.log = `Đã chọn ô số ${idx} (${st.b[idx]} quân). Rải sang Trái hay Phải?`; UI.dangian('oaq'); }
  },
  oaqdir: d => {
    const st = UI._oaq || UI._initOaq();
    if (st.done || !st.pick || UI._oaqBusy) return;
    const dir = +d;
    const myTrace = UI._oaqTrace(st.b, st.pick, dir);
    st.pick = null;
    st.log = 'Đang rải quân…';
    const finishOaq = () => {
      st.my += [1, 2, 3, 4, 5].reduce((a, i) => a + st.b[i], 0);
      st.ai += [7, 8, 9, 10, 11].reduce((a, i) => a + st.b[i], 0);
      for (let i = 0; i < 12; i++) st.b[i] = 0;
      st.done = true; st.hl = -1; st.hand = 0; st.badge = null;
      if (st.my > st.ai) { st.log = `${UI._dinhSay('oanquanWin', 'Chúc mừng!')} (${st.my} – ${st.ai})`; rewardDinhGame('Ô Ăn Quan'); }
      else st.log = st.my === st.ai ? `Hòa nhau ${st.my} – ${st.ai}! Hai chú cháu cân sức lắm.` : `Cụ Lợi thắng ${st.ai} – ${st.my}. Bấm Ván mới để phục thù!`;
      UI.dangian('oaq');
    };
    UI._playOaqSteps(myTrace.steps, () => {
      st.my += myTrace.gain;
      st.b = myTrace.b.slice();
      if (st.b[0] === 0 && st.b[6] === 0) { finishOaq(); return; }
      const aiRes = UI._oaqCheckReseed(st.b, st.ai, [7, 8, 9, 10, 11]);
      if (aiRes < 0) { finishOaq(); return; }
      st.ai = aiRes;
      let best = { idx: -1, dir: 1, g: -1 };
      for (const idx of [7, 8, 9, 10, 11]) if (st.b[idx] > 0) for (const dd of [-1, 1]) {
        const cp = [...st.b], g = UI._oaqRun(cp, idx, dd);
        if (g > best.g) best = { idx, dir: dd, g };
      }
      if (best.idx < 0) { finishOaq(); return; }
      const aiTrace = UI._oaqTrace(st.b, best.idx, best.dir);
      st.log = 'Cụ Lợi đang đáp trả…';
      UI.dangian('oaq');
      UI._playOaqSteps(aiTrace.steps, () => {
        st.ai += aiTrace.gain;
        st.b = aiTrace.b.slice();
        if (st.b[0] === 0 && st.b[6] === 0) { finishOaq(); return; }
        const myRes = UI._oaqCheckReseed(st.b, st.my, [1, 2, 3, 4, 5]);
        if (myRes < 0) { finishOaq(); return; }
        st.my = myRes;
        st.log = `Bạn ăn ${myTrace.gain} quân · Cụ Lợi ăn ${aiTrace.gain} quân. Đến lượt bạn!`;
        UI.dangian('oaq');
      });
    });
  },
  oaqreset: () => {
    if (UI._oaqTimers && UI._oaqTimers.length) { for (const id of UI._oaqTimers) clearTimeout(id); UI._oaqTimers = []; }
    UI._oaqBusy = false;
    Snd.sfx('click'); UI._initOaq(); UI.dangian('oaq');
  },
  nieuHit: () => {
    const st = UI._nieu;
    if (!st || st.done || !st.potAlive || st.swingT > 0.14) return;
    st.swingT = 0.28;
    st.tries--;
    const dist = Math.abs(st.pos - 50);
    const cvN = $('#nieuCanvas');
    const potPx = cvN ? (42 + (st.pos / 100) * (cvN.width - 84)) : 230;
    if (dist <= 13.5) {
      const perfect = dist <= 5.5;
      st.hits++;
      st.combo++;
      if (st.combo > st.maxCombo) st.maxCombo = st.combo;
      st.potAlive = false;
      st.respawnT = 0.62;
      st.shakeT = perfect ? 0.35 : 0.22;
      st.flashT = perfect ? 0.4 : 0.25;
      st.cheerT = 1.4;
      UI._spawnNieuBreak(st, potPx, 92, perfect);
      Snd.sfx('potbreak');
      Snd.sfx('coin');
      if (st.hits >= 2) {
        st.done = true;
        st.msg = `${UI._dinhSay('nieuHit', 'Choang! Vỡ giòn niêu đất rồi!')} (${st.hits} niêu · Combo ×${st.maxCombo})`;
        rewardDinhGame('Đập Niêu Đất');
      } else {
        st.msg = perfect
          ? `CHÍNH TÂM! (${st.hits}/2 niêu) — ${UI._dinhSay('nieuHit', 'Giữ nhịp đập thêm 1 niêu nữa nào!')}`
          : `Trúng phóc! (${st.hits}/2 niêu) — Canh niêu tiếp theo đang đung đưa!`;
      }
    } else {
      st.combo = 0;
      st.shakeT = 0.12;
      st.pops.push({ x: potPx, y: 74, txt: 'HỤT RỒI!', col: '#FF9482', life: 0.9 });
      Snd.sfx('bad');
      st.msg = st.tries > 0
        ? `${UI._dinhSay('nieuMiss', 'Vụt qua rồi!')} Canh niêu vào ô vàng giữa sân nhé.`
        : `Hết lượt rồi! Đạt ${st.hits}/2 niêu, bấm Chơi ván mới thử lại nhé.`;
      if (st.tries <= 0) st.done = true;
    }
    UI.dangian('nieu');
  },
  nieuhit: () => ACT.nieuHit(),
  nieureset: () => { Snd.sfx('click'); UI._initNieu(); UI.dangian('nieu'); },
  vtest: id => {
    Snd.init();
    const txt = id === 'me'
      ? 'Ngồi xuống ăn bát canh cải nóng với mẹ cho ấm lòng con nhé.'
      : 'Mẹ ơi, sáng mai mình mở lại quán từ chính mảnh vườn nhà mình nhé.';
    const r = Snd.speak(id, txt);
    if (r.mode !== 'tts') Snd.voiceSyllable(id, id === 'me' ? 'mẹ' : 'phong');
  },
  touchAct: () => {
    Snd.init();
    if (UI.sayQ) { UI.sayNext(); return; }
    if (mini) { hitMini(); return; }
    if (!modal && near() && !(P.bow > 0)) { P.path = null; nearO.act(); }
  },
  fullscreen: () => {
    const el = document.documentElement;
    const lockLand = () => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().then(() => { lockLand(); setTimeout(fit, 120); if (UI.cur === 'caidat') UI.caidat(); }).catch(() => { UI.toast('Thiết bị không hỗ trợ toàn màn hình.'); });
      else UI.toast('Thiết bị không hỗ trợ toàn màn hình.');
    } else {
      if (document.exitFullscreen) document.exitFullscreen().then(() => { setTimeout(fit, 120); if (UI.cur === 'caidat') UI.caidat(); }).catch(() => {});
    }
  },
  touchToggle: () => {
    const cur = UI._touchPref();
    const next = cur === 'auto' ? 'on' : cur === 'on' ? 'off' : 'auto';
    try { localStorage.setItem('nhaphong_touch', next); } catch (e) {}
    UI._lTouch = null;
    UI.touchSync();
    if (UI.cur === 'caidat') UI.caidat();
  }
};

/* ───────── Điều khiển ───────── */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { const [a, ...r] = b.dataset.a.split(':'); if (a !== 'close' || 1) Snd.sfx('click'); ACT[a](...r); } });
$('#dock').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !UI.sayQ) UI.open(b.dataset.p); }); $('#nav').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !b.dataset.map || modal || b.dataset.map === map) return; const m = b.dataset.map; go(m, ...{ cho: [240, 224], quan: [170, 120], dientho: [240, 236], vuon: [57, 100], lang: [318, 224], dinh: [36, 224] }[m]); });
$('#sign').onclick = () => { if (!modal) toggleOpen(); }; $('#cog').onclick = () => UI.open('caidat'); $('#rankBox').onclick = () => UI.open('hang'); $('#rest').onclick = () => { if (!modal) UI.sleep(); }; $('#lure').onclick = () => { if (!modal) callGuests(); }; $('#say').onclick = () => UI.sayNext(); $('#skip').onclick = endIntro; $('#skipStep').onclick = skipIntroStep;
$('#bNew').onclick = () => { if (hasSave()) { Snd.init(); UI.show(`<div class="scroll"><h2>Chơi lại từ đầu?</h2><p>Tiến trình đang lưu sẽ bị thay thế.</p><div class="btns"><button class="first" data-a="close">Giữ lại</button><button data-a="restart">Chơi mới</button></div></div>`, 'codex'); } else newGame(); }; ACT.restart = newGame; $('#bCont').onclick = contGame; $('#bIntro').onclick = () => playIntro('menu');
document.addEventListener('input', e => { if (e.target.id === 'vol') Snd.setVol(+e.target.value); });
document.addEventListener('change', e => { if (e.target.id === 'vOn') Snd.setVoice(e.target.checked); if (e.target.id === 'ttsOn') Snd.setTts(e.target.checked); });
const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W + camX, (e.clientY - b.top) / b.height * H]; };
cv.addEventListener('pointerdown', e => { if (mode === 'play' && !modal) tap(...pt(e)); }); cv.addEventListener('pointermove', e => { if (mode !== 'play' || modal || e.pointerType === 'touch') { hoverO = null; return; } hoverO = objAt(...pt(e)); cv.style.cursor = hoverO ? 'pointer' : 'default'; }); cv.addEventListener('pointerleave', () => { hoverO = null; });
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), ui = e.target.closest && e.target.closest('button,input');
  if (mode === 'intro') {
    if (k === 'escape') { e.preventDefault(); endIntro(); }
    else if ((k === ' ' || k === 'enter') && !e.repeat) {
      e.preventDefault();
      if (e.target && e.target.id === 'skip') endIntro();
      else skipIntroStep();
    }
    return;
  }
  if (mode !== 'play') { if (k === 'escape' && modal) UI.close(); return; }
  if (UI.sayQ) { if ([' ', 'enter', 'e'].includes(k) && !e.repeat) { e.preventDefault(); UI.sayNext(); } return; }
  if (k === 'escape') { if (modal) UI.close(); else UI.open('caidat'); return; }
  if (modal) {
    if (k === ' ' && !e.repeat && UI.cur === 'dangian' && UI.sel.dgtab === 'nieu') { e.preventDefault(); ACT.nieuHit(); }
    return;
  }
  if (k.startsWith('arrow') || k === ' ') e.preventDefault(); keys[k] = 1; if (e.repeat) return; if (k === 'm' && !(ui && ui.type === 'range')) { UI.open('worldmap'); return; } if (mini && (k === ' ' || k === 'e')) { hitMini(); return; } if (k === 'e' && !(ui && ui.type === 'range') && near() && !(P.bow > 0)) { P.path = null; nearO.act(); }
}); addEventListener('keyup', e => { delete keys[e.key.toLowerCase()]; }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (Snd.ac) document.hidden ? Snd.ac.suspend() : Snd.ac.resume(); if (Snd.shrineEl) { if (document.hidden) Snd.shrineEl.pause(); else if (mode === 'play' && map === 'dientho') Snd.shrineEl.play().catch(() => { }); } if (mode === 'play') save(); });

/* ───────── Phím ảo cảm ứng & Vòng đời Android / Capacitor ───────── */
(() => {
  const dpad = $('#dpad'), sprint = $('#btnSprint');
  let activeDir = null, dpadPid = null, sprintPid = null;
  const clearDir = () => {
    if (activeDir) { delete keys[activeDir]; activeDir = null; }
    if (dpad) dpad.querySelectorAll('button.on').forEach(b => b.classList.remove('on'));
  };
  const setDir = d => {
    if (d === activeDir) return;
    clearDir();
    if (d) {
      activeDir = d; keys[d] = 1;
      const btn = dpad && dpad.querySelector(`[data-dir="${d}"]`);
      if (btn) btn.classList.add('on');
    }
  };
  const dirAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const b = el && el.closest ? el.closest('#dpad [data-dir]') : null;
    return b ? b.dataset.dir : null;
  };
  if (dpad) {
    dpad.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-dir]'); if (!b) return;
      e.preventDefault(); Snd.init(); dpadPid = e.pointerId;
      try { dpad.setPointerCapture(e.pointerId); } catch (err) {}
      setDir(b.dataset.dir);
    });
    dpad.addEventListener('pointermove', e => {
      if (dpadPid !== e.pointerId) return;
      e.preventDefault(); setDir(dirAt(e.clientX, e.clientY));
    });
    const endDpad = e => { if (dpadPid === e.pointerId) { dpadPid = null; clearDir(); } };
    dpad.addEventListener('pointerup', endDpad);
    dpad.addEventListener('pointercancel', endDpad);
    dpad.addEventListener('lostpointercapture', () => { dpadPid = null; clearDir(); });
  }
  if (sprint) {
    const stopSp = () => { sprintPid = null; delete keys.shift; sprint.classList.remove('on'); };
    sprint.addEventListener('pointerdown', e => {
      e.preventDefault(); Snd.init(); sprintPid = e.pointerId; keys.shift = 1; sprint.classList.add('on');
      try { sprint.setPointerCapture(e.pointerId); } catch (err) {}
    });
    sprint.addEventListener('pointerup', e => { if (sprintPid === e.pointerId) stopSp(); });
    sprint.addEventListener('pointercancel', e => { if (sprintPid === e.pointerId) stopSp(); });
    sprint.addEventListener('lostpointercapture', stopSp);
  }
})();

function handleAndroidBack() {
  if (mode === 'intro') { endIntro(); return; }
  if (UI.sayQ) { UI.sayNext(); return; }
  if (modal) { UI.close(); return; }
  if (mode === 'play') { save(); UI.open('caidat'); return; }
  try {
    if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App && Capacitor.Plugins.App.exitApp) {
      Capacitor.Plugins.App.exitApp();
    }
  } catch (e) {}
}

document.addEventListener('backbutton', e => { e.preventDefault(); handleAndroidBack(); });
document.addEventListener('pause', () => { if (mode === 'play') save(); });
addEventListener('pagehide', () => { if (mode === 'play') save(); });

(() => {
  try {
    const cap = window.Capacitor, plugins = cap && cap.Plugins;
    if (plugins && plugins.StatusBar && plugins.StatusBar.hide) {
      plugins.StatusBar.hide().catch(() => {});
    }
    if (plugins && plugins.App && plugins.App.addListener) {
      plugins.App.addListener('backButton', () => handleAndroidBack());
      plugins.App.addListener('appStateChange', st => {
        if (!st || !st.isActive) {
          if (mode === 'play') save();
          if (Snd.ac) Snd.ac.suspend();
          if (Snd.shrineEl) Snd.shrineEl.pause();
        } else {
          if (Snd.ac && !document.hidden) Snd.ac.resume();
          if (Snd.shrineEl && mode === 'play' && map === 'dientho') Snd.shrineEl.play().catch(() => {});
          setTimeout(fit, 80);
        }
      });
    }
  } catch (e) {}
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();

/* ───────── Khởi động ───────── */
document.querySelectorAll('[data-ic]').forEach(e => { e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)); }); resetWorld(); fit(); setMode('menu'); UI.touchSync(); if (document.fonts) document.fonts.load('20px VT323', 'Phụ ơ').catch(() => { }); requestAnimationFrame(frame);
