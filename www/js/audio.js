/* audio.js — toàn bộ nhạc, giọng thoại miền Bắc & tiếng động WebAudio + TTS tiếng Việt */
const VOICE_PROF = {
  // Bắc Bộ: Mẹ (trung niên điềm đạm, ấm), Phong (nam thanh niên chững chạc, rõ chữ)
  narrator: { gender: 'f', hz: 205, f2: 1120, wave: 'sine',     q: .034, pitchF: .95, pitchM: 1.06, rate: .93, wordMs: 128 },
  me:       { gender: 'f', hz: 214, f2: 1160, wave: 'sine',     q: .042, pitchF: .89, pitchM: 1.34, rate: .89, wordMs: 136 },
  phong:    { gender: 'm', hz: 136, f2: 1020, wave: 'triangle', q: .040, pitchF: .74, pitchM: 1.03, rate: .99, wordMs: 118 },
  cotu:     { gender: 'f', hz: 248, f2: 1260, wave: 'sine',     q: .040, pitchF: 1.08, pitchM: 1.42, rate: 1.04, wordMs: 112 },
  waiter:   { gender: 'm', hz: 148, f2: 1080, wave: 'triangle', q: .038, pitchF: .78, pitchM: 1.08, rate: 1.02, wordMs: 114 },
  chuhung:  { gender: 'm', hz: 122, f2: 960,  wave: 'triangle', q: .036, pitchF: .70, pitchM: .92,  rate: .94, wordMs: 126 },
  comai:    { gender: 'f', hz: 256, f2: 1320, wave: 'sine',     q: .042, pitchF: 1.12, pitchM: 1.46, rate: 1.03, wordMs: 114 },
  bacba:    { gender: 'm', hz: 114, f2: 920,  wave: 'sawtooth', q: .028, pitchF: .68, pitchM: .86,  rate: .90, wordMs: 132 },
  cudau:    { gender: 'm', hz: 108, f2: 880,  wave: 'triangle', q: .030, pitchF: .66, pitchM: .82,  rate: .85, wordMs: 142 },
  belan:    { gender: 'f', hz: 268, f2: 1360, wave: 'sine',     q: .042, pitchF: 1.16, pitchM: 1.50, rate: 1.05, wordMs: 110 },
  hmong:    { gender: 'f', hz: 274, f2: 1380, wave: 'sine',     q: .042, pitchF: 1.18, pitchM: 1.50, rate: 1.05, wordMs: 110 },
  ede:      { gender: 'm', hz: 130, f2: 980,  wave: 'triangle', q: .038, pitchF: .72, pitchM: .95,  rate: .96, wordMs: 122 },
  cham:     { gender: 'f', hz: 236, f2: 1220, wave: 'sine',     q: .040, pitchF: 1.04, pitchM: 1.38, rate: .98, wordMs: 120 },
  gardener: { gender: 'm', hz: 112, f2: 900,  wave: 'triangle', q: .032, pitchF: .68, pitchM: .84,  rate: .88, wordMs: 136 }
};
const Snd = {
  ac: null, vol: +(localStorageGet('qanp_vol') ?? .8),
  voiceOn: localStorageGet('qanp_voice') !== '0',
  ttsOn: localStorageGet('qanp_tts') !== '0',
  amb: {}, plk: new Map(), shrineEl: null, shrineGain: 0, shrineBroken: false, lastVoiceT: 0,
  area: 'quan', envT: 2.5, birdT: 3.5, barkT: 10, _musNodes: [], _cv: null, _wet: null, switching: false,
  curUtt: null, _spkTimer: null, _spkSeq: 0, _speaking: false, _spkUntil: 0,
  _voiceF: null, _voiceM: null, _voiceAny: null, _voicesHooked: false, _voicesChecked: false,
  setVoice(v) { this.voiceOn = !!v; try { localStorage.setItem('qanp_voice', v ? '1' : '0'); } catch (e) { } },
  setTts(v) { this.ttsOn = !!v; try { localStorage.setItem('qanp_tts', v ? '1' : '0'); } catch (e) { } if (!v) this.stopSpeak(); },
  refreshVoices() {
    this._voicesChecked = true;
    if (typeof speechSynthesis === 'undefined' || !speechSynthesis.getVoices) return;
    if (!this._voicesHooked && speechSynthesis.addEventListener) {
      this._voicesHooked = true;
      try { speechSynthesis.addEventListener('voiceschanged', () => this.refreshVoices()); } catch (e) { }
    }
    const all = speechSynthesis.getVoices() || [];
    const vis = all.filter(v => /^vi\b|vietnam/i.test(`${v.lang || ''} ${v.name || ''}`));
    if (!vis.length) { this._voiceF = this._voiceM = this._voiceAny = null; return; }
    const score = (v, want) => {
      const s = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
      let sc = 0;
      if (/natural|online|neural/.test(s)) sc += 30;
      if (/hoaimy|hoài my|linh|chi|mai|my|thao|nu|nữ|female|google/.test(s)) sc += want === 'f' ? 50 : -20;
      if (/namminh|nam minh|an\b|minh\b|hung|hùng|nam\b|male/.test(s)) sc += want === 'm' ? 50 : -20;
      if (/vi[-_]vn/i.test(v.lang || '')) sc += 8;
      return sc;
    };
    const sortBy = w => vis.slice().sort((a, b) => score(b, w) - score(a, w));
    this._voiceF = sortBy('f')[0] || vis[0];
    this._voiceM = sortBy('m')[0] || vis[0];
    this._voiceAny = this._voiceF || this._voiceM || vis[0];
  },
  pickVoice(id = 'phong') {
    if (!this._voicesChecked) this.refreshVoices();
    const p = VOICE_PROF[id] || VOICE_PROF.phong;
    const pref = p.gender === 'f' ? (this._voiceF || this._voiceAny) : (this._voiceM || this._voiceAny);
    if (!pref) return null;
    const nm = `${pref.name || ''} ${pref.voiceURI || ''}`.toLowerCase();
    const isMaleVoice = /namminh|nam minh|\ban\b|\bminh\b|\bhung\b|\bnam\b|male/.test(nm) && !/hoaimy|female|google/.test(nm);
    const pitch = isMaleVoice ? p.pitchM : p.pitchF;
    return { voice: pref, pitch: clamp(pitch, .55, 1.8), rate: p.rate, wordMs: p.wordMs };
  },
  voiceInfo() {
    this.refreshVoices();
    const f = this._voiceF ? this._voiceF.name : 'Chưa có';
    const m = this._voiceM ? this._voiceM.name : 'Chưa có';
    if (!this._voiceAny) return 'Chưa có giọng Việt trên trình duyệt (dùng tiếng thanh điệu Bắc 6 dấu)';
    return `Nữ (Mẹ): ${f} · Nam (Phong): ${m}`;
  },
  _toneOf(word = '') {
    const w = String(word).toLowerCase();
    if (/[áắấéếíóốớúứý]/.test(w)) return { s: 1.0, e: 1.24 };   // sắc: lên cao
    if (/[àằầèềìòồờùừỳ]/.test(w)) return { s: .96, e: .80 };   // huyền: hạ trầm êm
    if (/[ảẳẩẻểỉỏổởủửỷ]/.test(w)) return { s: .94, e: .74, m: 1.02 }; // hỏi: võng xuống rồi hơi lên
    if (/[ãẵẫẽễĩõỗỡũữỹ]/.test(w)) return { s: .98, e: 1.22, m: .86 }; // ngã: gãy nhẹ rồi vút
    if (/[ạặậẹệịọộợụựỵ]/.test(w)) return { s: .90, e: .70 };   // nặng: xuống dứt
    return { s: 1.0, e: .99 };                                  // ngang: bình ổn
  },
  voiceSyllable(id = 'phong', word = '') {
    const a = this.ac; if (!a || !this.voiceOn || a.state !== 'running') return;
    const clean = String(word || '').replace(/[^\p{L}\p{N}]/gu, '');
    if (!clean) return;
    const now = performance.now(); if (now - this.lastVoiceT < 55) return; this.lastVoiceT = now;
    const p = VOICE_PROF[id] || VOICE_PROF.phong, tn = this._toneOf(clean);
    const seed = (clean.charCodeAt(0) + (clean.charCodeAt(clean.length - 1) || 0)) % 9;
    const f0 = p.hz * (1 + (seed - 4) * .018);
    const dur = clamp(.075 + clean.length * .009, .08, .145), at = a.currentTime;
    const o1 = a.createOscillator(), o2 = a.createOscillator();
    const f1 = a.createBiquadFilter(), g = a.createGain();
    o1.type = p.wave; o2.type = 'sine';
    o1.frequency.setValueAtTime(f0 * tn.s, at);
    if (tn.m) o1.frequency.linearRampToValueAtTime(f0 * tn.m, at + dur * .45);
    o1.frequency.exponentialRampToValueAtTime(Math.max(55, f0 * tn.e), at + dur);
    o2.frequency.setValueAtTime(f0 * 2 * tn.s, at);
    o2.frequency.exponentialRampToValueAtTime(Math.max(110, f0 * 2 * tn.e), at + dur);
    f1.type = 'bandpass'; f1.frequency.value = p.f2 || 1100; f1.Q.value = 1.6;
    const g2 = a.createGain(); g2.gain.value = .28;
    g.gain.setValueAtTime(.0001, at);
    g.gain.linearRampToValueAtTime(p.q, at + .016);
    g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o1.connect(f1); o2.connect(g2); g2.connect(f1); f1.connect(g); g.connect(this.fx);
    o1.start(at); o2.start(at); o1.stop(at + dur + .01); o2.stop(at + dur + .01);
  },
  voice(id = 'phong', ch = 'a') {
    if (!ch || ' \t\r\n.,…!?:;·-—()"'.includes(ch)) return;
    this.voiceSyllable(id, ch);
  },
  isSpeaking() {
    if (!this._speaking) return false;
    if (performance.now() >= this._spkUntil) { this._speaking = false; return false; }
    return true;
  },
  stopSpeak() {
    this._spkSeq++;
    const wasSpeaking = this._speaking;
    this._speaking = false;
    this._spkUntil = 0;
    this.curUtt = null;
    if (this._spkTimer) { clearInterval(this._spkTimer); this._spkTimer = null; }
    try { if (typeof speechSynthesis !== 'undefined' && (wasSpeaking || speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) { }
  },
  _prepSpeech(raw = '') {
    return String(raw || '')
      .replace(/(\d{1,2}):(\d{2})/g, '$1 giờ $2 phút')
      .replace(/\bLv\.?\s*(\d+)/gi, 'cấp $1')
      .replace(/\bEXP\b/g, 'kinh nghiệm')
      .replace(/xu\/ngày/gi, 'xu mỗi ngày')
      .replace(/[…]+/g, ', ')
      .replace(/[—–]+/g, ', ')
      .replace(/["“”()]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  },
  speak(id = 'phong', rawText = '', opts = {}) {
    this.stopSpeak();
    const disp = String(rawText || '');
    const seq = this._spkSeq;
    const picked = this.ttsOn ? this.pickVoice(id) : null;
    if (!picked || !disp || typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
      return { mode: 'none', estMs: 0 };
    }
    const ttsText = this._prepSpeech(disp);
    if (!ttsText) return { mode: 'none', estMs: 0 };
    const words = disp.trim().split(/\s+/).filter(Boolean).length;
    const estMs = Math.max(900, Math.round((words * picked.wordMs / Math.max(.7, picked.rate)) + 450));
    try {
      const u = new SpeechSynthesisUtterance(ttsText);
      u.voice = picked.voice;
      u.lang = picked.voice.lang || 'vi-VN';
      u.pitch = picked.pitch;
      u.rate = picked.rate;
      u.volume = clamp(this.vol * .9, 0, 1);
      this.curUtt = u;
      this._speaking = true;
      this._spkUntil = performance.now() + estMs + 4000;
      let boundChar = 0, lastReported = 0;
      const startAt = performance.now();
      const finish = () => {
        if (this._spkSeq !== seq) return;
        this._speaking = false;
        this.curUtt = null;
        if (this._spkTimer) { clearInterval(this._spkTimer); this._spkTimer = null; }
        if (opts.onProgress) opts.onProgress(disp.length, true);
        if (opts.onDone) opts.onDone();
      };
      u.onboundary = e => {
        if (this._spkSeq !== seq || typeof e.charIndex !== 'number') return;
        const pct = clamp(e.charIndex / Math.max(1, ttsText.length), 0, 1);
        let ci = Math.round(pct * disp.length);
        while (ci < disp.length && !' \t\n.,!?…;:'.includes(disp[ci])) ci++;
        boundChar = Math.max(boundChar, ci);
        if (boundChar > lastReported) {
          lastReported = boundChar;
          if (opts.onProgress) opts.onProgress(lastReported, false);
        }
      };
      u.onend = finish;
      u.onerror = finish;
      this._spkTimer = setInterval(() => {
        if (this._spkSeq !== seq) { clearInterval(this._spkTimer); this._spkTimer = null; return; }
        const elapsed = performance.now() - startAt;
        if (elapsed > estMs + 3500 && !speechSynthesis.speaking) { finish(); return; }
        let estChar = Math.min(disp.length, Math.floor((elapsed / estMs) * disp.length));
        while (estChar < disp.length && !' \t\n.,!?…;:'.includes(disp[estChar])) estChar++;
        const target = Math.max(boundChar, estChar);
        if (target > lastReported) {
          lastReported = target;
          if (opts.onProgress) opts.onProgress(lastReported, false);
        }
      }, 110);
      speechSynthesis.speak(u);
      return { mode: 'tts', estMs };
    } catch (e) {
      this._speaking = false;
      this.curUtt = null;
      return { mode: 'none', estMs: 0 };
    }
  },
  ensureShrine() {
    if (this.shrineEl) return this.shrineEl;
    const el = new Audio('audio/dientho.mp3');
    el.loop = true; el.preload = 'auto'; el.volume = 0;
    el.addEventListener('error', () => { this.shrineBroken = true; });
    return this.shrineEl = el;
  },
  stopShrine(fadeSec = .08) {
    this.shrineGain = 0;
    if (this.shrineEl && !this.shrineEl.paused) {
      this.shrineEl.volume = 0;
      this.shrineEl.pause();
    }
  },
  shrineTick(on, dt = .016) {
    const active = on && !this.switching;
    if (active && !this.shrineBroken) {
      const el = this.ensureShrine();
      if (el.paused) el.play().catch(() => { this.shrineBroken = true; });
      if (this.shrineGain < .55) this.shrineGain = .55;
    }
    const rate = active ? dt * 3.2 : dt * 6.0;
    this.shrineGain = clamp(this.shrineGain + (active ? rate : -rate), 0, 1);
    if (this.shrineEl) {
      this.shrineEl.volume = clamp(this.shrineGain * this.vol * .72, 0, 1);
      if (!active && this.shrineGain <= .01 && !this.shrineEl.paused) this.shrineEl.pause();
    }
  },
  _track(node, stopAt) {
    if (!this._musNodes) this._musNodes = [];
    if (this._musNodes.length > 96) {
      const now = this.ac ? this.ac.currentTime : 0;
      this._musNodes = this._musNodes.filter(x => x.t > now);
    }
    this._musNodes.push({ n: node, t: stopAt || 0 });
    return node;
  },
  cutMusic(fadeSec = .06) {
    const a = this.ac; if (!a) { this.next = 0; this.bar = 0; return; }
    const oldMus = this.mus, oldNodes = this._musNodes || [];
    const now = a.currentTime;
    if (oldMus) {
      oldMus.gain.cancelScheduledValues(now);
      oldMus.gain.setValueAtTime(oldMus.gain.value, now);
      oldMus.gain.linearRampToValueAtTime(0, now + fadeSec);
      if (this._wet) {
        this._wet.gain.cancelScheduledValues(now);
        this._wet.gain.setValueAtTime(this._wet.gain.value, now);
        this._wet.gain.linearRampToValueAtTime(0, now + fadeSec);
        this._wet.gain.setValueAtTime(.16, now + fadeSec + .04);
      }
      setTimeout(() => {
        for (const it of oldNodes) { try { if (it.n.stop) it.n.stop(); } catch (e) { } try { it.n.disconnect(); } catch (e) { } }
        try { oldMus.disconnect(); } catch (e) { }
      }, Math.round(fadeSec * 1000) + 40);
    }
    this._musNodes = [];
    const g = this.mus = a.createGain();
    g.gain.value = 1;
    g.connect(this.master);
    if (this._cv) g.connect(this._cv);
    this.next = 0; this.bar = 0;
  },
  switchArea(m) {
    this.switching = false;
    if (this.area !== m) this.cutMusic(.05);
    this.area = m; this.bar = 0;
    this.envT = 3 + Math.random() * 4;
    this.birdT = 2 + Math.random() * 3;
    this.barkT = 5 + Math.random() * 6;
    if (m !== 'dientho') this.stopShrine();
    if (this.ac) this.next = this.ac.currentTime + .06;
  },
  init() {
    if (this.ac) { this.ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = this.ac = new A(), cp = a.createDynamicsCompressor(); this.master = a.createGain(); this.master.gain.value = this.vol; this.master.connect(cp); cp.connect(a.destination);
    this.mus = a.createGain(); this.fx = a.createGain(); this.fx.gain.value = .7; this.fx.connect(this.master);
    // vang nhẹ
    const ir = a.createBuffer(2, a.sampleRate * 1.1, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    const cv = this._cv = a.createConvolver(), wet = this._wet = a.createGain(); cv.buffer = ir; wet.gain.value = .16; this.mus.connect(this.master); this.mus.connect(cv); cv.connect(wet); wet.connect(this.master);
    const n = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    this.ensureShrine();
  },
  setVol(v) { this.vol = v; try { localStorage.setItem('qanp_vol', v); } catch (e) { } if (this.ac) this.master.gain.setTargetAtTime(v, this.ac.currentTime, .05); if (this.shrineEl) this.shrineEl.volume = clamp(this.shrineGain * v * .72, 0, 1); },
  hz: m => 440 * 2 ** ((m - 69) / 12),
  /* đàn nguyệt: dây gảy Karplus–Strong */
  pluck(m, t = 0, v = .5, bend = 0) {
    const a = this.ac; if (!a) return; let b = this.plk.get(m);
    if (!b) { const sr = a.sampleRate, N = Math.round(sr / this.hz(m)), len = Math.round(sr * 1.7), d = new Float32Array(len); let l = 0; for (let i = 0; i < N; i++) { l = l * .45 + (Math.random() * 2 - 1) * .55; d[i] = l; } for (let i = N; i < len; i++) d[i] = (d[i - N] * .5 + d[i - N + 1 < i ? i - N + 1 : i - 1] * .5) * .9955; for (let i = 0; i < len; i++) d[i] *= 1 - i / len; b = a.createBuffer(1, len, sr); b.copyToChannel(d, 0); this.plk.set(m, b); }
    const s = a.createBufferSource(), g = a.createGain(), at = a.currentTime + t; s.buffer = b; g.gain.value = v; if (bend) { s.playbackRate.setValueAtTime(1, at + .08); s.playbackRate.linearRampToValueAtTime(2 ** (bend / 12), at + .2); s.playbackRate.linearRampToValueAtTime(1, at + .38); } s.connect(g); g.connect(this.mus); this._track(s, at + 1.75); s.start(at);
  },
  /* sáo trúc: sine + hơi thở, rung nhẹ */
  flute(m, t, dur, v = .16) {
    const a = this.ac; if (!a) return; const at = a.currentTime + t, g = a.createGain(), f = this.hz(m);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.min(.14, dur * .3)); g.gain.setValueAtTime(v, at + dur * .7); g.gain.linearRampToValueAtTime(0, at + dur); g.connect(this.mus);
    for (const [k, q] of [[1, 1], [2, .22], [3, .07]]) { const o = a.createOscillator(), og = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.frequency.setValueAtTime(f * k * .975, at); o.frequency.linearRampToValueAtTime(f * k, at + .09); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(f * k * .011, at + Math.min(.6, dur)); l.connect(lg); lg.connect(o.frequency); og.gain.value = q; o.connect(og); og.connect(g); o.start(at); l.start(at); o.stop(at + dur + .05); l.stop(at + dur + .05); this._track(o, at + dur + .06); this._track(l, at + dur + .06); }
    const n = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain(); n.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; ng.gain.value = .16; n.connect(bp); bp.connect(ng); ng.connect(g); n.start(at, Math.random()); n.stop(at + dur); this._track(n, at + dur + .02);
  },
  pad(ms, t, dur, v = .05, cut = 900) {
    const a = this.ac; if (!a) return; const at = a.currentTime + t, g = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + dur * .3); g.gain.linearRampToValueAtTime(0, at + dur); lp.connect(g); g.connect(this.mus);
    for (const m of ms) for (const d of [-5, 5]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.hz(m); o.detune.value = d; o.connect(lp); o.start(at); o.stop(at + dur + .05); this._track(o, at + dur + .06); }
  },
  drum(t = 0, v = .5, f = 95) { const a = this.ac; if (!a) return; const at = a.currentTime + t, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(f * 1.8, at); o.frequency.exponentialRampToValueAtTime(f, at + .07); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + .5); o.connect(g); g.connect(this.mus); o.start(at); o.stop(at + .55); this._track(o, at + .56); this.hit(at, 600, 1, .04, v * .4, this.mus); },
  phach(t = 0, v = .2) { if (this.ac) this.hit(this.ac.currentTime + t, 2300, 9, .06, v * 3, this.mus); },
  bell(t = 0, v = .15, f = 720) { const a = this.ac; if (!a) return; const at = a.currentTime + t; [1, 2.02, 2.98, 4.2].forEach((k, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(v / (i + 1), at); g.gain.exponentialRampToValueAtTime(.0005, at + 2.6 / (i + 1)); o.connect(g); g.connect(this.mus); o.start(at); o.stop(at + 2.7); this._track(o, at + 2.75); }); },
  hit(at, f, q, d, v, out, type = 'bandpass') { const a = this.ac, n = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); n.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); n.connect(b); b.connect(g); g.connect(out || this.fx); if (out === this.mus) this._track(n, at + d + .06); n.start(at, Math.random() * 2, d + .05); },
  tone(f0, f1, d, v = .15, type = 'sine', t = 0) { const a = this.ac; if (!a) return; const at = a.currentTime + t, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + d); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g); g.connect(this.fx); o.start(at); o.stop(at + d + .02); },
  /* nền liên tục: rain, road, crickets, stove */
  ambient(k, v) {
    const a = this.ac; if (!a) return; let n = this.amb[k];
    if (!n) { if (!v) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; s.loop = true; if (k === 'rain') { f.type = 'highpass'; f.frequency.value = 1400; } else if (k === 'road') { f.type = 'lowpass'; f.frequency.value = 170; } else if (k === 'crickets') { f.type = 'bandpass'; f.frequency.value = 4600; f.Q.value = 24; const l = a.createOscillator(), lg = a.createGain(); l.type = 'square'; l.frequency.value = 9; lg.gain.value = .5; l.connect(lg); const m = a.createGain(); m.gain.value = .5; lg.connect(m.gain); s.connect(f); f.connect(m); m.connect(g); l.start(); } else { f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .8; } if (k !== 'crickets') { s.connect(f); f.connect(g); } g.gain.value = 0; g.connect(this.master); s.start(0, Math.random()); n = this.amb[k] = { g, v: 0 }; }
    if (n.v !== v) { n.v = v; n.g.gain.setTargetAtTime(v, a.currentTime, .15); }
  },
  quiet() { for (const k in this.amb) this.ambient(k, 0); this.stopShrine(); this.cutMusic(.06); this.stopSpeak(); },
  sfx(k) {
    const a = this.ac; if (!a) return; const t = a.currentTime;
    ({
      click: () => this.hit(t, 1900, 4, .05, .5), open: () => { this.hit(t, 900, 2, .09, .4); this.tone(420, 560, .09, .06); }, coin: () => { this.tone(990, 990, .07, .1, 'square'); this.tone(1480, 1480, .2, .09, 'square', .07); },
      cook: () => { this.hit(t, 3400, .7, .6, .35); this.hit(t, 400, 3, .08, .5); }, done: () => { this.tone(1180, 1180, .5, .12); this.tone(1770, 1770, .5, .06, 'sine', .04); }, water: () => { for (let i = 0; i < 5; i++) this.tone(500 + Math.random() * 500, 900 + Math.random() * 700, .07, .06, 'sine', i * .06); }, dig: () => { this.hit(t, 320, 1.5, .13, .9); }, pick: () => { this.tone(520, 860, .1, .13, 'triangle'); this.hit(t, 2600, 2, .05, .25); },
      serve: () => { this.hit(t, 2600, 8, .06, .6); this.tone(700, 1050, .14, .1, 'triangle', .04); }, bad: () => this.tone(260, 170, .22, .12, 'triangle'), page: () => this.hit(t, 2200, .6, .22, .25), sweep: () => { this.hit(t, 1500, .7, .2, .4); this.hit(t + .18, 1800, .7, .2, .35); }, thunder: () => { this.hit(t, 130, .4, 2.4, 1.3, this.fx, 'lowpass'); this.hit(t + .2, 80, .4, 2.6, 1.2, this.fx, 'lowpass'); }, buzz: () => { for (const i of [0, .22]) this.tone(150, 148, .15, .1, 'square', i); }, thud: () => this.hit(t, 210, 1, .12, 1),
      rank: () => [62, 67, 69, 74, 79].forEach((m, i) => { this.pluck(m, i * .11, .5); if (i === 4) this.bell(.46, .12); }), heart: () => { this.tone(660, 880, .12, .08); this.tone(880, 1180, .16, .07, 'sine', .09); }, horn: () => { this.tone(311, 308, .5, .07, 'square'); this.tone(392, 389, .5, .06, 'square'); },
      rooster: () => {
        // Tiếng gà trống gáy "ò ó o oooo" có rung cổ tự nhiên
        const o1 = a.createOscillator(), g1 = a.createGain(), bp = a.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 1.8;
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(560, t); o1.frequency.exponentialRampToValueAtTime(840, t + .14);
        o1.frequency.setValueAtTime(880, t + .20); o1.frequency.exponentialRampToValueAtTime(1140, t + .38);
        o1.frequency.setValueAtTime(1100, t + .44); o1.frequency.exponentialRampToValueAtTime(610, t + 1.15);
        g1.gain.setValueAtTime(.0001, t); g1.gain.linearRampToValueAtTime(.09, t + .04);
        g1.gain.setValueAtTime(.08, t + .15); g1.gain.linearRampToValueAtTime(.015, t + .19);
        g1.gain.linearRampToValueAtTime(.11, t + .24); g1.gain.linearRampToValueAtTime(.02, t + .42);
        g1.gain.linearRampToValueAtTime(.12, t + .49); g1.gain.exponentialRampToValueAtTime(.0008, t + 1.18);
        o1.connect(bp); bp.connect(g1); g1.connect(this.fx); o1.start(t); o1.stop(t + 1.2);
      },
      bark: () => {
        // Chó sủa "Gâu! Gâu!" ấm áp kiểu chó ta
        [0, .21].forEach((off, idx) => {
          const bt = t + off, f0 = idx ? 320 : 355, f1 = idx ? 155 : 175;
          const o = a.createOscillator(), o2 = a.createOscillator(), bp = a.createBiquadFilter(), g = a.createGain();
          o.type = 'sawtooth'; o2.type = 'triangle';
          o.frequency.setValueAtTime(f0 * .75, bt); o.frequency.linearRampToValueAtTime(f0, bt + .02); o.frequency.exponentialRampToValueAtTime(f1, bt + .13);
          o2.frequency.setValueAtTime(f0 * .5, bt); o2.frequency.exponentialRampToValueAtTime(f1 * .5, bt + .13);
          bp.type = 'bandpass'; bp.frequency.setValueAtTime(680, bt); bp.frequency.exponentialRampToValueAtTime(420, bt + .13); bp.Q.value = 1.9;
          g.gain.setValueAtTime(.0001, bt); g.gain.linearRampToValueAtTime(.16, bt + .018); g.gain.exponentialRampToValueAtTime(.0008, bt + .14);
          o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(this.fx);
          o.start(bt); o2.start(bt); o.stop(bt + .15); o2.stop(bt + .15);
        });
      },
      bird: () => {
        // Chim hót líu lo biến điệu ngẫu nhiên 3–4 tiếng
        const n = 3 + (Math.random() < .5 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const bt = t + i * (.095 + Math.random() * .05), d = .065 + Math.random() * .045;
          const base = 1950 + Math.random() * 750, up = Math.random() < .65 ? 1.38 : .76;
          const o = a.createOscillator(), g = a.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(base, bt);
          o.frequency.exponentialRampToValueAtTime(base * up, bt + d * .65);
          o.frequency.exponentialRampToValueAtTime(base * (up > 1 ? 1.15 : .92), bt + d);
          g.gain.setValueAtTime(.0001, bt); g.gain.linearRampToValueAtTime(.045, bt + .012); g.gain.exponentialRampToValueAtTime(.0005, bt + d);
          o.connect(g); g.connect(this.fx); o.start(bt); o.stop(bt + d + .01);
        }
      },
      cluck: () => {
        // Gà cục tác / gà con chiếp ở góc chuồng
        [0, .14, .29].forEach((off, i) => {
          const bt = t + off, f = 410 + i * 35;
          const o = a.createOscillator(), g = a.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(f, bt); o.frequency.exponentialRampToValueAtTime(f * (i === 2 ? 1.45 : .78), bt + .08);
          g.gain.setValueAtTime(.0001, bt); g.gain.linearRampToValueAtTime(.06, bt + .01); g.gain.exponentialRampToValueAtTime(.0005, bt + .09);
          o.connect(g); g.connect(this.fx); o.start(bt); o.stop(bt + .10);
        });
      },
      windbell: () => this.bell(0, .032, 988),
      chess: () => { this.hit(t, 1280, 6, .045, .5); this.tone(420, 260, .04, .08, 'triangle'); },
      potbreak: () => { this.hit(t, 950, 2, .12, .7); this.hit(t + .05, 2200, 1.4, .18, .45); this.tone(360, 140, .14, .12, 'triangle'); },
      camera: () => { this.hit(t, 2800, 3, .035, .55); this.hit(t + .055, 1900, 4, .04, .45); this.tone(980, 1320, .06, .08, 'sine'); },
      drumBig: () => { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(64, t + .28); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + .58); this.hit(t, 450, 1, .06, .35); },
      shutter: () => { this.hit(t, 260, 2, .18, .9); this.hit(t + .12, 700, 3, .1, .5); }
    }[k] || (() => { }))();
  },
  /* Âm thanh tự nhiên sống động theo không gian & buổi (chim hót, gà gáy, chó sủa) */
  envTick(map, S, dt, modal) {
    if (!this.ac || this.ac.state !== 'running' || modal || this.switching) return;
    const h = S.min / 60;
    if (map === 'vuon' || map === 'lang' || map === 'cho' || map === 'dinh' || map === 'hangxom') {
      if (h < 17.2) {
        this.birdT -= dt;
        if (this.birdT <= 0) {
          this.sfx('bird');
          this.birdT = h < 9.5 ? (5.5 + Math.random() * 5.5) : (9 + Math.random() * 9);
        }
      }
    }
    if (map === 'vuon' || map === 'lang') {
      if (h < 8.6) {
        this.envT -= dt;
        if (this.envT <= 0) {
          this.sfx('rooster');
          this.envT = 22 + Math.random() * 18;
        }
      }
    }
    if (map === 'vuon') {
      this.barkT -= dt;
      if (this.barkT <= 0) {
        if (h < 20.5 && Math.random() < .65) this.sfx('bark');
        else this.sfx('cluck');
        this.barkT = 16 + Math.random() * 14;
      }
    }
  },
  /* Nhạc nền riêng biệt cho 5 khu vực (Quán · Làng · Chợ · Vườn · Điện thờ fallback) */
  loop: null, bar: 0, next: 0,
  tick(on, night, area = 'quan', closed = false) {
    const a = this.ac; if (!a || this.switching) return;
    if (area === 'dientho') {
      if (!this.shrineBroken) { this.next = 0; return; }
    } else if (!on) { this.next = 0; return; }
    if (!this.next || this.next < a.currentTime - 1) this.next = a.currentTime + .15;
    if (this.next > a.currentTime + .5) return;
    const cfg = AREA_SONGS[area === 'hangxom' ? 'vuon' : area] || AREA_SONGS.quan;
    const ph = cfg.bars[this.bar % cfg.bars.length];
    const slow = night || (area === 'cho' && closed);
    const st = slow ? cfg.stNight : cfg.stDay;
    const at = this.next - a.currentTime;
    const v = cfg.vol * (slow ? .72 : 1);
    ph.m.forEach((n, i) => {
      if (n) this.pluck(n - (slow ? 12 : 0), at + i * st, v * (i % 4 ? .76 : 1), (cfg.bend && i % 3 === 2) ? .35 : (n % 12 === 11 ? .4 : 0));
    });
    if (ph.b) this.pluck(ph.b, at, v * .92);
    if (ph.b2) this.pluck(ph.b2, at + st * 4, v * .65);
    if (!slow) {
      if (cfg.phach) for (const idx of cfg.phach) this.phach(at + st * idx, cfg.phachV || .045);
      if (cfg.drum && this.bar % cfg.drumMod === 0) this.drum(at, cfg.drumV || .09, cfg.drumHz || 82);
    }
    if (ph.f && this.bar % cfg.flMod >= cfg.flFrom) {
      ph.f.forEach(([i, n, d]) => this.flute(n, at + i * st, d * st, (cfg.flV || .045) * (slow ? .75 : 1)));
    }
    if (cfg.pad) this.pad([ph.b + 12, ph.b + 19], at, st * 8.8, cfg.pad, cfg.padCut || 650);
    if (cfg.bellEvery && this.bar % cfg.bellEvery === 0) this.bell(at, cfg.bellV || .04, cfg.bellHz || 587);
    this.next += st * 8; this.bar++;
  }
};
function localStorageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
const AREA_SONGS = {
  // 1. Quán Ăn: Ấm cúng, hồn hậu, đàn nguyệt & phách tre nhịp nhàng
  quan: {
    stDay: .30, stNight: .44, vol: .25, phach: [2, 6, 7], phachV: .045, drum: 1, drumMod: 2, drumV: .09, drumHz: 82,
    flMod: 8, flFrom: 4, flV: .048, pad: .012, padCut: 620, bend: 0,
    bars: [
      { b: 43, b2: 50, m: [67, 0, 69, 71, 74, 0, 71, 69], f: [[0, 79, 4], [4, 76, 4]] },
      { b: 40, b2: 47, m: [67, 0, 64, 0, 67, 69, 67, 0], f: [[0, 74, 8]] },
      { b: 45, b2: 52, m: [69, 0, 71, 74, 76, 0, 74, 71], f: [[0, 81, 3], [3, 79, 5]] },
      { b: 38, b2: 45, m: [74, 0, 71, 69, 0, 67, 69, 0], f: [[0, 76, 4], [4, 74, 4]] },
      { b: 43, b2: 50, m: [79, 0, 76, 74, 71, 0, 74, 0], f: [[0, 83, 6], [6, 81, 2]] },
      { b: 40, b2: 47, m: [76, 74, 71, 0, 69, 0, 67, 64], f: [[0, 79, 8]] },
      { b: 45, b2: 52, m: [62, 64, 67, 0, 69, 67, 64, 0], f: [[0, 76, 4], [4, 74, 4]] },
      { b: 43, b2: 50, m: [67, 0, 0, 71, 69, 0, 67, 0], f: [[0, 79, 7]] }
    ]
  },
  // 2. Đường Làng: Khoan thai, đồng quê Bắc Bộ (âm giai Rê ngũ cung + sáo trúc dài)
  lang: {
    stDay: .36, stNight: .48, vol: .21, phach: [4], phachV: .028, drum: 0, drumMod: 4,
    flMod: 2, flFrom: 0, flV: .062, pad: .014, padCut: 560, bend: 1,
    bars: [
      { b: 38, b2: 45, m: [62, 0, 67, 69, 0, 72, 69, 0], f: [[0, 74, 4], [4, 76, 4]] },
      { b: 43, b2: 50, m: [74, 0, 72, 69, 67, 0, 64, 0], f: [[0, 79, 5], [5, 74, 3]] },
      { b: 40, b2: 47, m: [64, 67, 69, 0, 72, 0, 69, 67], f: [[1, 76, 3], [4, 79, 4]] },
      { b: 38, b2: 45, m: [69, 0, 67, 64, 62, 0, 0, 64],  f: [[0, 74, 7]] },
      { b: 45, b2: 52, m: [69, 72, 74, 0, 76, 74, 72, 0], f: [[0, 81, 4], [4, 79, 4]] },
      { b: 38, b2: 45, m: [74, 0, 69, 0, 67, 64, 62, 0], f: [[0, 74, 8]] }
    ]
  },
  // 3. Chợ Quê: Tươi vui rộn ràng kiểu Chèo / Lý, phách nhịp rõ & đàn cao giòn rã
  cho: {
    stDay: .24, stNight: .46, vol: .25, phach: [1, 3, 5, 7], phachV: .052, drum: 1, drumMod: 1, drumV: .075, drumHz: 108,
    flMod: 4, flFrom: 2, flV: .046, pad: .010, padCut: 740, bend: 0,
    bars: [
      { b: 48, b2: 55, m: [72, 74, 76, 0, 79, 76, 74, 72], f: [[0, 84, 2], [4, 88, 3]] },
      { b: 43, b2: 50, m: [74, 76, 79, 76, 74, 0, 72, 0],  f: [[0, 86, 4], [4, 84, 3]] },
      { b: 45, b2: 52, m: [76, 79, 81, 0, 79, 76, 74, 72], f: [[2, 88, 2], [5, 84, 3]] },
      { b: 48, b2: 55, m: [74, 72, 69, 67, 72, 0, 76, 0],  f: [[0, 84, 4], [4, 79, 4]] },
      { b: 41, b2: 48, m: [72, 76, 79, 76, 74, 72, 74, 0], f: [[0, 81, 3], [4, 84, 4]] },
      { b: 43, b2: 50, m: [79, 76, 74, 72, 74, 76, 72, 0], f: [[0, 86, 2], [2, 84, 5]] }
    ]
  },
  // 4. Nông Trại Vườn: Trong trẻo nhẹ nhàng, sáo du dương + chuông khánh mảnh + đàn thưa
  vuon: {
    stDay: .34, stNight: .48, vol: .19, phach: null, drum: 0, drumMod: 4,
    flMod: 2, flFrom: 0, flV: .058, pad: .013, padCut: 600, bend: 1, bellEvery: 4, bellV: .035, bellHz: 880,
    bars: [
      { b: 41, b2: 48, m: [65, 0, 69, 0, 72, 74, 72, 0], f: [[0, 81, 4], [4, 84, 4]] },
      { b: 45, b2: 52, m: [74, 0, 72, 69, 0, 67, 65, 0], f: [[0, 86, 3], [3, 81, 5]] },
      { b: 48, b2: 55, m: [67, 69, 72, 0, 77, 74, 72, 0], f: [[2, 84, 3], [5, 81, 3]] },
      { b: 41, b2: 48, m: [72, 0, 69, 67, 65, 0, 0, 0],  f: [[0, 81, 7]] },
      { b: 43, b2: 50, m: [67, 0, 72, 74, 77, 0, 74, 72], f: [[0, 86, 4], [4, 84, 4]] },
      { b: 41, b2: 48, m: [69, 67, 65, 0, 72, 0, 69, 0], f: [[0, 81, 8]] }
    ]
  },
  // 5. Điện Thờ fallback (nếu audio/dientho.mp3 không phát được)
  dientho: {
    stDay: .44, stNight: .46, vol: .20, phach: [2, 6], phachV: .04, drum: 1, drumMod: 2, drumV: .11, drumHz: 70,
    flMod: 3, flFrom: 1, flV: .05, pad: .018, padCut: 520, bend: 1, bellEvery: 2, bellV: .075, bellHz: 523,
    bars: [
      { b: 38, b2: 45, m: [62, 0, 67, 0, 69, 0, 67, 0], f: [[0, 74, 6]] },
      { b: 43, b2: 50, m: [69, 0, 67, 64, 62, 0, 0, 0],  f: [[0, 79, 5]] },
      { b: 40, b2: 47, m: [64, 0, 67, 69, 71, 0, 69, 0], f: [[2, 76, 5]] },
      { b: 38, b2: 45, m: [67, 0, 64, 0, 62, 0, 0, 0],  f: [[0, 74, 7]] }
    ]
  },
  // 6. Đình Làng: Nhạc sân đình dân gian Bắc Bộ, trống hội nhẹ & sáo diều chiều quê
  dinh: {
    stDay: .28, stNight: .43, vol: .24, phach: [0, 2, 4, 6], phachV: .042, drum: 1, drumMod: 2, drumV: .10, drumHz: 78,
    flMod: 2, flFrom: 0, flV: .052, pad: .014, padCut: 640, bend: 1, bellEvery: 4, bellV: .03, bellHz: 659,
    bars: [
      { b: 43, b2: 50, m: [74, 76, 79, 0, 76, 74, 71, 69], f: [[0, 86, 4], [4, 83, 4]] },
      { b: 45, b2: 52, m: [69, 71, 74, 0, 71, 69, 67, 0],  f: [[0, 81, 5], [5, 79, 3]] },
      { b: 40, b2: 47, m: [67, 69, 71, 74, 76, 0, 74, 71], f: [[1, 83, 4], [5, 79, 3]] },
      { b: 43, b2: 50, m: [74, 0, 71, 69, 67, 0, 71, 0],  f: [[0, 79, 7]] },
      { b: 45, b2: 52, m: [76, 74, 71, 69, 74, 76, 79, 0], f: [[0, 88, 4], [4, 86, 4]] },
      { b: 43, b2: 50, m: [79, 76, 74, 71, 69, 0, 67, 0],  f: [[0, 83, 8]] }
    ]
  }
};
