/* ───────── 3 Bộ Môn Cờ Đấu 1v1 Với Cụ Lợi: Cờ Tướng (9×10) · Cờ Vua (8×8) · Cờ Vây (9×9) ───────── */

/* 1. CỜ TƯỚNG (XIANGQI 9×10) */
const XQ = (() => {
  const W = 9, H = 10;
  const VAL = { K: 10000, R: 90, C: 46, H: 42, E: 20, A: 20, P: 12 };
  const LABEL = { K: 'Tướng', A: 'Sĩ', E: 'Tượng', H: 'Mã', R: 'Xe', C: 'Pháo', P: 'Tốt' };
  const SUB = { rK: '帥', bK: '將', rA: '仕', bA: '士', rE: '相', bE: '象', rH: '馬', bH: '馬', rR: '車', bR: '車', rC: '炮', bC: '砲', rP: '兵', bP: '卒' };
  const clone = st => ({
    b: st.b.slice(), turn: st.turn, last: st.last,
    capR: st.capR.slice(), capB: st.capB.slice(),
    hist: st.hist, over: st.over, msg: st.msg,
    lastEv: st.lastEv || 'start', lastCap: st.lastCap || '', inChk: !!st.inChk
  });

  function newGame() {
    const b = Array(90).fill('');
    const top = ['bR', 'bH', 'bE', 'bA', 'bK', 'bA', 'bE', 'bH', 'bR'];
    const bot = ['rR', 'rH', 'rE', 'rA', 'rK', 'rA', 'rE', 'rH', 'rR'];
    for (let x = 0; x < 9; x++) { b[x] = top[x]; b[81 + x] = bot[x]; }
    b[2 * 9 + 1] = 'bC'; b[2 * 9 + 7] = 'bC';
    b[7 * 9 + 1] = 'rC'; b[7 * 9 + 7] = 'rC';
    for (let x = 0; x < 9; x += 2) { b[3 * 9 + x] = 'bP'; b[6 * 9 + x] = 'rP'; }
    return {
      b, turn: 'r', last: null, capR: [], capB: [], hist: [], over: null,
      lastEv: 'start', lastCap: '', inChk: false,
      msg: 'Lượt bạn (Đỏ) đi trước — hãy đấu một ván Cờ Tướng với Cụ Lợi!'
    };
  }

  function pseudo(b, from) {
    const pc = b[from]; if (!pc) return [];
    const s = pc[0], t = pc[1], x = from % 9, y = (from / 9) | 0, out = [];
    const add = (nx, ny) => {
      if (nx < 0 || nx >= 9 || ny < 0 || ny >= 10) return;
      const to = ny * 9 + nx, tp = b[to];
      if (!tp || tp[0] !== s) out.push(to);
    };
    if (t === 'K') {
      const yMin = s === 'r' ? 7 : 0, yMax = s === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 3 && nx <= 5 && ny >= yMin && ny <= yMax) add(nx, ny);
      }
    } else if (t === 'A') {
      const yMin = s === 'r' ? 7 : 0, yMax = s === 'r' ? 9 : 2;
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 3 && nx <= 5 && ny >= yMin && ny <= yMax) add(nx, ny);
      }
    } else if (t === 'E') {
      const yMin = s === 'r' ? 5 : 0, yMax = s === 'r' ? 9 : 4;
      for (const [dx, dy] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < 9 && ny >= yMin && ny <= yMax && !b[(y + dy / 2) * 9 + (x + dx / 2)]) add(nx, ny);
      }
    } else if (t === 'H') {
      for (const [dx, dy, lx, ly] of [[-1, -2, 0, -1], [1, -2, 0, -1], [-1, 2, 0, 1], [1, 2, 0, 1], [-2, -1, -1, 0], [-2, 1, -1, 0], [2, -1, 1, 0], [2, 1, 1, 0]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < 9 && ny >= 0 && ny < 10 && !b[(y + ly) * 9 + (x + lx)]) add(nx, ny);
      }
    } else if (t === 'R') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy;
        while (nx >= 0 && nx < 9 && ny >= 0 && ny < 10) {
          const tp = b[ny * 9 + nx];
          if (!tp) out.push(ny * 9 + nx);
          else { if (tp[0] !== s) out.push(ny * 9 + nx); break; }
          nx += dx; ny += dy;
        }
      }
    } else if (t === 'C') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let nx = x + dx, ny = y + dy, jumped = false;
        while (nx >= 0 && nx < 9 && ny >= 0 && ny < 10) {
          const tp = b[ny * 9 + nx];
          if (!jumped) {
            if (!tp) out.push(ny * 9 + nx);
            else jumped = true;
          } else if (tp) {
            if (tp[0] !== s) out.push(ny * 9 + nx);
            break;
          }
          nx += dx; ny += dy;
        }
      }
    } else if (t === 'P') {
      const fwd = s === 'r' ? -1 : 1, crossed = s === 'r' ? y <= 4 : y >= 5;
      add(x, y + fwd);
      if (crossed) { add(x - 1, y); add(x + 1, y); }
    }
    return out;
  }

  function kingsFacing(b) {
    let rk = -1, bk = -1;
    for (let x = 3; x <= 5; x++) {
      for (let y = 0; y <= 2; y++) if (b[y * 9 + x] === 'bK') bk = y * 9 + x;
      for (let y = 7; y <= 9; y++) if (b[y * 9 + x] === 'rK') rk = y * 9 + x;
    }
    if (rk < 0 || bk < 0 || (rk % 9) !== (bk % 9)) return false;
    const col = rk % 9;
    for (let y = ((bk / 9) | 0) + 1; y < ((rk / 9) | 0); y++) if (b[y * 9 + col]) return false;
    return true;
  }

  function inCheck(b, s) {
    if (kingsFacing(b)) return true;
    const kCode = s + 'K', kIdx = b.indexOf(kCode);
    if (kIdx < 0) return true;
    const opp = s === 'r' ? 'b' : 'r';
    for (let i = 0; i < 90; i++) if (b[i] && b[i][0] === opp && pseudo(b, i).includes(kIdx)) return true;
    return false;
  }

  function legalFor(b, from) {
    const pc = b[from]; if (!pc) return [];
    const s = pc[0], res = [];
    for (const to of pseudo(b, from)) {
      const nb = b.slice(); nb[to] = nb[from]; nb[from] = '';
      if (!inCheck(nb, s)) res.push(to);
    }
    return res;
  }

  function allMoves(b, s) {
    const ms = [];
    for (let i = 0; i < 90; i++) if (b[i] && b[i][0] === s) {
      for (const to of legalFor(b, i)) {
        const cap = b[to];
        ms.push({ from: i, to, score: (cap ? VAL[cap[1]] * 10 - VAL[b[i][1]] * 0.1 : 0) + (to % 9 === 4 ? 2 : 0) });
      }
    }
    ms.sort((a, z) => z.score - a.score);
    return ms;
  }

  function evalBoard(b) {
    let sc = 0;
    for (let i = 0; i < 90; i++) {
      const pc = b[i]; if (!pc) continue;
      const s = pc[0], t = pc[1], x = i % 9, y = (i / 9) | 0;
      let v = VAL[t];
      if (t === 'P') {
        const cross = s === 'b' ? y >= 5 : y <= 4;
        if (cross) v += 14 + Math.max(0, 4 - Math.abs(x - 4)) * 2.5 + (s === 'b' ? Math.max(0, y - 5) : Math.max(0, 4 - y)) * 2;
      } else if (t === 'H') {
        const adv = s === 'b' ? y * 0.8 : (9 - y) * 0.8;
        v += (4 - Math.abs(x - 4)) * 1.8 + adv;
      } else if (t === 'C') {
        v += (4 - Math.abs(x - 4)) * 2.1 + (x === 4 ? 3 : 0);
      } else if (t === 'R') {
        v += (s === 'b' ? y * 0.9 : (9 - y) * 0.9) + (x === 3 || x === 5 ? 1.5 : 0);
      } else if (t === 'A' || t === 'E') {
        v += x === 4 ? 1.5 : 0;
      }
      sc += s === 'b' ? v : -v;
    }
    return sc;
  }

  function search(b, depth, alpha, beta, maxing) {
    const side = maxing ? 'b' : 'r';
    const ms = allMoves(b, side);
    if (!ms.length) return maxing ? (-9000 - depth) : (9000 + depth);
    if (depth === 0) return evalBoard(b);
    const lim = depth >= 2 ? 22 : 34;
    if (maxing) {
      let best = -1e9;
      for (let k = 0; k < Math.min(ms.length, lim); k++) {
        const m = ms[k], nb = b.slice(); nb[m.to] = nb[m.from]; nb[m.from] = '';
        const v = search(nb, depth - 1, alpha, beta, false);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    let best = 1e9;
    for (let k = 0; k < Math.min(ms.length, lim); k++) {
      const m = ms[k], nb = b.slice(); nb[m.to] = nb[m.from]; nb[m.from] = '';
      const v = search(nb, depth - 1, alpha, beta, true);
      if (v < best) best = v;
      if (v < beta) beta = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  function pickAiMove(b, diff = 'easy') {
    const ms = allMoves(b, 'b');
    if (!ms.length) return null;
    const cnt = b.filter(Boolean).length;
    const hard = diff === 'hard';
    const depth = hard ? (cnt <= 14 ? 2 : 1) : (cnt <= 8 ? 1 : 0);
    const tol = hard ? 2.5 : 16;
    let best = -1e9, cands = [];
    for (let k = 0; k < Math.min(ms.length, hard ? 40 : 28); k++) {
      const m = ms[k], nb = b.slice(); nb[m.to] = nb[m.from]; nb[m.from] = '';
      const v = search(nb, depth, -1e9, 1e9, false);
      if (v > best) { best = v; cands = [m]; }
      else if (best - v <= tol) cands.push(m);
    }
    return cands[(Math.random() * cands.length) | 0] || ms[0];
  }

  function getHint(b, side = 'r') {
    const ms = allMoves(b, side);
    if (!ms.length) return null;
    const maxing = side === 'b';
    let best = maxing ? -1e9 : 1e9, bestM = ms[0];
    for (let k = 0; k < Math.min(ms.length, 32); k++) {
      const m = ms[k], nb = b.slice(); nb[m.to] = nb[m.from]; nb[m.from] = '';
      const v = search(nb, 1, -1e9, 1e9, !maxing);
      if (maxing ? v > best : v < best) { best = v; bestM = m; }
    }
    const pc = b[bestM.from], cap = b[bestM.to];
    const nb = b.slice(); nb[bestM.to] = nb[bestM.from]; nb[bestM.from] = '';
    const chk = inCheck(nb, side === 'r' ? 'b' : 'r');
    const reason = chk
      ? `Đưa ${LABEL[pc[1]]} chiếu Tướng cụ!`
      : cap
        ? `Dùng ${LABEL[pc[1]]} ăn ${LABEL[cap[1]]} của cụ.`
        : `Tiến ${LABEL[pc[1]]} giữ thế trung lộ.`;
    return { from: bestM.from, to: bestM.to, reason };
  }

  function applyMove(st, from, to, recordHist = true) {
    if (recordHist) {
      st.hist.push({
        b: st.b.slice(), turn: st.turn, last: st.last,
        capR: st.capR.slice(), capB: st.capB.slice(),
        msg: st.msg, lastEv: st.lastEv, lastCap: st.lastCap, inChk: st.inChk
      });
    }
    const pc = st.b[from], cap = st.b[to];
    st.b[to] = pc; st.b[from] = '';
    if (cap) (pc[0] === 'r' ? st.capR : st.capB).push(cap);
    st.last = [from, to];
    st.lastCap = cap || '';
    st.turn = st.turn === 'r' ? 'b' : 'r';
    const oppMs = allMoves(st.b, st.turn), chk = inCheck(st.b, st.turn);
    st.inChk = chk;
    if (!oppMs.length) {
      st.over = st.turn === 'b' ? 'win' : 'lose';
      st.lastEv = st.over;
      st.msg = st.over === 'win'
        ? 'Chiếu bí! Bạn đã thắng Cụ Lợi ván Cờ Tướng!'
        : 'Cụ Lợi chiếu bí rồi! Thử lại ván mới hoặc đi lại.';
    } else if (chk) {
      st.lastEv = 'check';
      st.msg = st.turn === 'b'
        ? 'Chiếu Tướng! Cụ Lợi đang suy nghĩ…'
        : 'Cụ Lợi CHIẾU Tướng! Hãy đỡ đòn.';
    } else if (cap) {
      st.lastEv = 'cap';
      st.msg = st.turn === 'b'
        ? `Bạn vừa ăn ${LABEL[cap[1]]}! Cụ Lợi đang tính nước…`
        : `Cụ Lợi ăn ${LABEL[cap[1]]} của bạn! Đến lượt bạn (Đỏ).`;
    } else {
      st.lastEv = 'move';
      st.msg = st.turn === 'b' ? 'Cụ Lợi đang tính nước…' : 'Đến lượt bạn (Đỏ). Chọn quân để đi.';
    }
    return st;
  }

  return { W, H, VAL, LABEL, SUB, newGame, legalFor, applyMove, pickAiMove, getHint, inCheck, clone };
})();

/* 2. CỜ VUA (CHESS 8×8) */
const CHESS = (() => {
  const GLYPH = { wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙', bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟' };
  const LABEL = { K: 'Vua', Q: 'Hậu', R: 'Xe', B: 'Tượng', N: 'Mã', P: 'Tốt' };
  const VAL = { K: 20000, Q: 900, R: 500, B: 330, N: 320, P: 100 };
  const PST_CENTER = [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, -20, -20, 10, 10, 5,
    5, -5, -10, 0, 0, -10, -5, 5,
    0, 0, 0, 22, 22, 0, 0, 0,
    5, 5, 10, 26, 26, 10, 5, 5,
    10, 10, 20, 30, 30, 20, 10, 10,
    50, 50, 50, 50, 50, 50, 50, 50,
    0, 0, 0, 0, 0, 0, 0, 0
  ];

  function newGame() {
    const b = Array(64).fill('');
    const backB = ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'];
    const backW = ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'];
    for (let x = 0; x < 8; x++) { b[x] = backB[x]; b[8 + x] = 'bP'; b[48 + x] = 'wP'; b[56 + x] = backW[x]; }
    return {
      b, turn: 'w', cr: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, ep: -1,
      capW: [], capB: [], hist: [], last: null, over: null,
      lastEv: 'start', lastCap: '', inChk: false,
      msg: 'Lượt bạn (Trắng) đi trước — đấu Cờ Vua 8×8 cùng Cụ Lợi!'
    };
  }

  function attackedBy(b, idx, bySide) {
    const x = idx % 8, y = (idx / 8) | 0;
    const pDir = bySide === 'w' ? 1 : -1;
    for (const dx of [-1, 1]) {
      const px = x + dx, py = y + pDir;
      if (px >= 0 && px < 8 && py >= 0 && py < 8 && b[py * 8 + px] === bySide + 'P') return true;
    }
    for (const [dx, dy] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && b[ny * 8 + nx] === bySide + 'N') return true;
    }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dx || dy) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && b[ny * 8 + nx] === bySide + 'K') return true;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let nx = x + dx, ny = y + dy;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const tp = b[ny * 8 + nx];
        if (tp) { if (tp === bySide + 'R' || tp === bySide + 'Q') return true; break; }
        nx += dx; ny += dy;
      }
    }
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      let nx = x + dx, ny = y + dy;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const tp = b[ny * 8 + nx];
        if (tp) { if (tp === bySide + 'B' || tp === bySide + 'Q') return true; break; }
        nx += dx; ny += dy;
      }
    }
    return false;
  }

  function inCheck(b, s) {
    const ki = b.indexOf(s + 'K');
    return ki < 0 || attackedBy(b, ki, s === 'w' ? 'b' : 'w');
  }

  function execRaw(b, cr, ep, from, to) {
    const nb = b.slice(), ncr = Object.assign({}, cr);
    const pc = nb[from], s = pc[0], t = pc[1], fx = from % 8, fy = (from / 8) | 0, tx = to % 8, ty = (to / 8) | 0;
    let nep = -1;
    if (t === 'P' && to === ep) nb[fy * 8 + tx] = '';
    if (t === 'P' && Math.abs(ty - fy) === 2) nep = ((fy + ty) / 2) * 8 + fx;
    nb[to] = (t === 'P' && (ty === 0 || ty === 7)) ? (s + 'Q') : pc;
    nb[from] = '';
    if (t === 'K') {
      ncr[s + 'K'] = 0; ncr[s + 'Q'] = 0;
      if (tx - fx === 2) { nb[fy * 8 + 5] = nb[fy * 8 + 7]; nb[fy * 8 + 7] = ''; }
      else if (fx - tx === 2) { nb[fy * 8 + 3] = nb[fy * 8 + 0]; nb[fy * 8 + 0] = ''; }
    }
    if (from === 0 || to === 0) ncr.bQ = 0;
    if (from === 7 || to === 7) ncr.bK = 0;
    if (from === 56 || to === 56) ncr.wQ = 0;
    if (from === 63 || to === 63) ncr.wK = 0;
    return { nb, ncr, nep };
  }

  function legalFor(b, cr, ep, from) {
    const pc = b[from]; if (!pc) return [];
    const s = pc[0], opp = s === 'w' ? 'b' : 'w', t = pc[1], x = from % 8, y = (from / 8) | 0, cand = [];
    const add = (nx, ny) => {
      if (nx < 0 || nx >= 8 || ny < 0 || ny >= 8) return;
      const tp = b[ny * 8 + nx];
      if (!tp || tp[0] !== s) cand.push(ny * 8 + nx);
    };
    if (t === 'P') {
      const dir = s === 'w' ? -1 : 1, startY = s === 'w' ? 6 : 1;
      if (y + dir >= 0 && y + dir < 8 && !b[(y + dir) * 8 + x]) {
        cand.push((y + dir) * 8 + x);
        if (y === startY && !b[(y + dir * 2) * 8 + x]) cand.push((y + dir * 2) * 8 + x);
      }
      for (const dx of [-1, 1]) {
        const nx = x + dx, ny = y + dir;
        if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
          const to = ny * 8 + nx;
          if ((b[to] && b[to][0] === opp) || to === ep) cand.push(to);
        }
      }
    } else if (t === 'N') {
      for (const [dx, dy] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) add(x + dx, y + dy);
    } else if (t === 'K') {
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dx || dy) add(x + dx, y + dy);
      const row = s === 'w' ? 7 : 0;
      if (y === row && x === 4 && !inCheck(b, s)) {
        if (cr[s + 'K'] && b[row * 8 + 7] === s + 'R' && !b[row * 8 + 5] && !b[row * 8 + 6] && !attackedBy(b, row * 8 + 5, opp) && !attackedBy(b, row * 8 + 6, opp)) cand.push(row * 8 + 6);
        if (cr[s + 'Q'] && b[row * 8 + 0] === s + 'R' && !b[row * 8 + 1] && !b[row * 8 + 2] && !b[row * 8 + 3] && !attackedBy(b, row * 8 + 3, opp) && !attackedBy(b, row * 8 + 2, opp)) cand.push(row * 8 + 2);
      }
    } else {
      const dirs = t === 'R' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'B' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dx, dy] of dirs) {
        let nx = x + dx, ny = y + dy;
        while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
          const to = ny * 8 + nx, tp = b[to];
          if (!tp) cand.push(to);
          else { if (tp[0] !== s) cand.push(to); break; }
          nx += dx; ny += dy;
        }
      }
    }
    return cand.filter(to => { const r = execRaw(b, cr, ep, from, to); return !inCheck(r.nb, s); });
  }

  function allMoves(b, cr, ep, s) {
    const ms = [];
    for (let i = 0; i < 64; i++) if (b[i] && b[i][0] === s) {
      for (const to of legalFor(b, cr, ep, i)) {
        const cap = b[to];
        ms.push({ from: i, to, score: cap ? VAL[cap[1]] * 10 - VAL[b[i][1]] : 0 });
      }
    }
    ms.sort((a, z) => z.score - a.score);
    return ms;
  }

  function evalBoard(b) {
    let sc = 0;
    for (let i = 0; i < 64; i++) {
      const pc = b[i]; if (!pc) continue;
      const s = pc[0], t = pc[1], idx = s === 'b' ? i : ((7 - ((i / 8) | 0)) * 8 + (i % 8));
      const x = i % 8, y = (i / 8) | 0;
      let v = VAL[t] + (t === 'P' || t === 'N' || t === 'B' ? PST_CENTER[idx] : 0);
      if (t === 'Q') v += (3.5 - Math.abs(x - 3.5)) * 2 + (3.5 - Math.abs(y - 3.5)) * 2;
      if (t === 'R') v += (s === 'b' ? y : (7 - y)) * 2;
      sc += s === 'b' ? v : -v;
    }
    return sc;
  }

  function search(b, cr, ep, depth, alpha, beta, maxing) {
    const s = maxing ? 'b' : 'w';
    const ms = allMoves(b, cr, ep, s);
    if (!ms.length) return inCheck(b, s) ? (maxing ? -18000 - depth : 18000 + depth) : 0;
    if (depth === 0) return evalBoard(b);
    const lim = depth >= 2 ? 20 : ms.length;
    if (maxing) {
      let best = -1e9;
      for (let k = 0; k < Math.min(ms.length, lim); k++) {
        const m = ms[k], r = execRaw(b, cr, ep, m.from, m.to);
        const v = search(r.nb, r.ncr, r.nep, depth - 1, alpha, beta, false);
        if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
      }
      return best;
    }
    let best = 1e9;
    for (let k = 0; k < Math.min(ms.length, lim); k++) {
      const m = ms[k], r = execRaw(b, cr, ep, m.from, m.to);
      const v = search(r.nb, r.ncr, r.nep, depth - 1, alpha, beta, true);
      if (v < best) best = v; if (v < beta) beta = v; if (alpha >= beta) break;
    }
    return best;
  }

  function pickAiMove(st, diff = 'easy') {
    const ms = allMoves(st.b, st.cr, st.ep, 'b');
    if (!ms.length) return null;
    const hard = diff === 'hard';
    const cnt = st.b.filter(Boolean).length;
    const depth = hard ? (cnt <= 14 ? 2 : 1) : 0;
    const tol = hard ? 6 : 42;
    let best = -1e9, cands = [];
    for (const m of ms) {
      const r = execRaw(st.b, st.cr, st.ep, m.from, m.to);
      const v = search(r.nb, r.ncr, r.nep, depth, -1e9, 1e9, false);
      if (v > best) { best = v; cands = [m]; }
      else if (best - v <= tol) cands.push(m);
    }
    return cands[(Math.random() * cands.length) | 0] || ms[0];
  }

  function getHint(st) {
    const ms = allMoves(st.b, st.cr, st.ep, st.turn);
    if (!ms.length) return null;
    const maxing = st.turn === 'b';
    let best = maxing ? -1e9 : 1e9, bestM = ms[0];
    for (let k = 0; k < Math.min(ms.length, 32); k++) {
      const m = ms[k], r = execRaw(st.b, st.cr, st.ep, m.from, m.to);
      const v = search(r.nb, r.ncr, r.nep, 1, -1e9, 1e9, !maxing);
      if (maxing ? v > best : v < best) { best = v; bestM = m; }
    }
    const pc = st.b[bestM.from], cap = st.b[bestM.to];
    const r = execRaw(st.b, st.cr, st.ep, bestM.from, bestM.to);
    const chk = inCheck(r.nb, st.turn === 'w' ? 'b' : 'w');
    const files = 'abcdefgh';
    const dest = files[bestM.to % 8] + (8 - ((bestM.to / 8) | 0));
    const reason = chk
      ? `Đưa ${LABEL[pc[1]]} lên ${dest} chiếu Vua!`
      : cap
        ? `Dùng ${LABEL[pc[1]]} bắt ${LABEL[cap[1]]} ở ${dest}.`
        : `Phát triển ${LABEL[pc[1]]} ra ô ${dest} cho chắc thế.`;
    return { from: bestM.from, to: bestM.to, reason };
  }

  function applyMove(st, from, to, recordHist = true) {
    if (recordHist) {
      st.hist.push({
        b: st.b.slice(), turn: st.turn, cr: Object.assign({}, st.cr), ep: st.ep,
        last: st.last, capW: st.capW.slice(), capB: st.capB.slice(),
        msg: st.msg, lastEv: st.lastEv, lastCap: st.lastCap, inChk: st.inChk
      });
    }
    const pc = st.b[from], epCap = pc[1] === 'P' && to === st.ep ? st.b[((from / 8) | 0) * 8 + (to % 8)] : '';
    const cap = st.b[to] || epCap;
    const r = execRaw(st.b, st.cr, st.ep, from, to);
    st.b = r.nb; st.cr = r.ncr; st.ep = r.nep;
    if (cap) (pc[0] === 'w' ? st.capW : st.capB).push(cap);
    st.last = [from, to];
    st.lastCap = cap || '';
    st.turn = st.turn === 'w' ? 'b' : 'w';
    const oppMs = allMoves(st.b, st.cr, st.ep, st.turn), chk = inCheck(st.b, st.turn);
    st.inChk = chk;
    if (!oppMs.length) {
      if (chk) {
        st.over = st.turn === 'b' ? 'win' : 'lose';
        st.lastEv = st.over;
        st.msg = st.over === 'win'
          ? 'Chiếu bí (Checkmate)! Bạn đã thắng Cụ Lợi ván Cờ Vua!'
          : 'Cụ Lợi chiếu bí rồi! Thử lại ván mới nhé.';
      } else {
        st.over = 'draw';
        st.lastEv = 'draw';
        st.msg = 'Hòa cờ (Stalemate) — hai bên bất phân thắng bại!';
      }
    } else if (chk) {
      st.lastEv = 'check';
      st.msg = st.turn === 'b' ? 'Chiếu Vua! Cụ Lợi đang đỡ đòn…' : 'Cụ Lợi CHIẾU Vua! Hãy bảo vệ Vua ngay.';
    } else if (cap) {
      st.lastEv = 'cap';
      st.msg = st.turn === 'b'
        ? `Bạn vừa bắt ${LABEL[cap[1]]}! Cụ Lợi đang tính…`
        : `Cụ Lợi ăn ${LABEL[cap[1]]} của bạn! Đến lượt bạn (Trắng).`;
    } else {
      st.lastEv = 'move';
      st.msg = st.turn === 'b' ? 'Cụ Lợi đang đi cờ…' : 'Lượt bạn (Trắng). Chọn quân để đi.';
    }
    return st;
  }

  return { GLYPH, VAL, LABEL, newGame, legalFor: (st, i) => legalFor(st.b, st.cr, st.ep, i), applyMove, pickAiMove, getHint, inCheck };
})();

/* 3. CỜ VÂY (GO 9×9 · Luật Area + Komi 5.5) */
const GO9 = (() => {
  const N = 9, STARS = [2 * 9 + 2, 2 * 9 + 6, 4 * 9 + 4, 6 * 9 + 2, 6 * 9 + 6];
  const nbrs = i => {
    const x = i % 9, y = (i / 9) | 0, out = [];
    if (x > 0) out.push(i - 1); if (x < 8) out.push(i + 1);
    if (y > 0) out.push(i - 9); if (y < 8) out.push(i + 9);
    return out;
  };

  function groupInfo(b, start) {
    const c = b[start], vis = new Set([start]), q = [start], stones = [], libs = new Set();
    while (q.length) {
      const cur = q.pop(); stones.push(cur);
      for (const n of nbrs(cur)) {
        if (!b[n]) libs.add(n);
        else if (b[n] === c && !vis.has(n)) { vis.add(n); q.push(n); }
      }
    }
    return { stones, libs: libs.size, libSet: libs };
  }

  function testMove(b, idx, side, koHash) {
    if (idx < 0 || idx >= 81 || b[idx]) return null;
    const nb = b.slice(), opp = side === 'B' ? 'W' : 'B';
    nb[idx] = side;
    let captured = [];
    for (const n of nbrs(idx)) if (nb[n] === opp) {
      const gi = groupInfo(nb, n);
      if (gi.libs === 0) for (const s of gi.stones) if (nb[s] === opp) { nb[s] = ''; captured.push(s); }
    }
    const own = groupInfo(nb, idx);
    if (own.libs === 0) return null; // Cấm tự sát
    const key = nb.join('|');
    if (key === koHash) return null; // Cấm lặp Ko
    const nextKo = (captured.length === 1 && own.stones.length === 1 && own.libs === 1) ? b.join('|') : '';
    return { nb, captured: captured.length, nextKo, libs: own.libs };
  }

  function scoreArea(b, capB, capW) {
    let bPts = 0, wPts = 0;
    const vis = Array(81).fill(0);
    for (let i = 0; i < 81; i++) {
      if (b[i] === 'B') bPts++;
      else if (b[i] === 'W') wPts++;
      else if (!vis[i]) {
        const q = [i], reg = []; let touchB = false, touchW = false; vis[i] = 1;
        while (q.length) {
          const cur = q.pop(); reg.push(cur);
          for (const n of nbrs(cur)) {
            if (b[n] === 'B') touchB = true;
            else if (b[n] === 'W') touchW = true;
            else if (!vis[n]) { vis[n] = 1; q.push(n); }
          }
        }
        if (touchB && !touchW) bPts += reg.length;
        else if (touchW && !touchB) wPts += reg.length;
      }
    }
    const finalW = wPts + 5.5;
    return { bPts, wPts: finalW, capB, capW, win: bPts > finalW ? 'win' : 'lose' };
  }

  function isOwnTrueEye(b, idx, side) {
    const ns = nbrs(idx);
    if (!ns.every(n => b[n] === side)) return false;
    const x = idx % 9, y = (idx / 9) | 0, opp = side === 'B' ? 'W' : 'B';
    let oppDiag = 0, edgeDiag = 0;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx > 8 || ny < 0 || ny > 8) edgeDiag++;
      else if (b[ny * 9 + nx] === opp) oppDiag++;
    }
    return edgeDiag > 0 ? oppDiag === 0 : oppDiag <= 1;
  }

  function scoreMove(b, i, r, side, stonesCount, hard) {
    const opp = side === 'B' ? 'W' : 'B';
    if (isOwnTrueEye(b, i, side) && r.captured === 0) return -999;
    let sc = r.captured * (hard ? 52 : 40) + Math.min(r.libs, 4) * (hard ? 3.5 : 2.5);
    const x = i % 9, y = (i / 9) | 0;
    if (stonesCount < 14 && (x === 2 || x === 6 || x === 4) && (y === 2 || y === 6 || y === 4)) sc += hard ? 18 : 13;
    if (stonesCount < 18 && (x === 4 && y === 4)) sc += 5;
    if (x === 0 || x === 8 || y === 0 || y === 8) sc -= hard ? 10 : 6;
    if (r.libs === 1 && r.captured === 0) sc -= hard ? 28 : 14;
    let adjOwn = 0, adjOpp = 0;
    for (const n of nbrs(i)) {
      if (b[n] === side) {
        adjOwn++;
        const gi = groupInfo(b, n);
        if (gi.libs === 1 && r.libs >= 2) sc += (hard ? 40 : 28) + gi.stones.length * 6;
        else sc += 4;
      } else if (b[n] === opp) {
        adjOpp++;
        const gi = groupInfo(b, n);
        if (gi.libs === 1) sc += hard ? 48 : 30;
        else if (gi.libs === 2 && r.libs >= 2) sc += hard ? 22 : 14;
        else sc += 6;
      }
    }
    if (hard && adjOwn >= 1 && adjOpp >= 1) sc += 8;
    return sc;
  }

  function pickAiMove(st, diff = 'easy') {
    const b = st.b, legal = [];
    for (let i = 0; i < 81; i++) {
      const r = testMove(b, i, 'W', st.ko);
      if (r) legal.push({ i, r });
    }
    if (!legal.length) return -1;
    const hard = diff === 'hard';
    const stonesCount = b.filter(Boolean).length;
    let best = -1e9, bestIdx = -1;
    for (const { i, r } of legal) {
      let sc = scoreMove(b, i, r, 'W', stonesCount, hard);
      if (sc < -500) continue;
      sc += Math.random() * (hard ? 1.8 : 9.5);
      if (sc > best) { best = sc; bestIdx = i; }
    }
    if (bestIdx < 0 || (st.passes >= 1 && best < (hard ? 8 : 10))) return -1;
    return bestIdx;
  }

  function getHint(st) {
    const b = st.b, side = st.turn, stonesCount = b.filter(Boolean).length;
    let best = -1e9, bestIdx = -1, bestR = null;
    for (let i = 0; i < 81; i++) {
      const r = testMove(b, i, side, st.ko);
      if (!r) continue;
      const sc = scoreMove(b, i, r, side, stonesCount, true);
      if (sc > best) { best = sc; bestIdx = i; bestR = r; }
    }
    if (bestIdx < 0 || best < 2) return { idx: -1, reason: 'Đất đã khá kín, có thể Bỏ lượt (Pass) để tính điểm.' };
    const x = (bestIdx % 9) + 1, y = ((bestIdx / 9) | 0) + 1;
    const reason = bestR && bestR.captured > 0
      ? `Đặt ở (${x},${y}) bắt ngay ${bestR.captured} quân!`
      : `Thử điểm (${x},${y}) để giữ khí và mở rộng đất.`;
    return { idx: bestIdx, reason };
  }

  function newGame() {
    return {
      b: Array(81).fill(''), turn: 'B', capB: 0, capW: 0, ko: '', passes: 0,
      hist: [], last: -1, over: null, lastEv: 'start', lastCap: 0,
      msg: 'Lượt bạn (Đen) đi trước — đấu Cờ Vây 9×9 cùng Cụ Lợi (Komi 5.5)!'
    };
  }

  function play(st, idx, recordHist = true) {
    if (st.over) return { ok: false };
    if (recordHist) {
      st.hist.push({
        b: st.b.slice(), turn: st.turn, capB: st.capB, capW: st.capW,
        ko: st.ko, passes: st.passes, last: st.last, msg: st.msg,
        lastEv: st.lastEv, lastCap: st.lastCap
      });
    }
    if (idx === -1) {
      st.passes++;
      st.last = -1;
      st.lastCap = 0;
      if (st.passes >= 2) {
        const res = scoreArea(st.b, st.capB, st.capW);
        st.over = res.win;
        st.lastEv = res.win;
        st.msg = `Cả hai đã Bỏ lượt · Đen ${res.bPts} – Trắng ${res.wPts} (gồm Komi 5.5): ${res.win === 'win' ? 'Bạn thắng!' : 'Cụ Lợi thắng!'}`;
        return { ok: true, ev: res.win, captured: 0 };
      }
      st.turn = st.turn === 'B' ? 'W' : 'B';
      st.lastEv = 'pass';
      st.msg = st.turn === 'W'
        ? 'Bạn vừa Bỏ lượt · Cụ Lợi đang xem xét…'
        : 'Cụ Lợi Bỏ lượt · Đến lượt bạn (Bấm Bỏ lượt để tính điểm nếu đã kín đất).';
      return { ok: true, ev: 'pass', captured: 0 };
    }
    const r = testMove(st.b, idx, st.turn, st.ko);
    if (!r) {
      if (recordHist) st.hist.pop();
      return { ok: false, reason: 'Nước đi phạm luật (tự sát hoặc lặp Ko)!' };
    }
    st.b = r.nb; st.ko = r.nextKo; st.passes = 0; st.last = idx;
    st.lastCap = r.captured;
    st.lastEv = r.captured > 0 ? 'cap' : 'move';
    if (st.turn === 'B') st.capB += r.captured; else st.capW += r.captured;
    st.turn = st.turn === 'B' ? 'W' : 'B';
    st.msg = st.turn === 'W'
      ? (r.captured ? `Đen bắt ${r.captured} quân! Cụ Lợi đang tính…` : 'Cụ Lợi (Trắng) đang tính nước…')
      : (r.captured ? `Cụ Lợi bắt ${r.captured} quân! Đến lượt bạn (Đen).` : 'Đến lượt bạn (Đen).');
    return { ok: true, ev: st.lastEv, captured: r.captured };
  }

  return { N, STARS, newGame, play, pickAiMove, getHint, scoreArea, testMove };
})();
