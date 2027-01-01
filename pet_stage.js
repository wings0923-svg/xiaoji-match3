/* 小吉＋媽媽的舞台（v0.7.17 連續條／小吉狀態／待機行為；UIUX v0.9.7 §14N）
 * 重用 pet_rig_config.js（分件、pivot、z、轉角上限）與 demo_pet_rig.html 驗證過的動作公式（pet_rig.js），
 * 加上：姿勢圖（art/xiaoji_parts/poses）、媽媽分件（art/mom_parts）、狀態機（分區＋滯後＋1.2 秒）、
 * 待機排程器（跑跳繞圈、媽媽互動）、事件優先序、交換後 0.35 秒內收尾、低值提示泡泡。
 * 所有門檻／頻率／秒數讀 tuning.petState、tuning.bars；tuning 只有文字沒有數字欄位的值放 CONFIG.petUi（見 config.js）。
 * 角度：正值＝畫面上逆時針（和美術 README、SpriteKit zRotation 同向）。座標：1024 畫布 px、左上原點。
 */
(function () {
  'use strict';
  const RC = window.PET_RIG_CONFIG, META = window.PET_ART_META;
  if (META.xiaoji && !META.xiaoji.prop_plush && META.xiaoji.pose_carry_toy_prop_plush) META.xiaoji.prop_plush = META.xiaoji.pose_carry_toy_prop_plush;   // 叼玩具放下的布偶（同一張 props 圖）
  // 角色拆件放在原型資料夾內 skins/<skin>/rig_art/（原本 ../art/，只打包 prototype/ 推 GitHub Pages 會 404）
  const SKINDIR = 'skins/' + ((window.CONFIG && CONFIG.skin) || 'lineart') + '/';
  const ART = SKINDIR + 'rig_art/';
  const TAU = Math.PI * 2, smooth = (x) => x * x * (3 - 2 * x), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const T = (x, y) => [1, 0, 0, 1, x, y], Sc = (sx, sy) => [sx, 0, 0, sy, 0, 0];
  function Rot(deg) { const r = -deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; }
  const rotAbout = (px, py, deg) => mul(mul(T(px, py), Rot(deg)), T(-px, -py));

  // ---------- 素材 ----------
  const IM = {}, MISSING = [];
  const POSE_LAYERED = { pose_sit_pant: 1, pose_beg_stand: 1, pose_carry_toy: 1, pose_circle_back: 1, pose_turn_34front: 1, pose_lie_headup: 1 };   // v0.9.8：抬頭趴（尾巴繞 830,772）
  const SWAY = ['m2', 'm1', '0', 'p1', 'p2'];
  // ---------- 正式逐格精靈表（skins/<skin>/manifest.js 的 petSprites） ----------
  const SPR = ((window.SKINS || {})[(window.CONFIG && CONFIG.skin) || 'lineart'] || {}).petSprites || null;
  const SA = (SPR && SPR.animations) || {};
  const hasSprites = !!SPR && ['idle_front_calm','happy_hop','trot','eat_treat','pet_happy','tired_rest'].every((n) => !!SA[n]);
  const sprDur = (n) => SA[n].frames / SA[n].fps;
  function spriteFrame(n, t, mode) {
    const a = SA[n], tt = Math.max(0, t || 0);
    let i = Math.floor(tt * a.fps + 1e-7);
    if (mode === 'loop' || (mode == null && a.loop)) return i % a.frames;
    return Math.min(a.frames - 1, i);
  }
  // mode: loop＝循環；once＝播完停在最後一格；onceIdle＝播完回待機
  function SP(n, t, extra, mode) {
    let anim = n, tt = Math.max(0, t || 0);
    if (mode === 'onceIdle' && tt >= sprDur(n)) { tt -= sprDur(n); anim = 'idle_front_calm'; mode = 'loop'; }
    const frame = spriteFrame(anim, tt, mode === 'onceIdle' ? 'once' : mode);
    return Object.assign({ kind: 'sprite', anim, frame, cx: 0, gy: 0 }, extra || {});
  }
  function storySprite(n, t, mode) { return SP(n, t, {}, mode); }
  function staticSprite(d) {
    if (!d || d.kind !== 'sprite') return d;
    let n = d.anim;
    if (n === 'trot' || n === 'happy_hop') n = 'idle_front_calm';
    // 吃東西保留低頭吃的一格；其他動作固定第一格
    const frame = n === 'eat_treat' ? 1 : 0;
    return Object.assign({}, d, { anim: n, frame, dx: 0, dy: 0, flip: (n === 'eat_treat' || n === 'tired_rest') ? (d.flip || 1) : 1, sx: 1, sy: 1, rot: 0 });
  }
  function spriteUnion(n) {
    const b = SA[n].bbox;
    return [Math.min(...b.map((v) => v[0])), Math.min(...b.map((v) => v[1])), Math.max(...b.map((v) => v[2])), Math.max(...b.map((v) => v[3]))];
  }

  let loadP = null;
  function preload() {
    if (loadP) return loadP;
    const one = (n, src, f, alt) => new Promise((res) => { const im = new Image(); im.onload = () => { IM[n] = im; res(); }; im.onerror = () => { if (alt) { alt = null; im.src = alt; return; } MISSING.push(f); res(); }; im.src = src; });
    const loadList = (items) => Promise.all(items.map(([n, f, alt]) => one(n, f.indexOf('skins/') === 0 ? f : ART + f, f, alt ? SKINDIR + alt : null)));
    // 首頁先只載媽媽正面和待機小吉，其他圖等這兩樣到了再載，避免搶頻寬、也避免 iPad 一次解開太多大圖。
    const first = [];
    for (const n of META.momRig.order) first.push([n, SKINDIR + 'mom_v4/front_crop/' + n + '.webp', 'mom_v4/front/' + n + '.png']);
    first.push(['hint_bubble', 'ui_hint_bubble/hint_bubble@3x.png']);
    if (hasSprites && SA.idle_front_calm) first.push(['sprite_idle_front_calm', SKINDIR + SA.idle_front_calm.src]);
    else for (const p of RC.front.parts) first.push([p.name, 'xiaoji_parts/front/' + p.name + '.png']);

    const later = [];
    const rigs = hasSprites ? ['side'] : ['side'];
    for (const rig of rigs) for (const p of RC[rig].parts) later.push([p.name, 'xiaoji_parts/' + rig + '/' + p.name + '.png']);
    later.push(['side_prop_toy_in_mouth', 'xiaoji_parts/side/side_prop_toy_in_mouth.png']);
    const layered = hasSprites ? ['pose_sit_pant'] : Object.keys(POSE_LAYERED);
    for (const n of layered) { later.push([n + '_body', 'xiaoji_parts/poses/layers/' + n + '_body.png'], [n + '_tail', 'xiaoji_parts/poses/layers/' + n + '_tail.png']); }
    if (!hasSprites) for (const n of ['pose_sleepy', 'pose_lie_droop', 'pose_rest_eyes_closed', 'avatar_happy_static']) later.push([n, 'xiaoji_parts/poses/' + n + '.png']);
    for (const k of SWAY) later.push(['rub_sway_' + k + '_body', 'xiaoji_parts/poses/rub_sway/rub_sway_' + k + '_body.png'], ['rub_sway_' + k + '_tail', 'xiaoji_parts/poses/rub_sway/rub_sway_' + k + '_tail.png']);
    later.push(['prop_plush', 'xiaoji_parts/poses/props/pose_carry_toy_prop_plush.png']);
    const V = 'skins/' + ((window.CONFIG && CONFIG.skin) || 'lineart') + '/v099/';
    for (const n of ['pose_shiver', 'pose_shake_water', 'pose_head_down', 'pose_carry_toy_squeaky_ball', 'pose_shake_water_body', 'pose_shake_water_tail', 'pose_head_down_body', 'pose_head_down_tail', 'pose_shake_water_drops']) later.push([n, V + n + '.png']);
    for (const n of ['mom_pose_cheer', 'mom_pose_point', 'mom_pose_wave', 'mom_pose_bento', 'mom_pose_gift']) later.push([n, SKINDIR + 'mom_v4/poses_crop/' + n + '.png']);

    loadP = loadList(first).then(() => {
      let laterStarted = false;
      const start = () => {
        if (laterStarted) return;
        laterStarted = true;
        loadList(later).then(() => {
          if (!hasSprites) return;
          Object.keys(SA).filter((n) => n !== 'idle_front_calm').forEach((n) => one('sprite_' + n, SKINDIR + SA[n].src, SA[n].src));
        });
      };
      const bg = document.querySelector('[data-name="bg-living"]');
      if (bg && !bg.complete) bg.addEventListener('load', () => setTimeout(start, 400), { once: true });
      else setTimeout(start, 1200);
      setTimeout(start, 7000);
    });
    return loadP;
  }

  // ---------- 小吉骨架（pet_rig_config 的分件與上限；動作公式同 pet_rig.js，位移改由舞台給） ----------
  function buildRig(def) { const by = {}; def.parts.forEach((p) => { by[p.name] = Object.assign({}, p, { angle: 0 }); }); return { by, order: def.parts.slice().sort((a, b) => a.z - b.z).map((p) => p.name), root: def.root }; }
  const RIGS = { side: buildRig(RC.side), front: buildRig(RC.front) };
  const CLAMP_HITS = {};
  function limitFor(p, ui) {
    const L = RC.limits;
    switch (p.kind) {
      case 'legUpper': return L.legUpper; case 'legLower': return L.legLower;
      case 'tail': case 'frontTail': return Math.min(L.tail, ui.tailMaxDeg); // UIUX v0.9.7：尾巴 ±12°
      case 'ear': return L.ear; case 'headSide': return L.headSide; case 'headFront': return L.headFront; case 'body': return L.body; default: return 0;
    }
  }
  const RIG_ANCHOR = { side: [490, 891], front: [512, 912] };   // 靜止外框的水平中心、腳底（pet_art_meta 的 bbox）
  function sideLegs(A, ph, ampU, ampL, knee) {
    const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
    [['side_leg_front_near', s], ['side_leg_hind_far', s], ['side_leg_front_far', s2], ['side_leg_hind_near', s2]].forEach(([n, v]) => {
      A[n + '_upper'] = ampU * v; const bend = knee * Math.max(0, -v); A[n + '_lower'] = ampL * v * 0.6 + (n.includes('hind') ? -bend : bend);
    });
  }
  // o：{ reduce, tailHz, earDeg, headDeg, eye, mouth, blinkSec, tailAmp }
  function rigPose(action, t, o) {
    const A = {}, P = { rig: 'side', angles: A, eye: 'base', mouth: 'base', sx: 1, sy: 1, air: 0 };
    const tailW = (amp, ph) => (o.tailHz > 0 ? amp * Math.sin(t * TAU * o.tailHz + (ph || 0)) : 0);
    const blink = (per) => { const d = RC.blink.dur, ph = (t % per) / d; return ph < 1 && Math.abs(ph - 0.5) < 0.35; };
    const ta = o.tailAmp;
    switch (action) {
      case 'side_idle': case 'side_happy': {
        const br = Math.sin(t * TAU / (o.breathSec || 2.6));
        if (!o.reduce) { P.sy = 1 + 0.012 * br; P.sx = 1 - 0.004 * br; }
        A.side_head = (o.headDeg || 0) + (o.reduce ? 0 : 1.5 * Math.sin(t * TAU / 3.9));
        A.side_tail_base = tailW(ta); A.side_tail_tip = tailW(ta * 0.85, -0.8);
        A.side_ear_near = (o.earDeg || 0) + (o.reduce ? 0 : 3 * Math.sin(t * TAU / 2.6)); A.side_ear_far = (o.earDeg || 0) + (o.reduce ? 0 : 3 * Math.sin(t * TAU / 2.6 + 0.5));
        if (action === 'side_happy') { P.eye = 'happy'; P.mouth = 'tongue'; }
        else { if (o.eye === 'happy') P.eye = 'happy'; if (o.mouth === 'tongue') P.mouth = 'tongue'; if (P.eye !== 'happy' && blink(o.blinkSec || RC.blink.period)) P.eye = 'closed'; }
        break;
      }
      case 'walk': {
        const ph = t * TAU / 0.8; sideLegs(A, ph, 16, 18, 14);
        A.side_head = 2 * Math.sin(ph) + (o.headDeg || 0); A.side_tail_base = 6 + tailW(6); A.side_tail_tip = tailW(6, -0.7);
        A.side_ear_near = (o.earDeg || 0) + 4 * Math.sin(ph); A.side_ear_far = o.earDeg || 0; P.bob = Math.abs(Math.sin(ph));
        if (o.mouth === 'tongue') P.mouth = 'tongue'; if (o.eye === 'happy') P.eye = 'happy';
        break;
      }
      case 'run': case 'circle': {
        const ph = t * TAU / 0.42; sideLegs(A, ph, 20, 25, 22);
        P.bob = Math.max(0, Math.sin(ph * 2 - 0.6)); P.rot = action === 'run' ? 3 * Math.sin(ph) : 0;
        A.side_head = -4 + 3 * Math.sin(ph); A.side_ear_near = -8 + 6 * Math.sin(ph); A.side_ear_far = -6 + 6 * Math.sin(ph + 0.4);
        A.side_tail_base = 6 + 6 * Math.sin(ph * 2); A.side_tail_tip = 8 * Math.sin(ph * 2 - 0.9); P.mouth = 'tongue';
        break;
      }
      case 'jump': {   // t：0..1.8 的 demo 週期（舞台把關內 0.6 秒／家 0.7 秒換算進來）
        const u = clamp(t / 1.8, 0, 1); let crouch = 0, air = 0;
        if (u < 0.25) crouch = smooth(u / 0.25); else if (u < 0.35) crouch = 1 - smooth((u - 0.25) / 0.1);
        else if (u < 0.75) air = Math.sin((u - 0.35) / 0.4 * Math.PI); else if (u < 0.85) crouch = Math.sin((u - 0.75) / 0.1 * Math.PI);
        const ext = (u >= 0.25 && u < 0.4) ? Math.sin((u - 0.25) / 0.15 * Math.PI) : 0;
        P.sx = 1 + 0.03 * crouch; P.sy = 1 - 0.05 * crouch; P.air = air;
        for (const n of ['side_leg_front_near', 'side_leg_front_far']) { A[n + '_upper'] = -15 * crouch + 20 * air + 8 * ext; A[n + '_lower'] = 24 * crouch - 18 * air; }
        for (const n of ['side_leg_hind_near', 'side_leg_hind_far']) { A[n + '_upper'] = 16 * crouch - 20 * air - 12 * ext; A[n + '_lower'] = -24 * crouch + 18 * air; }
        A.side_head = -8 * crouch + 10 * air; A.side_ear_near = 10 * air - 6 * crouch; A.side_ear_far = 8 * air;
        A.side_tail_base = -6 * crouch + 12 * air; A.side_tail_tip = 10 * air; P.mouth = air > 0.3 ? 'tongue' : 'base';
        break;
      }
      case 'front_idle': {
        P.rig = 'front'; const br = Math.sin(t * TAU / (o.breathSec || 2.8));
        if (!o.reduce) P.sy = 1 + 0.012 * br;
        A.front_head = (o.headDeg || 0) + (o.reduce ? 0 : 2 * Math.sin(t * TAU / 4.5));
        A.front_tail = tailW(ta);
        A.front_ear_left = (o.earDeg || 0) + (o.reduce ? 0 : 2 * br); A.front_ear_right = -(o.earDeg || 0) - (o.reduce ? 0 : 2 * br);
        if (o.mouth === 'tongue') P.mouth = 'tongue';
        if (o.eye === 'happy' || blink(o.blinkSec || RC.blink.period)) P.eye = 'happy';
        break;
      }
    }
    return P;
  }

  // ---------- 畫小吉：回傳畫面上的外框（界線檢查、泡泡位置用） ----------
  function box0() { return { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; }
  function grow(b, m, bb) { if (!bb) return; [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]].forEach(([x, y]) => { const q = apply(m, x, y); b.x0 = Math.min(b.x0, q[0]); b.y0 = Math.min(b.y0, q[1]); b.x1 = Math.max(b.x1, q[0]); b.y1 = Math.max(b.y1, q[1]); }); }
  function placeM(d, ax, ay, s) {   // d：{ cx, gy, dx, dy, flip, sx, sy, rot, k }
    let m = T(d.cx + (d.dx || 0), d.gy + (d.dy || 0));
    m = mul(m, Sc((d.flip || 1) * s * (d.k || 1) * (d.sx || 1), s * (d.k || 1) * (d.sy || 1)));
    if (d.rot) m = mul(m, Rot(d.rot));
    return mul(m, T(-ax, -ay));
  }
  function drawPet(ctx, d, s, ui, measureOnly) {
    const b = box0(); const alpha = d.alpha == null ? 1 : d.alpha; if (alpha <= 0.001) return null;
    if (d.kind === 'sprite') {
      const a = SA[d.anim], im = IM['sprite_' + d.anim], cell = SPR.cell || 512;
      const f = Math.max(0, Math.min(a.frames - 1, d.frame || 0));
      const m = placeM(d, SPR.anchor[0], SPR.anchor[1], s * (SPR.scaleK || 1));
      const bb = d.union ? spriteUnion(d.anim) : a.bbox[f];
      grow(b, m, bb);
      if (!measureOnly && im) {
        ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...m);
        ctx.drawImage(im, (f % a.columns) * cell, Math.floor(f / a.columns) * cell, cell, cell, 0, 0, cell, cell);
        ctx.restore();
      }
      const headX = d.anim === 'trot' ? 340 : d.anim === 'eat_treat' ? 350 : d.anim === 'tired_rest' ? 130 : 256;
      b.headX = apply(m, headX, bb[1])[0];
      b.sprite = { anim: d.anim, frame: f, flip: d.flip || 1, anchorX: d.cx + (d.dx || 0), anchorY: d.gy + (d.dy || 0), scale: s * (SPR.scaleK || 1) };
      return b;
    }
    if (d.kind === 'rig') {
      const P = d.P, rig = RIGS[P.rig], an = RIG_ANCHOR[P.rig];
      for (const n in rig.by) rig.by[n].angle = 0;
      for (const n in P.angles) { const p = rig.by[n]; if (!p) continue; const lim = limitFor(p, ui); let v = P.angles[n]; if (Math.abs(v) > lim) { CLAMP_HITS[n] = (CLAMP_HITS[n] || 0) + 1; v = clamp(v, -lim, lim); } p.angle = v; }
      const root = placeM(Object.assign({}, d, { sx: (d.sx || 1) * P.sx, sy: (d.sy || 1) * P.sy, rot: (d.rot || 0) + (P.rot || 0) }), an[0], an[1], s);
      const cache = {};
      const W = (n) => { if (cache[n]) return cache[n]; const p = rig.by[n]; const pm = p.parent ? W(p.parent) : root; return (cache[n] = p.angle ? mul(pm, rotAbout(p.pivot[0], p.pivot[1], p.angle)) : pm); };
      for (const n of rig.order) {
        const p = rig.by[n];
        if (p.expr) {
          if (p.expr === 'eyeOpen' && P.eye !== 'open') continue; if (p.expr === 'eyeHappy' && P.eye !== 'happy') continue; if (p.expr === 'eyeClosed' && P.eye !== 'closed') continue;
          if (p.expr === 'mouthClosed' && P.mouth !== 'closed') continue; if (p.expr === 'mouthTongue' && P.mouth !== 'tongue') continue;
        }
        const m = W(n);
        if (p.group !== 'shadow') grow(b, m, META.xiaoji[n]);
        if (!measureOnly && IM[n]) { ctx.save(); ctx.globalAlpha = alpha * (p.group === 'shadow' ? 1 - 0.4 * (P.air || 0) : 1); ctx.setTransform(...m); ctx.drawImage(IM[n], 0, 0); ctx.restore(); }
        if (n === 'side_mouth_open_tongue' && d.prop) {   // 叼骨頭布偶：掛在 side_head 底下、畫在頭和嘴上面（美術 README_poses A2）
          const mh = W('side_head'); grow(b, mh, META.xiaoji.side_prop_toy_in_mouth);
          if (!measureOnly && IM.side_prop_toy_in_mouth) { ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...mh); ctx.drawImage(IM.side_prop_toy_in_mouth, 0, 0); ctx.restore(); }
        }
      }
      const hb = META.xiaoji[P.rig === 'side' ? 'side_head' : 'front_head'];
      const hm = W(P.rig === 'side' ? 'side_head' : 'front_head'); const hq = apply(hm, (hb[0] + hb[2]) / 2, hb[1]);
      b.headX = hq[0];
    } else {   // 姿勢圖：外框中心對 cx、腳底（bbox 底）對地面；有尾巴層的繞 tail_root 轉
      const name = d.name, full = META.xiaoji[d.metaName || name] || META.xiaoji[name + '_body'];
      const m = placeM(d, (full[0] + full[2]) / 2, full[3], s * (d.scaleK || 1));
      const layered = IM[name + '_body'];
      const draw = (key, mm) => { const bb = META.xiaoji[key]; grow(b, mm, bb); if (!measureOnly && IM[key]) { ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...mm); ctx.drawImage(IM[key], 0, 0); ctx.restore(); } };
      if (layered) {
        const tr = d.tailRoot || [0, 0], deg = clamp(d.tailDeg || 0, -ui.tailMaxDeg, ui.tailMaxDeg);
        draw(name + '_tail', mul(m, rotAbout(tr[0], tr[1], deg)));
        draw(name + '_body', m);
        if (d.propPlush) draw('prop_plush', m);
      } else draw(name, m);
      b.headX = b.x0 + (b.x1 - b.x0) * (d.headFrac != null ? d.headFrac : 0.5);
    }
    if (!isFinite(b.x0)) return null;
    return b;
  }

  // ---------- 媽媽分件（mom_rig.json；upper 臂在軀幹後面＝order 已排好） ----------
  const MOM_LIM = { mom_head: [-10, 10], mom_torso: [-4, 4], mom_lower_body: [-3, 3], mom_arm_R_upper: [-5, 60], mom_arm_R_fore: [-10, 120], mom_arm_L_upper: [-60, 5], mom_arm_L_fore: [-120, 10], mom_hand_R: [-15, 15], mom_hand_L: [-15, 15] };
  const MOM_CROP = {"mom_arm_L_fore":[343,363],"mom_arm_L_upper":[356,216],"mom_arm_R_fore":[585,363],"mom_arm_R_upper":[572,214],"mom_eyes_blink":[458,102],"mom_eyes_open":[458,102],"mom_eyes_smile":[458,102],"mom_hair":[443,17],"mom_hand_L_open":[342,486],"mom_hand_L_point":[305,483],"mom_hand_L_relaxed":[353,492],"mom_hand_L_thumb":[327,486],"mom_hand_R_open":[576,486],"mom_hand_R_point":[583,483],"mom_hand_R_relaxed":[594,492],"mom_hand_R_thumb":[592,486],"mom_head":[440,16],"mom_lower_body":[365,515],"mom_mouth_laugh":[465,137],"mom_mouth_smile":[465,137],"mom_mouth_talk":[465,137],"mom_shadow":[360,984],"mom_torso":[391,190],"mom_pose_bento":[346,17],"mom_pose_cheer":[287,16],"mom_pose_gift":[355,17],"mom_pose_kneel_dress":[319,247],"mom_pose_point":[343,17],"mom_pose_wave":[337,17]};
  const momCrop = (n) => { const im = IM[n], c = MOM_CROP[n]; return (im && c && im.naturalWidth && im.naturalWidth < 1024) ? c : [0, 0]; };
  const MOM_ANCHOR = [502, 1005];   // 媽媽 v4：身體中心 x=502、腳底 y=1005（art/mom_parts/poses_meta.json）
  // 媽媽 v4 整張姿勢：這些姿勢一律畫整張圖，不用拆件旋轉手臂
  const MOM_FULL = { cheer: 'mom_pose_cheer', point: 'mom_pose_point', wave: 'mom_pose_wave', bento: 'mom_pose_bento', gift: 'mom_pose_gift' };
  function momFull(k) { const n = MOM_FULL[k]; return n && IM[n] ? n : null; }
  function drawMomImage(ctx, name, x, gy, s, opt) {   // 中心 x=502 對 x、腳底 y=1005 對 gy（和拆件待機同一個錨點，切換不位移）
    const m = mul(mul(T(x, gy), Sc(s, s)), T(-MOM_ANCHOR[0], -MOM_ANCHOR[1]));
    const b = box0(); grow(b, m, (META.momPose || {})[name] || [0, 0, 1024, 1024]);
    if (IM[name] && !(opt && opt.measureOnly)) { ctx.save(); ctx.setTransform(...m); const c = momCrop(name); ctx.drawImage(IM[name], c[0], c[1]); ctx.restore(); }
    const hb = META.mom.mom_head; b.face = { x: x, y: gy + ((hb[1] + hb[3]) / 2 - MOM_ANCHOR[1]) * s };
    b.bodyX1 = b.x1;
    return b;
  }
  function drawMom(ctx, mp, x, gy, s, opt) {   // mp：{ angles, eyes, mouth }；opt.only／opt.skip：只畫／不畫某些件
    const R = META.momRig, b = box0(); opt = opt || {};
    const ang = {}; for (const k in mp.angles) { const l = MOM_LIM[k]; ang[k] = l ? clamp(mp.angles[k], l[0], l[1]) : 0; }
    const root = mul(mul(T(x, gy), Sc(s, s)), T(-MOM_ANCHOR[0], -MOM_ANCHOR[1]));
    const cache = {};
    const keyOf = (n) => (/^mom_hand_R/.test(n) ? 'mom_hand_R' : /^mom_hand_L/.test(n) ? 'mom_hand_L' : n);
    const W = (n) => { if (cache[n]) return cache[n]; const par = R.parent[n]; const pm = par ? W(par) : root; const a = ang[keyOf(n)] || 0; const pv = R.pivots[n]; return (cache[n] = a ? mul(pm, rotAbout(pv[0], pv[1], a)) : pm); };
    for (const n of R.order) {
      if (n === 'mom_shadow') continue;
      if (/^mom_eyes_/.test(n) && n !== 'mom_eyes_' + (mp.eyes || 'open')) continue;
      if (/^mom_mouth_/.test(n) && n !== 'mom_mouth_' + (mp.mouth || 'smile')) continue;
      if (/^mom_hand_R_/.test(n) && n !== 'mom_hand_R_' + (mp.handR || 'relaxed')) continue;   // 手：relaxed／thumb／point／open
      if (/^mom_hand_L_/.test(n) && n !== 'mom_hand_L_' + (mp.handL || 'relaxed')) continue;
      if (opt.only && !opt.only.test(n)) continue; if (opt.skip && opt.skip.test(n)) continue;
      const m = W(n); grow(b, m, META.mom[n]);
      if (IM[n] && !opt.measureOnly) { ctx.save(); ctx.setTransform(...m); const c = momCrop(n); ctx.drawImage(IM[n], c[0], c[1]); ctx.restore(); }
    }
    const hm = W('mom_head'), hb = META.mom.mom_head, f = apply(hm, (hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2);
    b.face = { x: f[0], y: f[1] };
    return b;
  }
  const HAND_R = /^mom_(arm_R_fore|hand_R)/;

  // iPad 實機（Retina，devicePixelRatio=2）修正：drawMom／drawPet／drawMomImage 內部用 setTransform 直接指定矩陣，
  //   會把事先設好的 DPR 縮放蓋掉，角色就畫成一半大小、縮在左上（浮在牆上、被對話框蓋住）。
  //   給角色一個代理 context：所有 setTransform 都先乘上 DPR（和舞台 create() 的 C2 同一做法）。DPR=1 時行為完全不變。
  function dprCtx(ctx, DPR, ox, oy) {
    ox = ox || 0; oy = oy || 0;
    const base = [DPR, 0, 0, DPR, ox * DPR, oy * DPR];
    return { save() { ctx.save(); }, restore() { ctx.restore(); }, set globalAlpha(v) { ctx.globalAlpha = v; },
      setTransform(a, b, c, d, e, f) { const m = mul(base, [a, b, c, d, e, f]); ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); },
      drawImage(...a) { ctx.drawImage(...a); } };
  }

  // ---------- 舞台 ----------
  function create(o) {
    const ui = o.ui, place = o.place, Lp = ui.layout[place];
    const tun = () => o.tuning() || {};
    const PS = () => tun().petState || {};
    const reduce = () => !!o.reduce();
    const speed = () => (o.speed ? o.speed() : 1);
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const rect = o.rect;
    const cv = document.createElement('canvas'); cv.className = 'abs pet-stage'; cv.dataset.name = 'pet-stage-' + place;
    Object.assign(cv.style, { left: rect.x + 'px', top: rect.y + 'px', width: rect.w + 'px', height: rect.h + 'px', pointerEvents: 'none' });
    cv.width = Math.round(rect.w * DPR); cv.height = Math.round(rect.h * DPR);
    o.parent.appendChild(cv);
    const ctx = cv.getContext('2d');
    // 泡泡（DOM：淡入淡出與輪流換圖示）
    const bub = document.createElement('div'); bub.className = 'abs'; bub.dataset.name = 'pet-hint-bubble';
    const BS = ui.bubble.scale, BW = 64 * BS, BH = 78 * BS;
    Object.assign(bub.style, { left: '0px', top: '0px', width: BW + 'px', height: BH + 'px', opacity: '0', pointerEvents: 'none', transition: 'opacity ' + ui.bubble.fadeSec + 's linear', zIndex: 20 });
    const bimg = document.createElement('img'); bimg.src = ART + 'ui_hint_bubble/hint_bubble@3x.png'; bimg.onerror = () => { bimg.onerror = null; bimg.src = '../art/ui_hint_bubble/hint_bubble@3x.png'; }; Object.assign(bimg.style, { position: 'absolute', left: '0', top: '0', width: BW + 'px', height: BH + 'px' }); bub.appendChild(bimg);
    const icons = {};
    ['stamina', 'mood'].forEach((k) => { const im = document.createElement('img'); im.src = o.itemSrc(ui.bubble.icon[k]); im.dataset.icon = k; const c = ui.bubble.circleCenter, sz = ui.bubble.iconPt; Object.assign(im.style, { position: 'absolute', left: (c[0] * BS - sz / 2) + 'px', top: (c[1] * BS - sz / 2) + 'px', width: sz + 'px', height: sz + 'px', opacity: '0', transition: 'opacity ' + ui.bubble.fadeSec + 's linear' }); bub.appendChild(im); icons[k] = im; });
    (o.bubbleParent || o.parent).appendChild(bub);

    const S = {
      clock: 0, zones: { mood: null, stamina: null }, lastChange: { mood: -99, stamina: -99 }, info: null, pendingT: null,
      cur: null, prev: null, fadeT0: 0, fadeDur: 0, busy: false, busyEndAt: -99,
      momCount: 0, nextMomAt: null, momIdx: 0, nextBurstAt: null, burstIdx: 0, homeNextAt: null,
      hint: { mood: false, stamina: false }, bubbleOn: false, bubbleIcon: null, bubbleSwapAt: 0,
      mom: { angles: {}, eyes: 'open', mouth: 'smile' }, momBlinkAt: 2,
      log: [], stats: {}, frames: 0, lastBox: null, momBox: null, dead: false, faceTemp: null,
    };
    const log = (kind, x) => { S.log.push(Object.assign({ t: +S.clock.toFixed(3), ev: kind }, x || {})); if (S.log.length > 300) S.log.shift(); };
    const rand = (r) => (Array.isArray(r) ? r[0] + Math.random() * (r[1] - r[0]) : r);
    const xs = (v) => o.lx(v);   // 左欄鏡像時跟著欄位走

    // ---- 分區（滯後 ±3、同條 1.2 秒最多換一次、一次跳多區直接到最後、第一次不套滯後、夾住） ----
    const ORDER = ['crit', 'low', 'mid', 'high'];
    function zoneRaw(k, p) { const z = (PS().zones || {})[k]; return p >= z.high ? 'high' : p >= z.mid ? 'mid' : p >= z.low ? 'low' : 'crit'; }
    function zoneNext(k, p, cur) {
      if (cur == null) return zoneRaw(k, p);
      const h = (PS().hysteresis || {}).points || 0, ci = ORDER.indexOf(cur);
      const dn = ORDER.indexOf(zoneRaw(k, p + h)), up = ORDER.indexOf(zoneRaw(k, p - h));
      return dn < ci ? ORDER[dn] : up > ci ? ORDER[up] : cur;
    }
    function evaluate(first) {
      const info = S.info; if (!info) { S.zones = { mood: null, stamina: null }; return; }
      const dwell = ((PS().hysteresis || {}).minDwellSec) || 0;
      let wait = 0;
      ['mood', 'stamina'].forEach((k) => {
        const b = info[k];
        if (!b || !b.visible) { S.zones[k] = (k === 'stamina' && info.mood && info.mood.visible) ? 'high' : null; return; }   // L3：只有心情，體力視為 high
        let z = first ? zoneRaw(k, b.pct) : zoneNext(k, b.pct, S.zones[k]);
        if (b.clamp && ORDER.indexOf(z) < ORDER.indexOf(PS().clamp.cannotStopZone)) z = PS().clamp.cannotStopZone;
        if (z === S.zones[k]) return;
        const since = S.clock - S.lastChange[k];
        if (!first && S.zones[k] != null && since < dwell) { wait = Math.max(wait, dwell - since); return; }
        log('zone', { bar: k, from: S.zones[k], to: z, pct: +b.pct.toFixed(1) });
        S.zones[k] = z; S.lastChange[k] = S.clock;
      });
      S.pendingT = wait > 0 ? S.clock + wait + 0.01 : null;
      // 低值泡泡：≤lastLineBelowPct 出現、>＋滯後才消失；夾住的條與沒顯示的條不出
      // v0.7.18：出現 <showBelowPct（20）、消失 >hideAbovePct（23），讀 petState.lowHint.iconBubble；沒有欄位時退回 lastLineBelowPct ≤ 與＋滯後
      const bars = tun().bars || {}, IB = ((PS().lowHint || {}).iconBubble) || {};
      const on = IB.showBelowPct != null ? IB.showBelowPct : (bars.assist || {}).lastLineBelowPct;
      const off = IB.hideAbovePct != null ? IB.hideAbovePct : on + ((PS().hysteresis || {}).points || 0);
      const showHit = (v) => (IB.showComparison === '<' ? v < on - 1e-9 : v <= on + 1e-9);
      const hideHit = (v) => (IB.hideComparison === '>=' ? v >= off - 1e-9 : v > off + 1e-9);
      ['mood', 'stamina'].forEach((k) => {
        const b = info[k]; const was = S.hint[k];
        if (!b || !b.visible || b.clamp) S.hint[k] = false;
        else if (!was && showHit(b.pct)) S.hint[k] = true;
        else if (was && hideHit(b.pct)) S.hint[k] = false;
        if (was !== S.hint[k]) log('hint', { bar: k, on: S.hint[k], pct: +b.pct.toFixed(1) });
      });
      refreshScheduler();
      if (S.cur && S.cur.kind === 'posture') { const nc = postureClip(); if (nc.key !== S.cur.key) switchTo(nc, fadeSec()); }
    }
    const fadeSec = () => (reduce() ? ui.reduceCrossfadeSec : ((PS().transition || {}).crossfadeSec));
    function postureName() {
      const z = S.zones; if (place !== 'level') return Lp.idlePose === 'front_idle' ? 'homeSit' : 'stand';   // v0.9.8：家／過關頁平常是正面坐
      if (!z.mood && !z.stamina) return 'stand';
      const m = z.mood || 'mid', s = z.stamina || 'high';
      if (m === 'crit') return s === 'crit' ? 'lieClosed' : 'lieDroop';
      if (s === 'crit') return m === 'high' ? 'lieHeadup' : 'lieRest';   // v0.9.8：心情滿滿×體力很低＝抬頭趴（尾巴拍地、看媽媽）
      if (s === 'low') return 'sitPant';
      if (m === 'low') return 'sitQuiet';
      if (s === 'mid') return reduce() ? 'stand' : 'walk';
      return 'stand';   // 體力滿滿：站，排程器每 8–12 秒插一段跑跳繞圈
    }
    function expr() {
      const ch = ((PS().bodyChannels || {}).mood || {})[S.zones.mood || 'mid'] || {};
      const st = ((PS().bodyChannels || {}).stamina || {})[S.zones.stamina || 'high'] || {};
      return { reduce: reduce(), tailHz: ch.tailHz || 0, earDeg: ch.earDeg || 0, headDeg: ch.headDeg || 0, eye: ch.eye, mouth: ch.mouth, blinkSec: ch.blinkSec, breathSec: reduce() ? 1e9 : st.breathSec, tailAmp: ui.tailMaxDeg * (reduce() ? 0.5 : 1) };
    }
    const homeX = () => xs(Lp.petX);
    const tailDeg = (e, t, k) => (e.tailHz > 0 ? e.tailAmp * (k || 1) * Math.sin(t * TAU * e.tailHz) : 0);
    const POSE = (name, extra) => Object.assign({ kind: 'img', name, metaName: name, tailRoot: (META.poses[name] || {}).tail_root, headFrac: (ui.headFrac || {})[name] }, extra);

    // ---- 精靈表動作與等速移動 ----
    const baseScale = () => {
      const ms = Lp.momHeightPt && ui.momArtHeightPx ? Lp.momHeightPt / ui.momArtHeightPx : Lp.momScale;
      return (Lp.petMomRatio ? ms * Lp.petMomRatio : ui.petHeightPt && ui.petArtHeightPx ? ui.petHeightPt / ui.petArtHeightPx : Lp.petScale) * (o.petScaleK ? o.petScaleK() : 1);
    };
    // 小跑固定 8 fps；畫面速度＝每個循環的步幅 × 每秒循環數 × 顯示比例
    const trotSpeed = () => SA.trot.stridePx * (SA.trot.fps / SA.trot.frames) * baseScale() * SPR.scaleK;
    const idleS = (t, cx, extra) => SP('idle_front_calm', t, Object.assign({ cx: cx == null ? homeX() : cx, gy: Lp.groundY }, extra || {}));
    const restS = (t, cx) => SP('tired_rest', t, { cx: cx == null ? homeX() : cx, gy: Lp.groundY });
    const hopS = (t, cx) => SP('happy_hop', t, { cx: cx == null ? homeX() : cx, gy: Lp.groundY }, 'onceIdle');

    function pathLength(pts) { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n; }
    // 沿路徑等速前進；走完後停在終點待機。時間不夠時等比縮小整條路徑（起點不變）。
    function followPath(cx, pts, t, dur, repeat) {
      const v = trotSpeed();
      let len = pathLength(pts);
      if (len <= 0.001) return idleS(t, cx);
      if (dur != null && len > v * dur) {
        const k = Math.max(0, v * dur / len), o0 = pts[0];
        // 封閉路徑：以起點縮小
        pts = pts.map((q) => [o0[0] + (q[0] - o0[0]) * k, o0[1] + (q[1] - o0[1]) * k]);
        len = pathLength(pts);
      }
      let tt = Math.max(0, t);
      if (repeat && len > 0) {
        const cycle = len / v;
        const cycles = dur == null ? Infinity : Math.max(1, Math.floor((dur + 1e-6) / cycle));
        if (tt < cycle * cycles) tt = tt % cycle;
        else tt = cycle;
      }
      let dist = tt * v;
      if (dist >= len - 1e-6) {
        const e = pts[pts.length - 1];
        return idleS(Math.max(0, tt - len / v), cx, { dx: e[0], dy: e[1] });
      }
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l <= 0) continue;
        if (dist <= l) {
          const u = dist / l;
          let dx = b[0] - a[0];
          if (Math.abs(dx) < 1e-6) dx = 1;
          return SP('trot', tt, { cx, gy: Lp.groundY, dx: a[0] + (b[0] - a[0]) * u, dy: a[1] + (b[1] - a[1]) * u, flip: dx < 0 ? -1 : 1, speed: v });
        }
        dist -= l;
      }
      return idleS(t, cx);
    }
    function runSprite(cx, travel, t, dur) {
      const h = Math.max(0, travel) / 2;
      // 關內空間小：往左跑一段再回來，避免轉身時尾巴超出左欄右緣
      const pts = place === 'level'
        ? [[0, 0], [-Math.max(h, Math.min(45, trotSpeed() * dur / 2)), 0], [0, 0]]
        : [[0, 0], [-Math.min(h, 100), 0], [0, 0]];
      return followPath(cx, pts, t, dur, false);
    }
    function circleSprite(cx, r, t, dur) {
      const pts = [];
      const N = 96;
      for (let i = 0; i <= N; i++) {
        const a = TAU * i / N;
        let x, y;
        if (place === 'level') {
          x = -r * (1 - Math.cos(a));
          y = -r * ui.circleDepth * Math.pow(Math.sin(a), 2);
        } else {
          x = -Math.min(r, 50) * (1 - Math.cos(a));
          y = -Math.min(r, 50) * ui.circleDepth * Math.pow(Math.sin(a), 2);
        }
        pts.push([x, y]);
      }
      pts[N] = [0, 0];
      return followPath(cx, pts, t, dur, false);
    }

    // ---- 片段（clip）：posture / burst / mom / casc / happy ----
    function postureClip() {
      const pn = postureName(), e = expr(), key = pn + '|' + (S.zones.mood || '') + '|' + (S.zones.stamina || '') + (reduce() ? '|r' : '');
      return { kind: 'posture', key, prio: 0, dur: Infinity, frame(t) {
        const g = Lp.groundY, cx = homeX(), fl = Lp.facing;
        if (hasSprites) {
          if (pn === 'stand' || pn === 'homeSit' || pn === 'sitQuiet') return { pet: [idleS(t, cx)] };
          if (/^lie/.test(pn)) return { pet: [restS(t, cx)] };
          if (pn === 'sitPant') return { pet: [POSE('pose_sit_pant', { cx, gy: g, tailDeg: tailDeg(e, t), sy: 1 + (reduce() ? 0 : 0.012 * Math.sin(t * TAU / (e.breathSec || 2))) })] };
          if (pn === 'walk') {
            if (reduce()) return { pet: [idleS(t, cx)] };
            const W = ui.walk, v = trotSpeed();
            // 從原站位出發，往左再回來；每次移動都用固定步速
            const dist = Math.max(W.travelPt, place === 'level' ? 40 : W.travelPt);
            const move = dist / v, leg = move + W.pauseSec, cyc = 2 * leg, u = t % cyc;
            if (u < move) return { pet: [SP('trot', u, { cx, gy: g, dx: -v * u, flip: -1, speed: v })] };
            if (u < leg) return { pet: [idleS(u - move, cx, { dx: -dist })] };
            if (u < leg + move) return { pet: [SP('trot', u - leg, { cx, gy: g, dx: -dist + v * (u - leg), flip: 1, speed: v })] };
            return { pet: [idleS(u - leg - move, cx)] };
          }
        }
        if (pn === 'stand') return { pet: [{ kind: 'rig', P: rigPose('side_idle', t, e), cx, gy: g, flip: fl }] };
        if (pn === 'walk') {
          const W = ui.walk, cyc = 2 * (W.walkSec + W.pauseSec), u = t % cyc, half = W.travelPt / 2;
          let dx, moving, dir;
          if (u < W.walkSec) { const k = smooth(u / W.walkSec); dx = lerp(-half, half, k); moving = true; dir = 1; }
          else if (u < W.walkSec + W.pauseSec) { dx = half; moving = false; dir = 1; }
          else if (u < 2 * W.walkSec + W.pauseSec) { const k = smooth((u - W.walkSec - W.pauseSec) / W.walkSec); dx = lerp(half, -half, k); moving = true; dir = -1; }
          else { dx = -half; moving = false; dir = -1; }
          const P = rigPose(moving ? 'walk' : 'side_idle', t, e);
          return { pet: [{ kind: 'rig', P, cx, gy: g, dx, dy: -(P.bob || 0) * 2, flip: dir * fl }] };
        }
        if (pn === 'sitPant') return { pet: [POSE('pose_sit_pant', { cx, gy: g, tailDeg: tailDeg(e, t), sy: 1 + (reduce() ? 0 : 0.012 * Math.sin(t * TAU / (e.breathSec || 2))) })] };
        if (pn === 'homeSit') return { pet: [{ kind: 'rig', P: rigPose('front_idle', t, e), cx, gy: g }] };
        if (pn === 'lieHeadup') return { pet: [POSE('pose_lie_headup', { cx, gy: g, tailDeg: tailDeg(e, t) })] };   // 外框中心對 cx（不用腳點）
        if (pn === 'sitQuiet') return { pet: [{ kind: 'rig', P: rigPose('front_idle', t, Object.assign({}, e, { mouth: 'closed' })), cx, gy: g }] };
        const nm = pn === 'lieRest' ? 'pose_sleepy' : pn === 'lieDroop' ? 'pose_lie_droop' : 'pose_rest_eyes_closed';
        return { pet: [POSE(nm, { cx, gy: g, sy: 1 + (reduce() ? 0 : 0.01 * Math.sin(t * TAU / (e.breathSec || 3.6))) })] };
      } };
    }
    function burstClip(full, forced, kScale) {
      const MB = (PS().motionByPlace || {})[full ? 'roomAndYard' : 'level'] || {}, B = MB.burst || {};
      const order = B.order || ['run', 'jump', 'circle'];
      const n = forced ? forced.length : Math.round(rand(B.movesPerBurst || [1, 1]));
      const seq = []; let tot = 0;
      for (let i = 0; i < n; i++) {
        const a = forced ? forced[i] : order[(S.burstIdx + i) % order.length], d = MB[a] || {};
        let sec = rand(d.sec) * (full && place === 'reward' ? 1 : 1);
        if (hasSprites && a === 'jump') sec = Math.max(sec, sprDur('happy_hop'));
        if (!forced && tot + sec > (B.burstMaxSec || 99) + (hasSprites ? 0.4 : 0) + 1e-6) break;
        seq.push({ a, t0: tot, sec, travel: rand(d.travelPt), height: d.heightPt, r: rand(d.radiusPt) }); tot += sec;
      }
      if (!seq.length) { const a = order[S.burstIdx % order.length], d = MB[a] || {}; seq.push({ a, t0: 0, sec: rand(d.sec), travel: rand(d.travelPt), height: d.heightPt, r: rand(d.radiusPt) }); tot = seq[0].sec; }
      S.burstIdx += seq.length;
      const k = kScale || 1;
      const cx = xs(Lp.burstX != null ? Lp.burstX : Lp.petX);
      // v0.7.18 UIUX #4：關內跑／繞圈從站位 standX 在 shiftSec 內移到 burstCenterX，結束前 returnSec 回到站位；小跳原地（讀 petState.motionByPlace.level.center）
      const CEN = place === 'level' ? (((PS().motionByPlace || {}).level || {}).center || null) : null;
      const moves = seq.some((q) => q.a === 'run' || q.a === 'circle');
      const cxAt = (t) => {
        if (!CEN) return cx;
        if (!moves) return xs(CEN.standX != null ? CEN.standX : Lp.petX);   // 只有小跳：原地站位
        const a = xs(CEN.standX != null ? CEN.standX : Lp.petX), b = xs(CEN.burstCenterX != null ? CEN.burstCenterX : (Lp.burstX != null ? Lp.burstX : Lp.petX));
        const si = CEN.shiftSec || 0, ro = CEN.returnSec || 0;
        if (si > 0 && t < si) return lerp(a, b, smooth(t / si));
        if (ro > 0 && t > tot - ro) return lerp(b, a, smooth((t - (tot - ro)) / ro));
        return b;
      };
      return { kind: 'burst', prio: 2, dur: tot, seq: seq.map((q) => q.a), frame(t) {
        const e = expr(), g = Lp.groundY, cx = cxAt(t);
        const q = seq.find((s) => t < s.t0 + s.sec) || seq[seq.length - 1], u = clamp((t - q.t0) / q.sec, 0, 1);
        if (hasSprites) {
          const lt = Math.max(0, t - q.t0);
          const base = CEN ? xs(CEN.standX != null ? CEN.standX : Lp.petX) : cx;
          if (q.a === 'jump') return { pet: [hopS(lt, base)] };
          if (q.a === 'run') return { pet: [runSprite(base, k * q.travel, lt, q.sec)] };
          return { pet: [circleSprite(base, k * q.r, lt, q.sec)] };
        }
        if (q.a === 'run') { const P = rigPose('run', t, e); const v = Math.cos(TAU * u); return { pet: [{ kind: 'rig', P, cx, gy: g, dx: k * q.travel / 2 * Math.sin(TAU * u), dy: -(P.bob || 0) * 2, flip: v >= 0 ? 1 : -1 }] }; }
        if (q.a === 'jump') { const P = rigPose('jump', u * 1.8, e); return { pet: [{ kind: 'rig', P, cx: CEN ? xs(CEN.standX != null ? CEN.standX : Lp.petX) : cx, gy: g, dy: -k * q.height * P.air, flip: Lp.facing }] }; }
        const P = rigPose('circle', t, e), a = TAU * u, c = Math.cos(a);
        return { pet: [{ kind: 'rig', P, cx, gy: g, dx: k * q.r * Math.sin(a), dy: -k * q.r * ui.circleDepth * (1 - c) - (P.bob || 0) * 1.5, flip: c >= 0 ? 1 : -1, sx: 0.8 + 0.2 * Math.abs(c) }] };
      } };
    }
    function momTarget(kind, u) {   // 媽媽：笑眼、頭往小吉那邊歪、（摸頭時）右臂照 A5 角度
      const A5 = ui.momPat;
      const m = { eyes: 'smile', mouth: 'smile', angles: { mom_head: A5.headDeg } };
      if (kind === 'nod') m.angles.mom_head = A5.headDeg + A5.nodDeg * Math.sin(u * Math.PI);
      if (kind === 'pat') { m.angles.mom_arm_R_upper = A5.upperDeg; m.angles.mom_arm_R_fore = A5.foreRelDeg; m.angles.mom_head = A5.headDeg + A5.nodDeg * Math.sin(u * TAU); }
      return m;
    }
    function momSpriteClip(kind, originalD) {
      const g = Lp.groundY, H = homeX(), dir = Lp.facing;
      const tx = xs(Lp[kind + 'X']), exitX = o.mirror ? ui.stageW - Lp.exitX : xs(Lp.exitX);
      const v = trotSpeed();
      const time = (a, b) => Math.abs(b - a) / v;
      const move = (t, a, b) => {
        const d = b - a, len = Math.abs(d);
        if (len < 0.001) return idleS(t, b);
        const u = clamp(t * v / len, 0, 1);
        return SP('trot', t, { cx: lerp(a, b, u), gy: g, flip: d < 0 ? -1 : 1, speed: v });
      };
      const phases = [];
      const add = (dur, fn) => { const t0 = phases.length ? phases[phases.length - 1].end : 0; phases.push({ t0, dur, end: t0 + dur, fn }); };

      if (kind === 'rub' || kind === 'pickup') {
        const mid = originalD * (kind === 'rub' ? 0.45 : 0.55);
        add(time(H, tx), (t) => ({ pet: [move(t, H, tx)], mom: momTarget('nod', 0) }));
        add(mid, (t) => {
          const k = clamp(t / mid, 0, 1);
          if (kind === 'rub') {
            // 蹭媽媽的腳：沒有對應精靈表，保留原本蹭腳姿勢
            const e = expr(), seq = ['0', 'p1', 'p2', 'p1', '0', 'm1', 'm2', 'm1'], f = seq[Math.min(7, Math.floor(k * 8))];
            return { pet: [POSE('rub_sway_' + f, { metaName: 'rub_sway_' + f, tailRoot: META.poses.pose_rub_legs.tail_root, cx: tx, gy: g, flip: dir > 0 ? 1 : -1, tailDeg: tailDeg(Object.assign({}, e, { tailHz: 3 }), t) })], mom: momTarget('nod', k) };
          }
          return { pet: [SP('pet_happy', t, { cx: tx, gy: g })], mom: momTarget('pat', k), handOver: true };
        });
        add(time(tx, H), (t) => ({ pet: [move(t, tx, H)], mom: momTarget('nod', 1) }));
      } else {
        // 叼玩具：去程用小跑；叼著布偶的來回沒有對應精靈表，保留原圖。
        // 走到媽媽身後附近即淡出，避免長距離離場讓互動拖得太久。
        const hideX = xs(Lp.momX);
        const outX = Math.abs(hideX - H) < Math.abs(exitX - H) ? hideX : exitX;
        const toyAt = { kind: 'img', name: 'prop_plush', metaName: 'prop_plush', cx: tx - dir * ui.toyDropOffset, gy: g, scaleK: ui.toyDropScale };
        const carry = (t, a, b) => {
          const d = b - a, len = Math.abs(d), u = len ? clamp(t * v / len, 0, 1) : 1;
          const P = rigPose(S.zones.stamina === 'high' || !S.zones.stamina ? 'run' : 'walk', t, expr());
          return { kind: 'rig', P, cx: lerp(a, b, u), gy: g, flip: d < 0 ? -1 : 1, prop: true };
        };
        const outT = time(H, outX), backT = time(outX, tx), homeT = time(tx, H);
        add(outT, (t) => {
          const d = move(t, H, outX);
          d.alpha = clamp((outT - t) / 0.25, 0, 1);
          return { pet: [d], mom: momTarget('nod', 0), behindMom: true };
        });
        add(originalD * 0.2, () => ({ pet: [], mom: momTarget('nod', 0) }));
        add(backT, (t) => {
          const d = carry(t, outX, tx); d.alpha = clamp(t / 0.25, 0, 1);
          return { pet: [d], mom: momTarget('nod', 0), behindMom: true };
        });
        const sit = Math.max(originalD * 0.25, 1.2);
        add(sit, (t) => ({ pet: [SP('pet_happy', t, { cx: tx, gy: g })], extras: [toyAt], mom: momTarget('pat', t / sit), handOver: true }));
        add(homeT, (t) => ({ pet: [carry(t, tx, H)], mom: momTarget('nod', 1) }));
      }
      const D = phases[phases.length - 1].end;
      return { kind: 'mom', sub: kind, prio: 3, dur: D, frame(t) {
        const ph = phases.find((q) => t < q.end) || phases[phases.length - 1];
        return ph.fn(Math.max(0, t - ph.t0));
      } };
    }
    function momClip(kind) {
      const MI = PS().momInteraction || {}, act = (MI.actions || []).find((a) => a.id === kind) || { sec: 2 };
      const sz = S.zones.stamina || 'high', g = Lp.groundY;
      const look = reduce() || sz === 'low' || sz === 'crit';
      if (look) {   // 減少動態／坐著／趴著：只轉頭看媽媽＋尾巴（1.5 秒）
        const D = ui.momLookSec, base = postureClip();
        return { kind: 'mom', sub: kind + ':look', prio: 3, dur: D, frame(t) {
          const e = expr(), cx = homeX(), u = t / D;
          let pet;
          if (hasSprites) {
            const pn = postureName();
            if (/^lie/.test(pn)) pet = [restS(t, cx)];
            else if (kind === 'pickup' || kind === 'bringToy' || kind === 'rub') pet = [SP('pet_happy', t, { cx, gy: g })];
            else pet = [idleS(t, cx)];
          } else if (reduce()) {
            const pn = postureName();
            pet = (pn === 'stand' || pn === 'walk') ? [POSE('pose_turn_34front', { cx, gy: g, flip: -1, tailDeg: tailDeg(Object.assign({}, e, { tailHz: 3 }), t) })] : base.frame(t).pet;
          } else if (sz === 'low') pet = [{ kind: 'rig', P: rigPose('front_idle', t, Object.assign({}, e, { headDeg: 10, tailHz: 3, eye: 'happy' })), cx, gy: g }];
          else if ((S.zones.mood || 'mid') === 'high') pet = [POSE('pose_lie_headup', { cx, gy: g, tailDeg: tailDeg(Object.assign({}, e, { tailHz: 3 }), t) })];   // v0.9.8 high_crit：抬頭趴、尾巴拍地看媽媽
          else pet = [POSE('pose_sleepy', { cx, gy: g, dy: -3 * Math.abs(Math.sin(u * 2 * Math.PI)) })];
          return { pet, mom: momTarget('nod', u) };
        } };
      }
      const D = act.sec, legs = (kind === 'bringToy' && sz === 'high') ? 'run' : 'walk';
      if (hasSprites) return momSpriteClip(kind, D);
      const H = homeX(), dir = Lp.facing;   // dir：小吉面向棋盤的方向（媽媽在反方向）
      const tx = xs(Lp[kind + 'X']), exitX = o.mirror ? ui.stageW - Lp.exitX : xs(Lp.exitX);   // 鏡像時左欄在右邊：改從畫面右緣外出去
      const walkTo = (t, x0, x1, u, face, prop) => { const P = rigPose(legs, t, expr()); return { kind: 'rig', P, cx: lerp(x0, x1, smooth(u)), gy: g, dy: -(P.bob || 0) * 2, flip: face, prop }; };
      return { kind: 'mom', sub: kind, prio: 3, dur: D, frame(t) {
        const u = t / D, e = expr();
        if (kind === 'rub') {
          const a = 0.275, b = 0.725;
          if (u < a) return { pet: [walkTo(t, H, tx, u / a, -dir)], mom: momTarget('nod', 0) };
          if (u < b) {
            const k = (u - a) / (b - a), seq = ['0', 'p1', 'p2', 'p1', '0', 'm1', 'm2', 'm1'], f = seq[Math.min(7, Math.floor(k * 8))];
            return { pet: [POSE('rub_sway_' + f, { metaName: 'rub_sway_' + f, tailRoot: META.poses.pose_rub_legs.tail_root, cx: tx, gy: g, flip: dir > 0 ? 1 : -1, tailDeg: tailDeg(Object.assign({}, e, { tailHz: 3 }), t) })], mom: momTarget('nod', k) };
          }
          return { pet: [walkTo(t, tx, H, (u - b) / (1 - b), dir)], mom: momTarget('nod', 1) };
        }
        if (kind === 'pickup') {
          const a = 0.23, b = 0.78;
          if (u < a) return { pet: [walkTo(t, H, tx, u / a, -dir)], mom: momTarget('nod', 0) };
          if (u < b) { const k = (u - a) / (b - a); return { pet: [POSE('pose_beg_stand', { cx: tx, gy: g, flip: dir > 0 ? 1 : -1, tailDeg: tailDeg(Object.assign({}, e, { tailHz: 3 }), t) })], mom: momTarget('pat', k), handOver: true }; }
          return { pet: [walkTo(t, tx, H, (u - b) / (1 - b), dir)], mom: momTarget('nod', 1) };
        }
        // bringToy：轉身跑出左欄左緣外（經過媽媽後面）→ 0.6 秒後叼骨頭布偶回來 → 放在媽媽腳邊、坐下看媽媽、媽媽伸手 → 叼走、回原位
        const s1 = 0.2, s2 = 0.4, s3 = 0.6, s4 = 0.85;
        const toyAt = { kind: 'img', name: 'prop_plush', metaName: 'prop_plush', cx: tx - dir * ui.toyDropOffset, gy: g, scaleK: ui.toyDropScale };
        if (u < s1) return { pet: [walkTo(t, H, exitX, u / s1, -dir)], mom: momTarget('nod', 0), behindMom: true };
        if (u < s2) return { pet: [], mom: momTarget('nod', 0) };
        if (u < s3) return { pet: [walkTo(t, exitX, tx, (u - s2) / (s3 - s2), dir, true)], mom: momTarget('nod', 0), behindMom: true };
        if (u < s4) { const k = (u - s3) / (s4 - s3); return { pet: [{ kind: 'rig', P: rigPose('front_idle', t, Object.assign({}, e, { headDeg: 10, tailHz: 3, eye: 'happy' })), cx: tx, gy: g }], extras: [toyAt], mom: momTarget('pat', k), handOver: true }; }
        return { pet: [walkTo(t, tx, H, (u - s4) / (1 - s4), dir, true)], mom: momTarget('nod', 1) };
      } };
    }
    function cascClip(depth, pact) {   // 連續崩塌反應：依姿勢調整（趴＝尾巴拍地 2 下；坐＝起身搖尾巴 0.6 秒再坐下）
      const pn = postureName(), e0 = expr(), g = Lp.groundY, D = pact.durationSec || 0.8;
      if (hasSprites) {
        const act = pact.action;
        if (reduce()) return happyClip(D, 'casc' + depth);
        if (/^lie/.test(pn)) return { kind: 'casc', sub: 'tailThump', prio: 4, dur: D, frame(t) { return { pet: [restS(t)] }; } };
        if (act === 'spin' && !/^sit/.test(pn)) {
          const r = ((PS().motionByPlace || {}).level || {}).circle || {};
          return { kind: 'casc', sub: act, prio: 4, dur: D, frame(t) { return { pet: [circleSprite(homeX(), r.radiusPt || 16, t, D)] }; } };
        }
        const HD = Math.max(D, sprDur('happy_hop'));
        return { kind: 'casc', sub: /^sit/.test(pn) ? 'standWag' : act, prio: 4, dur: HD, frame(t) { return { pet: [hopS(t)] }; } };
      }
      if (reduce()) return happyClip(D, 'casc' + depth);
      if (/^lie/.test(pn)) { const base = postureClip(); return { kind: 'casc', sub: 'tailThump', prio: 4, dur: D, frame(t) { const f = base.frame(t); f.pet.forEach((d) => { d.dy = (d.dy || 0) - 3 * Math.abs(Math.sin(t / D * 2 * Math.PI)); }); return f; } }; }
      if (/^sit/.test(pn)) return { kind: 'casc', sub: 'standWag', prio: 4, dur: ui.sitStandWagSec, frame(t) { return { pet: [{ kind: 'rig', P: rigPose('side_happy', t, Object.assign({}, e0, { tailHz: 3 })), cx: homeX(), gy: g, flip: Lp.facing }] }; } };
      const act = pact.action;
      return { kind: 'casc', sub: act, prio: 4, dur: D, frame(t) {
        const u = clamp(t / D, 0, 1), e = Object.assign({}, expr(), { tailHz: 3 });
        if (act === 'hop') { const P = rigPose('jump', u * 1.8, e); return { pet: [{ kind: 'rig', P, cx: homeX(), gy: g, dy: -(pact.hopPt || 16) * P.air, flip: Lp.facing }] }; }
        if (act === 'spin') { const P = rigPose('circle', t, e), a = TAU * u, c = Math.cos(a); const r = ((PS().motionByPlace || {}).level || {}).circle || {}; return { pet: [{ kind: 'rig', P, cx: xs(Lp.burstX), gy: g, dx: (r.radiusPt || 16) * Math.sin(a), dy: -(r.radiusPt || 16) * ui.circleDepth * (1 - c), flip: c >= 0 ? 1 : -1, sx: 0.8 + 0.2 * Math.abs(c) }] }; }
        return { pet: [{ kind: 'rig', P: rigPose('side_happy', t, e), cx: homeX(), gy: g, flip: Lp.facing }] };
      } };
    }
    function happyClip(D, sub, prio) {   // 吃點心／開心臉；減少動態＝avatar_happy_static 淡入 0.2 秒
      const g = Lp.groundY;
      if (hasSprites) {
        const anim = sub === 'eat' ? 'eat_treat' : sub === 'pat' ? 'pet_happy' : 'happy_hop';
        const DD = Math.max(D || 0, sprDur(anim));
        return { kind: prio === 4 || /^casc/.test(sub) ? 'casc' : 'happy', sub, prio: prio != null ? prio : (/^casc/.test(sub) ? 4 : 5), dur: DD, frame(t) {
          const extra = { cx: homeX(), gy: g };
          if (anim === 'eat_treat') {
            extra.flip = Lp.facing || 1;
            return { pet: [SP(anim, t, extra, 'onceIdle')] };
          }
          if (anim === 'pet_happy') return { pet: [SP(anim, t, extra, 'loop')] };
          return { pet: [SP(anim, t, extra, 'onceIdle')] };
        } };
      }
      return { kind: prio === 4 || /^casc/.test(sub) ? 'casc' : 'happy', sub, prio: prio != null ? prio : (/^casc/.test(sub) ? 4 : 5), dur: D, frame(t) {
        if (reduce()) return { pet: [{ kind: 'img', name: 'avatar_happy_static', metaName: 'avatar_happy_static', cx: homeX(), gy: g, scaleK: ui.avatarScaleK }] };
        return { pet: [{ kind: 'rig', P: rigPose('side_happy', t, expr()), cx: homeX(), gy: g, flip: Lp.facing }] };
      } };
    }

    // ---- 切換／收尾 ----
    function switchTo(c, fade) { S.prev = S.cur; S.prevT0 = S.curT0; S.cur = c; S.curT0 = S.clock; S.fadeT0 = S.clock; S.fadeDur = S.prev ? fade : 0; }
    function canStart(prio) { return !S.cur || S.cur.kind === 'posture' || S.cur.prio < prio; }
    function start(c) {
      if (!canStart(c.prio)) { log('reject', { kind: c.kind, sub: c.sub, cur: S.cur && S.cur.kind }); return false; }
      const interrupt = S.cur && (S.cur.kind === 'mom' || S.cur.kind === 'burst');
      switchTo(c, interrupt ? ui.wrapSec : fadeSec());
      log('start', { kind: c.kind, sub: c.sub || (c.seq && c.seq.join('+')), dur: +c.dur.toFixed(2) });
      return true;
    }
    function wrapUp(reason) {   // 交換方塊／更高的事件：0.35 秒內收尾回狀態姿勢
      if (!S.cur || (S.cur.kind !== 'mom' && S.cur.kind !== 'burst')) return;
      log('wrap', { kind: S.cur.kind, reason, done: +(S.clock + ui.wrapSec).toFixed(3) });
      switchTo(postureClip(), ui.wrapSec);
    }
    function refreshScheduler() {
      const MI = (PS().momInteraction || {}).schedule || {}, B = ((PS().motionByPlace || {}).level || {}).burst || {};
      if (place !== 'level') return;
      const moodHigh = S.zones.mood === 'high';
      if (moodHigh && S.nextMomAt == null && S.momCount < MI.maxPerLevel) { S.nextMomAt = S.clock + MI.firstAfterEnterSec; log('momArm', { at: +S.nextMomAt.toFixed(2) }); }
      if (!moodHigh && S.nextMomAt != null) { S.nextMomAt = null; log('momDisarm'); }
      const active = postureName() === 'stand' && S.zones.stamina === 'high' && !reduce();
      if (active && S.nextBurstAt == null) S.nextBurstAt = S.clock + rand(B.everySec);
      if (!active) S.nextBurstAt = null;
    }
    function idleOK() { return !S.busy && S.clock - S.busyEndAt >= ui.idleGapSec && (!S.cur || S.cur.kind === 'posture') && (!o.blocked || !o.blocked()); }
    function schedule() {
      if (S.pendingT != null && S.clock >= S.pendingT) { S.pendingT = null; evaluate(false); }
      if (place === 'level') {
        const MI = PS().momInteraction || {}, sc = MI.schedule || {};
        if (S.nextMomAt != null && S.clock >= S.nextMomAt && S.momCount < sc.maxPerLevel && idleOK()) {
          const kind = (MI.order || ['rub'])[S.momIdx % (MI.order || ['rub']).length];
          if (start(momClip(kind))) { S.momIdx++; S.momCount++; S.nextMomAt = S.momCount < sc.maxPerLevel ? S.clock + S.cur.dur + rand(sc.everySec) : null; }
        }
        if (S.nextBurstAt != null && S.clock >= S.nextBurstAt && idleOK()) {
          const B = ((PS().motionByPlace || {}).level || {}).burst || {};
          if (start(burstClip(false))) S.nextBurstAt = S.clock + rand(B.everySec);
        }
      } else if (place === 'home') {
        const H = ui.home;
        if (S.homeNextAt == null) S.homeNextAt = S.clock + rand(H.momEverySec);
        if (S.clock >= S.homeNextAt && idleOK()) {
          const MI = PS().momInteraction || {}, kind = (MI.order || ['rub'])[S.momIdx % 3];
          if (start(momClip(kind))) { S.momIdx++; S.homeNextAt = S.clock + S.cur.dur + rand(H.momEverySec); }
        }
        if (S.homeSmallAt == null) S.homeSmallAt = S.clock + rand(H.smallEverySec);
        if (S.clock >= S.homeSmallAt && idleOK() && !reduce()) { S.homeSmallAt = S.clock + rand(H.smallEverySec); start(smallHomeClip()); }
      }
    }
    function smallHomeClip(forceJump) {   // 家：偶爾走一小段或跳一下（places.home）
      const jump = forceJump || Math.random() < 0.5, g = Lp.groundY, d = ((PS().motionByPlace || {}).roomAndYard || {}).jump || {};
      let D = jump ? d.sec : ui.home.smallWalkSec;
      if (hasSprites) {
        if (jump) D = Math.max(D, sprDur('happy_hop'));
        else D = Math.max(D, 2 * ui.home.smallWalkPt / trotSpeed());
        const SD = D;
        return { kind: 'burst', sub: jump ? 'homeJump' : 'homeWalk', prio: 2, dur: SD, frame(t) {
          if (jump) return { pet: [hopS(t)] };
          return { pet: [followPath(homeX(), [[0, 0], [-ui.home.smallWalkPt, 0], [0, 0]], t, SD, false)] };
        } };
      }
      return { kind: 'burst', sub: jump ? 'homeJump' : 'homeWalk', prio: 2, dur: D, frame(t) {
        const u = t / D, e = expr();
        if (jump) { const P = rigPose('jump', u * 1.8, e); return { pet: [{ kind: 'rig', P, cx: homeX(), gy: g, dy: -d.heightPt * P.air, flip: Lp.facing }] }; }
        const P = rigPose('walk', t, e); return { pet: [{ kind: 'rig', P, cx: homeX(), dx: ui.home.smallWalkPt * Math.sin(Math.PI * u), gy: g, dy: -(P.bob || 0) * 2, flip: u < 0.5 ? 1 : -1 }] };
      } };
    }

    // ---- 每格 ----
    let last = performance.now(), raf = 0;
    function tick(now) {
      if (S.dead) return;
      const dt = Math.min(0.05, (now - last) / 1000) * speed(); last = now;
      if (!S.paused) S.clock += dt;
      schedule();
      if (S.cur && S.cur.kind !== 'posture' && S.clock - S.curT0 >= S.cur.dur) { log('end', { kind: S.cur.kind, sub: S.cur.sub }); switchTo(postureClip(), fadeSec()); }
      render(dt);
      raf = requestAnimationFrame(tick);
    }
    function frameOf(c, t0) { return c ? c.frame(Math.min(Math.max(0, S.clock - t0), isFinite(c.dur) ? c.dur - 1e-4 : 1e9)) : { pet: [] }; }   // 收尾淡出時停在最後一格（不讓 u>1 外插）
    function render(dt) {
      if (!S.cur) S.cur = postureClip(), S.curT0 = S.clock;
      const k = S.fadeDur > 0 ? clamp((S.clock - S.fadeT0) / S.fadeDur, 0, 1) : 1;
      if (k >= 1) S.prev = null;
      const fc = frameOf(S.cur, S.curT0), fp = S.prev ? frameOf(S.prev, S.prevT0) : null;
      // 媽媽：目標角度平滑追上（0.35 秒內到位）
      const mt = fc.mom || (ui.momPoses && ui.momPoses[Lp.momIdle || 'idle']) || { eyes: 'open', mouth: 'smile', angles: {} };   // v0.9.8：家＝mom_smile、過關＝mom_cheer（零件拼）
      const kk = Math.min(1, dt / ui.momEaseSec);
      const names = new Set(Object.keys(S.mom.angles).concat(Object.keys(mt.angles || {})));
      names.forEach((n) => { S.mom.angles[n] = lerp(S.mom.angles[n] || 0, (mt.angles || {})[n] || 0, kk); });
      const idleBreath = reduce() ? 0 : ui.momBreathDeg * Math.sin(S.clock * TAU / ui.momBreathSec);
      S.momBlinkAt -= dt; let eyes = mt.eyes || 'open';
      if (S.momBlinkAt < 0) { if (S.momBlinkAt < -0.12) S.momBlinkAt = 3 + Math.random() * 2; else if (eyes === 'open') eyes = 'blink'; }
      const mp = { angles: Object.assign({}, S.mom.angles, { mom_torso: (S.mom.angles.mom_torso || 0) + idleBreath }), eyes, mouth: mt.mouth || 'smile', handR: fc.mom ? null : mt.handR, handL: fc.mom ? null : mt.handL };
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      const C2 = dprCtx(ctx, DPR, -rect.x, -rect.y);
      const ms = Lp.momHeightPt && ui.momArtHeightPx ? Lp.momHeightPt / ui.momArtHeightPx : Lp.momScale;   // v0.9.8：家／過關＝媽媽 408 pt
      const s = (Lp.petMomRatio ? ms * Lp.petMomRatio : ui.petHeightPt && ui.petArtHeightPx ? ui.petHeightPt / ui.petArtHeightPx : Lp.petScale) * (o.petScaleK ? o.petScaleK() : 1), mx = xs(Lp.momX), mg = Lp.momGroundY;
      const handOver = fc.handOver && k >= 1, behind = fc.behindMom;
      const pets = []; if (fp) fp.pet.forEach((d) => pets.push(Object.assign({}, d, { alpha: (d.alpha == null ? 1 : d.alpha) * (1 - k) }))); fc.pet.forEach((d) => pets.push(Object.assign({}, d, { alpha: (d.alpha == null ? 1 : d.alpha) * (fp ? k : 1) })));
      if (reduce()) for (let i = 0; i < pets.length; i++) pets[i] = staticSprite(pets[i]);
      const drawPets = () => { let mainB = null, mainA = -1, all = null; pets.forEach((d) => { const b = drawPet(C2, d, s, ui); if (!b) return; if (d.alpha > mainA) { mainA = d.alpha; mainB = b; } if (d.alpha > 0.05) all = all ? { x0: Math.min(all.x0, b.x0), y0: Math.min(all.y0, b.y0), x1: Math.max(all.x1, b.x1), y1: Math.max(all.y1, b.y1) } : b; }); (fc.extras || []).forEach((d) => drawPet(C2, d, s, ui)); return { mainB, all }; };
      let mb, pb;
      // 過關頁平常＝媽媽 v4 整張歡呼（AR-65）；小吉來互動（點頭、摸頭）時才回到拆件做動作
      const fullIdle = !fc.mom && momFull(Lp.momIdle);
      const DM = (opt) => fullIdle ? drawMomImage(C2, fullIdle, mx, mg, ms, opt) : drawMom(C2, mp, mx, mg, ms, opt);
      if (behind) { pb = drawPets(); mb = DM(handOver ? { skip: HAND_R } : null); }
      else { mb = DM(handOver ? { skip: HAND_R } : null); }
      if (Lp.floorBand) { ctx.setTransform(DPR, 0, 0, DPR, -rect.x * DPR, -rect.y * DPR); const fb = Lp.floorBand; ctx.fillStyle = fb.color; ctx.fillRect(xs(fb.x0) < xs(fb.x1) ? xs(fb.x0) : xs(fb.x1), fb.y0, Math.abs(xs(fb.x1) - xs(fb.x0)), fb.y1 - fb.y0); ctx.fillStyle = fb.line; ctx.fillRect(Math.min(xs(fb.x0), xs(fb.x1)), fb.y0, Math.abs(xs(fb.x1) - xs(fb.x0)), 3); }
      if (!behind) pb = drawPets();
      if (handOver && !fullIdle) drawMom(C2, mp, mx, mg, ms, { only: HAND_R });
      // 媽媽看得到的外框（關內：地板帶以上）
      if (Lp.floorBand) mb.y1 = Math.min(mb.y1, Lp.floorBand.y0);
      mb.bodyX1 = fullIdle ? mb.bodyX1 : drawMom(C2, mp, mx, mg, ms, { measureOnly: true, only: /^mom_(torso|lower_body|head|hair)$/ }).x1;   // 媽媽身體右緣（不含伸出去摸頭的手）
      S.momBox = mb; S.lastBox = pb.all; S.mainBox = pb.mainB; S.frames++;
      S.sprite = pb.mainB && pb.mainB.sprite ? Object.assign({}, pb.mainB.sprite) : null;
      if (S.sprite) { cv.dataset.sprite = S.sprite.anim; cv.dataset.frame = String(S.sprite.frame + 1); }
      else { delete cv.dataset.sprite; delete cv.dataset.frame; }
      stats(pb.all, mb, fc, fp);
      updateBubble(pb.mainB);
    }
    function stats(b, mb, fc, fp) {
      if (!b) return; const kind = S.cur.kind + (S.cur.sub ? ':' + S.cur.sub : '');
      const st = S.stats[S.cur.kind] = S.stats[S.cur.kind] || { frames: 0, maxRight: -1e9, minLeft: 1e9, minTop: 1e9, maxBottom: -1e9, minGapMom: 1e9, xs: new Set() };
      st.frames++; st.maxRight = Math.max(st.maxRight, b.x1); st.minLeft = Math.min(st.minLeft, b.x0); st.minTop = Math.min(st.minTop, b.y0); st.maxBottom = Math.max(st.maxBottom, b.y1);
      if (!fc.behindMom && !(fp && fp.behindMom) && b.x1 > xs(0)) st.minGapMom = Math.min(st.minGapMom, b.x0 - (mb.bodyX1 != null ? mb.bodyX1 : mb.x1));   // 小吉左緣－媽媽看得到的右緣（走到媽媽後面那段不算）   // 小吉左緣－媽媽看得到的右緣
      if (st.xs.size < 400) (fc.pet || []).forEach((d) => st.xs.add(Math.round((d.cx || 0) + (d.dx || 0))));   // 小吉的定位點（有沒有位移；換姿勢圖不算）
    }
    function updateBubble(b) {
      const want = S.hint.mood || S.hint.stamina;
      if (want !== S.bubbleOn) { S.bubbleOn = want; bub.style.opacity = want ? '1' : '0'; log('bubble', { on: want }); if (want) S.bubbleSwapAt = S.clock + ui.bubble.swapSec; }
      const list = ['stamina', 'mood'].filter((k) => S.hint[k]);
      if (list.length) {
        if (!list.includes(S.bubbleIcon)) { S.bubbleIcon = list[0]; S.bubbleSwapAt = S.clock + ui.bubble.swapSec; }
        else if (list.length > 1 && S.clock >= S.bubbleSwapAt) { S.bubbleIcon = list[(list.indexOf(S.bubbleIcon) + 1) % list.length]; S.bubbleSwapAt = S.clock + ui.bubble.swapSec; log('bubbleSwap', { icon: S.bubbleIcon }); }
      }
      ['stamina', 'mood'].forEach((k) => { const v = S.bubbleIcon === k ? '1' : '0'; if (icons[k].style.opacity !== v) icons[k].style.opacity = v; });
      if (!b) return;
      const tip = ui.bubble.tip, hx = b.headX != null ? b.headX : (b.x0 + b.x1) / 2;
      let left = hx - tip[0] * BS, top = b.y0 - ui.bubble.gapPt - tip[1] * BS, shifted = false;
      const minTop = Lp.bubbleMinTop;
      const bp = (ui.bubble.byPose || {})[postureName() === 'lieHeadup' ? 'pose_lie_headup' : ''];
      if (bp && place === 'level') { left = xs(bp.rightPt) - BW; top = bp.topPt; }   // v0.9.8：抬頭趴的泡泡放頭右上方（頂 ≈669、右緣 ≈405），不進狀態卡
      if (minTop != null && top < minTop) { top = minTop; left += ui.bubble.sideShiftPt * (Lp.facing || 1) * (o.lx(1) > o.lx(0) ? 1 : -1); shifted = true; }
      if (Lp.xMax != null) { const xm = xs(Lp.xMax), xn = xs(Lp.xMin != null ? Lp.xMin : 0); const lo = Math.min(xm, xn), hi = Math.max(xm, xn); left = clamp(left, lo, hi - BW); }
      bub.style.left = left.toFixed(1) + 'px'; bub.style.top = top.toFixed(1) + 'px';
      S.bubblePos = { left, top, w: BW, h: BH, shifted };
    }

    raf = requestAnimationFrame(tick);
    const api = {
      el: cv, bubble: bub, state: S,
      setBars(info, opt) { S.info = info; evaluate(!!(opt && opt.first)); },
      onSwap() { S.busy = true; wrapUp('swap'); },
      onMoveEnd() { S.busy = false; S.busyEndAt = S.clock; },
      casc(depth, pact) { if (S.cur && (S.cur.kind === 'mom' || S.cur.kind === 'burst')) wrapUp('casc'); return start(cascClip(depth, pact || {})); },
      happy(sec, sub) {
        if (S.cur && (S.cur.kind === 'mom' || S.cur.kind === 'burst')) wrapUp(sub || 'happy');
        if (hasSprites && S.cur && S.cur.kind === 'happy') {
          const elapsed = S.clock - S.curT0;
          // 連續摸頭：延長目前的撒嬌，不從頭跳回第一格
          if (sub === 'pat' && S.cur.sub === 'pat') { S.cur.dur = Math.max(S.cur.dur, elapsed + sprDur('pet_happy')); return true; }
          // 連續給零食：正在吃就讓這一次播完，不重複從頭播放
          if (sub === 'eat' && S.cur.sub === 'eat' && elapsed < sprDur('eat_treat')) return true;
          // 前一個開心／餵食動作已播完或要換成另一個餵食互動：允許切換
          if ((sub === 'eat' || sub === 'toy' || sub === 'pat') && S.cur.prio === 5) {
            switchTo(happyClip(sec, sub, 5), fadeSec());
            log('start', { kind: 'happy', sub, dur: +S.cur.dur.toFixed(2) });
            return true;
          }
        }
        return start(happyClip(sec, sub || 'happy', 5));
      },
      force(kind, opt) {   // 開發／截圖用：立刻開始某個動作
        if (S.cur && S.cur.kind !== 'posture') switchTo(postureClip(), 0);
        if (kind === 'burst' || kind === 'full') return start(burstClip(kind === 'full'));
        if (kind === 'rewardBurst') return start(burstClip(false, ['circle', 'jump'], ui.rewardBurstScale));   // 過關頁：跑小圈＋跳（關內尺寸×1.5）
        if (kind === 'smallJump') { const c = smallHomeClip(true); return start(c); }
        if (kind === 'run' || kind === 'jump' || kind === 'circle') { S.burstIdx = ['run', 'jump', 'circle'].indexOf(kind); const c = burstClip(place !== 'level'); return start(c); }
        if (/^(rub|pickup|bringToy)$/.test(kind)) { const ok = start(momClip(kind)); if (ok && !(opt && opt.noCount) && place === 'level') S.momCount++; return ok; }
        if (/^casc/.test(kind)) return api.casc(+kind.slice(4) || 3, opt);
        return false;
      },
      oneShot(list) {   // 過關頁：慶祝之後依體力／心情做一次
        let t = 0; list.forEach((k) => { setTimeout(() => { if (!S.dead) api.force(k, { noCount: true }); }, t * 1000); t += k === 'rub' ? 2.2 : 2.1; });
        return true;
      },
      debug() {
        const st = {}; Object.keys(S.stats).forEach((k) => { const v = S.stats[k]; st[k] = { frames: v.frames, maxRight: +v.maxRight.toFixed(1), minLeft: +v.minLeft.toFixed(1), minTop: +v.minTop.toFixed(1), maxBottom: +v.maxBottom.toFixed(1), minGapMom: +v.minGapMom.toFixed(1), xsN: v.xs.size }; });
        const mbx = S.momBox, bx = S.lastBox;
        return { place, sprite: S.sprite ? Object.assign({}, S.sprite) : null, clock: +S.clock.toFixed(3), zones: Object.assign({}, S.zones), posture: postureName(), clip: S.cur && S.cur.kind, sub: S.cur && (S.cur.sub || (S.cur.seq && S.cur.seq.join('+'))), fading: !!S.prev, momCount: S.momCount, nextMomAt: S.nextMomAt, nextBurstAt: S.nextBurstAt, hint: Object.assign({}, S.hint), bubbleOn: S.bubbleOn, bubbleIcon: S.bubbleIcon, bubblePos: S.bubblePos, bubbleOpacity: getComputedStyle(bub).opacity, petBox: bx && { x0: +bx.x0.toFixed(1), y0: +bx.y0.toFixed(1), x1: +bx.x1.toFixed(1), y1: +bx.y1.toFixed(1) }, momBox: mbx && { x0: +mbx.x0.toFixed(1), y0: +mbx.y0.toFixed(1), x1: +mbx.x1.toFixed(1), y1: +mbx.y1.toFixed(1) }, momFace: mbx && mbx.face, stats: st, log: S.log.slice(-80), clampHits: Object.assign({}, CLAMP_HITS), missing: MISSING.slice(), reduce: reduce() };
      },
      resetStats() { S.stats = {}; S.log = []; },
      pause(v) { S.paused = !!v; },
      renderNow() { render(0); },   // 開發／驗證用：暫停時重畫目前時間
      advance(sec) { S.clock += sec; },
      petRect() { const b = S.mainBox || S.lastBox; return b ? { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 } : null; },
      destroy() { S.dead = true; cancelAnimationFrame(raf); cv.remove(); bub.remove(); },
    };
    return api;
  }
  // v0.9.8／v0.9.8a 劇情格：靜態真圖（媽媽 mom_smile／cheer 408 pt、小吉 front_idle；開心時 side_happy），腳底 groundY、外框中心 momX／petX
  // v0.9.9：依該格 action 換 AR-07 發抖（單層、輕微水平微震）、AR-08 甩水（tail→body→水珠；尾巴繞 836,610 ≤±12°）、
  //   AR-09 低頭（tail→body；尾巴繞 852,578 ≤±12°）、AR-16 叼揪揪球（合成圖）、AR-15 媽媽遞便當（mom_pose_bento，與 mom_pose_gift 同對位）。
  //   姿勢以外框中心對 petX、腳底對 groundY（920）。減少動態：尾巴 ±6°、不微震、水珠靜止。
  const STORY_IMG_POSE = { shiver: 'pose_shiver', shake: 'pose_shake_water', headDown: 'pose_head_down', carryBall: 'pose_carry_toy_squeaky_ball' };
  function storyChars(o) {
    const ui = o.ui, HP = ui.layout.home, DPR = Math.min(window.devicePixelRatio || 1, 2);
    const SP = o.story || {};
    const rules = SP.rules || [['發抖', 'shiver'], ['甩水|甩毛', 'shake'], ['低頭|聞', 'headDown'], ['叼著揪揪球|叼著拔河繩', 'carryBall']];
    const reduce = () => !!(o.reduce && o.reduce());
    const spd = () => (o.speed ? o.speed() : 1) || 1;
    const mk = () => { const cv = document.createElement('canvas'); cv.className = 'abs pet-stage story-char'; cv.dataset.name = 'story-chars';
      Object.assign(cv.style, { left: '0px', top: '0px', width: '1366px', height: '1024px', pointerEvents: 'none', transformOrigin: '50% 90%' });
      cv.width = Math.round(1366 * DPR); cv.height = Math.round(1024 * DPR); o.parent.appendChild(cv); return cv; };
    const cvM = mk(), cvP = mk(); cvM.dataset.name = 'story-mom'; cvP.dataset.name = 'story-pet';
    const st = { mom: 'smile', pet: 'front_idle', pose: null, ready: false, tailDeg: 0, shakeDx: 0, drops: false };
    const boxes = {};
    const imgPose = (k) => { const n = STORY_IMG_POSE[k]; return n && IM[n] ? n : null; };
    function drawImgPose(ctx, name, cx, gy, s, dx, tailDeg) {
      const bb = META.xiaoji[name] || META.xiaoji[name + '_body'];
      const m = placeM({ cx, gy, dx: dx || 0 }, (bb[0] + bb[2]) / 2, bb[3], s);
      const b = box0();
      const draw = (key, mm) => { grow(b, mm, META.xiaoji[key]); if (IM[key]) { ctx.save(); ctx.setTransform(...mm); ctx.drawImage(IM[key], 0, 0); ctx.restore(); } };
      if (IM[name + '_body'] && IM[name + '_tail']) {
        const tr = (META.poses[name] || {}).tail_root || [0, 0];
        draw(name + '_tail', mul(m, rotAbout(tr[0], tr[1], tailDeg || 0)));
        draw(name + '_body', m);
      } else draw(name, m);
      return b;
    }
    function paint(t) {
      if (!st.ready) return;
      const ms = HP.momHeightPt / ui.momArtHeightPx, s = ms * HP.petMomRatio;
      const rawM = cvM.getContext('2d'); rawM.setTransform(1, 0, 0, 1, 0, 0); rawM.clearRect(0, 0, cvM.width, cvM.height);
      const ctxM = dprCtx(rawM, DPR);
      const fullM = momFull(st.mom);
      if (fullM) {   // 媽媽 v4 整張姿勢（bento／cheer／point／wave／gift）：錨點同拆件待機
        ctxM.setTransform(1, 0, 0, 1, 0, 0);
        boxes.mom = drawMomImage(ctxM, fullM, o.momX, o.groundY, ms);
      } else {
        ctxM.setTransform(1, 0, 0, 1, 0, 0);
        const pose = (ui.momPoses || {})[st.mom] || { eyes: 'smile', mouth: 'smile', angles: {} };
        boxes.mom = drawMom(ctxM, { angles: pose.angles || {}, eyes: pose.eyes, mouth: pose.mouth, handR: pose.handR, handL: pose.handL }, o.momX, o.groundY, ms);
      }
      const rawP = cvP.getContext('2d'); rawP.setTransform(1, 0, 0, 1, 0, 0); rawP.clearRect(0, 0, cvP.width, cvP.height);
      const ctxP = dprCtx(rawP, DPR);
      const pn = st.pose && imgPose(st.pose);
      if (pn) {
        delete cvP.dataset.sprite; delete cvP.dataset.frame;
        boxes.pet = drawImgPose(ctxP, pn, o.petX, o.groundY, s, st.shakeDx, st.tailDeg);
        if (st.pose === 'shake' && IM.pose_shake_water_drops) {
          const w = SP.dropsWidthPt || 300, k = w / 512, cy = SP.dropsCenterY || 700;
          const bob = reduce() ? 0 : 4 * Math.sin((t || 0) * TAU / 1.6);
          ctxP.setTransform(k, 0, 0, k, o.petX - 256 * k, cy + bob - 256 * k);
          ctxP.drawImage(IM.pose_shake_water_drops, 0, 0);
        }
      } else if (hasSprites) {
        const n = st.spriteAct || (st.pet === 'side_happy' ? 'happy_hop' : 'idle_front_calm');
        const face = o.momX <= o.petX ? -1 : 1;
        let d;
        if (n === 'happy_hop' || n === 'eat_treat') d = storySprite(n, t || 0, 'onceIdle');
        else d = storySprite(n, t || 0);
        d.cx = o.petX; d.gy = o.groundY;
        if (d.anim === 'trot' || d.anim === 'eat_treat') d.flip = face;
        if (reduce()) d = staticSprite(d);
        boxes.pet = drawPet(ctxP, d, s, ui);
        cvP.dataset.sprite = d.anim; cvP.dataset.frame = String(d.frame + 1);
      } else {
        ctxP.setTransform(1, 0, 0, 1, 0, 0);
        const e = { tailHz: 0, tailAmp: 0, eye: 'open', mouth: 'closed' };
        const d = { kind: 'rig', P: rigPose(st.pet, 0, e), cx: o.petX, gy: o.groundY, flip: st.pet === 'side_happy' ? -1 : 1 };
        boxes.pet = drawPet(ctxP, d, s, ui);
      }
    }
    // 動畫：尾巴擺動（甩水、低頭）、發抖微震
    let raf = 0, t0 = 0;
    const animated = () => st.pose === 'shake' || st.pose === 'headDown' || (st.pose === 'shiver' && !reduce()) || (hasSprites && !(st.pose && imgPose(st.pose)) && !reduce());
    function tick(now) {
      raf = 0;
      if (!cvP.isConnected) return;
      const t = (now - t0) / 1000 * spd();
      const amp = (ui.tailMaxDeg || 12) * (reduce() ? 0.5 : 1);
      st.tailDeg = (st.pose === 'shake' || st.pose === 'headDown') ? amp * Math.sin(t * TAU / (st.pose === 'shake' ? 0.5 : 1.8)) : 0;
      st.shakeDx = st.pose === 'shiver' && !reduce() ? 2.5 * Math.sin(t * TAU / 0.16) : 0;
      paint(t);
      if (animated()) raf = requestAnimationFrame(tick);
    }
    function restart() {
      if (raf) cancelAnimationFrame(raf); raf = 0;
      st.tailDeg = 0; st.shakeDx = 0;
      paint(0);
      if (st.ready && animated()) { t0 = performance.now(); raf = requestAnimationFrame(tick); }
    }
    preload().then(() => { st.ready = true; restart(); });
    const cls = (cv, c) => { cv.classList.remove('bob', 'jump'); if (c) { void cv.offsetWidth; cv.classList.add(c); } };
    function storySpriteFor(ln) {
      if (!hasSprites || !ln) return null;
      const a = ln.action || '';
      if (/吃/.test(a) && !/發抖/.test(a)) return 'eat_treat';
      if (/摸頭|摸了摸|把頭靠在/.test(a)) return 'pet_happy';
      if (/跳/.test(a)) return 'happy_hop';
      if (/趴|睡著|睡墊|躺在/.test(a)) return 'tired_rest';
      if (/跑|奔/.test(a) && !/叼|跑完/.test(a)) return 'trot';
      return null;
    }
    function poseFor(ln) {
      const a = (ln && ln.action) || '';
      if (hasSprites && storySpriteFor(ln) === 'eat_treat') return null;
      for (const [re, k] of rules) if (new RegExp(re).test(a)) return k;
      return null;
    }
    return {
      mama: cvM, pet: cvP,
      setMom(p) { st.mom = p; restart(); },
      setPet(face) { st.pet = face === 'excited' ? 'side_happy' : 'front_idle'; if (!st.pose) restart(); },   // 開心＝side_happy；其他劇情姿勢由 setFrame 依 action 選
      // 每一格：有 action 對到的姿勢就換；小吉自己的格子沒對到就回預設；媽媽／旁白的格子沿用上一格的小吉姿勢。
      // L1 關前：發抖那格之前（小吉還沒出現動作）也用發抖（wf10a 第 2 格）。媽媽遞便當：該格台詞有「便當」且是送禮便當的段落。
      setFrame(ln, i, lines) {
        const k = poseFor(ln);
        const sa = storySpriteFor(ln);
        if (sa) st.spriteAct = sa;
        else if (k || ln.speaker === 'pet' || ln.speaker === 'narrator') st.spriteAct = null;
        if (k) st.pose = k;
        else if (ln.speaker === 'pet' || ln.speaker === 'narrator') st.pose = null;
        if (!st.pose && SP.shiverLead !== false && lines && lines.slice(i + 1).some((l) => poseFor(l) === 'shiver') && !lines.slice(0, i).some((l) => l.speaker === 'pet')) st.pose = 'shiver';
        const txt = (ln.text || '') + ' ' + (ln.action || '');
        if (/便當/.test(txt) && ln.speaker === 'player') st.mom = 'bento';
        else if (st.mom === 'bento' && !(ln.speaker === 'pet' && /便當/.test(txt))) st.mom = 'smile';
        if (st.mom === 'bento' && !k && ln.speaker === 'pet' && !(hasSprites && sa === 'eat_treat')) st.pose = 'headDown';
        restart();
        return { pet: st.pose, mom: MOM_FULL[st.mom] ? st.mom : null };   // 整張姿勢（便當等）不要被後面的 cheer／smile 蓋掉
      },
      bob(which) { if (which === 'mama') cls(cvM, 'bob'); else if (hasSprites) cls(cvP); else if (which === 'jump') cls(cvP, 'jump'); else cls(cvP, 'bob'); },
      reset() { cls(cvM); cls(cvP); },
      debug() { return { st: Object.assign({}, st), boxes: JSON.parse(JSON.stringify(boxes)), reduce: reduce() }; },
    };
  }
  // 追加（木耳試玩回饋）：原本用舊線稿 mamaEl／petEl 的畫面（目標說明窗、過關慶祝、感情升等、設定、累了、再試一次、房間）
  //   改畫真圖。o：{ parent, who:'mom'|'pet', x, y, w, h（舊線稿框）, kind（媽媽 smile／cheer；小吉 happy／excited／sleepy／sleep）, cls }
  //   角色等比縮到框內（留 2% 邊），水平置中、腳底貼框底；canvas 往外多留 PAD，避免舉起的手被裁。
  function still(o) {
    const ui = o.ui, DPR = Math.min(window.devicePixelRatio || 1, 2), PAD = 40;
    const W = o.w + PAD * 2, H = o.h + PAD * 2;
    const cv = document.createElement('canvas'); cv.className = 'abs still-char' + (o.cls ? ' ' + o.cls : '');
    cv.dataset.name = 'still-' + o.who; cv.dataset.kind = o.kind || '';
    Object.assign(cv.style, { left: (o.x - PAD) + 'px', top: (o.y - PAD) + 'px', width: W + 'px', height: H + 'px', pointerEvents: 'none' });
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    o.parent.appendChild(cv);
    const raw = cv.getContext('2d');
    const ctx = dprCtx(raw, DPR);
    const momPose = (k) => ((ui.momPoses || {})[k]) || { eyes: 'smile', mouth: 'smile', angles: {} };
    const petDesc = (k) => {
      if (k === 'sleepy') return { kind: 'img', name: 'pose_sleepy' };
      if (k === 'sleep') return { kind: 'img', name: 'pose_rest_eyes_closed' };
      const rig = k === 'excited' ? 'side_happy' : 'front_idle';
      return { kind: 'rig', P: rigPose(rig, 0, { tailHz: 0, tailAmp: 0, eye: k === 'excited' ? 'happy' : 'open', mouth: 'closed' }), flip: 1 };
    };
    const spriteStill = o.who !== 'mom' && hasSprites;
    const stillReduce = () => o.reduce ? !!o.reduce() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const stillSpeed = () => (o.speed ? o.speed() : 1) || 1;
    let stillStart = performance.now(), stillRaf = 0, lastKey = '';
    const stillAnim = (k) => k === 'sleepy' || k === 'sleep' ? 'tired_rest' : k === 'eat' ? 'eat_treat' : k === 'pat' ? 'pet_happy' : k === 'trot' ? 'trot' : k === 'excited' ? 'happy_hop' : 'idle_front_calm';
    const spriteStillDesc = (t) => {
      const n = stillAnim(o.kind);
      let d;
      if (n === 'happy_hop' && /\bjump\b/.test(o.cls || '')) d = SP(n, t, {}, 'loop');
      else if (n === 'happy_hop' || n === 'eat_treat') d = SP(n, t, {}, 'onceIdle');
      else d = SP(n, t, {});
      if (stillReduce()) d = staticSprite(d);
      return d;
    };
    const measure = () => {
      if (o.who === 'mom') { const fn = momFull(o.kind); if (fn) return drawMomImage(ctx, fn, 0, 0, 1, { measureOnly: true }); const mp = momPose(o.kind); return drawMom(ctx, { angles: mp.angles || {}, eyes: mp.eyes, mouth: mp.mouth, handR: mp.handR, handL: mp.handL }, 0, 0, 1, { measureOnly: true }); }
      if (spriteStill) {
        // 用整段動作的聯集外框固定比例，換格時不會忽大忽小
        const n = stillAnim(o.kind);
        const b = drawPet(ctx, { kind: 'sprite', anim: n, frame: 0, union: true, cx: 0, gy: 0 }, 1, ui, true);
        if (n === 'happy_hop' || n === 'eat_treat') {
          const ib = drawPet(ctx, { kind: 'sprite', anim: 'idle_front_calm', frame: 0, union: true, cx: 0, gy: 0 }, 1, ui, true);
          b.x0 = Math.min(b.x0, ib.x0); b.y0 = Math.min(b.y0, ib.y0); b.x1 = Math.max(b.x1, ib.x1); b.y1 = Math.max(b.y1, ib.y1);
        }
        b.y1 = Math.max(0, b.y1);
        return b;
      }
      return drawPet(ctx, Object.assign(petDesc(o.kind), { cx: 0, gy: 0 }), 1, ui, true);
    };
    const paint = () => {
      const b = measure(); if (!b || !isFinite(b.x0)) return;
      const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
      const s = Math.min(o.w / bw, o.h / bh) * 0.98;
      const tx = PAD + o.w / 2 - (b.x0 + b.x1) / 2 * s, ty = PAD + o.h - b.y1 * s;
      raw.setTransform(1, 0, 0, 1, 0, 0); raw.clearRect(0, 0, cv.width, cv.height);
      // drawMom／drawPet 內部用 setTransform 直接指定矩陣（不疊乘），所以縮放與位移直接放進角色的位置與比例；
      // 代理 context 會把 DPR 乘進每一次 setTransform（iPad Retina 修正）
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (o.who === 'mom') { const fn = momFull(o.kind); if (fn) drawMomImage(ctx, fn, tx, ty, s); else { const mp = momPose(o.kind); drawMom(ctx, { angles: mp.angles || {}, eyes: mp.eyes, mouth: mp.mouth, handR: mp.handR, handL: mp.handL }, tx, ty, s); } }
      else if (spriteStill) {
        const t = (performance.now() - stillStart) / 1000 * stillSpeed();
        const d = spriteStillDesc(t);
        const bb = drawPet(ctx, Object.assign(d, { cx: tx, gy: ty }), s, ui);
        cv.dataset.sprite = d.anim; cv.dataset.frame = String(d.frame + 1);
        cv.spriteInfo = bb && bb.sprite;
      }
      else drawPet(ctx, Object.assign(petDesc(o.kind), { cx: tx, gy: ty }), s, ui);
      cv.dataset.ready = '1';
    };
    const stillLoop = () => {
      stillRaf = 0;
      if (!cv.isConnected) return;
      const t = (performance.now() - stillStart) / 1000 * stillSpeed();
      const d = spriteStillDesc(t), key = d.anim + ':' + d.frame + ':' + stillReduce();
      if (key !== lastKey) { lastKey = key; paint(); }
      stillRaf = requestAnimationFrame(stillLoop);
    };
    if (spriteStill) {
      cv.classList.add('sprite-char');
      if (o.parent && o.parent.classList) o.parent.classList.add('sprite-char');
    }
    preload().then(() => { if (cv.isConnected) { stillStart = performance.now(); paint(); if (spriteStill && !stillRaf) stillRaf = requestAnimationFrame(stillLoop); } });
    cv.setKind = (k) => {
      if (spriteStill && o.kind === k && st0.loaded) return;
      o.kind = k; cv.dataset.kind = k || ''; stillStart = performance.now(); lastKey = '';
      if (st0.loaded && cv.isConnected) { paint(); if (spriteStill && !stillRaf) stillRaf = requestAnimationFrame(stillLoop); }
    };
    const st0 = { loaded: false };
    preload().then(() => { st0.loaded = true; });
    return cv;
  }
  window.PetStage = { sprites: SPR, preload, create, missing: MISSING, images: IM, rigPose, drawPet, drawMom, storyChars, still };
})();
