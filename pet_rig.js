/* 小吉骨架試玩頁：依 art/xiaoji_parts/README.md 的 pivot、父節點、z 順序，用 canvas 組出側面與正面骨架。
 * 獨立頁面，不載入也不修改 game.js。
 * 網址參數：
 *   ?action=run        開始時的動作（side_idle/walk/run/jump/circle/side_happy/front_idle/front_happy/belly/sleepy）
 *   ?reduce=1          減少動態：不走、不跑、不跳，只眨眼、換表情、輕微搖尾
 *   ?t=0.42            固定在動作開始後 t 秒（截圖用，不會自己跑）
 *   ?inspect=limits    檢查模式：所有關節轉到安全上限（dir=1 正轉、dir=-1 反轉），忽略動畫
 *   ?pivots=1          畫出關節點
 *   ?solo=side_body    只畫某一件（檢查用）
 */
(function () {
  'use strict';
  const C = window.PET_RIG_CONFIG;
  const L = C.limits;
  const qs = new URLSearchParams(location.search);
  const REDUCE = qs.get('reduce') === '1';
  const INSPECT = qs.get('inspect');
  const INSPECT_DIR = qs.get('dir') === '-1' ? -1 : 1;
  const SHOW_PIVOTS = qs.get('pivots') === '1';
  const SOLO = qs.get('solo');
  const FIXED_T = qs.has('t') ? parseFloat(qs.get('t')) : null;
  const STILL = qs.get('still') === '1';   // 靜止拼合：所有角度 0，不眨眼
  const DEBUG = qs.get('debug') === '1';
  const RAW = qs.get('raw') === '1';
  // ?from=run&fadek=0.5：停在從 from 切換到 action 的淡入淡出中間（fadek 0..1），截圖用
  const FROM = qs.get('from');
  const FADEK = qs.has('fadek') ? parseFloat(qs.get('fadek')) : null;   // 顯示目前角度

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = C.stage.width * DPR; canvas.height = C.stage.height * DPR;

  // ---------- 素材 ----------
  const images = {};
  const missing = [];
  function loadAll() {
    const list = [];
    for (const rig of ['side', 'front']) for (const p of C[rig].parts) list.push([p.name, rig + '/' + p.name + '.png']);
    list.push(['pose_belly_up', 'poses/pose_belly_up.png'], ['pose_sleepy', 'poses/pose_sleepy.png']);
    return Promise.all(list.map(([n, f]) => new Promise(res => {
      const im = new Image();
      im.onload = () => { images[n] = im; res(); };
      im.onerror = () => { missing.push(f); res(); };
      im.src = C.artRoot + f;
    })));
  }

  // ---------- 骨架 ----------
  function buildRig(def) {
    const by = {};
    for (const p of def.parts) by[p.name] = Object.assign({}, p, { angle: 0 });
    const order = def.parts.slice().sort((a, b) => a.z - b.z).map(p => p.name);
    return { def, by, order, root: def.root };
  }
  const RIGS = { side: buildRig(C.side), front: buildRig(C.front) };

  function limitFor(p) {
    switch (p.kind) {
      case 'legUpper': return L.legUpper;
      case 'legLower': return L.legLower;
      case 'tail': case 'frontTail': return L.tail;
      case 'ear': return L.ear;
      case 'headSide': return L.headSide;
      case 'headFront': return L.headFront;
      case 'body': return L.body;
      default: return 0;
    }
  }
  const clampHits = {};
  function setAngle(rig, name, deg) {
    const p = rig.by[name]; if (!p) return;
    const lim = limitFor(p);
    let v = deg;
    if (v > lim) { v = lim; clampHits[name] = (clampHits[name] || 0) + 1; }
    if (v < -lim) { v = -lim; clampHits[name] = (clampHits[name] || 0) + 1; }
    p.angle = v;
  }
  function resetRig(rig) { for (const n in rig.by) rig.by[n].angle = 0; }

  // 2D 仿射矩陣 [a b c d e f]（canvas 慣例）
  const mul = (m, n) => [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  function rotAbout(px, py, deg) { // deg 正值＝逆時針
    const r = -deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    const R = [c, s, -s, c, 0, 0];
    return mul(mul([1, 0, 0, 1, px, py], R), [1, 0, 0, 1, -px, -py]);
  }
  // 部件的世界矩陣＝父矩陣 × 繞自己 pivot 的旋轉（和美術 compose.py 的做法一致）
  function worldOf(rig, name, rootM, cache) {
    if (cache[name]) return cache[name];
    const p = rig.by[name];
    const pm = p.parent ? worldOf(rig, p.parent, rootM, cache) : rootM;
    const m = p.angle ? mul(pm, rotAbout(p.pivot[0], p.pivot[1], p.angle)) : pm;
    cache[name] = m; return m;
  }

  // ---------- 動作 ----------
  const S = {
    action: 'side_idle', prev: null, fade: 1, t: 0, fadeT: 0,
    paused: false,
  };
  const TAU = Math.PI * 2;
  const smooth = x => x * x * (3 - 2 * x);

  // 眨眼：回傳 0..1（1＝閉眼）。側面用 side_eye_closed；正面沒有另外的閉眼圖，用 front_eyes_closed（笑瞇眼）。
  function blinkAmount(t, period, dur) {
    const ph = (t % period) / dur;
    if (ph >= 1) return 0;
    return ph < 0.5 ? smooth(ph * 2) : smooth((1 - ph) * 2);
  }

  function newPose() {
    return {
      rig: 'side', angles: {}, dx: 0, dy: 0, flip: 1, sx: 1, sy: 1, rot: 0,
      eye: 'base', mouth: 'base', eyeAlpha: 1, shadowScale: 1, shadowAlpha: 1,
      poseImg: null,
    };
  }

  function sideLegs(P, ph, ampU, ampL, kneeBend) {
    // 對角步：近前＋遠後同相，遠前＋近後反相
    const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
    const legs = [
      ['side_leg_front_near', s], ['side_leg_hind_far', s],
      ['side_leg_front_far', s2], ['side_leg_hind_near', s2],
    ];
    for (const [n, v] of legs) {
      P.angles[n + '_upper'] = ampU * v;
      // 下段：跟著擺，另外在往後收時多彎一點
      const bend = kneeBend * Math.max(0, -v);
      P.angles[n + '_lower'] = ampL * v * 0.6 + (n.includes('hind') ? -bend : bend);
    }
  }

  function compute(action, t) {
    const P = newPose();
    const B = C.blink;
    const reduce = REDUCE;
    switch (action) {
      case 'side_idle': {
        P.rig = 'side';
        const br = Math.sin(t * TAU / 2.6);
        if (!reduce) { P.sy = 1 + 0.012 * br; P.sx = 1 - 0.004 * br; P.angles.side_head = 1.5 * Math.sin(t * TAU / 3.9); }
        P.angles.side_tail_base = (reduce ? 6 : 14) * Math.sin(t * TAU / 0.9);
        P.angles.side_tail_tip = (reduce ? 4 : 12) * Math.sin(t * TAU / 0.9 - 0.8);
        if (!reduce) { P.angles.side_ear_near = 3 * Math.sin(t * TAU / 2.6); P.angles.side_ear_far = 3 * Math.sin(t * TAU / 2.6 + 0.5); }
        const bl = blinkAmount(t + 0.7, B.period, B.dur);
        if (bl > 0.5) P.eye = 'closed';
        break;
      }
      case 'walk': {
        P.rig = 'side';
        if (reduce) return compute('side_idle', t);
        const T = 0.8, ph = t * TAU / T;
        sideLegs(P, ph, 16, 18, 14);
        P.dy = -5 * Math.abs(Math.sin(ph));
        P.angles.side_head = 2 * Math.sin(ph);
        P.angles.side_tail_base = 10 + 8 * Math.sin(ph);
        P.angles.side_tail_tip = 8 * Math.sin(ph - 0.7);
        P.angles.side_ear_near = 4 * Math.sin(ph);
        if (blinkAmount(t, B.period, B.dur) > 0.5) P.eye = 'closed';
        break;
      }
      case 'run': {
        P.rig = 'side';
        if (reduce) return compute('side_idle', t);
        const T = 0.42, ph = t * TAU / T;
        sideLegs(P, ph, 20, 25, 22);
        P.dy = -16 * Math.max(0, Math.sin(ph * 2 - 0.6));
        P.rot = 3 * Math.sin(ph);
        P.angles.side_head = -4 + 3 * Math.sin(ph);
        P.angles.side_ear_near = -8 + 6 * Math.sin(ph);
        P.angles.side_ear_far = -6 + 6 * Math.sin(ph + 0.4);
        P.angles.side_tail_base = 12 + 8 * Math.sin(ph * 2);
        P.angles.side_tail_tip = 10 * Math.sin(ph * 2 - 0.9);
        P.mouth = 'tongue';
        break;
      }
      case 'jump': {
        P.rig = 'side';
        if (reduce) return compute('side_idle', t);
        const T = 1.8, u = (t % T) / T;
        // 0–0.25 蹲下、0.25–0.35 蹬地、0.35–0.75 空中、0.75–0.85 落地、0.85–1 站好
        let crouch = 0, air = 0, h = 0;
        if (u < 0.25) crouch = smooth(u / 0.25);
        else if (u < 0.35) { crouch = 1 - smooth((u - 0.25) / 0.1); }
        else if (u < 0.75) { air = Math.sin((u - 0.35) / 0.4 * Math.PI); h = air; }
        else if (u < 0.85) crouch = Math.sin((u - 0.75) / 0.1 * Math.PI);
        const ext = (u >= 0.25 && u < 0.4) ? Math.sin((u - 0.25) / 0.15 * Math.PI) : 0;
        P.dy = 26 * crouch - 150 * h - 10 * ext;
        P.sx = 1 + 0.03 * crouch; P.sy = 1 - 0.05 * crouch;
        // 前腳：蹲下往前收、空中往前伸
        for (const n of ['side_leg_front_near', 'side_leg_front_far']) {
          P.angles[n + '_upper'] = -15 * crouch + 20 * air + 16 * ext * 0.5;
          P.angles[n + '_lower'] = 24 * crouch - 18 * air;
        }
        for (const n of ['side_leg_hind_near', 'side_leg_hind_far']) {
          P.angles[n + '_upper'] = 16 * crouch - 20 * air - 12 * ext;
          P.angles[n + '_lower'] = -24 * crouch + 18 * air;
        }
        P.angles.side_head = -8 * crouch + 10 * air;
        P.angles.side_ear_near = 10 * air - 6 * crouch;
        P.angles.side_ear_far = 8 * air;
        P.angles.side_tail_base = -10 * crouch + 18 * air;
        P.angles.side_tail_tip = 12 * air;
        P.shadowScale = 1 - 0.35 * h; P.shadowAlpha = 1 - 0.4 * h;
        P.mouth = air > 0.3 ? 'tongue' : 'base';
        break;
      }
      case 'circle': {
        P.rig = 'side';
        if (reduce) return compute('side_idle', t);
        const T = 0.42, ph = t * TAU / T;
        sideLegs(P, ph, 20, 25, 22);
        P.dy = -16 * Math.max(0, Math.sin(ph * 2 - 0.6));
        P.angles.side_head = -4 + 3 * Math.sin(ph);
        P.angles.side_ear_near = -8 + 6 * Math.sin(ph);
        P.angles.side_tail_base = 12 + 8 * Math.sin(ph * 2);
        P.angles.side_tail_tip = 10 * Math.sin(ph * 2 - 0.9);
        P.mouth = 'tongue';
        // 沿弧線：x 走餘弦，y 走一點正弦（橢圓的前半圈），到兩端水平翻面
        const TC = 4.0, a = t * TAU / TC;
        P.dx = 330 * Math.cos(a);
        P.arcY = 40 * Math.sin(a);
        P.flip = Math.sin(a) > 0 ? -1 : 1;   // 往左跑時翻面
        P.turnK = Math.abs(Math.sin(a));       // 接近兩端時壓扁，做轉身感
        break;
      }
      case 'side_happy': {
        P.rig = 'side';
        const w = Math.sin(t * TAU / 0.45);
        P.eye = 'happy'; P.mouth = 'tongue';
        P.angles.side_tail_base = (reduce ? 6 : 18) * w;
        P.angles.side_tail_tip = (reduce ? 4 : 16) * Math.sin(t * TAU / 0.45 - 0.8);
        if (!reduce) {
          P.dy = -10 * Math.abs(Math.sin(t * TAU / 0.9));
          P.angles.side_head = 6 * Math.sin(t * TAU / 1.8);
          P.angles.side_ear_near = 6 * Math.sin(t * TAU / 0.9);
        } else P.angles.side_head = 3;
        break;
      }
      case 'front_idle': {
        P.rig = 'front';
        const br = Math.sin(t * TAU / 2.8);
        if (!reduce) { P.sy = 1 + 0.012 * br; P.angles.front_head = 2 * Math.sin(t * TAU / 4.5); }
        P.angles.front_tail = (reduce ? 6 : 14) * Math.sin(t * TAU / 0.8);
        if (!reduce) { P.angles.front_ear_left = 2 * br; P.angles.front_ear_right = -2 * br; }
        if (blinkAmount(t + 0.4, B.period, B.dur) > 0.5) P.eye = 'happy';
        break;
      }
      case 'front_happy': {
        P.rig = 'front';
        P.eye = 'happy'; P.mouth = 'tongue';
        // 歪頭：慢慢歪到最大再回來，兩邊輪流
        const cyc = (t % 3.2) / 3.2;
        let tilt;
        if (cyc < 0.25) tilt = smooth(cyc / 0.25);
        else if (cyc < 0.5) tilt = 1;
        else if (cyc < 0.75) tilt = 1 - 2 * smooth((cyc - 0.5) / 0.25);
        else tilt = -1 + smooth((cyc - 0.75) / 0.25);
        P.angles.front_head = (reduce ? 8 : 14) * tilt;
        // 抖耳：一陣一陣快速抖
        const burst = (t % 1.6);
        const shake = (!reduce && burst < 0.6) ? Math.sin(burst * TAU / 0.15) * (1 - burst / 0.6) : 0;
        P.angles.front_ear_left = 15 * shake - 4 * tilt;
        P.angles.front_ear_right = -15 * shake - 4 * tilt;
        P.angles.front_tail = (reduce ? 6 : 18) * Math.sin(t * TAU / 0.4);
        if (!reduce) P.dy = -6 * Math.abs(Math.sin(t * TAU / 0.8));
        break;
      }
      case 'belly': P.poseImg = 'pose_belly_up'; break;
      case 'sleepy': P.poseImg = 'pose_sleepy'; break;
    }
    return P;
  }

  function stillPose(action) {
    const P = newPose();
    if (action === 'belly') P.poseImg = 'pose_belly_up';
    else if (action === 'sleepy') P.poseImg = 'pose_sleepy';
    else if (action.startsWith('front')) P.rig = 'front';
    if (qs.get('expr') === 'happy') { P.eye = 'happy'; P.mouth = 'tongue'; }
    return P;
  }

  function inspectPose() {
    const P = newPose();
    const d = INSPECT_DIR;
    const which = qs.get('rig') || (S.action.startsWith('front') ? 'front' : 'side');
    P.rig = which;
    const rig = RIGS[which];
    for (const n in rig.by) {
      const p = rig.by[n];
      if (p.kind && p.kind !== 'body') P.angles[n] = d * limitFor(p);
    }
    if (qs.get('expr') === 'happy') { P.eye = 'happy'; P.mouth = 'tongue'; }
    const only = qs.get('only'); // 只轉某些種類，例如 only=head
    if (only) for (const n in P.angles) { if (!(rig.by[n].kind || '').startsWith(only)) P.angles[n] = 0; }
    const deg = qs.get('deg');
    if (deg !== null && only) for (const n in P.angles) { if ((rig.by[n].kind || '').startsWith(only)) P.angles[n] = parseFloat(deg) * d; }
    return P;
  }

  // ---------- 畫 ----------
  function rootMatrix(P) {
    const s = C.scale;
    const rig = RIGS[P.rig];
    const rp = rig.by[rig.root].pivot;
    // 讓身體中心落在舞台中間偏上，腳底接近地面
    if (RAW) return [1, 0, 0, 1, 0, 0];   // ?raw=1：1024 畫布原尺寸，方便和 preview_composite 比對
    const cx = C.stage.width / 2 + P.dx;
    const cy = 470 + P.dy + (P.arcY || 0);
    let m = [1, 0, 0, 1, cx, cy];
    if (P.flip === -1) {
      // 翻面時繞狗的水平中心翻，讓位置不變
      const off = (512 - rp[0]) * s;
      m = mul(m, [1, 0, 0, 1, off, 0]);
      m = mul(m, [-1, 0, 0, 1, 0, 0]);
      m = mul(m, [1, 0, 0, 1, -off, 0]);
    }
    if (P.turnK !== undefined) m = mul(m, [0.8 + 0.2 * P.turnK, 0, 0, 1, 0, 0]);
    if (P.rot) m = mul(m, rotAbout(0, 0, P.rot));
    // 呼吸縮放以腳底為中心
    const footY = (890 - rp[1]) * s;
    m = mul(m, [1, 0, 0, 1, 0, footY]);
    m = mul(m, [s * P.sx, 0, 0, s * P.sy, 0, 0]);
    m = mul(m, [1, 0, 0, 1, 0, -footY]);
    m = mul(m, [1, 0, 0, 1, -rp[0], -rp[1]]);
    return m;
  }

  function drawRig(P, alpha) {
    const rig = RIGS[P.rig];
    resetRig(rig);
    for (const n in P.angles) setAngle(rig, n, P.angles[n]);
    const rootM = rootMatrix(P);
    const cache = {};
    const pivots = [];
    for (const name of rig.order) {
      const p = rig.by[name];
      if (SOLO && SOLO !== name) continue;
      if (p.expr) {
        if (p.expr === 'eyeOpen' && P.eye !== 'open') continue;
        if (p.expr === 'eyeHappy' && P.eye !== 'happy') continue;
        if (p.expr === 'eyeClosed' && P.eye !== 'closed') continue;
        if (p.expr === 'mouthClosed' && P.mouth !== 'closed') continue;
        if (p.expr === 'mouthTongue' && P.mouth !== 'tongue') continue;
      }
      const im = images[name]; if (!im) continue;
      let m = worldOf(rig, name, rootM, cache);
      ctx.save();
      ctx.globalAlpha = alpha * (p.group === 'shadow' ? P.shadowAlpha : 1);
      if (p.group === 'shadow' && P.shadowScale !== 1) {
        m = mul(m, rotAbout(p.pivot[0], p.pivot[1], 0));
        m = mul(m, mul([1, 0, 0, 1, p.pivot[0], p.pivot[1]], mul([P.shadowScale, 0, 0, 1, 0, 0], [1, 0, 0, 1, -p.pivot[0], -p.pivot[1]])));
      }
      ctx.setTransform(DPR * m[0], DPR * m[1], DPR * m[2], DPR * m[3], DPR * m[4], DPR * m[5]);
      ctx.drawImage(im, 0, 0);
      ctx.restore();
      if (SHOW_PIVOTS && p.group !== 'shadow') pivots.push([name, apply(m, p.pivot[0], p.pivot[1])]);
    }
    if (SHOW_PIVOTS) {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.font = '13px sans-serif';
      for (const [n, q] of pivots) {
        ctx.fillStyle = '#e0203a'; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(n.replace(/^(side|front)_/, ''), q[0] + 7, q[1] - 6);
      }
    }
    return { rigObj: rig, cache, rootM };
  }

  function drawPoseImg(P, alpha) {
    const im = images[P.poseImg]; if (!im) return;
    const s = C.scale;
    // 姿勢圖腳底 y≈900，和側面腳底差不多；置中
    const x = C.stage.width / 2 - 512 * s, y = 470 - 560 * s;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(im, x, y, 1024 * s, 1024 * s);
    ctx.restore();
  }

  function drawOne(action, t, alpha) {
    const P = (INSPECT === 'limits' && action === S.action) ? inspectPose() : STILL ? stillPose(action) : compute(action, t);
    if (P.poseImg) { drawPoseImg(P, alpha); return { pose: P }; }
    return drawRig(P, alpha);
  }

  let lastInfo = null;
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // 地面
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(C.stage.width / 2, C.groundY - 10, 560, 40, 0, 0, TAU); ctx.fill();
    const k = S.prev ? Math.min(1, S.fadeT / C.fadeSec) : 1;
    if (S.prev && k < 1) drawOne(S.prev, S.prevT || 0, 1 - k);
    lastInfo = drawOne(S.action, S.t, S.prev ? k : 1);
    if (k >= 1) S.prev = null;
    drawHud();
  }

  function drawHud() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const act = C.actions.find(a => a.id === S.action);
    ctx.fillStyle = '#3b2a1e'; ctx.font = 'bold 34px "PingFang TC","Noto Sans TC",sans-serif';
    ctx.fillText('小吉骨架試玩：' + (act ? act.label : S.action) + (REDUCE ? '（減少動態）' : ''), 40, 60);
    ctx.font = '20px "PingFang TC","Noto Sans TC",sans-serif';
    ctx.fillStyle = '#5a4636';
    let line = '安全轉角：腿上段 ±' + L.legUpper + '°、下段 ±' + L.legLower + '°、尾巴每段 ±' + L.tail + '°、側面頭 ±' + L.headSide + '°、正面頭 ±' + L.headFront + '°、耳朵 ±' + L.ear + '°';
    ctx.fillText(line, 40, 92);
    if (REDUCE && act && act.move) ctx.fillText('減少動態開啟中：這個動作改成待機（只眨眼、輕微搖尾）', 40, 120);
    if (missing.length) { ctx.fillStyle = '#b00020'; ctx.fillText('缺少素材：' + missing.join('、'), 40, 146); }
    // 目前角度
    if (!DEBUG || !lastInfo || !lastInfo.rigObj) return;
    const rig = lastInfo.rigObj;
    ctx.font = '16px monospace'; ctx.fillStyle = '#3b2a1e';
    let y = 150;
    ctx.fillText('目前角度', 1120, y); y += 22;
    for (const n of rig.order) {
      const p = rig.by[n]; if (!p.kind || p.kind === 'body' || p.group === 'shadow') continue;
      ctx.fillText((n.replace(/^(side|front)_/, '') + ' ' + p.angle.toFixed(1) + '°').padEnd(30), 1100, y); y += 19;
    }
  }

  // ---------- 控制 ----------
  function setAction(id) {
    if (!C.actions.some(a => a.id === id)) return;
    if (id === S.action) return;
    S.prev = S.action; S.prevT = S.t; S.fadeT = 0;
    S.action = id; S.t = 0;
    updateButtons();
  }
  function updateButtons() {
    document.querySelectorAll('.act').forEach(b => b.classList.toggle('on', b.dataset.id === S.action));
  }
  function buildButtons() {
    const bar = document.getElementById('buttons');
    for (const a of C.actions) {
      const b = document.createElement('button');
      b.className = 'act'; b.dataset.id = a.id; b.textContent = a.label;
      b.addEventListener('click', () => setAction(a.id));
      bar.appendChild(b);
    }
    updateButtons();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (FIXED_T === null && !S.paused) { S.t += dt; S.fadeT += dt; if (S.prev) S.prevT += dt; }
    render();
    requestAnimationFrame(loop);
  }

  function fit() {
    const k = Math.min(window.innerWidth / C.stage.width, window.innerHeight / C.stage.height);
    document.getElementById('wrap').style.transform = 'scale(' + k + ')';
  }
  window.addEventListener('resize', fit);

  window.PETRIG = {
    setAction, config: C, state: S, missing,
    seek(t) { S.t = t; S.fadeT = 99; S.prev = null; render(); },
    angles() { const o = {}; if (lastInfo && lastInfo.rigObj) for (const n in lastInfo.rigObj.by) o[n] = lastInfo.rigObj.by[n].angle; return o; },
    clampHits,
    info() { return { action: S.action, prev: S.prev, t: S.t, fadeT: S.fadeT }; },
    reduce: REDUCE,
  };

  loadAll().then(() => {
    buildButtons(); fit();
    const a = qs.get('action'); if (a && C.actions.some(x => x.id === a)) S.action = a;
    updateButtons();
    if (FIXED_T !== null) { S.t = FIXED_T; S.fadeT = 99; }
    if (FROM && FADEK !== null && C.actions.some(x => x.id === FROM)) {
      S.prev = FROM; S.prevT = FIXED_T !== null ? FIXED_T : 0; S.fadeT = FADEK * C.fadeSec; S.paused = true;
    }
    window.PETRIG.ready = true;
    requestAnimationFrame(loop);
  });
})();
