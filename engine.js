/* =========================================================================
 * 三消核心（純邏輯，不碰畫面）→ 之後直接對照移植成 Swift 的 BoardEngine。
 * grid[r][c] = 顏色字元（'R','G','Y','B','O'）或 null。座標一律 [row, col]。
 * ========================================================================= */
(function () {
  const E = {};

  // 可重現的亂數（mulberry32）
  E.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    const f = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.weighted = (items, weights) => {
      const sum = weights.reduce((s, w) => s + w, 0);
      let x = f() * sum;
      for (let i = 0; i < items.length; i++) { x -= weights[i]; if (x < 0) return items[i]; }
      return items[items.length - 1];
    };
    return f;
  };

  E.clone = (g) => g.map((row) => row.slice());
  E.rows = (g) => g.length;
  E.cols = (g) => g[0].length;
  E.adjacent = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

  // 找出所有 ≥3 連線；相連（共用格子）的連線合成同一「組」（一次消除事件）
  E.findMatches = function (g) {
    const R = g.length, C = g[0].length, runs = [];
    for (let r = 0; r < R; r++) {
      let c = 0;
      while (c < C) {
        const k = g[r][c]; let e = c + 1;
        while (k && e < C && g[r][e] === k) e++;
        if (k && e - c >= 3) { const cells = []; for (let i = c; i < e; i++) cells.push([r, i]); runs.push({ kind: k, cells, len: e - c }); }
        c = e;
      }
    }
    for (let c = 0; c < C; c++) {
      let r = 0;
      while (r < R) {
        const k = g[r][c]; let e = r + 1;
        while (k && e < R && g[e][c] === k) e++;
        if (k && e - r >= 3) { const cells = []; for (let i = r; i < e; i++) cells.push([i, c]); runs.push({ kind: k, cells, len: e - r }); }
        r = e;
      }
    }
    // 合併共用格子的連線
    const groups = [];
    const key = (p) => p[0] * 100 + p[1];
    for (const run of runs) {
      const set = new Set(run.cells.map(key));
      const merged = groups.filter((gr) => gr.kind === run.kind && run.cells.some((p) => gr.set.has(key(p))));
      if (merged.length === 0) groups.push({ kind: run.kind, set, maxLen: run.len });
      else {
        const base = merged[0];
        set.forEach((k) => base.set.add(k));
        base.maxLen = Math.max(base.maxLen, run.len);
        for (let i = 1; i < merged.length; i++) { merged[i].set.forEach((k) => base.set.add(k)); base.maxLen = Math.max(base.maxLen, merged[i].maxLen); groups.splice(groups.indexOf(merged[i]), 1); }
      }
    }
    return groups.map((gr) => ({ kind: gr.kind, maxLen: gr.maxLen, cells: [...gr.set].map((k) => [Math.floor(k / 100), k % 100]) }));
  };

  E.hasMatch = (g) => E.findMatches(g).length > 0;

  E.swap = function (g, a, b) {
    const t = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = t;
  };

  E.wouldMatch = function (g, a, b) {
    const x = E.clone(g); E.swap(x, a, b); return E.findMatches(x);
  };

  // 所有可行交換：[{a, b, groups}]
  // jam（v0.7.8 果醬）：同尺寸的 0／層數 二維陣列；有果醬的格子不能交換，所以任何碰到果醬格的換法都不算可行
  E.findMoves = function (g, jam) {
    const R = g.length, C = g[0].length, out = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= R || c2 >= C) continue;
        if (jam && (jam[r][c] || jam[r2][c2])) continue;
        if (g[r][c] === g[r2][c2]) continue;
        const groups = E.wouldMatch(g, [r, c], [r2, c2]);
        if (groups.length) out.push({ a: [r, c], b: [r2, c2], groups });
      }
    }
    return out;
  };

  // 產生無現成配對、至少 minMoves 步可走的盤面
  E.generate = function (rows, cols, colors, rnd, minMoves, jamFn) {
    for (let tries = 0; tries < 500; tries++) {
      const g = [];
      for (let r = 0; r < rows; r++) {
        g.push([]);
        for (let c = 0; c < cols; c++) {
          let k, guard = 0;
          do { k = rnd.pick(colors); guard++; }
          while (guard < 20 && ((c >= 2 && g[r][c - 1] === k && g[r][c - 2] === k) || (r >= 2 && g[r - 1][c] === k && g[r - 2][c] === k)));
          g[r].push(k);
        }
      }
      if (!E.hasMatch(g) && E.findMoves(g, jamFn ? jamFn() : null).length >= minMoves) return g;
    }
    throw new Error('generate failed');
  };

  E.fromLayout = (layout) => layout.map((row) => row.split(''));

  // 洗牌：保留同樣的方塊，重新排列到沒有現成配對且至少 minMoves 步
  E.shuffle = function (g, rnd, minMoves, jam) {
    const R = g.length, C = g[0].length, all = [];
    g.forEach((row) => row.forEach((k) => all.push(k)));
    for (let tries = 0; tries < 300; tries++) {
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const x = []; for (let r = 0; r < R; r++) x.push(all.slice(r * C, r * C + C));
      if (!E.hasMatch(x) && E.findMoves(x, jam).length >= minMoves) return x;
    }
    return E.generate(R, C, [...new Set(all)], rnd, minMoves, jam ? () => jam : null);
  };

  // ---- v0.7.8 盤面新元素（tuning.unlock.boardElementDefs；levels[].board.elements） ----
  // 落葉 leaf：蓋在方塊上、不擋交換，跟著方塊走；方塊被消掉時一起走。果醬 jam：蓋在「格子」上（不跟方塊動），不能交換；
  // 旁邊（上下左右）的格子被消掉一次就 −1 層，自己這格被消掉（連消、線消掃到）直接擦掉。線消 lineClear：同色 ≥ minRun 連成一條，整行／整列都消。
  E.zeros = (rows, cols) => Array.from({ length: rows }, () => new Array(cols).fill(0));
  // 隨機放 n 個（不重疊 avoid 的格子）；回傳 [[r,c]…]
  E.pickCells = function (rows, cols, n, rnd, avoid) {
    const cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!avoid || !avoid[r][c]) cells.push([r, c]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    return cells.slice(0, Math.max(0, Math.min(n | 0, cells.length)));
  };
  // 線消：回傳「要多清的格子」（整行／整列的非空格；已在 groups 裡的不重複），並附 lines：[{dir:'row'|'col', index, kind}]
  E.lineSweep = function (g, minRun, groups) {
    const R = g.length, C = g[0].length, lines = [], seen = new Set(), extra = [];
    const have = new Set(); (groups || []).forEach((gr) => gr.cells.forEach((p) => have.add(p[0] * 100 + p[1])));
    const add = (r, c) => { const k = r * 100 + c; if (g[r][c] && !have.has(k) && !seen.has(k)) { seen.add(k); extra.push([r, c]); } };
    for (let r = 0; r < R; r++) {
      let c = 0;
      while (c < C) {
        const k = g[r][c]; let e = c + 1;
        while (k && e < C && g[r][e] === k) e++;
        if (k && e - c >= minRun) { lines.push({ dir: 'row', index: r, kind: k }); for (let i = 0; i < C; i++) add(r, i); }
        c = e;
      }
    }
    for (let c = 0; c < C; c++) {
      let r = 0;
      while (r < R) {
        const k = g[r][c]; let e = r + 1;
        while (k && e < R && g[e][c] === k) e++;
        if (k && e - r >= minRun) { lines.push({ dir: 'col', index: c, kind: k }); for (let i = 0; i < R; i++) add(i, c); }
        r = e;
      }
    }
    return { cells: extra, lines };
  };
  // 這次消掉的格子（cleared：[[r,c]…]）對 jam 的影響：自己被消掉 → 清 0；相鄰的格子（沒被消掉）→ −1 層。回傳被擦掉／減層的格子
  E.wipeJam = function (jam, cleared) {
    const R = jam.length, C = jam[0].length, out = [], has = new Set(cleared.map((p) => p[0] * 100 + p[1]));
    cleared.forEach(([r, c]) => { if (jam[r][c]) { jam[r][c] = 0; out.push([r, c]); } });
    const hit = new Set();
    cleared.forEach(([r, c]) => [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= R || cc >= C || !jam[rr][cc] || has.has(rr * 100 + cc)) return;
      hit.add(rr * 100 + cc);
    }));
    hit.forEach((k) => { const rr = Math.floor(k / 100), cc = k % 100; jam[rr][cc] = Math.max(0, jam[rr][cc] - 1); out.push([rr, cc]); });
    return out;
  };
  // 重力時落葉跟著方塊（moves 是 collapse 的回傳；由下往上處理，不會踩到還沒搬的格子）
  E.moveLeaf = function (leaf, moves) {
    moves.forEach((m) => { if (m.spawned) { leaf[m.to[0]][m.to[1]] = 0; return; } leaf[m.to[0]][m.to[1]] = leaf[m.from[0]][m.from[1]]; leaf[m.from[0]][m.from[1]] = 0; });
  };

  // 把 cells 清成 null
  E.clearCells = function (g, cells) { cells.forEach(([r, c]) => { g[r][c] = null; }); };

  // 重力＋補新方塊。spawn(col) 回傳新顏色。
  // 回傳 moves：[{from:[r,c]（新方塊 r 為負數），to:[r,c], kind, spawned}]
  E.collapse = function (g, spawn) {
    const R = g.length, C = g[0].length, moves = [];
    for (let c = 0; c < C; c++) {
      let write = R - 1;
      for (let r = R - 1; r >= 0; r--) {
        if (g[r][c] !== null) {
          if (write !== r) { g[write][c] = g[r][c]; g[r][c] = null; moves.push({ from: [r, c], to: [write, c], kind: g[write][c], spawned: false }); }
          write--;
        }
      }
      let n = 0;
      for (let r = write; r >= 0; r--) {
        n++;
        const k = spawn(c);
        g[r][c] = k;
        moves.push({ from: [-n, c], to: [r, c], kind: k, spawned: true });
      }
    }
    return moves;
  };


  // 這一格是否落在 ≥3 的同色橫線或直線上
  E.inLine = function (g, r, c) {
    const k = g[r][c]; if (!k) return false;
    const R = g.length, C = g[0].length;
    let n = 1, i = c - 1; while (i >= 0 && g[r][i] === k) { n++; i--; }
    i = c + 1; while (i < C && g[r][i] === k) { n++; i++; }
    if (n >= 3) return true;
    n = 1; i = r - 1; while (i >= 0 && g[i][c] === k) { n++; i--; }
    i = r + 1; while (i < R && g[i][c] === k) { n++; i++; }
    return n >= 3;
  };

  // 補子防連鎖（v0.7 cascade.refillNoMatchChance）：
  // spawnedCells＝補進的格子，照補進順序（逐欄、由下往上）逐格檢查：該格已落在 ≥3 同色線上、且 rnd() < chance，
  // 就改成「放進去不會連成線」的顏色，從這些顏色中照 weights（顏色字元 → 權重，與生成同一組）重抽；沒有可用顏色就保留原色。
  // 必須在落下動畫開始前呼叫。回傳被改色的格子數。
  E.dampenSpawns = function (g, spawnedCells, rnd, chance, weights) {
    if (!(chance > 0)) return 0;
    const colors = Object.keys(weights);
    let changed = 0;
    for (const [r, c] of spawnedCells) {
      if (!E.inLine(g, r, c) || !(rnd() < chance)) continue;
      const orig = g[r][c], cand = [], cw = [];
      for (const ch of colors) {
        if (ch === orig) continue;
        g[r][c] = ch;
        if (!E.inLine(g, r, c)) { cand.push(ch); cw.push(weights[ch]); }
      }
      if (cand.length) { g[r][c] = rnd.weighted(cand, cw); changed++; } else g[r][c] = orig;
    }
    return changed;
  };

  if (typeof window !== 'undefined') window.Engine = E; else if (typeof module !== 'undefined') module.exports = E;
})();
