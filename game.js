/* =========================================================================
 * 小吉的家｜網頁畫面原型（畫面與流程）
 * 模組對照 architecture_v0.5：BoardEngine=engine.js；LevelRuntime/PetState/Inventory/Guidance/Save 在本檔分段。
 * ========================================================================= */
(function () {
'use strict';
window.__dlgButton = (label, o) => button(label, o);
const C = window.CONFIG, E = window.Engine, SK = window.SKINS[C.skin], D = window.DESIGN, TM = window.TuningMerge;
const L0 = C.layout, COL = C.colors;
// v0.7.15：方塊對照表唯一來源＝tuning.tiles.list（ch、tile、kind、badge、name）；缺欄位或沒有對應圖就直接報錯
C.tiles = {};
((D.tuning.tiles && D.tuning.tiles.list) || []).forEach((t) => {
  if (!t.ch || !t.tile || !t.kind || !t.badge || !t.name) throw new Error('tuning.tiles.list entry incomplete: ' + JSON.stringify(t));
  if (!SK.tiles[t.tile]) throw new Error('skin ' + C.skin + ' has no tile image for: ' + t.tile);
  C.tiles[t.ch] = { tile: t.tile, kind: t.kind, badge: t.badge, name: t.name };
});
if (Object.keys(C.tiles).length !== 5) throw new Error('tuning.tiles.list must have 5 entries, got ' + Object.keys(C.tiles).length);
let L = L0;   // 目前畫面的版面；「棋盤放左邊」時，關卡畫面換成左右鏡像版
// 鏡像版面：所有以 x、w 表示的矩形左右對調（欄位順序、上下位置不變）
function layoutFor(mirror) {
  if (!mirror) return L0;
  const out = Object.assign({}, L0), W = C.canvas.width;
  ['leftCol', 'boardCol', 'caption', 'home', 'pause', 'goalCard', 'meters', 'snackBtn', 'hintBtn'].forEach((k) => {
    out[k] = Object.assign({}, L0[k], { x: W - L0[k].x - L0[k].w });
  });
  return out;
}
const stage = document.getElementById('stage');

// ---------------- URL 參數（開發快捷） ----------------
const Q = new URLSearchParams(location.search);
// 難度倍率：tuning.difficultyMultiplier，?difficulty=1.2 可覆寫（只在 debug 模式顯示）
const DIFF = Q.get('difficulty') ? parseFloat(Q.get('difficulty')) : (D.tuning.difficultyMultiplier || 1);
// 關卡＝企劃關卡 JSON 經 tuning 合併後的完整資料
const LEVELS = D.levels.levels.slice().sort((a, b) => a.order - b.order).map((lv) => TM.resolveLevel(lv, D.tuning, { difficultyMultiplier: DIFF }));
const ECON = TM.resolveEconomy(D.tuning, D.affection);
const TIRED = D.tired;
const catalogEntry = (id) => ECON.catalog.find((x) => x.id === id);
const catalogName = (id) => { const u = U('catalog.' + id) || U('petAction.' + id); if (u) return u; const c = catalogEntry(id); if (c) return c.name['zh-Hant']; const t = D.tuning.catalog && D.tuning.catalog[id]; return t ? t.label : id; };
const DEBUG = Q.get('debug') === '1';
if (Q.get('fast')) C.anim.speed = parseFloat(Q.get('fast')) > 1 ? parseFloat(Q.get('fast')) : 4;
if (Q.get('tired') === '1') C.dev.forceStopFromLevel = 1;
if (Q.get('tired') && Q.get('tired') !== '1') C.dev.forceStopFromLevel = parseInt(Q.get('tired'), 10) || 0;
if (Q.get('reset') === '1') localStorage.removeItem(C.save.key);
const NOSTORY = Q.get('nostory') === '1';
const sec = (s) => (s * 1000) / C.anim.speed;   // 動畫秒數 → 毫秒（含加速）

// ---------------- 存檔（Save） ----------------
function defaultSave() {
  return { v: 1, unlocked: 0, cleared: {}, affection: 0, cabinet: { snack: 0, feed: 0, toy: 0 }, inventory: {},
    furniture: [], actions: [], outfits: [], locations: [], convRemainder: { snack: 0, feed: 0, toy: 0 }, tutorialDone: {},
    seenHomeFirst: false, seenPatHint: false, storySeen: {}, pat: { day: '', count: 0 }, tiredStreak: {}, resume: null,
    settings: { sound: true, music: true, autoHint: C.hints.autoHint, badges: false, autoSnack: ECON.autoSnackDefault, mirror: false },
    dialogSeen: {}, pendingDialogs: [],
    coins: ECON.coins.startBalance || 0, owned: [], seenShopHint: false, keepNoteFor: '',
    unlockedFeatures: [], featureGiftsGiven: {}, tutorialsSeen: [], pendingGifts: [], practiceTopUps: {}, wearing: null };
  // v0.7.7 逐步開放（tuning.unlock.saveFields）：unlockedFeatures＝已開放功能 id；featureGiftsGiven＝功能 id → 已送份數（含練習補送）；
  // tutorialsSeen＝看過的教學 id；pendingGifts＝背包滿而延後的禮物；practiceTopUps＝{關卡 id: 功能 id}，記哪一關補送過（每關最多 1 次）【假設：欄位名】
  // v0.7.1：cabinet＝點心櫃（零食／飼料／玩具，要給小吉的）；inventory＝背包（關前道具 id → 持有數，每種上限 shop.inventory.maxPerKind）；owned＝商城買的成長品
}
let S, SAVED_RAW = null;
try { SAVED_RAW = JSON.parse(localStorage.getItem(C.save.key) || 'null'); S = Object.assign(defaultSave(), SAVED_RAW || {}); } catch (e) { S = defaultSave(); }
// 設定六項（UIUX §3.8）：音效、音樂、自動提示、自動給點心預設開；色盲角標、棋盤放左邊預設關
S.settings = Object.assign({ sound: true, music: true, autoHint: C.hints.autoHint, badges: false, autoSnack: ECON.autoSnackDefault, mirror: false }, S.settings || {});
// 成品方塊預設不顯示中文角標；舊存檔只關閉一次，之後保留玩家自己的選擇，其他進度不動。
const migrateBadgesOff = !(SAVED_RAW && SAVED_RAW.settings && SAVED_RAW.settings.badgesOffMigrated === true);
if (migrateBadgesOff) {
  S.settings.badges = false;
  S.settings.badgesOffMigrated = true;
}
if (!S.dialogSeen) S.dialogSeen = {};
if (!S.pendingDialogs) S.pendingDialogs = [];
if (!S.outfits) S.outfits = [];
if (S.wearing === undefined) S.wearing = null;   // v0.9.1 S10：穿著中的衣服（舊存檔沒有）
if (!S.locations) S.locations = [];
if (!S.owned) S.owned = [];
if (typeof S.coins !== 'number') S.coins = 0;
if (!S.cabinet) S.cabinet = { snack: 0, feed: 0, toy: 0 };
if (!S.inventory || typeof S.inventory !== 'object') S.inventory = {};
['snack', 'feed', 'toy'].forEach((k) => { if (k in S.inventory) { S.cabinet[k] = S.inventory[k] | 0; delete S.inventory[k]; } });   // 舊存檔：inventory 原本是點心櫃
delete S.shopBrought;
// v0.7.7 舊存檔遷移（tuning.unlock.saveFields.migration）：已過的關所對應的功能全部視為已開放、教學視為已看過、不補送禮物；
// firstShopGiftGiven=true 視為便當已送。送禮窗／firstShopGift* 欄位整套刪除。
if (SAVED_RAW && !Array.isArray(SAVED_RAW.unlockedFeatures)) {   // 舊存檔（沒有 v0.7.7 欄位）
  S.unlockedFeatures = []; S.featureGiftsGiven = S.featureGiftsGiven || {}; S.tutorialsSeen = S.tutorialsSeen || [];
  ((D.tuning.unlock || {}).features || []).forEach((f) => {
    if (!S.cleared[f.levelId]) return;
    S.unlockedFeatures.push(f.id);
    if (f.freeGiftCount) S.featureGiftsGiven[f.id] = f.freeGiftCount;
    (f.tutorialLines || []).forEach((k) => { const id = String(k).replace(/^tutorial\./, ''); if (!S.tutorialsSeen.includes(id)) S.tutorialsSeen.push(id); });
  });
  if (S.firstShopGiftGiven) { const fb = ((D.tuning.unlock || {}).features || []).find((f) => f.kind === 'preLevelItem'); if (fb) S.featureGiftsGiven[fb.id] = Math.max(S.featureGiftsGiven[fb.id] || 0, fb.freeGiftCount || 1); }
  S.migratedFrom = 'pre-v0.7.7';
}
if (!S.featureGiftsGiven || typeof S.featureGiftsGiven !== 'object') S.featureGiftsGiven = {};
if (!Array.isArray(S.tutorialsSeen)) S.tutorialsSeen = [];
if (!Array.isArray(S.pendingGifts)) S.pendingGifts = [];
if (!S.practiceTopUps || typeof S.practiceTopUps !== 'object') S.practiceTopUps = {};
['firstShopGiftGiven', 'firstShopGiftAcked', 'firstShopGiftTaught', 'firstShopGiftDeferred', 'seenPreHint'].forEach((k) => delete S[k]);
function save() { try { localStorage.setItem(C.save.key, JSON.stringify(S)); } catch (e) { /* 私密模式等 */ } }
if (SAVED_RAW && migrateBadgesOff) {
  // 只寫回這次角標遷移，保留原本存檔的其他欄位；其餘舊遷移仍沿用原本的儲存時機。
  try {
    const migrated = Object.assign({}, SAVED_RAW, { settings: Object.assign({}, SAVED_RAW.settings || {}, { badges: false, badgesOffMigrated: true }) });
    localStorage.setItem(C.save.key, JSON.stringify(migrated));
  } catch (e) { /* 私密模式等 */ }
}

// ---------------- 文案：全面讀 tuning.uiCopy（占位符 {n}{item}{pet}{player}） ----------------
const UC = D.tuning.uiCopy || {};
const U = (key, vars) => {
  const v = String(key).split('.').reduce((o, k) => (o == null ? o : o[k]), UC);
  if (typeof v !== 'string') return '';
  vars = Object.assign({ pet: C.story.names.pet, player: C.story.names.player }, vars || {});
  return v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
};
// uiCopy 有的字一律覆蓋 config.js 的暫用字（v0.7.6 起 text.noKey 已刪，17 句改讀 uiCopy）
C.story.names = { player: UC.labels.speakerPlayer, pet: UC.labels.speakerPet };
['snack', 'feed', 'toy'].forEach((k) => { C.text.items[k] = U('collectible.' + k) || (D.tuning.items[k] || {}).label; });
Object.assign(C.text, {
  retryTitle: U('tired.newDayArrived'), retryReady: U('tired.ready'), levelUpTitle: U('affectionLevelUp.title'),
  hint2: U('hintLines.swap'), hint3: U('hintLines.swapSlow'), noMatch: U('hintLines.noMatch'), shuffle: U('hintLines.shuffle'),
  recallTitle: U('storyRecall.entry'), recallFooter: U('storyRecall.arrowHint'), dialogTitle: U('homeTalk.title'),
  settingsTitle: U('settings.title'), settingsDone: U('settings.done'),
  settingsRows: [['sound', U('settings.sound')], ['music', U('settings.music')], ['autoHint', U('settings.autoHint')],
    ['badges', U('settings.colorBlind')], ['autoSnack', U('settings.autoSnack')], ['mirror', U('settings.boardLeft')]],
});
Object.keys(UC.storyRecall.summaries || {}).forEach((id) => { C.text.recallBlurb[id] = UC.storyRecall.summaries[id]; });
const chapterLast = () => (LEVELS[LEVELS.length - 1] && LEVELS[LEVELS.length - 1].order) || LEVELS.length;   // 本章最後一關（從資料算，不要寫死 10）
const itemName = (k) => C.text.items[k];                      // 零食／飼料／玩具（uiCopy 沒有這三個名稱，tuning.items.*.label 也有）
// ---------------- 關卡解析：成長（家具／商城／感情等級）＋ 本次帶的關前道具 ----------------
const RAWLV = D.levels.levels;
const ownedIds = () => [].concat(S.furniture || [], S.owned || [], S.outfits || [], S.locations || [], S.actions || []);
const growthNow = () => TM.resolveGrowth(D.tuning, ownedIds(), affLevel(S.affection));
function resolveFor(id, items) {
  const raw = RAWLV.find((l) => l.id === id);
  return TM.resolveLevel(raw, D.tuning, { difficultyMultiplier: DIFF, growth: growthNow(), items: items || [] });
}

// ---------------- 皮膚圖檔 ----------------
const skinPath = (f) => SK.base + f + (SK.assetVersion && SK.versionedAssets && SK.versionedAssets.includes(f) ? '?v=' + encodeURIComponent(SK.assetVersion) : '');
// v0.7.17：商店道具若有多種尺寸的 PNG（manifest shopPng），挑最接近「顯示尺寸×2」的那張
const shopSrc = (id, pt) => { const m = SK.shopPng && SK.shopPng[id]; if (m && pt) { const k = Object.keys(m).map(Number).sort((a, b) => Math.abs(a - 2 * pt) - Math.abs(b - 2 * pt))[0]; return skinPath(m[k]); } return skinPath(SK.shop[id]); };
const artSrc = (id) => (SK.shopPng && SK.shopPng[id] && ['bento', 'water_bottle', 'cool_towel'].includes(id) ? shopSrc(id, 110) : SK.art && SK.art[id] ? skinPath(SK.art[id]) : SK.shop[id] ? skinPath(SK.shop[id]) : null);   // v0.9.9：劇情送禮格的便當／小水壺換真圖（AR-18／19）   // v0.9 線稿（小物、房間圖示）
const IMG = {};
let preloadStarted = false;
function preload(cb) {
  if (preloadStarted) { if (cb) cb(); return; }
  preloadStarted = true;
  const files = new Set();
  const walk = (o) => Object.values(o).forEach((v) => (typeof v === 'string' ? files.add(v) : walk(v)));
  // IOS-7：characters（舊線稿 pet_*.svg／player_*.svg）不再預載——角色一律由 PetStage 真圖畫，只有 PetStage 不在時才由 <img> 退回線稿（那時才會載入）
  (window.PetStage && PetStage.still ? ['tiles', 'items', 'overlays', 'furniture', 'scene', 'icons', 'shop'] : ['characters', 'tiles', 'items', 'overlays', 'furniture', 'scene', 'icons', 'shop']).forEach((k) => SK[k] && walk(SK[k]));
  let left = files.size + 1;
  files.forEach((f) => { const im = new Image(); im.onload = im.onerror = () => { if (--left === 0) cb(); }; im.src = skinPath(f); IMG[f] = im; });
  (window.PetStage ? window.PetStage.preload() : Promise.resolve()).then(() => { if (--left === 0) cb(); }, () => { if (--left === 0) cb(); });   // v0.7.17 小吉／媽媽部件圖
}
const petSrc = (face) => skinPath(SK.characters.pet[face] || SK.characters.pet.happy);
const playerSrc = (pose) => skinPath(SK.characters.player[pose] || SK.characters.player.idle);
const icon = (k) => skinPath(SK.icons[k]);
const itemSrc = (k) => skinPath(SK.items[k]);
const tileImg = (ch) => IMG[SK.tiles[C.tiles[ch].tile]];
const leafImg = () => IMG[SK.overlays.mapleLeaf];   // v0.9.6 楓葉蓋子（240×240，已擺好位置，不縮放不移動；方塊縮放時一起縮）
const tileSrc = (ch) => skinPath(SK.tiles[C.tiles[ch].tile]);

// ---------------- 畫布縮放（1366×1024 等比置中） ----------------
let SCALE = 1;
// v0.9.10 handoff §18.3：iPad Safari 頂端網址列（浮動條）微壓到「回家」與標題 → 整個舞台往下移，上方留白。
// 留白＝max(最少 32 CSS px, env(safe-area-inset-top))；舞台等比縮小塞進剩下的高度，內部座標不變（劇情對話框與人物相對位置不變）。
const TOP_BREATH_PX = 32;
const cssPx = (name) => { const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)); return isFinite(v) ? v : 0; };
function fit() {
  const w = window.innerWidth, h = window.innerHeight;
  const topInset = Math.max(TOP_BREATH_PX, cssPx('--sat')), botInset = cssPx('--sab');
  const availH = Math.max(1, h - topInset - botInset);
  SCALE = Math.min(w / C.canvas.width, availH / C.canvas.height);
  const ox = (w - C.canvas.width * SCALE) / 2, oy = topInset + (availH - C.canvas.height * SCALE) / 2;
  stage.style.transform = `translate(${ox}px, ${oy}px) scale(${SCALE})`;
  stage.dataset.topInset = String(topInset);
}
window.addEventListener('resize', fit);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 300));
fit();
function toStage(ev) { const r = stage.getBoundingClientRect(); return { x: (ev.clientX - r.left) / SCALE, y: (ev.clientY - r.top) / SCALE }; }

// ---------------- DOM 小工具 ----------------
function el(tag, opt, kids) {
  const e = document.createElement(tag);
  opt = opt || {};
  if (opt.cls) e.className = opt.cls;
  if (opt.style) Object.assign(e.style, opt.style);
  if (opt.text != null) e.textContent = opt.text;
  if (opt.html != null) e.innerHTML = opt.html;
  if (opt.src) e.src = opt.src;
  if (opt.id) e.id = opt.id;
  if (opt.attrs) for (const k in opt.attrs) e.setAttribute(k, opt.attrs[k]);
  (kids || []).forEach((k) => k && e.appendChild(k));
  return e;
}
const px = (n) => n + 'px';
function box(x, y, w, h, extra) { return Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h) }, extra || {}); }
function imgEl(src, x, y, w, h, extra) { return el('img', { cls: 'abs', src, style: box(x, y, w, h, Object.assign({ objectFit: 'contain' }, extra || {})) }); }
function textEl(text, x, y, w, size, extra) {
  return el('div', { cls: 'abs', text, style: Object.assign({ left: px(x), top: px(y), width: px(w), fontSize: px(size), textAlign: 'center', whiteSpace: 'nowrap' }, extra || {}) });
}

// 按鈕：放開才算、外擴 12pt、0.5 秒防連點、按下往下 4pt（UIUX 2.4／3.1）
let uiGate = null;           // 教學暗幕時限制可按的按鈕：fn(btn) → bool
let lastFire = new WeakMap();
function button(label, o) {
  const b = el('div', { cls: 'btn ' + (o.kind || 'secondary'), style: box(o.x, o.y, o.w, o.h, { fontSize: px(o.font || 36), zIndex: o.z || '' }) });
  if (o.icon) b.appendChild(el('img', { src: o.icon, style: { width: px(o.iconSize || 56), height: px(o.iconSize || 56) } }));
  if (label) b.appendChild(el('span', { text: label }));
  if (o.id) b.id = o.id;
  b.dataset.name = o.name || label || '';
  let pid = null;
  b.addEventListener('pointerdown', (ev) => {
    if (pid !== null || !ev.isPrimary) return;
    if (uiGate && !o.always && !uiGate(b)) { pulse(b); return; }
    pid = ev.pointerId; b.setPointerCapture(pid); b.classList.add('pressed'); ev.stopPropagation();
    noteActivity();
  });
  const end = (ev, cancel) => {
    if (ev.pointerId !== pid) return;
    pid = null; b.classList.remove('pressed');
    if (cancel) return;
    const r = b.getBoundingClientRect(), s = C.input.buttonSlop * SCALE;
    if (ev.clientX < r.left - s || ev.clientX > r.right + s || ev.clientY < r.top - s || ev.clientY > r.bottom + s) return;
    const now = performance.now();
    if (now - (lastFire.get(b) || 0) < C.anim.debounce * 1000) return;
    lastFire.set(b, now);
    o.onTap && o.onTap(b);
  };
  b.addEventListener('pointerup', (ev) => { end(ev, false); ev.stopPropagation(); });
  b.addEventListener('pointercancel', (ev) => end(ev, true));
  return b;
}
function pulse(node) { node.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 400 }); }

// 回家鍵（固定位置，所有畫面一致，在最上層）
function homeButton(onTap) {
  return button(U('labels.home'), { x: L.home.x, y: L.home.y, w: L.home.w, h: L.home.h, icon: icon('home'), font: 40, z: 150, always: true, name: 'home', onTap });
}

// ---------------- 手指示範與箭頭（DOM，在暗幕之上） ----------------
const HAND = { w: 96, h: 120, tipX: 46, tipY: 5 };
function makeFinger(parent, x, y, opt) {
  opt = opt || {};
  const wrap = el('div', { cls: 'abs finger', style: { left: '0px', top: '0px', zIndex: 140, pointerEvents: 'none' } });
  const scale = opt.big ? 1.15 : 1;
  const ripple = el('div', { cls: 'abs', style: { left: px(x - 34), top: px(y - 34), width: '68px', height: '68px', borderRadius: '50%', border: '6px solid #1F3FA8', opacity: 0 } });
  const hand = el('img', { cls: 'abs', src: icon('hand'), style: box(x - HAND.tipX * scale, y - HAND.tipY * scale, HAND.w * scale, HAND.h * scale) });
  wrap.appendChild(ripple); wrap.appendChild(hand);
  parent.appendChild(wrap);
  if (opt.to) {
    const dx = opt.to.x - x, dy = opt.to.y - y;
    hand.animate([
      { transform: 'translate(0,0)', offset: 0 }, { transform: `translate(${dx}px,${dy}px)`, offset: 1.0 / 2.8 },
      { transform: `translate(${dx}px,${dy}px)`, offset: 1.4 / 2.8 }, { transform: 'translate(0,0)', offset: 1.8 / 2.8 },
      { transform: 'translate(0,0)', offset: 1 }], { duration: 2800, iterations: Infinity, easing: 'ease-in-out' });
  } else {
    hand.animate([{ transform: 'translateY(0)', offset: 0 }, { transform: 'translateY(8px)', offset: 0.2 / 1.8 }, { transform: 'translateY(0)', offset: 0.4 / 1.8 }, { transform: 'translateY(0)', offset: 1 }], { duration: 1800, iterations: Infinity });
    ripple.animate([{ opacity: 0, transform: 'scale(1)', offset: 0 }, { opacity: 0.9, transform: 'scale(1)', offset: 0.2 / 1.8 }, { opacity: 0, transform: 'scale(1.65)', offset: 0.8 / 1.8 }, { opacity: 0, offset: 1 }], { duration: 1800, iterations: Infinity });
  }
  return wrap;
}
function makeArrow(parent, a, b, ts) {
  // fx_hint_arrow 144×60：錨點在尾端圓心，尖端距錨點 120pt＝一格；scale=ts/120
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, s = ts / 120;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="60" viewBox="0 0 144 60"><g stroke="#fff" stroke-width="10" stroke-linejoin="round" fill="#1F3FA8"><path d="M0 22 L96 22 L96 4 L134 30 L96 56 L96 38 L0 38 Z" paint-order="stroke"/><circle cx="12" cy="30" r="12" paint-order="stroke"/></g></svg>`;
  const d = el('div', { cls: 'abs', html: svg, style: { left: px(a.x - 12), top: px(a.y - 30), width: '144px', height: '60px', transformOrigin: '12px 30px', transform: `rotate(${ang}deg) scale(${s})`, zIndex: 139, pointerEvents: 'none' } });
  parent.appendChild(d);
  return d;
}

// ---------------- 字幕帶（教學／提示／提醒共用，UIUX 3.5） ----------------
// 提醒型字幕共用停留秒數（tuning.timing.remindCaptionSec，目前 8 秒）（測試加速也不縮短）
const remindSec = () => ((D.tuning.timing && D.tuning.timing.remindCaptionSec) || C.captions.reminderFadeSec);
const Caption = {
  node: null, timer: null, kind: null,
  attach(parent) {
    this.node = el('div', { cls: 'caption hidden' }); parent.appendChild(this.node); this.kind = null;
  },
  // kind: 'action'（做對才換）| 'info'（有「知道了」）| 'remind'（8 秒淡出）| 'line'（一般）
  show(text, kind, onOk) {
    if (!this.node) return;
    if (this.kind === 'info' && kind === 'remind') return;  // 資訊型不被提醒蓋掉
    clearTimeout(this.timer);
    this.node.innerHTML = ''; this.okBtn = null;
    this.node.appendChild(el('div', { cls: 'txt', text }));
    this.kind = kind;
    if (kind === 'info') {
      this.node.firstChild.style.width = '586px'; this.node.firstChild.style.flex = 'none';
      const ok = button(U('labels.gotIt'), { kind: 'primary', x: 0, y: 0, w: 224, h: 92, font: 40, always: true, name: 'ok', onTap: () => { this.hide(); onOk && onOk(); } });
      Object.assign(ok.style, { position: 'relative', left: 'auto', top: 'auto' });
      this.node.appendChild(ok);
      this.okBtn = ok;
    }
    this.node.classList.remove('hidden');
    if (kind === 'remind') this.timer = setTimeout(() => this.hide(), remindSec() * 1000);
  },
  hide() { if (this.node) { this.node.classList.add('hidden'); if (this.okBtn) { this.okBtn.remove(); this.okBtn = null; } } this.kind = null; clearTimeout(this.timer); },
};

// ---------------- 共用：小吉與媽媽 ----------------
// 追加（木耳試玩回饋）：舊線稿 SVG（pet_*.svg／player_*.svg）全部換成真圖（PetStage.still）。只有 PetStage 不在時才退回線稿。
//   回傳的是包住舊線稿框的容器（canvas 在裡面、往外多留邊），呼叫端照舊可以設 dataset／加 class。
function stillWrap(who, kind, x, y, w, h, cls, fallbackSrc) {
  if (!(window.PetStage && PetStage.still)) return el('img', { cls: 'abs ' + (cls || ''), src: fallbackSrc, style: box(x, y, w, h, { objectFit: 'contain' }) });
  const wrap = el('div', { cls: 'abs ' + (cls || ''), style: box(x, y, w, h, { pointerEvents: 'none' }) });
  wrap.dataset.still = who;
  const cv = PetStage.still({ parent: wrap, ui: C.petUi, who, kind, cls, x: 0, y: 0, w, h, reduce: reduceMotion, speed: () => C.anim.speed });
  // 舊寫法會改 img.src 換表情（小吉累了 F2 睡著、F3b 醒來）：容器提供同名的 src 屬性，改成換真圖姿勢
  Object.defineProperty(wrap, 'src', { set(v) { const m = /(?:pet|player)_([a-z]+)\.svg/.exec(String(v)); cv.setKind(m ? m[1] : String(v)); }, get() { return cv.dataset.kind; } });
  return wrap;
}
function petEl(face, x, y, h, cls) { return stillWrap('pet', face, x, y, h * 240 / 260, h, cls, petSrc(face)); }
function mamaEl(pose, x, y, h, cls) { return stillWrap('mom', pose, x, y, h * 200 / 300, h, cls, playerSrc(pose)); }
function floatHearts(parent, x, y, n) {
  for (let i = 0; i < (n || 3); i++) {
    const h = el('img', { cls: 'float-heart', src: icon('heart'), style: { left: px(x - 28 + (i - 1) * 50), top: px(y - 28), animationDelay: (i * 0.15) + 's' } });
    parent.appendChild(h); setTimeout(() => h.remove(), 2000);
  }
}
// v0.9.9 AR-01 客廳背景（UIUX §14P.2／handoff §17.2）：1366×1152 pt、左上 (0,0)，地平線 y=640；沒有圖時退回原本的色塊
const v099Src = (k) => (SK.v099 && SK.v099[k] ? skinPath(SK.v099[k]) : null);
function bgLiving(parent) {
  const src = v099Src('bgLiving');
  if (!src) return false;
  const im = imgEl(src, 0, 0, 1366, 1152, { objectFit: 'fill' }); im.dataset.name = 'bg-living'; im.fetchPriority = 'high'; im.decoding = 'async'; parent.appendChild(im);
  return true;
}
// v0.9.10 溫暖客廳 v2（handoff §18.4、flow §14Q.4）：
//   AR-69 桃粉狗窩 (596,646,150,160)：常駐，家、房間客廳；在角色之前加入（角色疊在上面）。
//   AR-70 木桌邊緣 (1120,946,246,78)：前景常駐，家、過關、劇情格；房間頁不放（右側是衣櫃）。z 40：在角色之上、字幕（60）與按鈕之下。
//   AR-68 v2 右牆已畫好窗戶，所以客廳不再疊 AR-02 白天窗（避免雙重窗戶）。
function livingDogHouse(parent) {
  const src = v099Src('pinkDogHouse'); if (!src) return;
  const im = imgEl(src, 596, 646, 150, 160); im.dataset.name = 'living-dog-house'; parent.appendChild(im);
}
function livingTableEdge(parent) {
  const src = v099Src('tableEdge'); if (!src) return;
  const im = imgEl(src, 1120, 946, 246, 78, { zIndex: 40 }); im.dataset.name = 'living-table-edge'; parent.appendChild(im);
}
function bgRoom(parent, opt) {
  opt = opt || {};
  if (opt.living && bgLiving(parent)) return;
  parent.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: COL.wall }) }));
  parent.appendChild(el('div', { cls: 'abs', style: box(0, opt.floorY || 640, 1366, 1024 - (opt.floorY || 640), { background: COL.floor, borderTop: '6px solid #D8C391' }) }));
}

// ---------------- 感情（好感度） ----------------
function affLevel(v) { const t = ECON.thresholds; let lv = 1; for (let i = 0; i < t.length; i++) if (v >= t[i]) lv = i + 1; return lv; }
function affProgress(v) {
  const t = ECON.thresholds, lv = affLevel(v);
  if (lv >= t.length) return { lv, cur: v, next: null, frac: 1 };
  return { lv, cur: v - t[lv - 1], need: t[lv] - t[lv - 1], next: t[lv], frac: (v - t[lv - 1]) / (t[lv] - t[lv - 1]) };
}
// 感情牌（wf01／wf09）：「感情」＋5 顆愛心＋「第 N 等」；不畫成第四條 5 格狀態
function affectionCard(x, y, w, value) {
  const card = el('div', { cls: 'card affection-plate', style: box(x, y, w, 76, { display: 'flex', alignItems: 'center', gap: '6px', padding: '0 16px', fontSize: '30px', whiteSpace: 'nowrap', boxSizing: 'border-box', pointerEvents: 'none', cursor: 'default', userSelect: 'none' }) });
  const paint = (v) => {
    const lv = affLevel(v); card.innerHTML = '';
    card.appendChild(el('span', { text: U('labels.affection'), style: { marginRight: '6px' } }));
    for (let i = 1; i <= ECON.thresholds.length; i++) card.appendChild(el('img', { src: icon(i <= lv ? 'heart' : 'heartEmpty'), style: { width: '40px', height: '40px', flex: 'none' } }));
    card.appendChild(el('span', { text: U('labels.affectionLv', { n: lv }), style: { marginLeft: 'auto' } }));
  };
  paint(value); card.update = paint;
  return card;
}

// ---------------- 畫面切換 ----------------
let screen = null, screenCleanup = [];
let HOME_STAGE = null;   // v0.7.17：家／過關頁的小吉（DEV 截圖用）
function clearStage() {
  screenCleanup.forEach((f) => f()); screenCleanup = [];
  uiGate = null; stage.innerHTML = ''; Caption.node = null; L = L0;
  if (DEBUG) devBar();
  if (C.dev.forceStopFromLevel > 0) stage.appendChild(el('div', { cls: 'devtag', text: '試玩：第 ' + C.dev.forceStopFromLevel + ' 關起會停下' + (DEBUG ? '｜難度×' + DIFF : '') }));
  else if (DEBUG) stage.appendChild(el('div', { cls: 'devtag', text: '難度倍率 ×' + DIFF }));
}
function fadeIn(node) { node.classList.add('fade-in'); }

// =========================================================================
// S1 小吉的家
// =========================================================================
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function showHome(opts) {
  opts = opts || {};
  screen = 'home'; clearStage();
  catchUpFeatures();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: 640 });
  livingDogHouse(root);   // v0.9.10 AR-69（AR-02 白天窗拿掉：AR-68 v2 已畫窗戶）
  // 位置標籤（非按鈕）
  const lab = el('div', { cls: 'label', style: box(24, 24, 300, 88, { fontSize: '40px' }) }, [el('img', { src: icon('home'), style: { width: '56px', height: '56px' } }), el('span', { text: U('labels.homeHere') })]);
  root.appendChild(lab);
  root.appendChild(textEl(U('labels.youAreHere'), 24, 116, 300, 24));
  // 感情卡
  const aff = affectionCard(24, 146, 440, S.affection); root.appendChild(aff);
  // 媽媽與小吉
  if (S.furniture.includes('rug') && !v099Src('bgLiving')) {   // v0.9.9 AR-26 小地毯：家 (150,794) 420×90，底邊 884；v0.9.10 AR-68 v2 已畫地毯，不再疊舊地毯
    const rug = imgEl(v099Src('rug') || skinPath(SK.furniture.rug), 150, 794, 420, 90); rug.dataset.name = 'home-rug'; root.appendChild(rug);
  }
  // v0.7.17：家裡是完整版（跑、跳、轉圈＋媽媽互動、小步走），媽媽全身 408 pt、小吉 176 pt
  const HP = C.petUi.layout.home;
  const homeStage = window.PetStage ? PetStage.create({ parent: root, rect: { x: 0, y: 360, w: 780, h: 560 }, place: 'home', ui: C.petUi, tuning: () => D.tuning, reduce: reduceMotion, speed: () => C.anim.speed,
    itemSrc: (k) => itemSrc(k), lx: (x) => x, mirror: false, blocked: () => false }) : null;
  if (homeStage) {
    HOME_STAGE = homeStage; screenCleanup.push(() => { homeStage.destroy(); if (HOME_STAGE === homeStage) HOME_STAGE = null; });
    const z = petAfterLevel; petAfterLevel = null;
    if (z) { const t = setTimeout(() => { if (z.stamina === 'high') homeStage.force('full'); else if (z.mood === 'high') homeStage.force('bringToy', { noCount: true }); }, 900); screenCleanup.push(() => clearTimeout(t)); }
  }
  livingTableEdge(root);   // v0.9.10 AR-70 前景
  // 摸頭熱區（小吉身上；小吉跑開時也還是回到這裡）
  const patHit = el('div', { cls: 'abs', style: box(HP.petX - 110, 600, 220, HP.groundY - 600, { cursor: 'pointer' }) });
  patHit.dataset.name = 'pat-hit';
  patHit.addEventListener('pointerup', () => {
    noteActivity();
    if (homeStage) homeStage.happy(2, 'pat');
    floatHearts(root, HP.petX - 20, 690, 3);
    if (S.pat.day !== todayKey()) S.pat = { day: todayKey(), count: 0 };
    if (S.pat.count < ECON.patPerDay) { if (S.pat.count === 0) { S.coins += ECON.coins.earn.dailyFirstPat; }   // 不彈提示（currency.coins.display.onDailyFirstPat=false）；金幣數只在小店頂端顯示
    S.pat.count++; const up = addAffection(ECON.pat); aff.update(S.affection); if (up) levelUpScreen(up.to, () => showHome(), { crossed: up.crossed, from: up.from }); }
    S.seenPatHint = true; save();
    if (fingerPat) { fingerPat.remove(); fingerPat = null; Caption.show(greeting(), 'line'); }
  });
  root.appendChild(patHit);
  // 右欄主要動作（UIUX v0.8 S1）：第一次只有「開始玩」(742,350,600×184)；過第 3 關後主鈕 (742,306,600×144)、
  // 次要鈕各 600×88、間距 16、由 y 474 起；v0.7.7：小店開門（unlock 的 shopVisit 功能）後「小吉的小店」插在主鈕正下方、其餘往下移 104
  //（位置沿用 v0.8.3 的 H06 版型【假設】；開放前完全不顯示）
  const n = Math.min(S.unlocked, LEVELS.length - 1);
  const allDone = S.cleared[LEVELS[LEVELS.length - 1].id];
  const first = S.unlocked === 0 && !S.cleared[LEVELS[0].id];
  const compact = !!S.cleared.L003;
  const shopOpen = shopVisitOpen();
  root.appendChild(textEl(allDone ? U('home.allPlayed', { n: chapterLast() }) : U('labels.levelN', { n: n + 1 }), 742, first ? 290 : 258, 600, 36, { fontWeight: 'bold' }));
  const startY = first ? 350 : compact ? 306 : 318, startH = first ? 184 : compact ? 144 : 184;
  // 全部過完（L30 之後，第二章還沒有）＝UIUX v0.9.1 wf09c／企劃 v0.7.8：home.allPlayed 只是小吉的狀態字（放在原本「下一關」標籤的位置，不是按鈕）；
  //  唯一的綠色主鈕是 home.visitShop「去小店看看」(742,306,600×144，68 pt，左邊小店圖示)，按了進小店；小店在這頁沒有次要入口；
  //  沒有「玩第 31 關」、沒有「再玩一次」。第二章寫好後主鈕改回 labels.playLevelN。
  const label = first ? U('playButton') : allDone ? U('home.visitShop') : U('labels.playLevelN', { n: n + 1 });
  const startBtn = button(label, Object.assign({ kind: 'primary', x: 742, y: startY, w: 600, h: startH, font: allDone ? 68 : compact ? 68 : 84, name: allDone ? 'visit-shop' : 'start',
    onTap: () => { if (allDone) { S.seenShopHint = true; save(); showShop(); } else startLevel(n); } }, allDone ? { icon: skinPath(SK.shop.coin), iconSize: 72 } : {}));
  root.appendChild(startBtn);
  let shopBtn = allDone ? startBtn : null;
  if (S.cleared.L003) {
    const rows = [];
    if (shopOpen && !allDone) rows.push(['shop', U('shop.title'), () => { S.seenShopHint = true; save(); showShop(); }]);
    rows.push(['room', U('labels.room'), () => showRoom()]);
    rows.push(['recall', U('storyRecall.entry'), () => recallScreen()]);
    rows.push(['settings', U('labels.settings'), () => showSettings()]);
    rows.forEach(([name, text, fn], i) => {
      const b = button(text, Object.assign({ x: 742, y: 474 + i * 104, w: 600, h: 88, font: 36, name, onTap: fn }, name === 'shop' ? { icon: skinPath(SK.shop.coin), iconSize: 52 } : {}));
      root.appendChild(b); if (name === 'shop') shopBtn = b;
    });
  }
  Caption.attach(root);
  let fingerPat = null;
  function greeting() { return allDone ? U('home.greetAll') : U('home.greetLevel', { n: n + 1 }); }
  const dlg = opts.noDialog ? null : nextHomeDialog();
  // v0.7.7 回家的開放教學（U12a／U24b／U30a 等，tutorial.when 寫「回到小吉的家」）與跳過劇情的送禮字幕；手指停在小店入口（action 型）
  const homeTips = tipsFor('home');
  // 長久好物的回家教學（U24b）：UIUX v0.9 wf19＝進「小吉的房間」，東西已擺好，資訊型字條＋「知道了」
  const roomTip = !dlg && !first && homeTips.find((t) => t.f && t.f.kind === 'growthItem');
  if (roomTip) { showRoomGift(roomTip.f.item, roomTip.id, []); return; }   // 一次只教一件事：送禮字幕（優先序③）排到下一個安靜畫面
  const homeNotes = homeTips.length ? [] : giftNotes.home.splice(0);   // 家裡有開放教學（優先序①）時，送禮字幕留到下一次回家
  if (!dlg && !first && (homeTips.length || homeNotes.length)) {
    const seq = homeNotes.map((id) => ({ text: giftCaptionText(id), kind: 'remind' }));
    homeTips.forEach((t) => seq.push({ text: tipText(t.id), kind: tipKind(t.id), mark: t.id,
      before: () => { if (tipKind(t.id) === 'action' && shopBtn) { const f = allDone ? makeFinger(root, 1262, 420) : makeFinger(root, 1270, parseFloat(shopBtn.style.top) + 50); f.dataset.name = 'finger-shop'; } } }));   // wf09b 手指 (1270,524)；wf09c（L30 後）手指 (1262,420) 指主鈕
    captionSeq(seq, () => screen === 'home' && root.isConnected);
    S.seenShopHint = true; save();
  }
  else if (dlg) { Caption.show(greeting(), 'line'); homeDialog(root, dlg, aff); }
  else if (first) { Caption.show(U('hintLines.homeFirst'), 'action'); makeFinger(root, 1042, startY + 184 + 30); }
  else if (S.cleared.L002 && !S.seenPatHint) { Caption.show(U('hintLines.pat'), 'action'); fingerPat = makeFinger(root, 500, 660); }
  else Caption.show(greeting(), 'line');
  // H06：過第 5 關後第一次回家，閒置 15 秒，手指停在「小吉的小店」上（不暗幕、不強迫、只一次）
  if (shopBtn && !S.seenShopHint) {
    const t = setTimeout(() => {
      if (screen !== 'home' || !root.isConnected || S.seenShopHint) return;
      S.seenShopHint = true; save();
      makeFinger(root, 742 + 300, 474 + 44); Caption.show(U('shop.subtitle'), 'line');
    }, 15000 / C.anim.speed);
    screenCleanup.push(() => clearTimeout(t));
  }
}
// =========================================================================
// v0.7.7 逐步開放（tuning.unlock，planner core-loop §12.12、balance_v0.7 §6／§1.9）
//  一切讀 tuning.unlock.features[]（不寫死關卡號）：unlockAt＝introFrame（關前劇情播到 levels[].newThing.storyGiftFrame 那格）
//  或 levelClear（關後劇情／章末劇情播完；禮物在 storyGiftFrame 那格）。劇情被跳過也照樣開放、照樣送。
//  禮物只送一次、算進背包每種上限；背包滿 → pendingGifts，之後任一關有空位的 S2 補送（不重教）。
//  未開放的東西完全不顯示。送禮窗／firstShopGift 整套已刪。
// =========================================================================
const UNL = () => D.tuning.unlock || { features: [] };
const levelIds = () => new Set(LEVELS.map((l) => l.id));
// 本章有資料的功能（第二章【假設】的功能 levelId 不在 LEVELS 裡，不會觸發）
function features() { const ids = levelIds(); return (UNL().features || []).filter((f) => ids.has(f.levelId)).sort((a, b) => a.unlockLevel - b.unlockLevel); }
const allFeatures = () => (UNL().features || []).slice();
const isUnlocked = (id) => (S.unlockedFeatures || []).includes(id);
const featureOfKind = (kind) => allFeatures().find((f) => f.kind === kind);
const kindUnlocked = (kind) => allFeatures().some((f) => f.kind === kind && isUnlocked(f.id));
const shopVisitOpen = () => kindUnlocked('shopVisit');
const shopPurchaseOpen = () => kindUnlocked('shopPurchase');
const shopDecorOpen = () => kindUnlocked('shopDecor');
// 已開放的關前道具（S2 鈕、S2b、小店都只列這些）
function unlockedPreItems() {
  const set = new Set(allFeatures().filter((f) => isUnlocked(f.id) && f.item && (f.kind === 'preLevelItem' || f.kind === 'shopVisit')).map((f) => f.item));
  return Object.keys(D.tuning.shop.preLevel.items).filter((id) => set.has(id));
}
const tipId = (k) => String(k).replace(/^tutorial\./, '');
const tipSeen = (id) => S.tutorialsSeen.includes(id);
function markTip(id) { if (!tipSeen(id)) { S.tutorialsSeen.push(id); save(); } }
const tipText = (id, vars) => U('tutorial.' + id, vars);
const tipKind = (id) => ((UC.tutorial || {}).kind || {})[id] || 'remind';
function tipPhase(id, f) {
  const w = ((UC.tutorial || {}).when || {})[id] || '';
  const rule = (C.unlockTips.phaseRules || []).find(([k]) => w.includes(k));
  const ph = rule ? rule[1] : 'start';
  if (f && (C.unlockTips.shopKinds || []).includes(f.kind) && !['home', 'confirm', 'decorTab'].includes(ph)) return 'shop';
  return ph;
}
// 某時機要播、還沒看過的教學（feature 的 tutorialLines ＋ 關卡腳本裡的 U*/B* ＋ boardElements 的 tutorial）
function tipsFor(phase, opt) {
  opt = opt || {};
  const out = [];
  const push = (id, f) => { if (!tipSeen(id) && tipPhase(id, f) === phase && !out.some((x) => x.id === id) && U('tutorial.' + id)) out.push({ id, f }); };
  features().forEach((f) => {
    if (!isUnlocked(f.id) && !opt.includeLocked) return;
    if (opt.levelId && f.levelId !== opt.levelId) return;
    if (opt.kinds && !opt.kinds.includes(f.kind)) return;
    (f.tutorialLines || []).forEach((k) => push(tipId(k), f));
  });
  if (opt.levelId) {
    const lv = LEVELS.find((l) => l.id === opt.levelId);
    ((lv && lv.guidance && lv.guidance.script) || []).filter((id) => /^[UB]\d/.test(id)).forEach((id) => push(id, features().find((f) => (f.tutorialLines || []).map(tipId).includes(id))));
    (UNL().boardElements || []).filter((b) => b.level === opt.levelId && b.tutorial).forEach((b) => push(tipId(b.tutorial), null));
  }
  return out;
}
// 禮物名稱：出門用品 shop.items、長久好物 shop.growthItems、其他（紅燈籠、小物）catalog
const giftName = (id) => U('shop.items.' + id + '.name') || U('shop.growthItems.' + id + '.name') || U('catalog.' + id);
const giftCaptionText = (id) => U('tutorial.giftCaption', { item: giftName(id) });
function giftTarget(f) {
  const t = String(((UNL().gift || {}).giftTargets || {})[f.kind] || 'inventory');
  if (/^owned/.test(t)) return 'owned';
  if (/furniture/.test(t)) { const d = ((D.tuning.shop.decor || {}).items || {})[f.item]; return d && d.kind === 'outfit' ? 'outfits' : 'furniture'; }
  return 'inventory';
}
// 跳過劇情時的補字幕：出門用品 → 下一個 S2 頂端；長久好物／紅燈籠 → 回到小吉的家（transient，重整頁面就不再播）
const giftNotes = { s2: [], home: [], start: [] };   // start＝S2 因開放教學（優先序①）讓出、排到進關後第一個字幕位置的字幕（tutorialQueue §14D.5）
function addToInventory(item, n) {
  if ((S.inventory[item] || 0) + n > invMax()) return false;
  S.inventory[item] = (S.inventory[item] || 0) + n; return true;
}
// 開放一項功能並送禮（只一次）；回傳 { gift, deferred }
function grantFeature(f, o) {
  o = o || {};
  if (!S.unlockedFeatures.includes(f.id)) S.unlockedFeatures.push(f.id);
  const res = { gift: null, deferred: false };
  const n = f.freeGiftCount || 0, given = S.featureGiftsGiven[f.id] || 0;
  const pending = S.pendingGifts.some((p) => p.feature === f.id);
  if (n > 0 && f.item && given < n && !pending) {
    const tgt = giftTarget(f);
    if (tgt === 'inventory') {
      if (addToInventory(f.item, n)) { S.featureGiftsGiven[f.id] = given + n; res.gift = f.item; }
      else { S.pendingGifts.push({ feature: f.id, item: f.item, count: n }); res.deferred = true; }   // deferUntilSlot
    } else {
      if (!S[tgt]) S[tgt] = [];
      if (!S[tgt].includes(f.item)) S[tgt].push(f.item);
      S.featureGiftsGiven[f.id] = given + n; res.gift = f.item;
    }
    if (res.gift && o.skipped && !BOT.on) (tgt === 'inventory' ? giftNotes.s2 : giftNotes.home).push(res.gift);
  }
  save();
  return res;
}
// 解析 storyGiftFrame：'storyIntro[2]' → { part: 'storyIntro', idx: 2 }（0 起算）
function giftFrameOf(lv) {
  const m = /^(\w+)\[(\d+)\]$/.exec(String((lv.newThing || {}).storyGiftFrame || ''));
  return m ? { part: m[1], idx: +m[2] } : null;
}
const featuresAt = (lv, at) => features().filter((f) => f.levelId === lv.id && f.unlockAt === at && !isUnlocked(f.id));
// 某一段劇情播放時的開放鉤子：回傳 { onFrame, finish(skipped), giftFrame }，finish 時沒送到的一律補開放（跳過也照送）
function storyGrants(lv, part, feats) {
  const gf = giftFrameOf(lv);
  const mine = gf && gf.part === part ? gf.idx : -1;
  let done = false;
  const grantAll = (skipped) => { if (done) return; done = true; feats.forEach((f) => grantFeature(f, { skipped })); };
  return { giftFrame: feats.length ? mine : -1, giftItem: (feats.find((f) => f.item) || {}).item || null,
    onFrame: (i) => { if (i === mine) grantAll(false); }, finish: (skipped) => grantAll(!!skipped), get granted() { return done; } };
}
// 回家時補：levelClear 功能所在關已過、但還沒開放（例如關後劇情中按了回家）→ 開放並送（視同跳過）
function catchUpFeatures() {
  features().forEach((f) => { if (f.unlockAt === 'levelClear' && S.cleared[f.levelId] && !isUnlocked(f.id)) grantFeature(f, { skipped: true }); });
}
// 延後的禮物：任一關的 S2，背包有空位就補送；回傳補送的道具 id
function deliverPending() {
  const out = [];
  S.pendingGifts = S.pendingGifts.filter((p) => {
    if (!addToInventory(p.item, p.count)) return true;
    S.featureGiftsGiven[p.feature] = (S.featureGiftsGiven[p.feature] || 0) + p.count; out.push(p.item); return false;
  });
  save(); return out;
}
// 練習關補送（unlock.practiceTopUp）：購買開放前，功能的 practiceLevels 的 S2，背包這樣是 0 → 補 1（每關最多 1 次）
function practiceTopUp(lv) {
  const pt = UNL().practiceTopUp || {};
  if (!pt.enabled || S.practiceTopUps[lv.id]) return null;
  if (pt.untilFeature && isUnlocked(pt.untilFeature)) return null;
  const f = features().find((x) => x.kind === 'preLevelItem' && isUnlocked(x.id) && (x.practiceLevels || []).includes(lv.order));
  if (!f || (pt.onlyIfZero && (S.inventory[f.item] || 0) > 0)) return null;
  if (!addToInventory(f.item, pt.count || 1)) return null;
  S.practiceTopUps[lv.id] = f.id;
  save(); return f.item;   // featureGiftsGiven 只算劇情送的那份（tuning.unlock.saveFields）；練習補送只記 practiceTopUps
}
// 練習提醒（unlock.practiceRemind）：第一個練習關的 S2，背包有這樣東西時，只一次
function practiceRemind(lv) {
  const f = features().find((x) => x.kind === 'preLevelItem' && isUnlocked(x.id) && (x.practiceLevels || [])[0] === lv.order);
  if (!f || !(S.inventory[f.item] > 0)) return null;
  const key = 'practiceRemind:' + f.id;
  if (tipSeen(key)) return null;
  markTip(key);
  return U((UNL().practiceRemind || {}).copy || 'tutorial.practiceRemind', { item: giftName(f.item) });
}
// 依序播一串字幕：remind 停 remindCaptionSec 後換下一句；info 按「知道了」才換；action 留著（放最後）
function captionSeq(items, alive, cap) {
  cap = cap || Caption;
  const step = (i) => {
    if (i >= items.length || !alive()) return;
    const it = items[i];
    if (it.mark) markTip(it.mark);
    if (it.before) it.before();
    if (it.kind === 'info') { cap.show(it.text, 'info', () => { it.after && it.after(); step(i + 1); }); return; }
    cap.kind = null;
    cap.show(it.text, it.kind);
    if (i < items.length - 1) { const t = setTimeout(() => step(i + 1), (it.kind === 'remind' ? remindSec() : 2) * 1000); screenCleanup.push(() => clearTimeout(t)); }
  };
  step(0);
}
function addAffection(n) {
  const before = affLevel(S.affection);
  S.affection += n;
  const after = affLevel(S.affection);
  save();
  if (after <= before) return 0;
  const crossed = [];
  for (let l = before + 1; l <= after; l++) crossed.push(l);
  S.coins += ECON.coins.earn.affectionLevelUp * crossed.length;     // 感情每升 1 等 +50 金幣
  // 升級解鎖的短對話（dialogue_d10 → uiCopy.dialogue.D10）：不在 S11 出現，回到小吉的家才觸發
  const dlgs = (D.tuning.uiCopy && D.tuning.uiCopy.dialogue) || {};
  crossed.forEach((l) => (ECON.levelUnlocks[l - 1] || []).forEach((id) => {
    const m = /^dialogue_d(\d+)$/.exec(id);
    if (!m) return;
    const key = 'D' + m[1].padStart(2, '0');
    if (dlgs[key] && !S.dialogSeen[key] && !S.pendingDialogs.includes(key)) S.pendingDialogs.push(key);
  }));
  save();
  return { from: before, to: after, crossed };
}
function isShownUnlock(id) {
  const c = catalogEntry(id);
  return !((c && (c.type === 'dialogue' || c.type === 'story_scene')) || /^dialogue_/.test(id));
}
function unlockPrefix(id) {
  const c = catalogEntry(id);
  const t = c ? c.type : (/^action_/.test(id) ? 'action' : /^xmas_|^floral_|^knit_|^red_|^striped_|^rain|^bow_|^tang_/.test(id) ? 'outfit' : 'furniture');
  return t === 'action' ? 'action' : '';
}
function unlockLine(lv) {
  const ids = (ECON.levelUnlocks[lv - 1] || []).filter(isShownUnlock);
  return { lv, ids, text: ids.map((id) => unlockPrefix(id) === 'action' ? U('affectionLevelUp.newAction', { item: catalogName(id) }) : catalogName(id)).join('　＋　') };
}
function grantUnlocks(ids) {
  ids.forEach((id) => {
    if (!isShownUnlock(id)) return;
    const c = catalogEntry(id);
    const t = c ? c.type : (/^action_/.test(id) ? 'action' : 'furniture');
    const bag = t === 'action' ? 'actions' : t === 'outfit' ? 'outfits' : t === 'location' ? 'locations' : 'furniture';
    if (!S[bag]) S[bag] = [];
    if (!S[bag].includes(id)) S[bag].push(id);
  });
  save();
}

// =========================================================================
// 劇情過場（storyIntro / storyOutro，資料驅動）
// =========================================================================
function fillNames(t) { return (t || '').replace(/\{player\}/g, C.story.names.player).replace(/\{pet\}/g, C.story.names.pet); }
function petFaceFor(line) {
  if (line.face) return line.face;
  const a = (line.action || '') + ' ' + (line.text || '');
  for (const [re, f] of C.story.actionFaces) if (new RegExp(re).test(a)) return f;
  return C.story.defaultPetFace;
}
// 劇情格角色：真圖（PetStage.storyChars）；PetStage 不在時退回線稿
function storyChars(root) {
  const SC = C.story.chars;
  if (window.PetStage && PetStage.storyChars) return PetStage.storyChars({ parent: root, ui: C.petUi, groundY: SC.groundY, momX: SC.momX, petX: SC.petX, reduce: reduceMotion, speed: () => C.anim.speed, story: C.story.poses || {} });
  const mama = mamaEl('idle', 330, 460, 400), pet = petEl('happy', 750, 560, 300); root.appendChild(mama); root.appendChild(pet);
  return { mama, pet, setMom(p) { mama.src = playerSrc(p === 'cheer' ? 'cheer' : 'idle'); }, setPet(f) { pet.src = petSrc(f); },
    bob(w) { (w === 'mama' ? mama : pet).classList.add(w === 'jump' ? 'jump' : 'bob'); }, reset() { mama.classList.remove('bob'); pet.classList.remove('bob', 'jump'); } };
}
function storyBackground(root, kind) {
  if (kind === 'park') {
    root.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: '#F3F8EE' }) }));
    root.appendChild(el('div', { cls: 'abs', style: box(0, 600, 1366, 424, { background: '#E1EDD3', borderTop: '6px solid #B9CFA0' }) }));
    root.appendChild(imgEl(skinPath(SK.scene.tree), 40, 260, 260, 390));
    root.appendChild(imgEl(skinPath(SK.scene.tree), 1080, 230, 280, 420));
    root.appendChild(imgEl(skinPath(SK.scene.sun), 900, 40, 170, 170));
  } else if (kind === 'street') {
    root.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: '#F4F7FB' }) }));
    root.appendChild(el('div', { cls: 'abs', style: box(0, 600, 1366, 424, { background: '#ECE4D3', borderTop: '6px solid #C9BBA0' }) }));
    root.appendChild(imgEl(skinPath(SK.scene.door), 1110, 250, 190, 356));
    root.appendChild(imgEl(skinPath(SK.scene.sun), 120, 40, 170, 170));
  } else {
    bgRoom(root, { living: true, floorY: C.story.floorY });   // UIUX v0.9.8a §15：劇情格和家共用 AR-01，地平線 y=640（原 700）
    if (S.furniture.includes('rug') && !v099Src('bgLiving')) { const rug = imgEl(v099Src('rug') || skinPath(SK.furniture.rug), 760, 800, 320, 69); rug.dataset.name = 'story-rug'; root.appendChild(rug); }   // v0.9.10 AR-68 v2 已畫地毯，不再疊   // wf10a／b：室內只畫地板線，不畫窗
  }
}
// 劇情過場（UIUX v0.6 §13、wf10a/b）：對話卡在上、角色在下；點任何地方前進；跳過要先確認
// lines：[{speaker, text, action, face}]；done(skipped)
function wrapLine(t, n) { if (t.length <= n) return t; const cut = Math.ceil(t.length / 2); return t.slice(0, cut) + '\n' + t.slice(cut); }
function playStory(lines, opt, done) {
  if (!lines || !lines.length || (NOSTORY && !opt.force)) { done(false); return; }
  screen = 'story'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  // 方案 A 對話插圖（預覽）：有該段插圖時，整張插圖當背景，對話框改水彩說話面板；沒有插圖的段落維持原本畫面
  const DA = opt.seg && dialogArtHas(opt.seg) ? dialogArtShow(root, opt.seg) : null;
  if (!DA) storyBackground(root, opt.scene || 'home');
  root.appendChild(textEl(opt.title || '', 383, 40, 600, 32, { color: '#5A4C3C' }));
  // UIUX v0.9（wf10a／b／c／d）：對話框 183,200,1000×240（5 pt 框、r28）；說話人晶片 223,220,160×56（媽媽深綠、小吉深藍、旁白深褐）；
  // 台詞 56 pt 置中 y≈360；進度點 y=410、r=11、間距 44；story.tapToContinue 28 pt y=468；動作字不顯示（只給美術）
  // UIUX v0.9.8／v0.9.8a：劇情格換真圖——媽媽 mom_smile 408 pt、小吉 front_idle（真實比例 0.53），外框中心 x=340／900，腳底 y=920（wf10a–d）
  const chars = DA ? dialogArtChars() : storyChars(root);
  const mama = chars.mama, pet = chars.pet;
  if (!DA && !['park', 'street'].includes(opt.scene || 'home')) livingTableEdge(root);   // v0.9.10 AR-70 前景（只在客廳劇情格）
  const card = DA ? DA.card : el('div', { cls: 'card', style: box(183, 200, 1000, 240, { borderWidth: '5px', borderRadius: '28px', boxSizing: 'border-box' }) }); if (!DA) root.appendChild(card);
  const tag = DA ? DA.tag : el('div', { cls: 'abs', style: box(35, 15, 160, 56, { background: COL.primary, color: '#fff', borderRadius: '14px', border: '3px solid #2A2118', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '32px', fontWeight: 'bold', boxSizing: 'border-box' }) });
  if (!DA) card.appendChild(tag);
  const txt = DA ? DA.txt : el('div', { cls: 'abs', style: box(30, 76, 930, 112, { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: px(C.story.textPt), fontWeight: 'bold', whiteSpace: 'pre-line', lineHeight: '1.05' }) }); if (!DA) card.appendChild(txt);
  const act = el('div', { style: { display: 'none' } }); card.appendChild(act);
  const dots = DA ? DA.dots : el('div', { cls: 'abs', style: { left: '0', width: '990px', top: '194px', display: 'flex', gap: '22px', justifyContent: 'center' } }); if (!DA) card.appendChild(dots);
  lines.forEach(() => dots.appendChild(el('div', { style: { width: '22px', height: '22px', borderRadius: '50%', border: '4px solid #2A2118', background: '#fff', boxSizing: 'border-box' } })));
  const foot = DA ? DA.foot : textEl('', 283, 440, 800, 36, { color: '#5A4C3C' }); if (!DA) root.appendChild(foot);
  let i = -1, finished = false, shownAt = 0, confirmOpen = false;
  if (opt.skippable !== false && C.story.skipEnabled) root.appendChild(button(U('storySkip.button'), { kind: 'quiet', x: 1134, y: 24, w: 208, h: 88, font: 40, name: 'story-skip', always: true, onTap: () => askSkip() }));
  root.appendChild(homeButton(() => { finished = true; showHome(); }));
  // 點畫面任何地方＝下一格（回家、跳過除外）；每格至少停 0.8 秒防連點
  root.addEventListener('pointerup', (ev) => {
    if (confirmOpen || (ev.target.closest && ev.target.closest('.btn'))) return;
    if (performance.now() - shownAt < C.story.minFrameSec * 1000) return;
    advance();
  });
  function finish(skipped) { if (finished) return; finished = true; done(skipped); }
  if (DA) { const nb = root.querySelector('[data-name="dialog-next"]'); if (nb) nb.__dlgAdvance = () => { if (confirmOpen) return; if (performance.now() - shownAt < C.story.minFrameSec * 1000) return; advance(); }; }
  function askSkip() {
    if (i >= lines.length - 1 || opt.noConfirm) { finish(true); return; }   // 最後一格、或自願重看（回想）不再問
    confirmOpen = true;
    const pop = el('div', { cls: 'layer fade-in', style: { zIndex: 160 } });
    const dim = el('div', { cls: 'dim' }); pop.appendChild(dim);
    const p = el('div', { cls: 'popup', style: box(233, 222, 900, 580) }); pop.appendChild(p);
    p.appendChild(textEl(U('storySkip.confirmTitle'), 0, 44, 888, 52));
    const close = () => { pop.remove(); confirmOpen = false; shownAt = performance.now(); };
    p.appendChild(button(U('storySkip.confirmPrimary'), { kind: 'primary', x: 84, y: 160, w: 720, h: 160, font: 56, always: true, name: 'skip-no', onTap: close }));
    p.appendChild(button(U('storySkip.confirmSecondary'), { kind: 'secondary', x: 84, y: 360, w: 720, h: 120, font: 40, always: true, name: 'skip-yes', onTap: () => { pop.remove(); finish(true); } }));
    dim.addEventListener('pointerup', (ev) => { ev.stopPropagation(); close(); });   // 點暗幕＝繼續看
    pop.addEventListener('pointerup', (ev) => ev.stopPropagation());
    root.appendChild(pop);
  }
  function advance() {
    noteActivity();
    i++;
    if (i >= lines.length) { finish(false); return; }
    shownAt = performance.now();
    const ln = lines[i];
    const t = fillNames(ln.text);
    [...dots.children].forEach((d, k) => { d.style.background = k === i ? (DA ? '#5A4C3C' : '#2A2118') : '#fff'; });
    if (DA) { foot.textContent = '第 ' + (i + 1) + ' / ' + lines.length + ' 句'; DA.setNext(i >= lines.length - 1); }
    else foot.textContent = U('story.tapToContinue').replace('{n}', i + 1).replace('{n}', lines.length);
    chars.reset();
    const who = ln.speaker === 'narrator' ? U('labels.speakerNarrator') : C.story.names[ln.speaker];
    tag.innerHTML = '';
    if (DA) DA.setSpeaker(ln.speaker, who);
    else { tag.style.background = ln.speaker === 'pet' ? '#1F3FA8' : ln.speaker === 'narrator' ? '#4A3F36' : COL.primary;
    tag.appendChild(el('span', { text: who })); }
    txt.textContent = wrapLine(t, C.story.charsPerLine);
    // v0.9.9 劇情姿勢（UIUX §14P／handoff §17.2）：依這一格的 action 選 AR-07／08／09／15／16；有姿勢時不疊 bob／jump
    const pose = chars.setFrame ? chars.setFrame(ln, i, lines) : null;
    if (ln.speaker === 'player') { chars.setMom(pose && pose.mom ? pose.mom : /[！!]/.test(t) ? 'cheer' : 'smile'); if (!(pose && pose.mom)) chars.bob('mama'); }
    if (ln.speaker === 'pet') { const f = petFaceFor(ln); chars.setPet(f); if (!(pose && pose.pet)) chars.bob(f === 'excited' ? 'jump' : 'pet'); }
    if (ln.speaker === 'narrator') chars.setPet(petFaceFor(ln));
    txt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    giftEl.style.display = 'none';
    if (DA && opt.giftFrame === i && opt.giftItem) giftEl.style.display = 'none';   // 插圖版：道具已畫在插圖裡，不再疊圖卡
    else if (opt.giftFrame === i && opt.giftItem) { showGift(opt.giftItem); if (opt.giftItem !== 'bento' && chars.setMom) chars.setMom('gift'); }   // 媽媽 v4：劇情送禮那一格用整張「送禮物盒」姿勢（便當用送便當姿勢）
    if (opt.onFrame) opt.onFrame(i);
  }
  // UIUX v0.9 劇情裡遞道具的那一格（wf10c／wf10d）。出門用品／長久好物：圖卡 600,690,130×130（底 #FFF1CC、r24、圖 110 pt @610,700）
  //  ＋虛線弧 (560,720)→(780,720)、控制點 (665,610)、4/14 虛線＋箭頭（遞給小吉）；擺設（紅燈籠）：200 pt 吊在 565,480、吊線 x=665 y 250→480（被對話框蓋住，只露出 440→480）
  const giftEl = el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { display: 'none', pointerEvents: 'none', zIndex: 5 }) });
  giftEl.dataset.name = 'story-gift';
  root.appendChild(giftEl);
  function showGift(id) {
    giftEl.innerHTML = ''; giftEl.style.display = 'block'; giftEl.dataset.item = id;
    const hang = !!DECOR().items[id] || allFeatures().some((f) => f.kind === 'shopDecor' && f.item === id);
    const src = artSrc(id);
    const heldByMom = id === 'bento' && chars.debug && chars.debug().st.mom === 'bento';   // v0.9.9 AR-15：便當在媽媽手上，不再畫便當盒圖卡與虛線箭頭（wf10c）
    if (heldByMom) { /* 只留測試用名稱 */ } else if (hang) {
      giftEl.appendChild(el('div', { cls: 'abs', style: box(663, 440, 4, 40, { background: '#2A2118' }) }));
      if (src) giftEl.appendChild(imgEl(src, 565, 480, 200, 200));
    } else {
      giftEl.appendChild(el('div', { cls: 'abs', html: '<svg width="1366" height="1024" viewBox="0 0 1366 1024"><path d="M560,720 Q665,610 780,720" fill="none" stroke="#2A2118" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/><path d="M780,720 l-26,-6 l14,-20 z" fill="#2A2118"/></svg>', style: box(0, 0, 1366, 1024) }));
      const cardEl = el('div', { cls: 'abs', style: box(600, 690, 130, 130, { background: '#FFF1CC', border: '4px solid #2A2118', borderRadius: '24px', boxSizing: 'border-box' }) });
      if (src) cardEl.appendChild(imgEl(src, 6, 6, 110, 110));
      giftEl.appendChild(cardEl);
    }
    giftEl.appendChild(el('div', { cls: 'abs', text: giftName(id), id: 'story-gift-name', style: { display: 'none' } }));   // 測試用（畫面不顯示名稱，照線框）
  }
  advance();
}

// =========================================================================
// 關卡入口：劇情（intro）→ S2 目標說明 → 棋盤
// =========================================================================
// 關名／泡泡／目標句都讀 uiCopy；關名後面的「（喘息關）」「（章末）」是企劃備註，畫面不顯示
const plainTitle = (lv) => U(lv.title).replace(/（.*?）/g, '');
function levelTitle(lv) { return U('labels.levelN', { n: lv.order }) + '・' + plainTitle(lv); }
const goalLine = (g) => U(g.text, { n: goalTarget(g) });
const goalsLine = (goals) => goals.map(goalLine).join('、');
function startLevel(idx, opts) {
  opts = opts || {};
  const lv = LEVELS[idx];
  if (S.resume && S.resume.id === lv.id && !opts.fresh) { enterLevel(idx, { resume: S.resume.snap }); return; }
  if (opts.fresh) S.resume = null;
  // v0.7.7 introFrame 功能：關前劇情播到 storyGiftFrame 那格開放並送；跳過／沒播劇情（已看過、NOSTORY）也照樣開放、照樣送
  const sg = storyGrants(lv, 'storyIntro', featuresAt(lv, 'introFrame'));
  const go = () => { sg.finish(true); enterLevel(idx, { intro: true }); };
  // 關前劇情：只有第一次進這一關才播；再帶小吉出門／重玩已過的關不重播（UIUX v0.6 §13.1、core-loop v0.6 #16）
  const key = lv.id + ':intro';
  const replayOk = lv.storyReplayOnRetry === true;
  if (!opts.noStory && lv.storyIntro && (!S.storySeen[key] || (replayOk && opts.retry)) && !NOSTORY) {
    const sc = (C.story.scene[lv.id] || {}).intro || 'home';
    playStory(lv.storyIntro, { seg: lv.id + '_intro', scene: sc, title: U('story.introTag') + '　' + levelTitle(lv), skippable: lv.storySkip !== false, giftFrame: sg.giftFrame, giftItem: sg.giftItem, onFrame: sg.onFrame },
      (skipped) => { S.storySeen[key] = true; save(); sg.finish(skipped); go(); });
  } else go();
}

// =========================================================================
// LevelRuntime：關卡狀態（目標、三條、點心、換算）
// =========================================================================
const clone = (o) => JSON.parse(JSON.stringify(o));
const tileInfo = (ch) => C.tiles[ch];
function filterMatch(f, ch) {
  if (!f) return true;
  const t = tileInfo(ch);
  if (f.kind && f.kind !== t.kind) return false;
  if (f.tile && f.tile !== t.tile) return false;
  return true;
}
function makeRuntime(lvBase, snap, items, seedOverride) {
  items = items || [];
  const lv = resolveFor(lvBase.id, items);                  // 套用成長＋本次帶的關前道具後的完整關卡
  const dev = C.dev.forceStopFromLevel > 0 && lv.order >= C.dev.forceStopFromLevel;
  let vdef = lv.vitals ? clone(lv.vitals) : null;
  if (dev) {
    const inj = C.dev.tiredTest.injectVitals;
    if (!vdef) {
      vdef = { enabled: true, max: D.tuning.vitals.max, failMode: 'any', roles: clone(D.tuning.vitals.roles), items: {}, refill: clone(D.tuning.vitals.refillOnClear) };
      C.vitals.order.forEach((k) => { vdef.items[k] = { start: inj[k], max: D.tuning.vitals.max, warnAt: D.tuning.vitals.warnAt, failAt: D.tuning.vitals.failAt, decay: [{ on: 'move', amount: inj.decay }] }; });
    }
    Object.values(vdef.items).forEach((it) => { delete it.floor; (it.decay || []).forEach((d) => { d.amount *= C.dev.tiredTest.decayMultiplier; }); });
  }
  const streak = S.tiredStreak[lv.id] || 0;
  let mult = 1;
  let spawnBoost = 0;
  ((lv.assist && lv.assist.tiers) || []).forEach((t) => { if (streak >= t.afterFails) { mult = t.decayMultiplier; spawnBoost = t.refillSpawnBoost; } });
  const sameSeed = lv.retry && lv.retry.sameSeed && lv.board.seed;
  const seed = seedOverride != null ? seedOverride : (sameSeed ? lv.board.seed : (Date.now() & 0xffffff));
  const R = {
    lv, dev, vdef, items, decayMult: mult, spawnBoost, seed, rnd: E.rng(seed), spawnRnd: E.rng(seed * 7 + 13),
    freeMoves: (lv.itemEffects && lv.itemEffects.freeMoves) || 0, revive: (lv.itemEffects && lv.itemEffects.reviveOnceTo) || 0,
    rows: lv.board.rows, cols: lv.board.cols, colors: lv.board.colors,
    goals: lv.goals.map((g) => Object.assign({}, g, { cur: 0 })), steps: 0, toyCount: 0, groups: 0, moves: 0,
    vitals: {}, conv: Object.assign({ snack: 0, feed: 0, toy: 0 }, S.convRemainder), drops: { snack: 0, feed: 0, toy: 0 },
    carry: { snack: 0, feed: 0, toy: 0 }, free: { snack: 0, feed: 0, toy: 0 }, used: { snack: 0, feed: 0, toy: 0 },
    warned: {}, locked: false, blockBoard: false, selected: null, tut: null, phase: 'intro',
    autoSnack: S.settings.autoSnack && !dev && !!lv.supplies && lv.supplies.autoUse.default !== false,
    casc: { count: { 2: 0, 3: 0, 4: 0 }, moves: 0, last: 0, bonusMood: 0, bonusSnack: 0, bag: 0, b20Ready: false, dampLog: [] },   // v0.7.12 連續崩塌統計（count＝這局「一步最高到第 2／3／4+ 段」的步數）
  };
  if (vdef) C.vitals.order.forEach((k) => { if (vdef.items[k]) R.vitals[k] = Object.assign({ v: vdef.items[k].start }, vdef.items[k]); });
  if (lv.supplies && !dev) {
    ['snack', 'feed', 'toy'].forEach((k) => {
      const have = S.cabinet[k] || 0;
      R.carry[k] = Math.max(lv.supplies.minStock[k] || 0, Math.min(have, lv.supplies.maxCarry));
      R.free[k] = R.carry[k] - Math.min(have, R.carry[k]);
    });
  }
  if (snap) {
    Object.assign(R, { steps: snap.steps, toyCount: snap.toyCount, groups: snap.groups, moves: snap.moves, conv: snap.conv, drops: snap.drops, carry: snap.carry, used: snap.used, warned: snap.warned });
    if (snap.revive != null) R.revive = snap.revive;
    if (snap.cascBag) R.casc.bag = snap.cascBag;
    R.goals.forEach((g, i) => { g.cur = snap.goals[i]; });
    Object.keys(snap.vitals).forEach((k) => { if (R.vitals[k]) R.vitals[k].v = snap.vitals[k]; });
    R.grid = snap.grid.map((r) => r.slice());
  } else if (lv.board.layout) {
    R.grid = E.fromLayout(lv.board.layout);
  } else {
    R.grid = E.generate(R.rows, R.cols, R.colors, R.rnd, C.board.minMovesOnGenerate);
  }
  setupElements(R, snap);
  return R;
}
// v0.7.8 盤面新元素（levels[].board.elements；規則見 tuning.unlock.boardElementDefs）：落葉 nuisance（不擋交換）、線消 lineClear、1 層果醬 jam（擋交換）
function setupElements(R, snap) {
  const el = (R.lv.board && R.lv.board.elements) || {};
  R.leaf = E.zeros(R.rows, R.cols); R.jam = E.zeros(R.rows, R.cols);
  R.lineMin = el.lineClear && el.lineClear.enabled && !window.__noLine ? (el.lineClear.minRun || 4) : 0;   // __noLine：bot_sim noline 情境（量線消關掉的下限）
  if (snap && snap.leaf) { R.leaf = snap.leaf.map((r) => r.slice()); R.jam = snap.jam.map((r) => r.slice()); return; }
  const rnd = E.rng(R.seed * 13 + 5);                                  // 另開一條亂數，不動生成盤面的那一條
  if (el.nuisance && el.nuisance.count) E.pickCells(R.rows, R.cols, el.nuisance.count, rnd).forEach(([r, c]) => { R.leaf[r][c] = 1; });
  if (el.jam && el.jam.count) {
    for (let t = 0; t < 16; t++) {                                     // 多試幾次，免得果醬把可走的步全黏住
      R.jam = E.zeros(R.rows, R.cols);
      E.pickCells(R.rows, R.cols, el.jam.count, rnd).forEach(([r, c]) => { R.jam[r][c] = el.jam.layers || 1; });
      if (E.findMoves(R.grid, R.jam).length >= C.board.minMovesOnGenerate) break;
    }
  }
}
function snapshot(R) {
  const vit = {}; Object.keys(R.vitals).forEach((k) => (vit[k] = R.vitals[k].v));
  return { grid: R.grid, goals: R.goals.map((g) => g.cur), steps: R.steps, toyCount: R.toyCount, groups: R.groups, moves: R.moves,
    conv: R.conv, drops: R.drops, carry: R.carry, used: R.used, warned: R.warned, vitals: vit, items: R.items, revive: R.revive, leaf: R.leaf, jam: R.jam, cascBag: R.casc.bag };
}
function goalTarget(g) { return g.type === 'walk' ? g.target : g.type === 'reachMeter' ? g.value : g.count; }
function goalDone(R) { return R.goals.every((g) => g.cur >= goalTarget(g)); }
function goalRelevant(R, ch) {
  return R.goals.some((g) => {
    if (g.cur >= goalTarget(g)) return false;
    if (g.type === 'collect') return filterMatch(g.filter, ch);
    if (g.type === 'playRounds') return tileInfo(ch).kind === 'toy';
    if (g.type === 'reachMeter') return (R.vdef.refill || []).some((r) => filterMatch(r.filter, ch) && r.effects[g.vital]);
    return true;
  });
}
// 補進方塊的權重（顏色字元順序同 R.colors）：生成偏好 × 連停輔助；防連鎖重抽也用同一組
function spawnWeights(R) {
  const lv = R.lv;
  return R.colors.map((ch) => {
    let m = 1;
    (lv.board.spawnBias || []).forEach((b) => {
      if (b.filter.goalTarget && goalRelevant(R, ch) && R.goals.some((g) => g.type === 'collect')) m *= b.multiplier;
      else if (!b.filter.goalTarget && filterMatch(b.filter, ch)) m *= b.multiplier;
    });
    m = Math.min(m, lv.board.spawnBiasCap || 99);
    // 連續停下輔助：補進「能補最低那條」的方塊機率提高
    if (R.spawnBoost && R.vdef) {
      let low = null; for (const k in R.vitals) if (!low || R.vitals[k].v < R.vitals[low].v) low = k;
      if (low && (R.vdef.refill || []).some((r) => filterMatch(r.filter, ch) && r.effects[low])) m *= 1 + R.spawnBoost;
    }
    return m;
  });
}
// 一波消除的結算：目標、回補、換算
function applyClear(R, groups, wave) {
  const cells = []; groups.forEach((g) => g.cells.forEach((p) => cells.push(p)));
  const casc = R.lv.cascade || {};
  // v0.7：第 0 波權重 1，第 1 波（連鎖）起乘 goalWeight（目標）與 rewardWeight（換算）；預設 1.0＝看到消掉的都算
  const gw = wave > 0 && casc.goalWeight != null ? casc.goalWeight : 1;
  const rw = wave > 0 && casc.rewardWeight != null ? casc.rewardWeight : 1;
  R.groups += groups.length;
  const byCh = {};
  cells.forEach(([r, c]) => { const ch = R.grid[r][c]; byCh[ch] = (byCh[ch] || 0) + 1; });
  const total = cells.length;
  for (const ch in byCh) {
    const n = byCh[ch], kind = tileInfo(ch).kind;
    if (R.conv[kind] !== undefined) R.conv[kind] += n * rw;   // v0.7.15：comfort（小浴巾）不換算獎勵，不進 conv（否則 undefined＋n＝NaN）
    if (kind === 'toy') R.toyCount += n * gw;
    if (R.vdef) (R.vdef.refill || []).forEach((rule) => {
      if (!filterMatch(rule.filter, ch)) return;
      for (const k in rule.effects) if (R.vitals[k]) R.vitals[k].v = Math.min(R.vitals[k].max, R.vitals[k].v + rule.effects[k] * n);   // 各條不超過自己的上限（含成長）
    });
  }
  const prevStation = walkStation(R);
  R.goals.forEach((g) => {
    if (g.type === 'clearGroups') g.cur = Math.min(g.count, g.cur + groups.length * gw);
    else if (g.type === 'collect') { let n = 0; for (const ch in byCh) if (filterMatch(g.filter, ch)) n += byCh[ch]; g.cur = Math.min(g.count, g.cur + n * gw); }
    else if (g.type === 'walk') { R.steps += total * gw * ((R.lv.walk && R.lv.walk.stepsPerTile) || 1); g.cur = Math.min(g.target, R.steps); }
    else if (g.type === 'playRounds') g.cur = Math.min(g.count, Math.floor(R.toyCount / R.lv.playRounds.tilesPerRound + 1e-9));
  });
  const st = walkStation(R);
  if (R.lv.walk && st > prevStation) {
    (R.lv.walk.stationDrops || []).forEach((d) => { if (d.station - 1 > prevStation && d.station - 1 <= st) R.drops[d.item] += d.count; });
    R.stationJustReached = st;
  }
  syncMeterGoal(R);
}
function syncMeterGoal(R) { R.goals.forEach((g) => { if (g.type === 'reachMeter' && R.vitals[g.vital]) g.cur = Math.min(g.value, Math.round(R.vitals[g.vital].v)); }); }
function walkStation(R) {
  const w = R.lv.walk; if (!w) return 0;
  return Math.min(w.stations.length - 1, Math.floor(R.steps / w.stationEvery));
}
function applyDecay(R) {
  const free = R.moves <= (R.freeMoves || 0);          // 小水壺：前 N 次有效交換兩條都不扣
  for (const k in R.vitals) {
    const it = R.vitals[k];
    if (!free) (it.decay || []).forEach((d) => {
      if (d.on !== 'move') return;
      if (d.every && R.moves % d.every !== 0) return;
      it.v -= d.amount * R.decayMult;                  // v0.7：不取整，算到 0.1
    });
    if (it.floor != null) it.v = Math.max(it.floor, it.v);
    it.v = Math.max(0, Math.round(it.v * 10) / 10);
  }
  syncMeterGoal(R);
}
const pctOf = (it) => (it && it.max ? (it.v / it.max) * 100 : 0);   // v0.7.17 連續條：一律用百分比（格數公式廢棄）
// 停關：任一條（role=stop）≤ failAt；兩條同時歸零＝體力。平安鈴：第一次要歸零時改補到 reviveOnceTo、不停關（只一次）
function tiredCause(R) {
  const roles = (R.vdef && R.vdef.roles) || D.tuning.vitals.roles;
  for (const k of (TIRED.priorityIfMultiple || ['stamina', 'mood'])) {
    const it = R.vitals[k];
    if (!it || roles[k] !== 'stop' || it.v > (it.failAt || 0)) continue;
    if (R.revive > 0) {
      it.v = Math.min(it.max, R.revive); R.revive = 0; syncMeterGoal(R);
      const bell = R.items.find((id) => (D.tuning.shop.preLevel.items[id].effect || {}).reviveOnceTo);
      if (!levelTips('reviveTrigger') && usedUpItem(bell)) Caption.show(U('shop.preLevel.usedUp', { item: U('shop.items.' + bell + '.name') }), 'remind');   // U21b 第一次取代 usedUp
      renderMeters(); barsSync('revive'); flashPet('happy', 1500);
      return null;
    }
    return k;
  }
  return null;
}
function useSupply(R, kind) {
  if (R.carry[kind] <= 0) return false;
  R.carry[kind]--; R.used[kind]++;
  const eff = R.lv.itemUse[kind];
  for (const k in eff) if (R.vitals[k]) R.vitals[k].v = Math.min(R.vitals[k].max, R.vitals[k].v + eff[k]);
  syncMeterGoal(R);
  return true;
}
function bestHint(R) {
  const moves = E.findMoves(R.grid, R.jam);          // 果醬格不能換 → 不會被建議
  if (!moves.length) return null;
  let low = null;
  for (const k in R.vitals) if (pctOf(R.vitals[k]) <= D.tuning.bars.assist.bestHintLowPct + 1e-9 && R.vitals[k].decay && R.vitals[k].decay.length && (!low || R.vitals[k].v < R.vitals[low].v)) low = k;
  let best = null, bs = -1;
  moves.forEach((m) => {
    let s = 0;
    m.groups.forEach((g) => g.cells.forEach(() => {
      s += 1;
      if (low && (R.vdef.refill || []).some((r) => filterMatch(r.filter, g.kind) && r.effects[low])) s += 10;
      if (goalRelevant(R, g.kind)) s += 5;
    }));
    if (s > bs) { bs = s; best = m; }
  });
  return best;
}

// =========================================================================
// S3 關卡畫面（左欄＋棋盤＋字幕帶），BoardView（canvas）
// =========================================================================
let R = null, V = null;              // R：關卡狀態；V：畫面元件
let lastActivity = performance.now();
function noteActivity() { lastActivity = performance.now(); if (R && R.hint && R.hint.stage > 0) clearHint(); }
stage.addEventListener('pointerdown', () => noteActivity(), true);

function enterLevel(idx, opts) {
  opts = opts || {};
  screen = 'level'; clearStage();
  L = layoutFor(!!S.settings.mirror);                    // 棋盤放左邊：左右鏡像版面
  const lx = (x) => x - L0.leftCol.x + L.leftCol.x;       // 左欄內的 x 座標跟著欄位移動
  const lv = LEVELS[idx];
  R = makeRuntime(lv, opts.resume, opts.resume ? opts.resume.items : opts.items, opts.seed);
  R.idx = idx;
  if (!opts.resume) S.resume = null;
  save();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  V = { root, lx };
  root.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: COL.paper }) }));
  // 棋盤 canvas 蓋住整個右欄（手指／外框可以畫到格子外）
  const cv = el('canvas', { cls: 'abs', style: box(L.boardCol.x, L.boardArea.top, L.boardCol.w, L.boardArea.bottom - L.boardArea.top, { touchAction: 'none' }) });
  const DPR = 2; cv.width = L.boardCol.w * DPR; cv.height = (L.boardArea.bottom - L.boardArea.top) * DPR;
  root.appendChild(cv);
  V.cv = cv; V.ctx = cv.getContext('2d'); V.ctx.scale(DPR, DPR);
  // 棋盤幾何（UIUX 1.3）
  const availW = L.boardCol.w - L.boardFramePad * 2, availH = (L.boardArea.bottom - L.boardArea.top) - L.boardFramePad * 2 - 0;
  const ts = Math.max(L.tileMin, Math.min(L.tileMax, Math.floor(Math.min(availW / R.cols, (856 - 28) / R.rows))));
  V.ts = ts;
  V.bw = ts * R.cols; V.bh = ts * R.rows;
  V.bx = (L.boardCol.x + L.boardCol.w / 2) - V.bw / 2; V.by = 452 - V.bh / 2;        // 棋盤左上（stage 座標）
  V.ox = V.bx - L.boardCol.x; V.oy = V.by - L.boardArea.top;  // canvas 內座標
  buildTiles();
  // 左欄
  V.left = el('div', { cls: 'layer', style: { pointerEvents: 'none' } }); root.appendChild(V.left);
  root.appendChild(homeButton(() => confirmHome()));
  root.appendChild(button(U('labels.pause'), { x: L.pause.x, y: L.pause.y, w: L.pause.w, h: L.pause.h, icon: icon('pause'), font: 40, name: 'pause', onTap: () => pausePopup() }));
  V.goalCard = el('div', { cls: 'card', style: box(L.goalCard.x, L.goalCard.y, L.goalCard.w, L.goalCard.h) }); root.appendChild(V.goalCard);
  V.meters = el('div', { cls: 'abs', style: box(L.meters.x, L.meters.y, L.meters.w, L.meters.h) }); root.appendChild(V.meters);
  // v0.7.17：小吉＋媽媽改用部件／姿勢圖（pet_stage.js）；V.pet 只留一個看不見的定位框（零食飛過去的終點）
  { const LP = C.petUi.layout.level, ph = C.petUi.petHeightPt || 176;
    V.pet = el('div', { cls: 'abs', style: box(lx(LP.petX) - 92, LP.groundY - ph, 184, ph, { pointerEvents: 'none' }) }); V.pet.dataset.name = 'pet-anchor'; root.appendChild(V.pet);
    if (window.PetStage) {
      V.petStage = PetStage.create({ parent: root, bubbleParent: root, rect: { x: lx(0), y: 520, w: 476, h: 380 }, place: 'level', ui: C.petUi, tuning: () => D.tuning, reduce: reduceMotion, speed: () => C.anim.speed,
        itemSrc: (k) => itemSrc(k), lx, mirror: !!S.settings.mirror, blocked: () => !R || R.locked || !!R.blockBoard || R.phase !== 'play' || !!V.popupOpen });
      const ps = V.petStage; screenCleanup.push(() => ps.destroy());
    } }
  V.snackSlot = el('div', { cls: 'abs', style: box(L.snackBtn.x, L.snackBtn.y, L.snackBtn.w, L.snackBtn.h) }); root.appendChild(V.snackSlot);
  root.appendChild(button(U('labels.hint'), { kind: 'info', x: L.hintBtn.x, y: L.hintBtn.y, w: L.hintBtn.w, h: L.hintBtn.h, icon: icon('bulb'), iconSize: 56, font: 40, name: 'hint', onTap: () => hintButton() }));
  V.fx = el('div', { cls: 'layer', style: { pointerEvents: 'none', zIndex: 138 } }); root.appendChild(V.fx);
  V.maskLayer = el('div', { cls: 'layer', style: { pointerEvents: 'none', zIndex: 100 } }); root.appendChild(V.maskLayer);
  V.popLayer = el('div', { cls: 'layer', style: { pointerEvents: 'none', zIndex: 125 } }); root.appendChild(V.popLayer);
  Caption.attach(root); Caption.node.style.zIndex = 120; Caption.node.style.left = px(L.caption.x);
  renderLeft();
  petEval(true);   // 進關第一次評估：不套滯後，直接定姿勢
  setupBoardInput();
  const loop = () => { if (screen !== 'level' && screen !== 'celebrate') return; drawBoard(); tickHint(); V.raf = requestAnimationFrame(loop); };
  V.raf = requestAnimationFrame(loop);
  screenCleanup.push(() => cancelAnimationFrame(V.raf));
  if (opts.resume) { R.phase = 'play'; Caption.show(U('home.resume'), 'remind'); lastActivity = performance.now(); }
  else if (opts.intro) introPopup(() => beginPlay());
  else beginPlay();
}

function buildTiles() {
  V.tiles = R.grid.map((row, r) => row.map((ch, c) => ({ ch, x: c, y: r, s: 1, a: 1, glow: 0, leaf: !!(R.leaf && R.leaf[r][c]) })));
}

// ---------------- 左欄 ----------------
function renderLeft() { renderGoal(); renderMeters(); renderPet(); renderSnack(); }
const fl = (x) => Math.floor(x + 1e-9);          // 內部存小數、畫面無條件捨去
function renderGoal() {
  const card = V.goalCard; card.innerHTML = '';
  card.appendChild(textEl(U('labels.todayTask'), 20, 10, 400, 28, { textAlign: 'left' }));
  const g0 = R.goals[0], multi = R.goals.length > 1;
  // 目標句：uiCopy.goal.*，{n} 來自關卡 JSON；句中有全形冒號就在冒號處換行（冒號不顯示），兩行都 40 pt
  if (!multi) card.appendChild(el('div', { cls: 'abs', text: goalLine(g0).replace('：', '\n'), style: box(20, 40, 404, 100, { textAlign: 'left', fontSize: '40px', fontWeight: 'bold', lineHeight: '48px', whiteSpace: 'pre-line' }) }));
  const area = el('div', { cls: 'abs', style: box(20, multi ? 40 : 142, 400, multi ? 184 : 80) }); card.appendChild(area);
  if (g0.type === 'walk') {
    const st = R.lv.walk.stations, n = st.length, cur = walkStation(R);
    const gap = 400 / n;
    st.forEach((key, i) => {
      const cx = gap * i + gap / 2;
      if (i > 0) area.appendChild(el('div', { cls: 'abs', style: box(cx - gap + 22, 22, gap - 44, 0, { borderTop: '6px dashed #2A2118' }) }));
      area.appendChild(el('div', { cls: 'abs', style: box(cx - 18, 4, 36, 36, { borderRadius: '50%', border: '5px solid #2A2118', background: i <= cur ? COL.primary : '#fff' }) }));
      area.appendChild(textEl(U(key) || key, cx - 50, 46, 100, 28));
    });
    area.appendChild(imgEl(icon('flag'), 400 - gap / 2 + 2, -36, 40, 40));
  } else if (g0.type === 'clearGroups' || g0.type === 'playRounds') {
    const n = g0.count, d = Math.min(46, Math.floor(380 / n) - 8), done0 = fl(g0.cur);
    for (let i = 0; i < n; i++) {
      const done = i < done0;
      area.appendChild(el('div', { cls: 'abs', style: box(i * (d + 8), 2, d, d, { borderRadius: '50%', border: '4px solid #2A2118', background: done ? '#CFE6F7' : '#fff', fontSize: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }), text: done && d >= 36 ? '✓' : '' }));
    }
    area.appendChild(textEl(done0 + '／' + n, 0, 44, 400, 30, { textAlign: 'left' }));
  } else if (g0.type === 'reachMeter') {
    // v0.7.17／UIUX §14N：目標卡改成小連續條（x=48、長 344、高 56），旗子在 100 點；不顯示數字、不顯示格數
    const it = R.vitals[g0.vital], GL = 344, GH = PUI().bar.heightPt, FB = PUI().bar.faceBorderPt, tv = D.tuning.vitals.max;
    const v = V.barShown && V.barShown[g0.vital] != null ? V.barShown[g0.vital] : it.v;
    const tr = el('div', { cls: 'abs', style: box(0, 14, GL, GH, { border: FB + 'px solid #2A2118', borderRadius: GH / 2 + 'px', background: '#fff', overflow: 'hidden', boxSizing: 'border-box' }) });
    tr.dataset.name = 'goal-meter';
    const fw = v > 0 ? Math.max(D.tuning.bars.fill.minVisibleFillPt, (GL - 2 * FB) * Math.min(v, it.max) / it.max) : 0;
    if (fw > 0) tr.appendChild(el('div', { cls: 'abs', style: box(0, 0, fw, GH - 2 * FB, { background: COL.meter[g0.vital], border: PUI().bar.fillBorderPt + 'px solid #2A2118', borderRadius: (GH - 2 * FB) / 2 + 'px', boxSizing: 'border-box' }) }));
    area.appendChild(tr);
    const fx = Math.min(GL, GL * tv / it.max);
    const fl0 = imgEl(icon('flag'), fx - 34, -24, 36, 36); fl0.dataset.name = 'goal-flag'; area.appendChild(fl0);
  } else {
    R.goals.forEach((g, i) => {
      const y = multi ? i * 92 : 0;
      const ch = R.colors.find((c) => filterMatch(g.filter || { kind: 'toy' }, c));
      const tgt = goalTarget(g);
      if (multi) area.appendChild(el('div', { cls: 'abs', text: goalLine(g), style: box(60, y, 340, 40, { textAlign: 'left', fontSize: '34px', fontWeight: 'bold', whiteSpace: 'nowrap', lineHeight: '40px' }) }));
      area.appendChild(imgEl(tileSrc(ch), 0, y, multi ? 52 : 60, multi ? 52 : 60));
      const by = multi ? y + 48 : 12;
      const bar = el('div', { cls: 'abs', style: box(multi ? 60 : 70, by, multi ? 220 : 200, 32, { border: '3px solid #2A2118', borderRadius: '10px', overflow: 'hidden', background: '#fff', boxSizing: 'border-box' }) });
      bar.appendChild(el('div', { style: { width: (fl(g.cur) / tgt * 100) + '%', height: '100%', background: '#9CCB9F' } }));
      area.appendChild(bar);
      area.appendChild(textEl(fl(g.cur) + '／' + tgt, multi ? 290 : 280, by - 3, 110, 36, { textAlign: 'right' }));
    });
  }
}
const SYM = {
  heart: '<svg width="40" height="40" viewBox="0 0 40 40"><path d="M20 35 C6 24 4 14 11 9 C15 6 19 9 20 12 C21 9 25 6 29 9 C36 14 34 24 20 35Z" fill="#2A2118"/></svg>',
  bolt: '<svg width="40" height="40" viewBox="0 0 40 40"><path d="M23 3 L9 23 H19 L16 37 L31 16 H21Z" fill="#2A2118"/></svg>',
};
// ---- v0.7.17 連續條（企劃 continuous_bars §13／tuning.bars；外觀尺寸照 UIUX v0.9.7 §14N）：沒有格子、沒有數字 ----
//  畫面上的值（V.barShown）跟內部值分開：只有一步結算完、點心、自動點心、復活、連鎖愛心到了才補間（barsSync）
const PUI = () => C.petUi;
const BAR_X0 = 3;    // 條左緣：stage x=40（卡 24＋列 8＋列框 5＋3）＝ tuning.bars.length.leftXPt
const BAR_TOP = 48;  // 條在列內的上緣（臉 52 pt 在上、名稱在右）
function barGeo(it) {   // 長度 L＝382＋1.2g；便當 b 點＝右端藍框尾段（間隙 8、總長不變）
  const Lb = D.tuning.bars.length, tv = D.tuning.vitals.max, g = it.growthMax || 0, b = it.bonusMax || 0, gap = b > 0 ? Lb.bonusGapPt : 0;
  const L = Lb.baseLengthPt + Lb.perGrowthPointPt * g, s = (L - gap) / (tv + g + b);
  return { L, s, gap, b, base: tv + g, main: (tv + g) * s, tail: b * s };
}
function barParts(it, v) {   // 值 → 主段／尾段填色寬（內縮後；值 > 0 至少 minVisibleFillPt）
  const G = barGeo(it), B2 = PUI().bar.faceBorderPt * 2, mi = D.tuning.bars.fill.minVisibleFillPt;
  const mIn = G.main - B2, tIn = Math.max(0, G.tail - B2);
  const m = v <= 1e-9 ? 0 : Math.min(mIn, Math.max(mi, mIn * Math.min(v, G.base) / G.base));
  const t = G.b > 0 && v > G.base ? Math.min(tIn, tIn * (v - G.base) / G.b) : 0;
  return { G, m, t };
}
// 臉（UIUX §14N.1）：> 40% 笑臉；20–40% 平嘴；≤ 20% 閉眼皺眉＋淚滴（心情）／汗滴（體力）。程式畫（assets 沒有臉圖）
function barFaceSvg(k, pct) {
  const A = D.tuning.bars.assist, st = pct > A.lowLineBelowPct + 1e-9 ? 'ok' : pct > A.lastLineBelowPct + 1e-9 ? 'meh' : 'low', D0 = '#2A2118';
  const ln = (d) => '<path d="' + d + '" stroke="' + D0 + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  let g = '<circle cx="26" cy="26" r="24" fill="' + PUI().bar.faceColor + '" stroke="' + D0 + '" stroke-width="3"/>';
  if (st === 'low') g += ln('M14 22 q4 3 8 0') + ln('M30 22 q4 3 8 0') + ln('M14 15 l7 2') + ln('M38 15 l-7 2') + ln('M19 37 q7 -6 14 0');
  else g += '<circle cx="19" cy="22" r="3.2" fill="' + D0 + '"/><circle cx="33" cy="22" r="3.2" fill="' + D0 + '"/>' + (st === 'ok' ? ln('M18 31 q8 8 16 0') : ln('M19 34 h14'));
  if (st === 'low') g += k === 'mood' ? '<path d="M37 26 q-3.5 6 0 8 q3.5 -2 0 -8z" fill="#8EC5EA" stroke="' + D0 + '" stroke-width="1.5"/>'
    : '<path d="M42 8 q-4 6 0 9 q4 -3 0 -9z" fill="#8EC5EA" stroke="' + D0 + '" stroke-width="1.5"/>';
  return { st, svg: '<svg width="52" height="52" viewBox="0 0 52 52">' + g + '</svg>' };
}
// 新東西的記號：便當＝尾段藍框；永久加成＝新長出來那截藍框＋舊右緣虛線
function applyBarMark(k) {
  const mk = V.barMark && V.barMark[k], row = V.rowEls && V.rowEls[k]; if (!mk || !row || !R.vitals[k]) return;
  row.querySelectorAll('.bar-mark').forEach((d) => d.remove());
  const G = barGeo(R.vitals[k]), H = PUI().bar.heightPt, frame = { border: '5px solid #1F3FA8', borderRadius: (H + 10) / 2 + 'px', boxSizing: 'border-box', pointerEvents: 'none' };
  if (mk.type === 'tail') {
    if (!G.b) return;
    const f = el('div', { cls: 'abs bar-mark', style: box(BAR_X0 + G.main + G.gap - 5, BAR_TOP - 5, G.tail + 10, H + 10, frame) }); f.dataset.name = 'bar-frame'; row.appendChild(f);
  } else {
    const f = el('div', { cls: 'abs bar-mark', style: box(BAR_X0 + mk.oldRight - 5, BAR_TOP - 5, Math.max(14, G.main - mk.oldRight + 10), H + 10, frame) }); f.dataset.name = 'bar-frame'; row.appendChild(f);
    if (!mk.edgeGone) { const d = el('div', { cls: 'abs bar-mark', style: box(BAR_X0 + mk.oldRight - 1.5, BAR_TOP - 4, 0, H + 8, { borderLeft: '3px dashed #2A2118', pointerEvents: 'none' }) }); d.dataset.name = 'bar-oldedge'; row.appendChild(d); }
  }
}
function clearBarMark() { V.barMark = null; Object.values(V.rowEls || {}).forEach((r) => r.querySelectorAll('.bar-mark').forEach((d) => d.remove())); }
// 條變長（UIUX §14N）：條直接是新長度；新長出來的那截先空著＋藍框、舊右緣虛線 1.5 秒，接著 0.6 秒補滿
async function growBars(ks, B0s) {
  const B = PUI().bar, FB = B.faceBorderPt;
  const info = ks.map((k) => { const it = R.vitals[k]; return { k, old: barGeo(Object.assign({}, it, { growthMax: B0s[k] })).main, neu: barGeo(it).main }; });
  V.barGrowInfo = info.map((i) => ({ k: i.k, oldRight: BAR_X0 + i.old, newRight: BAR_X0 + i.neu }));
  V.barMark = {}; info.forEach((i) => { V.barMark[i.k] = { type: 'grow', oldRight: i.old }; });
  renderMeters();
  info.forEach((i) => {
    const f = V.fillEls && V.fillEls[i.k]; if (!f) return;
    const target = parseFloat(f.fill.style.width) || 0, cap = Math.min(target, i.old - 2 * FB);
    if (target <= cap + 0.5 || reduceMotion()) return;
    f.fill.style.width = px(cap); V.growHold = V.growHold || {}; V.growHold[i.k] = cap;
    const t = setTimeout(() => tween(sec(B.growFillSec), (p) => { const w = cap + (target - cap) * p; if (V.growHold) V.growHold[i.k] = p >= 1 ? null : w; const ff = V.fillEls && V.fillEls[i.k]; if (ff) ff.fill.style.width = px(w); }), sec(B.growMarkSec));
    screenCleanup.push(() => clearTimeout(t));
  });
  const te = setTimeout(() => { if (V.barMark) { Object.keys(V.barMark).forEach((k) => { V.barMark[k].edgeGone = true; applyBarMark(k); }); } }, sec(B.growMarkSec));   // 舊右緣虛線 1.5 秒（UIUX）；藍框留到字幕結束
  const t = setTimeout(clearBarMark, remindSec() * 1000); screenCleanup.push(() => { clearTimeout(t); clearTimeout(te); });
}
function renderMeters() {
  const m = V.meters; m.innerHTML = ''; V.cellEls = {}; V.rowEls = {}; V.fillEls = {};
  if (!R.vdef) return;
  V.barShown = V.barShown || {};
  const P = C.vitals.rowPitch, B = PUI().bar, H = B.heightPt, FB = B.faceBorderPt, IB = B.fillBorderPt;
  m.appendChild(el('div', { cls: 'card', style: box(0, 0, 440, 262) }));
  const iconK = { mood: 'heart', stamina: 'bolt' };
  const meterGoal = R.goals.find((g) => g.type === 'reachMeter');
  C.vitals.order.forEach((k, row) => {
    const it = R.vitals[k]; if (!it) return;   // 沒出現的列留白（不挪動）
    if (V.barShown[k] == null) V.barShown[k] = barTarget(k);
    const y = 8 + row * P;
    const rowEl = el('div', { cls: 'abs', style: box(8, y, 424, 114, { borderRadius: '14px', border: '5px solid transparent', boxSizing: 'border-box' }) });
    const face = el('div', { cls: 'abs', style: box(8, -4, 52, 52) }); face.dataset.name = 'bar-face'; rowEl.appendChild(face);
    const mk = el('div', { cls: 'abs', style: box(42, -12, 28, 28, { borderRadius: '50%', background: COL.meter[k], border: '3px solid #2A2118', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }) });
    mk.innerHTML = SYM[iconK[k]].replace(/width="40" height="40"/, 'width="17" height="17"'); mk.dataset.name = 'bar-marker'; rowEl.appendChild(mk);   // 形狀記號（不只靠顏色）
    rowEl.appendChild(el('div', { cls: 'abs', text: U('vital.label.' + k), style: box(78, 0, 300, 48, { textAlign: 'left', fontSize: '44px', fontWeight: 'bold', lineHeight: '48px' }) }));
    const P2 = barParts(it, V.barShown[k]), G = P2.G;
    const mkTrack = (x, w, color) => el('div', { cls: 'abs', style: box(x, BAR_TOP, w, H, { border: (color ? IB : FB) + 'px solid ' + (color || '#2A2118'), borderRadius: H / 2 + 'px', background: '#fff', overflow: 'hidden', boxSizing: 'border-box' }) });
    const mkFill = (w) => { const f = el('div', { cls: 'abs', style: box(0, 0, w, H - 2 * FB, { background: COL.meter[k], border: IB + 'px solid #2A2118', borderRadius: (H - 2 * FB) / 2 + 'px', boxSizing: 'border-box', overflow: 'hidden', display: w > 0 ? 'block' : 'none' }) });
      const gl = el('div', { style: { position: 'absolute', left: '0', top: '0', right: '0', bottom: '0', background: B.glowColor, opacity: '0', pointerEvents: 'none' } }); gl.dataset.name = 'bar-glow'; f.appendChild(gl); f.dataset.name = 'bar-fill'; return [f, gl]; };
    const tr = mkTrack(BAR_X0, G.main); tr.dataset.name = 'bar-track';
    const [fill, glow] = mkFill(P2.m); tr.appendChild(fill); rowEl.appendChild(tr);
    const fe = { fill, glow, face, row: rowEl };
    if (G.b > 0) {   // 便當尾段：藍框 #2F6FB5 3 pt、間隙 8
      const tt = mkTrack(BAR_X0 + G.main + G.gap, G.tail, '#2F6FB5'); tt.dataset.name = 'bar-tail';
      const [tf, tg] = mkFill(P2.t); tt.appendChild(tf); rowEl.appendChild(tt); fe.tfill = tf; fe.tglow = tg;
    }
    if (V.growHold && V.growHold[k] != null) fill.style.width = px(V.growHold[k]);
    V.fillEls[k] = fe; V.cellEls[k] = [tr];
    V.rowEls[k] = rowEl; rowEl.dataset.vital = k;
    rowEl.dataset.goal = meterGoal && meterGoal.vital === k ? '1' : '';
    barDecor(k);
    if (V.barMark && V.barMark[k]) applyBarMark(k);
    m.appendChild(rowEl);
  });
}
// 臉＋整列底色（≤ 20%：#FFE3A0＋5 pt 框；≤ 40% 不變色）跟著畫面上的值
function barDecor(k) {
  const f = V.fillEls && V.fillEls[k], it = R.vitals[k]; if (!f || !it) return;
  const pct = V.barShown[k] / it.max * 100, fc = barFaceSvg(k, pct), low = fc.st === 'low';
  if (f.face.dataset.face !== fc.st) { f.face.innerHTML = fc.svg; f.face.dataset.face = fc.st; }
  f.row.style.background = low ? COL.lowTint : 'transparent';
  f.row.style.borderColor = low || f.row.dataset.goal ? '#2A2118' : 'transparent';
}
function barPaint(k) {
  const f = V.fillEls && V.fillEls[k], it = R.vitals[k]; if (!f || !it) return;
  const P2 = barParts(it, V.barShown[k]);
  if (!(V.growHold && V.growHold[k] != null)) { f.fill.style.width = px(P2.m); f.fill.style.display = P2.m > 0 ? 'block' : 'none'; }
  if (f.tfill) { f.tfill.style.width = px(P2.t); f.tfill.style.display = P2.t > 0 ? 'block' : 'none'; }
}
function barTarget(k) { const it = R.vitals[k]; return V.meterHold && V.meterHold.key === k ? Math.min(it.v, V.meterHold.before) : it.v; }
function barGlow(k) {   // 補光：#FFF3C4 0→0.35→0、0.6 秒、一次；減少動態不亮
  const f = V.fillEls && V.fillEls[k]; if (!f || reduceMotion()) return;
  const B = PUI().bar, ms = sec(D.tuning.bars.motion.refill.glow.sec);
  [f.glow, f.tglow].forEach((g) => g && g.animate([{ opacity: 0 }, { opacity: B.glowPeak }, { opacity: 0 }], { duration: ms }));
  (V.glowLog = V.glowLog || []).push({ k, t: performance.now() });
}
// 把畫面上的條補到內部值（kind：move｜snack｜revive｜casc｜instant）；補完才評估小吉狀態一次
function barsSync(kind, only) {
  if (!R || !R.vdef || !V || !V.fillEls) return;
  const B = PUI().bar, rm = reduceMotion(), M = D.tuning.bars.motion;
  V.barAnim = V.barAnim || {};
  let maxMs = 0, jumped = false;
  (only || Object.keys(R.vitals)).forEach((k) => {
    if (!V.fillEls[k]) return;
    const it = R.vitals[k], to = barTarget(k), from = V.barShown[k];
    const a0 = V.barAnim[k];
    if (a0 && Math.abs(a0.to - to) < 1e-6) { maxMs = Math.max(maxMs, a0.end - performance.now()); return; }
    if (from == null || Math.abs(to - from) < 1e-6 || kind === 'instant' || BOT.on) { V.barAnim[k] = null; V.barShown[k] = to; barPaint(k); barDecor(k); jumped = true; return; }
    const ms = sec(rm ? B.reduceSec : kind === 'snack' ? B.snackSec : kind === 'revive' ? B.reviveSec : M.tweenSec);
    const gain = to - from, glow = gain > 0 && (gain >= M.refill.glowMinGainPoints - 1e-9 || kind === 'snack' || kind === 'revive' || kind === 'casc' || (to >= it.max - 1e-9 && from < it.max - 1e-9));
    const an = { to, from, kind, end: performance.now() + ms }; V.barAnim[k] = an;
    (V.barLog = V.barLog || []).push({ k, from: +from.toFixed(2), to: +to.toFixed(2), kind, ms: Math.round(ms), glow: glow && !rm, rm });
    if (V.barLog.length > 60) V.barLog.shift();
    if (rm) {   // 減少動態：0.2 秒淡出淡入式跳到新值（不滑動、不亮）
      const f = V.fillEls[k]; [f.fill, f.tfill].forEach((n) => n && n.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: ms }));
      setTimeout(() => { if (V.barAnim && V.barAnim[k] === an) { V.barShown[k] = to; barPaint(k); } }, ms / 2);
    } else {
      const t0 = performance.now(), ease = (p) => 1 - Math.pow(1 - p, 3);   // ease-out
      const step = () => { if (!V.barAnim || V.barAnim[k] !== an) return; const p = Math.min(1, (performance.now() - t0) / ms); V.barShown[k] = from + gain * ease(p); barPaint(k); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      if (glow) barGlow(k);
    }
    const tEnd = setTimeout(() => { if (V.barAnim && V.barAnim[k] === an) { V.barAnim[k] = null; V.barShown[k] = to; barPaint(k); barDecor(k); if (R.goals.some((g) => g.type === 'reachMeter')) renderGoal(); } }, ms + 20);
    screenCleanup.push(() => clearTimeout(tEnd));
    maxMs = Math.max(maxMs, ms);
  });
  if (jumped && R.goals.some((g) => g.type === 'reachMeter')) renderGoal();
  clearTimeout(V.petEvalT);
  if (maxMs <= 0) petEval(); else V.petEvalT = setTimeout(petEval, maxMs + 40);
}
// 小吉狀態：每步結算完、條補間結束後評估一次（tuning.petState.evaluate）
function petInfo() {
  const out = {};
  ['mood', 'stamina'].forEach((k) => {
    const it = R && R.vitals[k];
    out[k] = it ? { pct: barTarget(k) / it.max * 100, visible: true, clamp: it.floor != null && it.floor > (it.failAt || 0) } : { pct: 100, visible: false, clamp: false };
  });
  return out;
}
function petEval(first) { if (V && V.petStage && R && screen === 'level') V.petStage.setBars(petInfo(), { first: !!first }); }
function renderPet() {}   // v0.7.17：小吉改由 pet_stage.js 畫（姿勢跟著條、事件動作）
function flashPet(face, ms) { if (V && V.petStage) V.petStage.happy(ms / 1000, face); }   // 開心／吃東西：小吉站起來開心一下（減少動態＝開心臉靜態圖）
function renderSnack() {
  V.snackSlot.innerHTML = '';
  if (!R.lv.supplies || R.dev) return;
  const total = R.carry.snack + R.carry.feed + R.carry.toy;
  const b = button(U('vital.snackButton') + ' ×' + total, { x: 0, y: 0, w: L.snackBtn.w, h: L.snackBtn.h, icon: icon('bag'), iconSize: 44, font: 34, name: 'snack', onTap: () => { const f = R.onSnackTap; R.onSnackTap = null; snackPopup(); f && f(); } });
  V.snackSlot.appendChild(b); V.snackBtn = b;
}

// ---------------- 畫棋盤 ----------------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function cellXY(r, c) { return { x: V.ox + c * V.ts, y: V.oy + r * V.ts }; }
function cellCenterStage(r, c) { return { x: V.bx + c * V.ts + V.ts / 2, y: V.by + r * V.ts + V.ts / 2 }; }
// 落葉（wf23a）：16 點鋸齒多邊形（外半徑 0.40×格、內 0.74×外）、填 #C98F3C 不透明 0.42、虛線深褐邊 3 pt（7／5）、葉脈深褐 3 pt
function drawLeaf(ctx, cx, cy, ts, sc) {   // 圖層順序：方塊圖 → 楓葉（這裡）→ 角標（badges 之後才畫）
  const im = leafImg(); if (!im || !im.complete || !im.naturalWidth) return;
  const sz = ts * 0.84 * sc;   // 和方塊圖同尺寸同位置
  ctx.save(); ctx.globalAlpha *= D.tuning.tiles.assets.overlayMapleLeaf.look.opacityMax;
  ctx.drawImage(im, cx - sz / 2, cy - sz / 2, sz, sz); ctx.restore();
}
// 果醬（wf23c）：格內縮 6 的波浪邊、填 #E8553A 不透明 0.40、深褐 3 pt 邊、兩顆白高光、左上掛鎖 34×34（白底深褐 3 pt 框）
function jamPath(ctx, x, y, w) {
  const n = 12, rad = w / 2, cx = x + rad, cy = y + rad;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, ang = t * Math.PI * 2;
    // 圓角方形＋小波浪
    const k = 0.5 + 0.5 * Math.cos(ang * 4), sq = Math.pow(Math.pow(Math.abs(Math.cos(ang)), 4) + Math.pow(Math.abs(Math.sin(ang)), 4), -0.25);
    const rr0 = rad * sq * (0.94 + 0.06 * Math.sin(ang * n));
    const px = cx + Math.cos(ang) * rr0, py = cy + Math.sin(ang) * rr0;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
function drawJamCell(ctx, x, y, ts, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  jamPath(ctx, x + 6, y + 6, ts - 12);
  ctx.fillStyle = 'rgba(232,85,58,0.40)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = COL.ink; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(x + ts * 0.66, y + ts * 0.3, 9, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + ts * 0.8, y + ts * 0.42, 4, 0, Math.PI * 2); ctx.fill();
  // 鎖
  const lx = x + 8, ly = y + 8;
  rr(ctx, lx, ly, 34, 34, 8); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = COL.ink; ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(lx + 17, ly + 14, 6.5, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = COL.ink; ctx.fillRect(lx + 9, ly + 14, 16, 12);
  ctx.restore();
}
function drawJam(ctx, ts, now) {
  if (!R.jam) return;
  const sh = V.jamShake; let dx = 0, shk = null;
  if (sh) { const p = (now - sh.t0) / 300; if (p >= 1) V.jamShake = null; else { shk = sh; dx = Math.sin(p * Math.PI * 4) * 6; } }   // ±6 pt、2 個來回、0.3 秒
  for (let r = 0; r < R.rows; r++) for (let c = 0; c < R.cols; c++) {
    if (!R.jam[r][c]) continue;
    const p = cellXY(r, c), mine = shk && shk.r === r && shk.c === c;
    drawJamCell(ctx, p.x + (mine ? dx : 0), p.y, ts, 1);
  }
  if (V.jamFade) {
    V.jamFade = V.jamFade.filter((f) => now - f.t0 < 350);
    V.jamFade.forEach((f) => { if (R.jam[f.r][f.c]) return; const p = cellXY(f.r, f.c); drawJamCell(ctx, p.x, p.y, ts, 1 - (now - f.t0) / 350); });
    if (!V.jamFade.length) V.jamFade = null;
  }
}
// 線消（wf23b）：整行／整列亮帶 #FFF0A8（寬＝盤寬−4、高＝格−4、白 6 pt 邊）＋麥黃斜紋（每 44 pt、5 pt、不透明 0.55）；B17 示範再加上方的弧形藍箭頭
function drawBand(ctx, x, y, w, h, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = '#FFF0A8'; ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
  ctx.strokeStyle = 'rgba(232,163,23,0.55)'; ctx.lineWidth = 5;
  for (let k = -h; k < w + h; k += 44) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); }
  ctx.restore();
  rr(ctx, x, y, w, h, 16); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.restore();
}
function drawSweeps(ctx, ts, now) {
  const list = (V.sweeps || []).slice();
  if (V.lineDemo) list.push(Object.assign({ demo: true }, V.lineDemo));
  list.forEach((l) => {
    const p = l.demo ? 1 : Math.min(1, (now - l.t0) / sec(C.anim.clear)), a = l.demo ? 1 : Math.sin(Math.min(1, p) * Math.PI) * 0.95 + 0.05;
    if (l.dir === 'row') {
      const y = V.oy + l.index * ts + 2, wFull = V.bw - 4, w = l.demo ? wFull : wFull * Math.min(1, p * 2);
      drawBand(ctx, V.ox + 2, y, w, ts - 4, a);
      if (l.demo) {   // 示範：排上方的弧形藍箭頭（藍 8 pt、白底 14 pt、箭頭 30）
        const ax = V.ox + 20, bx = V.ox + V.bw - 24, ay = y - 8;
        const arc = (lw, col) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay - 22, bx - 28, ay - 6); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); };
        arc(14, '#fff'); arc(8, '#1F3FA8');
        ctx.beginPath(); ctx.moveTo(bx + 4, ay - 4); ctx.lineTo(bx - 28, ay - 22); ctx.lineTo(bx - 24, ay + 12); ctx.closePath(); ctx.fillStyle = '#1F3FA8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
    } else {
      const x = V.ox + l.index * ts + 2, hFull = V.bh - 4, h = hFull * Math.min(1, p * 2);
      ctx.save(); ctx.translate(x, V.oy + 2); drawBand(ctx, 0, 0, ts - 4, h, a); ctx.restore();
    }
  });
}
function drawBoard() {
  const ctx = V.ctx, ts = V.ts, now = performance.now();
  ctx.clearRect(0, 0, V.cv.width, V.cv.height);
  ctx.save();
  if (V.shake) { const p = (now - V.shake) / sec(C.anim.shuffleShake); if (p < 1) ctx.translate(Math.sin(p * Math.PI * 4) * 10, 0); else V.shake = 0; }
  const pad = L.boardFramePad;
  rr(ctx, V.ox - pad, V.oy - pad, V.bw + pad * 2, V.bh + pad * 2, 30); ctx.fillStyle = COL.board; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = COL.ink; ctx.stroke();
  if (V.frameGlow) { ctx.lineWidth = 8; ctx.strokeStyle = COL.info; rr(ctx, V.ox - pad - 8, V.oy - pad - 8, V.bw + pad * 2 + 16, V.bh + pad * 2 + 16, 36); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(V.ox - 2, V.oy - 2, V.bw + 4, V.bh + 4); ctx.clip();
  for (let r = 0; r < R.rows; r++) for (let c = 0; c < R.cols; c++) { const p = cellXY(r, c); rr(ctx, p.x + 4, p.y + 4, ts - 8, ts - 8, 18); ctx.fillStyle = COL.cell; ctx.fill(); }
  drawSweeps(ctx, ts, now);   // 亮帶在方塊下面（wf23b：方塊畫在亮帶上）
  const badges = [];
  for (let r = 0; r < R.rows; r++) for (let c = 0; c < R.cols; c++) {
    const t = V.tiles[r][c]; if (!t) continue;
    const x = V.ox + t.x * ts; let y = V.oy + t.y * ts;
    if (V.bounce && V.bounce.set.has(r + ',' + c)) { const p = (now - V.bounce.t0) / V.bounce.dur; if (p >= 0 && p < 1) y -= V.bounce.amp * Math.sin(p * Math.PI); }   // v0.7.12 落下停住的方塊彈一下（≤6 pt）
    ctx.save(); ctx.globalAlpha = t.a;
    const cx = x + ts / 2, cy = y + ts / 2;
    if (t.glow > 0) { ctx.beginPath(); ctx.arc(cx, cy, ts * 0.5, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,236,150,${0.8 * t.glow})`; ctx.fill(); }
    const tint = SK.tileCellTint && SK.tileCellTint[C.tiles[t.ch].tile];
    if (tint && t.s > 0.9) { rr(ctx, x + 6, y + 6, ts - 12, ts - 12, 16); ctx.fillStyle = tint; ctx.fill(); }
    const sz = ts * 0.84 * t.s;
    const im = tileImg(t.ch); if (im && im.complete) ctx.drawImage(im, cx - sz / 2, cy - sz / 2, sz, sz);
    if (t.leaf && t.s > 0.1) drawLeaf(ctx, cx, cy, ts, t.s);
    if (S.settings.badges && t.s > 0.8) badges.push({ t, x, y, a: t.a });
    ctx.restore();
  }
  // 果醬（蓋在格子上，不跟方塊動；被擦掉時淡出）
  drawJam(ctx, ts, now);
  badges.forEach(({ t, x, y, a }) => {
    ctx.save(); ctx.globalAlpha = a;
    {   // 角標（輔助線索，可在設定關）
      const TB = C.tileBadge, bx = x + ts - TB.insetPt, by = y + ts - TB.insetPt;   // v0.9.6：固定大小，不跟方塊縮
      ctx.beginPath(); ctx.arc(bx, by, TB.r, 0, Math.PI * 2); ctx.fillStyle = TB.fill; ctx.fill(); ctx.lineWidth = TB.ringPt; ctx.strokeStyle = TB.ink; ctx.stroke();
      ctx.fillStyle = TB.ink; ctx.font = TB.fontWeight + ' ' + TB.fontPt + 'px ' + TB.fontFamily; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(C.tiles[t.ch].badge, bx, by + 1);
    }
    ctx.restore();
  });
  ctx.restore();
  // 選取外框
  if (R.selected) { const p = cellXY(R.selected[0], R.selected[1]); ctx.lineWidth = 10; ctx.strokeStyle = COL.ink; rr(ctx, p.x + 3, p.y + 3, ts - 6, ts - 6, 20); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; rr(ctx, p.x + 9, p.y + 9, ts - 18, ts - 18, 16); ctx.stroke(); }
  // 提示外框（白 16＋深藍 9，1.2 秒緩慢呼吸，不閃）
  if (R.hint && R.hint.stage >= 1 && R.hint.move) {
    const k = 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(now / 1200 * Math.PI * 2));
    [R.hint.move.a, R.hint.move.b].forEach(([r, c]) => {
      const p = cellXY(r, c); ctx.globalAlpha = k;
      ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; rr(ctx, p.x + 2, p.y + 2, ts - 4, ts - 4, 20); ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = COL.info; rr(ctx, p.x + 2, p.y + 2, ts - 4, ts - 4, 20); ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }
}

// ---------------- 補間動畫 ----------------
const BOT = { on: false, result: null, cause: null };   // 機器人實測模式（DEV.botLevel）：不播動畫、過關／停下不進畫面流程
const tweens = [];
function tween(ms, fn, ease) {
  if (BOT.on) { fn(1); return Promise.resolve(); }                       // 機器人實測：不播動畫
  return new Promise((res) => tweens.push({ t0: performance.now(), ms: Math.max(1, ms), fn, res, ease: ease || ((p) => 0.5 - Math.cos(p * Math.PI) / 2) }));
}
(function tick() {
  const now = performance.now();
  for (let i = tweens.length - 1; i >= 0; i--) {
    const t = tweens[i]; const p = Math.min(1, (now - t.t0) / t.ms);
    t.fn(t.ease(p)); if (p >= 1) { tweens.splice(i, 1); t.res(); }
  }
  requestAnimationFrame(tick);
})();
const wait = (ms) => (BOT.on ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));

async function animSwap(a, b, dur) {
  const ta = V.tiles[a[0]][a[1]], tb = V.tiles[b[0]][b[1]];
  V.tiles[a[0]][a[1]] = tb; V.tiles[b[0]][b[1]] = ta;
  E.swap(R.grid, a, b);
  if (R.leaf) { const t = R.leaf[a[0]][a[1]]; R.leaf[a[0]][a[1]] = R.leaf[b[0]][b[1]]; R.leaf[b[0]][b[1]] = t; }   // 落葉跟著方塊
  await tween(sec(dur), (p) => {
    ta.x = a[1] + (b[1] - a[1]) * p; ta.y = a[0] + (b[0] - a[0]) * p;
    tb.x = b[1] + (a[1] - b[1]) * p; tb.y = b[0] + (a[0] - b[0]) * p;
  });
}
async function animClear(cells) {
  const ts = cells.map(([r, c]) => V.tiles[r][c]);
  await tween(sec(C.anim.clear), (p) => { ts.forEach((t) => { t.glow = p < 0.4 ? p / 0.4 : 1 - (p - 0.4) / 0.6; t.s = p < 0.3 ? 1 + p * 0.4 : Math.max(0, 1.12 * (1 - (p - 0.3) / 0.7)); }); });
  cells.forEach(([r, c]) => { V.tiles[r][c] = null; });
}
async function animFall(moves) {
  const nt = V.tiles.map((row) => row.slice());
  moves.forEach((m) => {
    if (m.spawned) nt[m.to[0]][m.to[1]] = { ch: m.kind, x: m.to[1], y: m.from[0], s: 1, a: 1, glow: 0, y0: m.from[0] };
    else { const t = V.tiles[m.from[0]][m.from[1]]; t.y0 = t.y; nt[m.to[0]][m.to[1]] = t; if (nt[m.from[0]][m.from[1]] === t) nt[m.from[0]][m.from[1]] = null; }
  });
  V.tiles = nt;
  const movers = [];
  moves.forEach((m) => { const t = nt[m.to[0]][m.to[1]]; movers.push({ t, from: t.y0, to: m.to[0] }); });
  await tween(sec(C.anim.fall), (p) => movers.forEach((m) => { m.t.y = m.from + (m.to - m.from) * p; }), (p) => p * p);
}

// ---------------- 棋盤輸入（Pointer Events：點─點、拖一格） ----------------
function setupBoardInput() {
  let drag = null;
  const cellAt = (pt) => {
    const c = Math.floor((pt.x - V.bx) / V.ts), r = Math.floor((pt.y - V.by) / V.ts);
    return (r >= 0 && r < R.rows && c >= 0 && c < R.cols) ? [r, c] : null;
  };
  V.cv.addEventListener('pointerdown', (ev) => {
    if (!ev.isPrimary || drag) return;                 // 忽略第二根手指
    if (!boardEnabled()) { if (R.tut) R.tut.miss = (R.tut.miss || 0) + 1; return; }
    const pt = toStage(ev), cell = cellAt(pt);
    if (!cell) return;
    if (R.tut && !R.tut.allowed.some((p) => p[0] === cell[0] && p[1] === cell[1])) { tutMiss(); return; }
    if (jamBlocked(cell)) return;                       // 按到果醬格：晃一下＋重播 B23，不開始拖、不選取
    drag = { id: ev.pointerId, start: pt, cell, done: false };
    V.cv.setPointerCapture(ev.pointerId);
  });
  V.cv.addEventListener('pointermove', (ev) => {
    if (!drag || ev.pointerId !== drag.id || drag.done) return;
    const pt = toStage(ev), dx = pt.x - drag.start.x, dy = pt.y - drag.start.y;
    if (Math.hypot(dx, dy) >= C.input.dragSwapPt) {
      drag.done = true;
      const dir = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0];
      const to = [drag.cell[0] + dir[0], drag.cell[1] + dir[1]];
      if (to[0] < 0 || to[0] >= R.rows || to[1] < 0 || to[1] >= R.cols) return;
      if (R.tut && !R.tut.allowed.some((p) => p[0] === to[0] && p[1] === to[1])) { tutMiss(); return; }
      R.selected = null;
      trySwap(drag.cell, to);
    }
  });
  const up = (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.done) return;
    const pt = toStage(ev);
    if (Math.hypot(pt.x - d.start.x, pt.y - d.start.y) < C.input.tapMaxPt) tapCell(d.cell);
  };
  V.cv.addEventListener('pointerup', up);
  V.cv.addEventListener('pointercancel', (ev) => { if (drag && ev.pointerId === drag.id) drag = null; });
}
function boardEnabled() { return R.phase === 'play' && !R.locked && !R.blockBoard && !V.popupOpen; }
function tapCell(cell) {
  const sel = R.selected;
  if (!sel) { R.selected = cell; tutEvent('select', cell); return; }
  if (sel[0] === cell[0] && sel[1] === cell[1]) { R.selected = null; tutEvent('deselect', cell); return; }
  if (E.adjacent(sel, cell)) { R.selected = null; trySwap(sel, cell); return; }
  R.selected = cell; tutEvent('select', cell);              // 不相鄰：把選取移過去，不算錯
}
function tutMiss() {
  if (!R.tut) return;
  R.tut.miss = (R.tut.miss || 0) + 1;
  if (R.tut.miss % 3 === 0 && V.maskHoleEls) V.maskHoleEls.forEach((h) => pulse(h));
}

// ---------------- 一步的完整結算 ----------------
// 果醬格不能交換（wf23d）：那格左右晃 0.3 秒（±6 pt、2 個來回）、字幕重播 B23（提醒型 8 秒，沒有按鈕）；不扣步數與兩條、不算錯；
//  字幕還在顯示時再按只晃、不重計時。【wf23d：企劃檔沒寫，待確認】
function jamBlocked(a, b) {
  const cell = (R.jam && R.jam[a[0]][a[1]]) ? a : (b && R.jam && R.jam[b[0]][b[1]]) ? b : null;
  if (!cell) return false;
  V.jamShake = { r: cell[0], c: cell[1], t0: performance.now() };
  R.jamTaps = (R.jamTaps || 0) + 1;
  jamTapFinger(cell[0], cell[1]);
  const txt = U('tutorial.B23tap');   // v0.7.10：按到果醬格播專用的提醒型字幕 B23tap（8 秒、不重播 B23）；字幕還在時只晃、不重新計時
  if (!(Caption.kind === 'remind' && Caption.node && !Caption.node.classList.contains('hidden') && Caption.node.firstChild && Caption.node.firstChild.textContent === txt)) Caption.show(txt, 'remind');
  return true;
}
// wf23d：按到果醬格時，在那格上畫「手指＋兩圈」（指尖＝格中心；內圈半徑 34、不透明 .85、粗 6；外圈半徑 56、不透明 .5、粗 5；藍 #1F3FA8）。
//  線框沒寫停留多久【假設】：停 1.2 秒再 0.3 秒淡出；每按一次重畫；不吃點擊、不擋交換。
function jamTapFinger(r, c) {
  if (!V.fx) return;
  V.fx.querySelectorAll('[data-name="finger-jam"]').forEach((n) => n.remove());
  const p = cellCenterStage(r, c);
  const wrap = el('div', { cls: 'abs', style: { left: '0px', top: '0px', width: '1366px', height: '1024px', pointerEvents: 'none', zIndex: 141 } }); wrap.dataset.name = 'finger-jam';
  const ring = (rad, w, op) => el('div', { cls: 'abs', style: { left: px(p.x - rad), top: px(p.y - rad), width: px(rad * 2), height: px(rad * 2), boxSizing: 'border-box', borderRadius: '50%', border: w + 'px solid #1F3FA8', opacity: op } });
  wrap.appendChild(ring(34, 6, 0.85)); wrap.appendChild(ring(56, 5, 0.5));
  wrap.appendChild(el('img', { cls: 'abs', src: icon('hand'), style: box(p.x - HAND.tipX, p.y - HAND.tipY, HAND.w, HAND.h) }));
  V.fx.appendChild(wrap);
  const an = wrap.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 1.2 / 1.5 }, { opacity: 0, offset: 1 }], { duration: 1500, fill: 'forwards' });
  an.onfinish = () => wrap.remove();
}
// =========================================================================
// v0.7.12 連續崩塌（企劃 balance §11；tuning.cascadeFx＋tuning.cascadeBonus；一切數值都讀 tuning，這裡只有演出的形狀）
//  段數：一次交換後，每一波「找三連→清除→落下補進」算一段，同一步內累計；洗牌、開局整理不走 trySwap 所以不算。線消、果醬照常算在那一段裡。
//  casc.begin()／casc.wave(depth, cells)＝onCascadeWave／casc.settled(maxDepth)＝onMoveSettled（回傳這一步給的獎勵）。
//  特效只畫在 V.fx（pointer-events:none）與盤面 canvas 上，不鎖 R.locked、不 await：連鎖停住就能交換，淡出中的光與花瓣不吃點擊。
//  小吉動作／泡泡：一步只演一個，段數升高直接換（取消舊的，不疊加、不排隊）。減少動態效果：不放粒子、花瓣、彈跳；光改 0.2 秒淡入淡出；小吉不跳不轉只換開心臉；泡泡照常；愛心／零食改在終點淡入。
// =========================================================================
let REDUCE_OVERRIDE = Q.has('reduce') ? Q.get('reduce') !== '0' : null;   // ?reduce=1／0 強制；沒給就看系統 prefers-reduced-motion
// 等木耳決定的三個畫面／文案（UIUX v0.9.4 §14K、§15.9）：預設全關；config.js `cascadeUi` 或 ?cascadeui=fly,b20,line 或 DEV.cascUi({...}) 才開。
const CUI = Object.assign({ fly: true, b20: true, line: true }, C.cascadeUi || {});   // 定案（2026-12-08）：三項預設開
if (Q.get('cascadeui')) Q.get('cascadeui').split(',').forEach((k) => { if (k in CUI) CUI[k] = true; });
const reduceMotion = () => (REDUCE_OVERRIDE !== null ? REDUCE_OVERRIDE : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
const CASCFX = () => D.tuning.cascadeFx || null;
const CASCB = () => D.tuning.cascadeBonus || null;
const cascBonusOn = (lv) => { const b = CASCB(); return !!(b && b.enabled && lv && lv.order >= (b.fromLevel || 0)); };
// 方案開關：A（預設，tuning 現值）／B（連 3 段補「比較低的那條」）／C（關掉獎勵、拿掉 L20 的新項目）。之後木耳決定了只要改 tuning（enabled、fromLevel、tiers、status），不必動程式。
const CASC_ORIG = { bonus: clone(D.tuning.cascadeBonus || null), lvNew: {}, be: clone((D.tuning.unlock || {}).boardElements || []), def: clone(((D.tuning.unlock || {}).boardElementDefs || {}).cascadeBonus || null) };
LEVELS.forEach((lv) => { if (lv.newThing && lv.newThing.boardElement === 'cascadeBonus') CASC_ORIG.lvNew[lv.id] = lv.newThing; });
let CASC_PLAN = 'A';
function applyCascadePlan(plan) {
  plan = String(plan || 'A').toUpperCase(); if (!['A', 'B', 'C'].includes(plan)) plan = 'A'; CASC_PLAN = plan;
  const T = D.tuning; if (!CASC_ORIG.bonus) return plan;
  T.cascadeBonus = clone(CASC_ORIG.bonus);
  T.unlock.boardElements = clone(CASC_ORIG.be);
  if (CASC_ORIG.def) T.unlock.boardElementDefs.cascadeBonus = clone(CASC_ORIG.def);
  LEVELS.forEach((lv) => { if (CASC_ORIG.lvNew[lv.id]) lv.newThing = CASC_ORIG.lvNew[lv.id]; });
  if (plan === 'B') (T.cascadeBonus.tiers || []).forEach((t) => { if (t.refill && t.refill.mood != null) { t.refill = { lowest: t.refill.mood }; } });
  if (plan === 'C') {
    T.cascadeBonus.enabled = false;                                                        // 關掉獎勵（畫面與小吉反應仍在）
    T.unlock.boardElements = T.unlock.boardElements.filter((b) => b.id !== 'cascadeBonus');   // 拿掉 L20 的新項目（B20 不排）
    delete T.unlock.boardElementDefs.cascadeBonus;
    LEVELS.forEach((lv) => { if (CASC_ORIG.lvNew[lv.id]) delete lv.newThing; });
  }
  return plan;
}
applyCascadePlan(Q.get('cascade') || CASC_PLAN);
const rectOnStage = (node) => { const k = stage.getBoundingClientRect(), q = node.getBoundingClientRect(), K = SCALE || 1; return { x: (q.left - k.left) / K, y: (q.top - k.top) / K, w: q.width / K, h: q.height / K }; };
const fxTier = (depth) => (depth >= 4 ? '4' : String(depth));
const casc = {
  depth: 0, tierMax: 0, particles: 0, petAnim: null, bubble: null, bubbleT: 0, frame: null,
  begin() { this.depth = 0; this.tierMax = 0; this.petalsDone = false; },
  // ---- v0.7.13：所有特效數值讀 tuning.cascadeFx.values（Sec＝秒、Pt＝pt；數字欄位與文字說明不一致時以數字為準）----
  log(kind, o) { this.anim = this.anim || []; this.anim.push(Object.assign({ kind }, o)); if (this.anim.length > 60) this.anim.shift(); },
  val() { return ((CASCFX() || {}).values) || {}; },
  tier(k) { let t = (this.val().tiers || {})[k] || {}; if (t.useTier) t = (this.val().tiers || {})[String(t.useTier)] || {}; return t; },
  caps() { return Object.assign({}, (CASCFX() || {}).caps || {}, this.val().caps || {}); },
  rm() { return this.val().reduceMotion || {}; },
  rgba(hex, a) { const h = String(hex || '#FFE28C').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; },
  key(k) { return String(k || '').replace(/^uiCopy\./, ''); },   // "uiCopy.cascade.bark2" → "cascade.bark2"
  glowDef(depth) {   // 4 段以上（含 5+）的每一波格子光：用第 3 段的金黃光（tiers.4.glow.useTier／tiers.5+.perWaveGlowUseTier）
    const T = this.val().tiers || {}, k = depth >= 5 ? ((T['5+'] || {}).perWaveGlowUseTier || '4') : String(Math.max(2, depth));
    let g = (T[k] || {}).glow || {}; if (g.useTier) g = (T[String(g.useTier)] || {}).glow || {}; return g;
  },
  particleDef(depth) { return this.tier(fxTier(depth)).particles || {}; },
  wave(depth, cells) {
    this.depth = depth;
    if (depth >= 2) { R.casc.last = depth; }
    if (BOT.on || depth < 2 || !CASCFX() || !V || !V.fx || screen !== 'level') return;
    const rm = reduceMotion(), pd = this.particleDef(depth), rmCfg = this.rm();
    this.glow(cells, this.glowDef(depth), rm);
    if (depth >= 4) this.frameOn(rm);
    // 小吉：第 2 段搖尾、第 3 段跳、第 4 段轉圈＋開心臉；第 5 段以上不重播（tiers.5+.petRepeat＝false）
    const t5 = (this.val().tiers || {})['5+'] || {};
    if (depth <= 4 || t5.petRepeat) this.pet(depth, rm);
    // 粒子／花瓣（減少動態：不放）；花瓣每一步只放一次（tiers.4.particles.oncePerMove）
    if (!rm && pd.kind && pd.count) {   // values.reduceMotion.particles＝false 表示「減少動態時不放」，只在 rm 時生效
      if (pd.kind === 'petal') { if (!(pd.oncePerMove && this.petalsDone)) { this.petalsDone = true; this.petals(pd); } }
      else this.dots(cells, pd);
    }
  },
  glow(cells, g, rm) {
    const ts = V.ts, R_ = this.rm();
    const up = rm ? R_.glowFadeInSec : g.fadeInSec, hold = rm ? R_.glowHoldSec : g.holdSec, down = rm ? R_.glowFadeOutSec : g.fadeOutSec;
    const tot = up + hold + down, c = this.rgba(g.color, g.opacity), outline = g.outlineColor || '#A86B12';
    this.log('glow', { color: g.color, opacity: g.opacity, outline, in: up, hold, out: down, reduce: rm });
    cells.forEach(([r, cc]) => {
      const p = cellCenterStage(r, cc);
      const d = el('div', { cls: 'abs', style: box(p.x - ts / 2 + 4, p.y - ts / 2 + 4, ts - 8, ts - 8, { borderRadius: '18px', boxSizing: 'border-box', border: '4px solid ' + outline, pointerEvents: 'none', boxShadow: `0 0 18px 8px ${c}`, background: c, opacity: 0 }) });
      d.dataset.name = 'casc-glow'; V.fx.appendChild(d);
      const kf = [{ opacity: 0, offset: 0 }, { opacity: 1, offset: up / tot }, { opacity: 1, offset: (up + hold) / tot }, { opacity: 0, offset: 1 }];
      d.animate(kf, { duration: tot * 1000, fill: 'forwards' }).onfinish = () => d.remove();
    });
  },
  frameDef() { return this.tier('4').frameGlow || {}; },
  frameOn(rm) {   // 第 4 段：棋盤外框一圈暖光（frameGlow：色、不透明度、暖褐描邊、淡入；hold＝untilMoveSettled：連鎖沒停就一直亮；整步結束淡出）
    if (this.frame) return;
    const f4 = this.frameDef(), R_ = this.rm(), ro = R_.frameGlowOutlineOpacity;   // v0.7.14：1.0（不透明 #A86B12，無外暈）；直接讀 tuning，不另設預設值
    const pad = L.boardFramePad, col = f4.color || '#FFE28C', op = f4.opacity;
    const f = el('div', { cls: 'abs', style: box(V.bx - pad - 6, V.by - pad - 6, V.bw + pad * 2 + 12, V.bh + pad * 2 + 12, { borderRadius: '36px', boxSizing: 'border-box', border: '5px solid ' + (f4.outlineColor || '#A86B12'), boxShadow: rm ? 'none' : `0 0 0 12px ${this.rgba(col, op)}, 0 0 30px 14px ${this.rgba(col, op * 0.8)}`, borderColor: f4.outlineColor || '#A86B12', pointerEvents: 'none', opacity: 0 }) });
    f.dataset.name = 'casc-frame'; V.fx.appendChild(f); this.frame = f;
    const peak = rm ? ro : 1, dur = rm ? R_.frameGlowFadeInSec : f4.fadeInSec;   // 減少動態：只留外框描邊，不透明度直接讀 tuning values.reduceMotion.frameGlowOutlineOpacity（v0.7.14＝1.0，不透明；無外暈）
    f.animate([{ opacity: 0 }, { opacity: peak }], { duration: dur * 1000, fill: 'forwards' });
    this.log('frameIn', { color: col, glowOpacity: op, outlineOpacity: peak, in: dur, reduce: rm, halo: !rm });
  },
  frameOff() {
    const f = this.frame; if (!f) return; this.frame = null;
    const rm = reduceMotion(), f4 = this.frameDef(), R_ = this.rm(); f.dataset.name = 'casc-frame-out';
    const peak = rm ? R_.frameGlowOutlineOpacity : 1, dur = rm ? R_.frameGlowFadeOutSec : f4.fadeOutSec;
    const cur = parseFloat(getComputedStyle(f).opacity); const from = isFinite(cur) ? Math.min(cur, peak) : peak;   // 從當下的不透明度開始淡出（淡入還沒完就結束時不先跳亮）
    f.getAnimations().forEach((a) => a.cancel()); f.style.opacity = String(from);
    f.animate([{ opacity: from }, { opacity: 0 }], { duration: dur * 1000, fill: 'forwards' }).onfinish = () => f.remove();
    this.log('frameOut', { out: dur, reduce: rm });
  },
  dots(cells, pd) {   // 小光點（圓點，不用星形）從消掉處往上飄；同時最多 particlesOnScreenMax 顆
    const n = Math.min(pd.count, this.caps().particlesOnScreenMax - this.particles), dur = pd.durationSec; if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const [r, c] = cells[i % cells.length], p = cellCenterStage(r, c), x = p.x + (Math.random() - 0.5) * V.ts * 0.6, y = p.y + (Math.random() - 0.5) * V.ts * 0.4;
      const d = el('div', { cls: 'abs', style: box(x - 7, y - 7, 14, 14, { borderRadius: '50%', background: '#FFF3C4', border: '2.5px solid #5A3A12', boxSizing: 'border-box', pointerEvents: 'none' }) });
      d.dataset.name = 'casc-dot'; V.fx.appendChild(d); this.particles++;
      d.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-60 - Math.random() * 40}px)`, opacity: 0 }], { duration: (dur || 0.8) * 1000, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { d.remove(); this.particles--; };
    }
  },
  petals(pd) {   // 淡粉小花瓣從棋盤上緣慢慢落下（不用星形、不用彩帶）
    const n = Math.min(pd.count, this.caps().particlesOnScreenMax - this.particles), dur = pd.durationSec; if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const x = V.bx + Math.random() * V.bw, d = el('div', { cls: 'abs', style: box(x - 9, V.by - 20, 18, 12, { borderRadius: '60% 40% 60% 40%', background: '#F9C6D3', border: '2.5px solid #A85A6A', boxSizing: 'border-box', pointerEvents: 'none', opacity: 0 }) });
      d.dataset.name = 'casc-petal'; V.fx.appendChild(d); this.particles++;
      d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 0, offset: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${(Math.random() - 0.5) * 80}px,${V.bh * 0.7}px) rotate(${180 + Math.random() * 180}deg)`, opacity: 0, offset: 1 }], { duration: dur * 1000, delay: Math.random() * 300, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { d.remove(); this.particles--; };
    }
  },
  pet(depth, rm) {   // 一步只演一個動作：取消上一個、直接換更高段的
    const td = this.tier(fxTier(depth));
    const pact = td.pet || {}, bark = td.bark || {};
    if (V.petStage) V.petStage.casc(depth, pact);   // v0.7.17：依姿勢（趴＝拍尾巴、坐＝起身搖尾巴、站＝hop／spin／wag）；減少動態＝開心臉
    R.casc.petActs = (R.casc.petActs || 0) + 1;
    // 汪汪泡泡（44 pt 以上、小吉頭上；bark.durationSec 顯示秒數；新的取代舊的）
    const txt = U(this.key(bark.key)); if (!txt) return;
    const secs = bark.durationSec;
    this.bubble && this.bubble.remove(); clearTimeout(this.bubbleT);
    const x = V.lx(240), b = el('div', { cls: 'bubble', text: txt, style: box(x, 662, 220, 90, { fontSize: '48px', lineHeight: '60px', textAlign: 'center', whiteSpace: 'nowrap', padding: '0', fontWeight: 'bold', zIndex: 130, pointerEvents: 'none' }) });
    b.dataset.name = 'casc-bubble'; V.fx.appendChild(b); this.bubble = b;
    b.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: rm ? 120 : 180, fill: 'forwards' });
    this.bubbleT = setTimeout(() => { if (this.bubble === b) { b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => b.remove(); this.bubble = null; } }, secs * 1000);
  },
  landed(depth, mv) {   // 落下停住的方塊彈一下（彈跳 pt／秒數讀 tiers.N.tileBounce，上限 caps.tileBounceMaxPt；減少動態：不彈）
    if (BOT.on || depth < 2 || !CASCFX() || reduceMotion()) return;
    const tb = this.tier(fxTier(depth)).tileBounce || {}, amp = Math.min(tb.pt, this.caps().tileBounceMaxPt), dur = tb.durationSec * 1000;
    V.bounce = { set: new Set(mv.map((m) => m.to[0] + ',' + m.to[1])), t0: performance.now(), amp, dur };
    setTimeout(() => { if (V && V.bounce && performance.now() - V.bounce.t0 >= dur) V.bounce = null; }, dur + 40);
  },
  holdMeter(key, before) {   // wf24e：心情條先停在補之前的值，等愛心到了（0.6 秒）再補；時間到了沒補就自己補
    if (!V.fillEls || !V.fillEls[key]) return;
    if (this.hold) clearTimeout(this.hold.t);
    const h = { key, before }; V.meterHold = h;
    h.t = setTimeout(() => { if (V.meterHold === h) { V.meterHold = null; if (screen === 'level') barsSync('casc', [key]); } }, (((this.val().reward || {}).hearts || {}).flySec || 0) * 1000 + 1500);
    this.hold = h;
  },
  releaseMeter() {
    const h = V.meterHold; if (!h) return;
    clearTimeout(h.t); V.meterHold = null; this.hold = null;
    if (screen !== 'level') return;
    barsSync('casc', [h.key]);   // 連續條往右長＋補光（≥5 點）
  },
  settled(maxDepth) {   // onMoveSettled：這一步最高到第幾段；只給一次獎勵（minDepth<=maxDepth 的最後一項）
    const out = { depth: maxDepth, mood: 0, snack: 0, moodBefore: null };
    this.frameOff(); this.petalsDone = false;
    if (maxDepth >= 2) { R.casc.count[Math.min(4, maxDepth)]++; R.casc.moves++; R.casc.hist = R.casc.hist || []; R.casc.hist.push(maxDepth); }
    R.casc.lastSettled = maxDepth;
    const b = CASCB();
    if (!cascBonusOn(R.lv) || maxDepth < 2 || !R.vdef) return out;
    const tier = (b.tiers || []).filter((t) => t.minDepth <= maxDepth).pop(); if (!tier) return out;
    const rf = tier.refill || {};
    Object.keys(rf).forEach((k) => {
      const key = k === 'lowest' ? Object.keys(R.vitals).sort((a, c) => R.vitals[a].v / R.vitals[a].max - R.vitals[c].v / R.vitals[c].max)[0] : k;
      const v = R.vitals[key]; if (!v) return;
      const before = v.v; v.v = Math.min(v.max, v.v + rf[k]);          // 不超過上限、滿了不補、不乘成長倍率
      if (v.v > before) { out.mood += v.v - before; out.vital = key; out.moodBefore = before; R.casc.bonusMood++; R.casc.moodGain = (R.casc.moodGain || 0) + (v.v - before); }
    });
    const bag = tier.bagItems || {}, cap = b.bagItemsPerLevelCap != null ? b.bagItemsPerLevelCap : 99;
    Object.keys(bag).forEach((k) => { const give = Math.max(0, Math.min(bag[k], cap - R.casc.bag)); if (give) { R.casc.bag += give; out.snack += give; R.casc.bonusSnack += give; } });
    if (out.mood) syncMeterGoal(R);
    if (out.mood && CUI.fly && !BOT.on && screen === 'level' && out.moodBefore != null) this.holdMeter(out.vital, out.moodBefore);
    if (out.mood || out.snack) { R.casc.b20Ready = true; if (CUI.fly && !BOT.on && screen === 'level') this.fly(out, reduceMotion()); }
    // B20：補格動畫播完之後才出（愛心飛 0.6 秒＋補格 0.35 秒；沒有愛心飛就只等補格）
    const RW = this.val().reward || {}, flySec = (RW.hearts || {}).flySec;
    this.b20At = performance.now() + ((out.mood && CUI.fly && !BOT.on) ? (flySec + 0.35) * 1000 : 350);
    return out;
  },
  fly(out, rm) {   // 有獎勵時：3 顆小愛心從棋盤飛到心情列 0.6 秒；零食圖飛到小吉腳邊 0.8 秒、停 0.5 秒後淡出。減少動態：在終點淡入
    const from = { x: V.bx + V.bw / 2, y: V.by + V.bh / 2 };
    const RW = this.val().reward || {}, HC = RW.hearts || {}, SC = RW.snack || {};   // 愛心顆數／飛行秒數、零食飛行與停留秒數都讀 cascadeFx.values.reward
    // 時間軸：一般＝飛 ms → 停 hold → 淡出 OUT；減少動態＝在終點淡入 IN（不飛）→ 停 hold → 淡出 OUT（IN／OUT 讀 values.reduceMotion.glowFadeInSec／glowFadeOutSec＝0.2；tuning 沒有另給獎勵淡出秒數，一般動態也用同一個 0.2）
    const IN = (this.rm().glowFadeInSec) * 1000, OUT = (this.rm().glowFadeOutSec) * 1000;
    const place = (node, w, a, b2, ms, hold) => {
      V.fx.appendChild(node); hold = hold || 0;
      const fin = (an) => { an.onfinish = () => node.remove(); };
      if (rm) {
        node.style.left = px(b2.x - w / 2); node.style.top = px(b2.y - w / 2);
        const tot = IN + hold + OUT;
        fin(node.animate([{ opacity: 0 }, { opacity: 1, offset: IN / tot }, { opacity: 1, offset: (IN + hold) / tot }, { opacity: 0 }], { duration: tot, fill: 'forwards' }));
        node.dataset.timeline = JSON.stringify({ rm: true, fadeIn: IN, hold, fadeOut: OUT });
        return;
      }
      node.style.left = px(a.x - w / 2); node.style.top = px(a.y - w / 2);
      const T = `translate(${b2.x - a.x}px,${b2.y - a.y}px)`, tot = ms + hold + OUT;
      fin(node.animate([{ transform: 'translate(0,0)', opacity: 1, easing: 'ease-in-out' }, { transform: T, opacity: 1, offset: ms / tot }, { transform: T, opacity: 1, offset: (ms + hold) / tot }, { transform: T, opacity: 0 }], { duration: tot, fill: 'forwards' }));
      node.dataset.timeline = JSON.stringify({ rm: false, fly: ms, hold, fadeOut: OUT });
    };
    if (out.mood && V.cellEls && V.cellEls[out.vital]) {
      // 終點＝心情列上排右邊的空位（「心情」字右邊，不壓到格子；同 wf24e 左上那顆在心情列上方的愛心）
      const row = V.rowEls && V.rowEls[out.vital], rr0 = row ? rectOnStage(row) : null;
      const cr = rr0 ? { x: rr0.x + rr0.w - 118 - 24, y: rr0.y + 2, w: 48, h: 44 } : null;
      // 3 顆小愛心散開排（wf24e 左上：沿弧線、彼此不重疊），飛的時候保持間距；到心情列後淡出、接著補格
      const OFF = [[-64, 44], [0, -8], [64, -56]];
      if (cr) for (let i = 0; i < HC.count; i++) {
        const o = OFF[i % OFF.length], h = el('img', { src: icon('heart'), style: { position: 'absolute', width: '52px', height: '52px', pointerEvents: 'none', zIndex: 131 } }); h.dataset.name = 'casc-heart';
        const dst = { x: cr.x + (i - (HC.count - 1) / 2) * 56, y: cr.y + cr.h / 2 + (i - (HC.count - 1) / 2) * 8 };   // 3 顆橫排，間距 56（愛心 52 寬，不重疊）
        place(h, 52, { x: from.x + o[0], y: from.y + o[1] }, dst, HC.flySec * 1000, 350);   // 到了停 0.35 秒（＝補格動畫）再淡出
      }
    }
    if (out.mood) { const ms = HC.flySec * 1000; setTimeout(() => this.releaseMeter(), rm ? IN : ms); }   // 愛心到了（減少動態：淡入完成）才補格
    if (out.snack && V.pet) {
      const pr = rectOnStage(V.pet), it = imgEl(itemSrc('snack'), 0, 0, 72, 72, { zIndex: 131 }); it.dataset.name = 'casc-snack'; it.style.pointerEvents = 'none';
      place(it, 72, from, { x: pr.x + pr.w + 30, y: pr.y + pr.h - 36 }, SC.flySec * 1000, SC.holdSec * 1000);   // 小吉腳邊右側（wf24e 右上：零食在小吉右腳旁的地上，不壓到小吉）
    }
  },
  moodPulse() {},   // v0.7.17：不再逐格彈；補光在 barsSync（≥5 點才亮一次）
  tryB20() {   // B20（提醒型 8 秒，一次）：獎勵生效的關、第一次連 3 段以上並補上心情／零食之後；別的字幕還在就等下一步（otherRemind 最低優先）
    if (!CUI.b20 || BOT.on || !R || screen !== 'level' || !R.casc.b20Ready || tipSeen('B20') || !cascBonusOn(R.lv) || R.blockBoard) return;
    if (Caption.node && !Caption.node.classList.contains('hidden')) return;
    const wait = (this.b20At || 0) - performance.now();
    if (wait > 0) { if (!this.b20Timer) this.b20Timer = setTimeout(() => { this.b20Timer = null; this.tryB20(); }, wait + 20); return; }   // 補格動畫還沒播完：等它播完再試
    R.casc.b20Ready = false; markTip('B20'); Caption.show(tipText('B20'), 'remind');
  },
};
async function trySwap(a, b) {
  if (!boardEnabled()) return;
  if (jamBlocked(a, b)) return;
  R.locked = true; clearHint();
  if (V.petStage) V.petStage.onSwap();               // 小吉在 0.3 秒內收回站姿（不擋交換）
  const groups = E.wouldMatch(R.grid, a, b);
  await animSwap(a, b, C.anim.swap);
  if (!groups.length) {
    await animSwap(a, b, C.anim.bounce);            // 彈回，不扣任何東西
    R.locked = false; if (V.petStage) V.petStage.onMoveEnd();
    if (R.tut) return;
    Caption.show(C.text.noMatch, 'line');
    showHintNow(true);                               // S01：立即指出一組可消的
    return;
  }
  R.moves++;
  applyDecay(R);
  renderMeters();
  let wave = 0;
  casc.begin();
  while (true) {
    const gs = E.findMatches(R.grid);
    if (!gs.length) break;
    // 線消：同色連成 ≥ minRun 的那一行／列整條都消（不生成特殊方塊）。多清的格子算一個額外的「組」（與企劃模擬同）
    const sw = R.lineMin ? E.lineSweep(R.grid, R.lineMin, gs) : { cells: [], lines: [] };
    const allGs = sw.cells.length ? gs.concat([{ kind: 'line', maxLen: 0, cells: sw.cells }]) : gs;
    applyClear(R, allGs, wave);
    const cells = []; allGs.forEach((g) => g.cells.forEach((p) => cells.push(p)));
    if (sw.lines.length) R.lineClears = (R.lineClears || 0) + sw.lines.length;   // 線消觸發次數（報表用）
    if (sw.lines.length) V.sweeps = sw.lines.map((l) => Object.assign({ t0: performance.now() }, l));
    casc.wave(wave + 1, cells);                       // 第 wave+1 段：特效／小吉動作／泡泡（不排隊、不擋輸入）
    await animClear(cells);
    V.sweeps = null;
    // 落葉隨方塊一起走；果醬：自己被消掉就擦掉、旁邊被消掉一次 −1 層
    cells.forEach(([r, c]) => { R.leaf[r][c] = 0; });
    const wiped = R.jam.some((row) => row.some((x) => x)) ? E.wipeJam(R.jam, cells) : [];
    if (wiped.length) V.jamFade = wiped.map(([r, c]) => ({ r, c, t0: performance.now() }));
    R.jamWiped = (R.jamWiped || 0) + wiped.length;
    E.clearCells(R.grid, cells);
    // 補進方塊：照權重抽色 → 防連鎖（0.8 機率把會立刻成線的新方塊改色）→ 才開始落下動畫
    const swt = spawnWeights(R);
    const mv = E.collapse(R.grid, () => R.spawnRnd.weighted(R.colors, swt));
    E.moveLeaf(R.leaf, mv);
    const wmap = {}; R.colors.forEach((ch, i) => (wmap[ch] = swt[i]));
    // 防連鎖 0.8（refillNoMatchChance）不動；refillNoMatchChanceInChain＝null 時不啟用（已清完第 2 段之後的補子才會改用它）
    const cc = R.lv.cascade || {}, chance = wave >= 1 && cc.refillNoMatchChanceInChain != null ? cc.refillNoMatchChanceInChain : cc.refillNoMatchChance;
    if (R.casc.dampLog.length < 40) R.casc.dampLog.push(chance);
    const chg = E.dampenSpawns(R.grid, mv.filter((m) => m.spawned).map((m) => m.to), R.spawnRnd, chance, wmap);
    if (chg) mv.forEach((m) => { if (m.spawned) m.kind = R.grid[m.to[0]][m.to[1]]; });
    R.dampened = (R.dampened || 0) + chg;
    renderLeft();
    if (R.stationJustReached) { flashPet('excited', 1000); R.stationJustReached = 0; }
    await animFall(mv);
    casc.landed(wave + 1, mv);                        // 落下停住的方塊彈一下（第 2 段起）
    wave++;
  }
  const settled = casc.settled(wave);                 // 一步只看最高段、只給一次獎勵（方案 C＝關掉就回 null）
  renderLeft();
  if (settled && settled.mood && !V.meterHold) casc.moodPulse();   // 愛心在飛時不先彈：補格動畫在愛心到了之後（releaseMeter）
  tutEvent('cleared');
  // 先判目標、再判狀態（同一步達標又歸零＝過關）
  if (goalDone(R)) { barsSync('instant'); R.locked = false; levelComplete(); return; }
  const cause = R.vdef ? tiredCause(R) : null;
  if (cause) { barsSync('instant'); R.locked = false; startTired(cause); return; }   // 條在停下的那一刻才畫成全空
  if (R.lateScript && R.vitals.stamina && R.vitals.stamina.v <= R.vitals.stamina.max * 3 / 5 + 1e-9) {   // V05 觸發
    const list = R.lateScript; R.lateScript = null; R.blockBoard = true; const lvId = R.lv.id;
    setTimeout(() => runScript(list, () => { S.tutorialDone[lvId] = true; save(); if (R && R.lv.id === lvId) { R.blockBoard = false; lastActivity = performance.now(); } }), 400);
  } else if (!usedUpNotice() && !levelTips('firstMove') && !(R.toyCount > 0 && levelTips('toyClear'))) vitalReminders();
  barsSync('move');                                    // v0.7.17：一步結算完才補間（含自動點心、平安鈴）；補完評估小吉狀態
  casc.tryB20();                                       // 提醒型 B20：最低優先（otherRemind），別的字幕在就等下一步
  if (!E.findMoves(R.grid, R.jam).length) await doShuffle();
  S.resume = { id: R.lv.id, snap: snapshot(R) }; save();   // 每一步自動存檔
  R.locked = false; lastActivity = performance.now();
  if (V.petStage) V.petStage.onMoveEnd();
}
// 狀態提醒與自動給點心（v0.7）：條 ≤ warnAt 時，依 supplies.autoUse.order 用第一個還有的；同一步兩條都低先體力、一步只補一次
// 字幕全讀 uiCopy.vital：lowLine（剩 2 格）、lastLine（剩 1 格）、autoUse、noSupply
// usedUp 只給一次性觸發的兩樣（shop.preLevel.usedUpAppliesTo＝小水壺、平安鈴）：小水壺＝前 N 步免扣結束那一步；平安鈴＝撐過一次（tiredCause 裡）
function usedUpItem(id) { return (D.tuning.shop.preLevel.usedUpAppliesTo || []).includes(id); }
function usedUpNotice() {
  if (!R.freeMoves || R.moves !== R.freeMoves) return false;
  const id = R.items.find((x) => (D.tuning.shop.preLevel.items[x].effect || {}).freeMoves);
  if (!id || !usedUpItem(id)) return false;
  Caption.show(U('shop.preLevel.usedUp', { item: U('shop.items.' + id + '.name') }), 'remind');
  return true;
}
function vitalReminders() {
  for (const k of ['stamina', 'mood']) {
    const it = R.vitals[k]; if (!it) continue;
    const A = D.tuning.bars.assist, pct = pctOf(it), clamp = it.floor != null && it.floor > (it.failAt || 0);   // 夾住的條（L3–L5 保底）不出 lowLine／lastLine
    const low1 = R.autoSnack ? it.v <= it.warnAt : (!clamp && pct <= A.lastLineBelowPct + 1e-9);
    if (low1 && !R.warned[k + '1']) {
      R.warned[k + '1'] = true;
      const order = R.lv.supplies ? R.lv.supplies.autoUse.order[k] : [];
      if (R.autoSnack) {
        const s = order.find((x) => R.carry[x] > 0);
        if (s) {
          useSupply(R, s); flashPet(s === 'toy' ? 'toy' : 'eat', 1500); renderLeft(); barsSync('snack');
          Caption.show(U('vital.autoUse.' + k, { item: itemName(s) }), 'remind');
          R.warned[k + '1'] = false;   // 補回來之後，下次再低還會再照顧
          return;
        }
        Caption.show(U('vital.noSupply'), 'remind');
        return;
      }
      Caption.show(U('vital.lastLine.' + k), 'remind');
      if (V.snackBtn && R.carry.snack + R.carry.feed + R.carry.toy > 0 && !R.warned.snackFinger) {
        R.warned.snackFinger = true;
        const f = makeFinger(V.fx, L.snackBtn.x + 220, L.snackBtn.y + 60); setTimeout(() => f.remove(), 4000);
      }
      return;
    }
    if (!clamp && pct <= A.lowLineBelowPct + 1e-9 && pct > A.lastLineBelowPct + 1e-9 && !R.warned[k + '2']) { R.warned[k + '2'] = true; Caption.show(U('vital.lowLine.' + k), 'remind'); return; }
  }
}
function shuffleLeaf() {   // 洗牌後落葉的數量不變，換到新的位置
  const n = R.leaf.reduce((a, r) => a + r.reduce((b, x) => b + x, 0), 0); if (!n) return;
  R.leaf = E.zeros(R.rows, R.cols); E.pickCells(R.rows, R.cols, n, R.rnd).forEach(([r, c]) => { R.leaf[r][c] = 1; });
}
async function doShuffle() {
  Caption.show(C.text.shuffle, 'remind');
  V.shake = performance.now();
  await wait(sec(C.anim.shuffleShake));
  await tween(sec(0.2), (p) => V.tiles.forEach((row) => row.forEach((t) => t && (t.a = 1 - p))));
  R.grid = E.shuffle(R.grid, R.rnd, C.board.minMovesAfterShuffle, R.jam);   // 落葉跟方塊走、洗牌時一起打散
  shuffleLeaf();
  buildTiles(); V.tiles.forEach((row) => row.forEach((t) => (t.a = 0)));
  await tween(sec(0.3), (p) => V.tiles.forEach((row) => row.forEach((t) => (t.a = p))));
}

// ---------------- 閒置提示（兩階段＋兜底） ----------------
function hintTimes() { return { outline: R.lv.hints.outlineSec, finger: R.lv.hints.fingerSec }; }
function clearHint() {
  if (!R) return;
  if (R.hint) { (R.hint.els || []).forEach((e) => e.remove()); if (R.hint.stage >= 2 && Caption.kind === 'hint') Caption.hide(); }
  R.hint = { stage: 0 };
}
function showHintNow(forced) {
  const mv = bestHint(R);
  if (!mv) return;
  if (R.hint) (R.hint.els || []).forEach((e) => e.remove());
  R.hint = { stage: 2, move: mv, since: performance.now(), forced: true, els: [] };
  drawHintStage2(false);
}
function drawHintStage2(big) {
  const mv = R.hint.move;
  (R.hint.els || []).forEach((e) => e.remove());
  const a = cellCenterStage(mv.a[0], mv.a[1]), b = cellCenterStage(mv.b[0], mv.b[1]);
  R.hint.els = [makeArrow(V.fx, a, b, V.ts), makeFinger(V.fx, a.x, a.y, { to: b, big })];
  if (Caption.kind !== 'info') { Caption.show(big ? C.text.hint3 : C.text.hint2, 'line'); Caption.kind = 'hint'; }
}
function tickHint() {
  if (!R || R.phase !== 'play' || R.locked || R.blockBoard || V.popupOpen || R.tut) return;
  const t = hintTimes(), idle = (performance.now() - lastActivity) / 1000;
  if (!R.hint) R.hint = { stage: 0 };
  const auto = S.settings.autoHint;
  if (R.hint.forced) {
    if (R.hint.stage === 2 && (performance.now() - R.hint.since) / 1000 > C.hints.stage3After) { R.hint.stage = 3; drawHintStage2(true); }
    return;
  }
  if (!auto) return;
  if (R.hint.stage === 0 && idle >= t.outline) { const mv = bestHint(R); if (mv) R.hint = { stage: 1, move: mv, els: [] }; }
  if (R.hint.stage === 1 && idle >= t.finger) { R.hint.stage = 2; R.hint.since = performance.now(); drawHintStage2(false); }
  if (R.hint.stage === 2 && idle >= t.finger + C.hints.stage3After) { R.hint.stage = 3; drawHintStage2(true); }
}
function hintButton() {
  if (R.phase !== 'play' || R.locked || R.blockBoard) return;
  if (!E.findMoves(R.grid, R.jam).length) { doShuffle().then(() => showHintNow(true)); return; }
  showHintNow(true);
}

// ---------------- 新手引導（UIUX 7、企劃 11.3） ----------------
function setMask(holes) {
  V.maskLayer.innerHTML = ''; V.maskHoleEls = [];
  if (!holes || !holes.length) return;
  let d = 'M0 0H1366V1024H0Z';
  holes.forEach((h) => { const r = 20; d += `M${h.x + r} ${h.y}H${h.x + h.w - r}A${r} ${r} 0 0 1 ${h.x + h.w} ${h.y + r}V${h.y + h.h - r}A${r} ${r} 0 0 1 ${h.x + h.w - r} ${h.y + h.h}H${h.x + r}A${r} ${r} 0 0 1 ${h.x} ${h.y + h.h - r}V${h.y + r}A${r} ${r} 0 0 1 ${h.x + r} ${h.y}Z`; });
  V.maskLayer.appendChild(el('div', { cls: 'layer fade-in', html: `<svg width="1366" height="1024" viewBox="0 0 1366 1024"><path d="${d}" fill="rgba(42,33,24,.62)" fill-rule="evenodd"/></svg>` }));
  holes.forEach((h) => {
    const o = el('div', { cls: 'abs', style: box(h.x - 8, h.y - 8, h.w + 16, h.h + 16, { border: '6px solid #1F3FA8', outline: '10px solid #fff', borderRadius: '26px' }) });
    V.maskLayer.appendChild(o); V.maskHoleEls.push(o);
  });
}
const cellHole = ([r, c]) => ({ x: V.bx + c * V.ts, y: V.by + r * V.ts, w: V.ts, h: V.ts });
function tileHoles(pred) { const out = []; R.grid.forEach((row, r) => row.forEach((ch, c) => { if (pred(ch)) out.push(cellHole([r, c])); })); return out; }
function meterHole(k) { const row = C.vitals.order.indexOf(k), P = C.vitals.rowPitch; return { x: L.meters.x + 8, y: L.meters.y + 8 + row * P, w: 424, h: 112 }; }

const TUT = new Proxy({}, { get: (_, k) => U('tutorial.' + String(k)) });   // 教學字幕全讀 uiCopy.tutorial
function beginPlay() {
  R.phase = 'play'; lastActivity = performance.now();
  let script = ((R.lv.guidance && R.lv.guidance.script) || []).slice();
  // V05／V05b／V05c 不在開場播：L5 體力第一次降到 3 格以下（≤ 上限×3/5）才觸發（UIUX v0.8；L6–L10 沒有教學彈窗）
  const late = script.filter((id) => /^V05/.test(id)); script = script.filter((id) => !/^V05/.test(id));
  // v0.7.7：U*／B* 逐步開放教學恢復播放，改由 levelTips() 依 tutorialsSeen 與時機（tutorial.when）播：S2／S2b 的在目標頁播，開局的在這裡播
  script = script.filter((id) => !/^[UB]\d/.test(id));
  if (late.length && !S.tutorialDone[R.lv.id]) R.lateScript = late;
  if (S.tutorialDone[R.lv.id] || !script.length) { Caption.hide(); setTimeout(startTips, 50); return; }   // 晚一拍：蓋過進關的 broughtOne（開放教學優先，一次一件事）
  R.blockBoard = true;
  setTimeout(() => runScript(script, () => { S.tutorialDone[R.lv.id] = true; save(); R.blockBoard = false; lastActivity = performance.now(); startTips(); }), C.captions.gapBeforeTutorialSec * 1000);
}
// 進關後第一個字幕位置：有開放教學（①）就播教學；沒有才播 S2 讓出來的送禮／練習提醒（③④）
function startTips() {
  if (levelTips('start')) return true;
  const notes = giftNotes.start.splice(0);
  if (notes.length && R && screen === 'level') { const lvId = R.lv.id; captionSeq(notes.map((t) => ({ text: t, kind: 'remind' })), () => screen === 'level' && R && R.lv.id === lvId); return true; }
  return false;
}
// 關內的開放教學（開局／第 1 步後／第一次消玩具／平安鈴觸發）：關前道具的教學要「這次有帶」才播；播了就記 tutorialsSeen；回傳有沒有播
function levelTips(phase) {
  if (BOT.on || !R || screen !== 'level') return false;
  const tips = tipsFor(phase, { levelId: R.lv.id }).filter((t) => !t.f || t.f.kind !== 'preLevelItem' || (R.items || []).includes(t.f.item));
  if (!tips.length) return false;
  const lvId = R.lv.id;
  // 盤面新元素（B11／B26，tuning.unlock.boardElements）：UIUX v0.9 wf22a／wf22b＝資訊型＋藍框（7×7 圈整個盤框；第 5 色把新顏色的方塊全部圈起來）
  const be = (UNL().boardElements || []).filter((b) => b.level === lvId && b.tutorial);
  const boardTip = tips.find((t) => be.some((b) => tipId(b.tutorial) === t.id));
  if (boardTip && phase === 'start') {
    const rest = tips.filter((t) => t !== boardTip);
    const kind = be.find((b) => tipId(b.tutorial) === boardTip.id).id;
    const prevLv = LEVELS[LEVELS.findIndex((l) => l.id === lvId) - 1];
    const prevColors = prevLv ? ((prevLv.board && prevLv.board.colors) || '') : '';
    const fresh = R.colors.filter((ch) => !String(prevColors).includes(ch));
    markTip(boardTip.id);
    let holes = [], style = 'blue';
    if (kind === 'board7x7') holes = [{ x: V.bx - 14, y: V.by - 14, w: V.bw + 28, h: V.bh + 28 }];           // wf22a：整個盤框
    else if (kind === 'color5') holes = tileHoles((ch) => fresh.includes(ch));                               // wf22b：第 5 色全部圈
    else if (kind === 'jam') { holes = []; R.jam.forEach((row, r) => row.forEach((x, c) => { if (x) holes.push(cellHole([r, c])); })); style = 'jam'; }   // wf23c：六格各圈（白 16＋藍 9）
    else if (kind === 'lineClear') {                                                                          // wf23b：示範一排的亮帶＋弧形藍箭頭（不改盤面、不生成方塊）
      V.lineDemo = { dir: 'row', index: Math.floor(R.rows / 2) };
    }
    // nuisance（wf23a）：不圈、不加框，只有字條
    R.blockBoard = true;
    boardInfo(tipText(boardTip.id), holes, () => { V.lineDemo = null; R.blockBoard = false; if (rest.length) captionSeq(rest.map((t) => ({ text: tipText(t.id), kind: tipKind(t.id) === 'action' ? 'remind' : tipKind(t.id), mark: t.id, before: () => tipVisual(t) })), () => screen === 'level' && R && R.lv.id === lvId); }, style);
    return true;
  }
  captionSeq(tips.map((t) => ({ text: tipText(t.id), kind: tipKind(t.id) === 'action' ? 'remind' : tipKind(t.id), mark: t.id, before: () => tipVisual(t) })), () => screen === 'level' && R && R.lv.id === lvId);
  return true;
}
// 關內教學的畫面記號：便當＝第 6 格藍框（wf03d）；長久好物（睡墊／鈴鐺球／項圈）＝條變長的動畫（wf19a）
function tipVisual(t) {
  if (!R || !R.vitals || !t.f) return;
  if (t.f.kind === 'preLevelItem') {
    const eff = (D.tuning.shop.preLevel.items[t.f.item] || {}).effect || {};
    if (eff.staminaMaxThisLevel && R.vitals.stamina && (R.vitals.stamina.bonusMax || 0) > 0) {
      V.barMark = { stamina: { type: 'tail' } }; applyBarMark('stamina');
      const tm = setTimeout(clearBarMark, remindSec() * 1000); screenCleanup.push(() => clearTimeout(tm));
    }
  } else if (t.f.kind === 'growthItem') {
    const src = ((D.tuning.growth || {}).sources || {})[t.f.item] || {};
    const ks = [], B0 = {};
    ['stamina', 'mood'].forEach((k) => { if (src[k + 'Max'] && R.vitals[k]) { ks.push(k); B0[k] = R.vitals[k].growthMax - src[k + 'Max']; } });
    if (ks.length) growBars(ks, B0);
  }
}
function infoStep(text, holes, after, fingerAt) {
  setMask(holes);
  uiGate = (b) => false;                       // 暗幕時只有「知道了」和回家可按
  let f = fingerAt ? makeFinger(V.fx, fingerAt.x, fingerAt.y) : null;
  let f2 = null;
  const t = setTimeout(() => { if (Caption.okBtn) { const r = Caption.okBtn; f2 = makeFinger(V.fx, 488 + 830 - 140, 892 + 70); } }, C.captions.infoFingerAfterSec * 1000);
  Caption.show(text, 'info', () => { clearTimeout(t); f && f.remove(); f2 && f2.remove(); setMask(null); uiGate = null; V.frameGlow = false; setTimeout(after, C.captions.gapBeforeTutorialSec * 1000); });
}
// 盤面新元素提示（B11／B26，wf22a／wf22b）：不加暗幕，只畫藍框（6 pt、圓角 14）＋資訊型字條「知道了」
function boardInfo(text, holes, after, style) {
  uiGate = (b) => false;
  // style 'jam'（wf23c）：白 16 pt＋藍 9 pt 雙框；其餘：藍 6 pt
  const frames = holes.map((h) => { const d = el('div', { cls: 'abs', style: box(h.x, h.y, h.w, h.h, style === 'jam' ? { border: '9px solid #1F3FA8', borderRadius: '16px', boxSizing: 'border-box', boxShadow: '0 0 0 8px #fff, inset 0 0 0 0 #fff', pointerEvents: 'none' } : { border: '6px solid #1F4FB4', borderRadius: '14px', boxSizing: 'border-box', pointerEvents: 'none' }) }); d.dataset.name = 'board-hint-frame'; V.fx.appendChild(d); return d; });
  let f2 = null;
  const t = setTimeout(() => { if (Caption.okBtn) f2 = makeFinger(V.fx, 488 + 830 - 140, 892 + 70); }, C.captions.infoFingerAfterSec * 1000);
  Caption.show(text, 'info', () => { clearTimeout(t); f2 && f2.remove(); frames.forEach((d) => d.remove()); uiGate = null; after(); });
}
function runScript(list, done) {
  if (!list.length) { done(); return; }
  const id = list.shift(), next = () => runScript(list, done), G = TUT;
  if (id === 'T01a') { R.blockBoard = false; tutorialFirstMove(list, done); return; }
  if (id === 'T01b' || id === 'T01c' || id === 'T01d') { next(); return; }  // 由 T01a 流程處理
  if (id === 'T02') {
    const holes = tileHoles((ch) => tileInfo(ch).kind === 'snack');
    const h = holes[0]; infoStep(G.T02, holes, next, h && { x: h.x + h.w / 2, y: h.y + h.h / 2 }); return;
  }
  if (id === 'T03a') { V.frameGlow = true; infoStep(G.T03a, [{ x: V.bx - 14, y: V.by - 14, w: V.bw + 28, h: V.bh + 28 }], next); return; }
  if (id === 'T03b') { const holes = tileHoles((ch) => C.tiles[ch].tile === 'bone_heart_plush'); const h = holes[0]; infoStep(G.T03b, holes, next, h && { x: h.x + h.w / 2, y: h.y + h.h / 2 }); return; }
  // v0.7 教學字幕讀 uiCopy.tutorial：V03 心情、V04 體力、V05 點心鈕、V05b 零食都能補、V05c 兩條都別掉到底（L6 進關時補一句，因為 L6 起會停）
  if (id === 'V03') { infoStep(U('tutorial.V03'), [meterHole('mood')], next); return; }
  if (id === 'V04') { infoStep(U('tutorial.V04'), [meterHole('stamina')], next); return; }
  if (id === 'V05') {                          // 動作型：暗幕只留「點心」鈕，玩家按了才換下一句（V05b 等點心窗關掉之後）
    if (!V.snackBtn || R.carry.snack + R.carry.feed + R.carry.toy <= 0) { list.length = 0; done(); return; }
    setMask([{ x: L.snackBtn.x, y: L.snackBtn.y, w: L.snackBtn.w, h: L.snackBtn.h }]);
    uiGate = (b) => b.dataset.name === 'snack';
    const f = makeFinger(V.fx, L.snackBtn.x + L.snackBtn.w / 2, L.snackBtn.y + 24);
    Caption.show(U('tutorial.V05'), 'action');
    R.onSnackTap = () => {
      f.remove(); setMask(null); uiGate = null; Caption.hide();
      const t = setInterval(() => { if (!V.popupOpen) { clearInterval(t); setTimeout(next, 400); } }, 300);
      setTimeout(() => { if (!V.popupOpen) { clearInterval(t); next(); } }, 120);   // 點心窗沒開成也繼續
    };
    return;
  }
  if (id === 'V05b') { infoStep(U('tutorial.V05b'), [meterHole('mood'), meterHole('stamina')], next); return; }
  if (id === 'V05c') { Caption.show(U('tutorial.V05c'), 'remind'); next(); return; }   // 提醒型：不暗幕、不要鈕、8 秒淡出
  if (G[id]) { infoStep(G[id], [], next); return; }
  next();
}
// 第 1 關：強制第一步 T01a → T01b → T01c → T01d
function tutorialFirstMove(rest, done) {
  const fm = R.lv.guidance.forcedFirstMove, G = TUT;
  const A = fm.from, B = fm.to;
  let fingerEl = null, arrowEl = null;
  const clean = () => { fingerEl && fingerEl.remove(); arrowEl && arrowEl.remove(); fingerEl = arrowEl = null; };
  const stepA = () => {
    clean(); R.tut = { step: 'a', allowed: [A], miss: 0 }; setMask([cellHole(A)]);
    uiGate = () => false;
    const p = cellCenterStage(A[0], A[1]); fingerEl = makeFinger(V.fx, p.x, p.y);
    Caption.show(G.T01a, 'action');
  };
  const stepB = () => {
    clean(); R.tut = { step: 'b', allowed: [A, B], miss: 0 }; setMask([cellHole(A), cellHole(B)]);
    const a = cellCenterStage(A[0], A[1]), b = cellCenterStage(B[0], B[1]);
    arrowEl = makeArrow(V.fx, a, b, V.ts); fingerEl = makeFinger(V.fx, b.x, b.y);
    Caption.show(G.T01b, 'action');
  };
  R.tutHandler = (ev, cell) => {
    if (ev === 'select' && R.tut && R.tut.step === 'a') stepB();
    else if (ev === 'deselect' && R.tut && R.tut.step === 'b') stepA();
    else if (ev === 'cleared' && R.tut) {
      clean(); setMask(null); R.tut = null; uiGate = null; R.blockBoard = true;
      Caption.show(G.T01c, 'info', () => {
        R.blockBoard = false; Caption.show(G.T01d, 'action'); R.t01d = true; lastActivity = performance.now();
        R.tutHandler = (ev2) => { if (ev2 === 'cleared' && R.t01d) { R.t01d = false; if (Caption.kind === 'action') Caption.hide(); R.tutHandler = null; } };
        runScript(rest, done);
      });
    }
  };
  stepA();
}
function tutEvent(ev, cell) { if (R && R.tutHandler) R.tutHandler(ev, cell); }

// ---------------- S2 目標說明彈窗 ----------------
// ---- 關前道具（v0.7.1，庫存制）：在小店買下 → 放進背包（S.inventory：道具 id → 持有數）→ S2 目標頁只多一顆次要鈕「帶什麼出門？」
//  → S2b 第二頁挑（不顯示價格、不付款）→ 按「好，開始」進關時，這次帶的每樣從背包 −1（帶進去就算用掉，過關也消耗）。
//  S2 直接按「好，開始」＝不帶、不扣背包。每關最多帶 maxPerLevel 樣。 ----
const PRE = () => D.tuning.shop.preLevel;
const preIds = () => Object.keys(PRE().items);
const preName = (id) => U('shop.items.' + id + '.name');
const preDescVars = (id) => { const e = PRE().items[id].effect, k = Object.keys(e)[0], v = e[k]; return { n: /Multiplier|Bias|reviveOnceTo/.test(k) ? '' : v }; };
const preDesc = (id) => U('shop.items.' + id + '.desc', preDescVars(id));
const invMax = () => D.tuning.shop.inventory.maxPerKind;
// 背包數量徽章（UIUX §14B.7）：貼在圖示右下；樣式讀 tuning.ui.heldCountStyle（short＝×{n}、long＝有 {n} 個；?held=long 可試）
const heldStyle = () => Q.get('held') || ((D.tuning.ui && D.tuning.ui.heldCountStyle) || 'short');
function heldBadge(n, x, y, o) {
  o = o || {}; const long = heldStyle() === 'long';
  const w = (o.w || 84) * (long ? 1.45 : 1), h = o.h || 44;
  const b = el('div', { cls: 'abs held-badge', text: U(long ? 'labels.heldCountLong' : 'labels.heldCount', { n }), style: box(x, y, w, h, { background: o.bg || '#5A3A1E', color: '#fff', border: '3px solid #fff', borderRadius: (o.r != null ? o.r : h / 2) + 'px', fontWeight: 'bold', fontSize: (o.font || 32) + 'px', lineHeight: (h - 6) + 'px', textAlign: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box', zIndex: 5 }) });
  b.dataset.count = n;
  return b;
}
function pagerArrow(parent, dir, x, y, name, onTap) {
  const svg = '<svg width="72" height="120" viewBox="0 0 72 120"><path d="' + (dir < 0 ? 'M58 10 L14 60 L58 110' : 'M14 10 L58 60 L14 110') + '" fill="none" stroke="#2A2118" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const b = button('', { x, y, w: 140, h: 280, name, onTap });
  b.appendChild(el('div', { html: svg, style: { pointerEvents: 'none', display: 'flex' } }));
  parent.appendChild(b);
  parent.appendChild(textEl(dir < 0 ? C.text.pagePrev : C.text.pageNext, x, y + 290, 140, 28, { color: '#5A4C3C' }));
}
function introPopup(onStart, opt) {
  opt = opt || {};
  R.phase = 'intro';
  V.popupOpen = true;
  // v0.7.7：「帶什麼出門？」要這關有 shop.preLevel 且至少開放了一樣關前道具（未開放完全不顯示）
  const shopLevel = !!(R.lv.shop && R.lv.shop.preLevel) && !opt.reopen && unlockedPreItems().length > 0;
  const pop = el('div', { cls: 'layer fade-in', style: { pointerEvents: 'auto' } });
  pop.appendChild(el('div', { cls: 'dim' }));
  const p = el('div', { cls: 'popup', style: box(183, 116, 1000, 880) }); pop.appendChild(p);
  p.appendChild(textEl(levelTitle(R.lv), 0, 12, 988, 44));
  const bub = el('div', { cls: 'bubble', style: box(54, 68, 880, 140, { fontSize: '68px' }), text: U(R.lv.blurb) }); p.appendChild(bub);
  bub.appendChild(el('div', { cls: 'abs', style: { left: '90px', bottom: '-34px', width: '0', height: '0', borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '34px solid #2A2118' } }));
  const g0 = R.goals[0];
  // 圖解（散步：4 個站牌；心情：5 顆愛心；陪玩：5 個球圈；其他：目標方塊 ×N）
  const art = el('div', { cls: 'abs', style: box(230, 262, 528, 116) }); p.appendChild(art);
  if (g0.type === 'walk') {
    const st = R.lv.walk.stations, gap = 528 / st.length;
    st.forEach((k, i) => {
      const cx = gap * i + gap / 2;
      if (i > 0) art.appendChild(el('div', { cls: 'abs', style: box(cx - gap + 28, 32, gap - 56, 0, { borderTop: '6px dashed #2A2118' }) }));
      art.appendChild(el('div', { cls: 'abs', style: box(cx - 28, 4, 56, 56, { borderRadius: '50%', border: '5px solid #2A2118', background: '#fff' }) }));
      art.appendChild(textEl(U(k), cx - 66, 68, 132, 32));
    });
  } else if (g0.type === 'reachMeter') {
    for (let i = 0; i < 5; i++) art.appendChild(imgEl(icon(i === 0 ? 'heart' : 'heartEmpty'), 24 + i * 100, 8, 84, 84));
  } else if (g0.type === 'clearGroups' || g0.type === 'playRounds') {
    const n = g0.type === 'playRounds' ? Math.min(g0.count, 5) : Math.min(g0.count, 9), sz = g0.type === 'playRounds' ? 76 : 48, gp = g0.type === 'playRounds' ? 100 : 56, x0 = (528 - (n - 1) * gp - sz) / 2;
    for (let i = 0; i < n; i++) art.appendChild(el('div', { cls: 'abs', style: box(x0 + i * gp, 16, sz, sz, { borderRadius: '50%', border: '5px solid #2A2118', background: '#EAF4FB' }) }));
  } else {
    R.goals.forEach((g, i) => {
      const ch = R.colors.find((c) => filterMatch(g.filter || { kind: 'toy' }, c));
      const ox = R.goals.length > 1 ? 40 + i * 260 : 140;
      art.appendChild(imgEl(tileSrc(ch), ox, 4, 100, 100));
      art.appendChild(textEl('×' + goalTarget(g), ox + 112, 28, 110, 48, { textAlign: 'left' }));
    });
  }
  p.appendChild(textEl(U('labels.todayTask'), 0, 384, 988, 34, { color: '#5A4C3C' }));
  p.appendChild(el('div', { cls: 'abs', text: goalsLine(R.goals).replace('：', '\n'), style: box(0, 424, 988, 104, { fontSize: '44px', textAlign: 'center', lineHeight: '52px', whiteSpace: 'pre-line' }) }));
  p.appendChild(petEl('happy', 30, 392, 176));
  p.appendChild(mamaEl('idle', 800, 380, 190));
  const finish = () => { pop.remove(); V.popupOpen = false; V.preFinger = null; onStart(); };
  p.appendChild(button(U('startButton'), { kind: 'primary', x: 200, y: 712, w: 600, h: 128, font: 56, name: 'start-level', onTap: () => finish() }));
  let openBtn = null;
  if (shopLevel) {
    // 提示一行：停關後再來且上次帶過東西＝keepNote（v0.7.7：第一次的 P06 提示改由 U06a 等開放教學字幕＋手指）
    const hintText = S.keepNoteFor === R.lv.id ? U('shop.preLevel.keepNote') : '';
    S.keepNoteFor = ''; save();
    openBtn = button(U('shop.preLevel.title'), { x: 200, y: 584, w: 600, h: 96, font: 40, icon: icon('bag') || icon('snack'), iconSize: 56, name: 'pre-open', onTap: () => { if (V.preFinger) { V.preFinger.remove(); V.preFinger = null; } s2Cap.hide(); preSelect(pop, p, onStart); } });
    p.appendChild(openBtn);
    if (hintText) p.appendChild(el('div', { cls: 'abs', text: hintText, style: box(0, 540, 988, 40, { fontSize: '32px', textAlign: 'center', color: '#5A4C3C' }), id: 'pre-hint' }));
  }
  // S2 頂端字幕（不是彈窗）：延後的禮物 → 跳過劇情的送禮 → 練習補送 → 練習提醒 → 開放教學（action：手指在「帶什麼出門？」旁）
  // UIUX v0.9 wf02d：提醒型（送你一份…、練習提醒）＝頂端字條 488,22,830×90（44 pt，8 秒，不是彈窗）；
  // wf02c：動作型（U06a 等）＝S2 內的動作字條 383,628,600×64（40 pt）＋手指 (990,748) 指「帶什麼出門？」
  const capEl = el('div', { cls: 'caption hidden', id: 's2-caption', style: { top: '22px', left: '488px', height: '90px', zIndex: 3 } });
  pop.appendChild(capEl);
  const actEl = el('div', { cls: 'abs hidden hint-plain', id: 's2-action', style: box(383 - 189, 628 - 122, 600, 64, { background: '#fff', border: '4px solid #2A2118', borderRadius: '18px', fontSize: '40px', fontWeight: 'bold', textAlign: 'center', lineHeight: '56px', whiteSpace: 'nowrap', boxSizing: 'border-box' }) });
  actEl.style.display = 'none'; p.appendChild(actEl);
  const s2Cap = { kind: null, timer: null,
    show(text, kind) {
      clearTimeout(this.timer); this.kind = kind;
      if (kind === 'action') { capEl.classList.add('hidden'); actEl.textContent = text; actEl.style.display = 'block'; return; }
      capEl.innerHTML = ''; capEl.appendChild(el('div', { cls: 'txt', text })); capEl.classList.remove('hidden');
      if (kind === 'remind') this.timer = setTimeout(() => capEl.classList.add('hidden'), remindSec() * 1000); },
    hide() { clearTimeout(this.timer); capEl.classList.add('hidden'); actEl.style.display = 'none'; this.kind = null; } };
  V.s2Cap = s2Cap;
  if (!opt.reopen) {
    const seq = [], notes = [];   // notes＝送禮（③）、練習提醒（④）：同一畫面若有開放教學（①）就讓出，排到進關後第一個字幕位置
    deliverPending().forEach((id) => notes.push(giftCaptionText(id)));
    giftNotes.s2.splice(0).forEach((id) => notes.push(giftCaptionText(id)));
    const tu = practiceTopUp(R.lv); if (tu) notes.push(U((UNL().practiceTopUp || {}).copy || 'tutorial.giftCaption', { item: giftName(tu) }));
    let s2tips = [];
    if (shopLevel) {
      s2tips = tipsFor('s2', { levelId: R.lv.id });
      const pr = practiceRemind(R.lv); if (pr) notes.push(pr);
    }
    if (s2tips.length) giftNotes.start.push(...notes); else notes.forEach((t) => seq.push({ text: t, kind: 'remind' }));
    s2tips.forEach((t) => seq.push({ text: tipText(t.id), kind: tipKind(t.id), mark: t.id,
      before: () => { if (tipKind(t.id) === 'action' && !V.preFinger && pop.isConnected) V.preFinger = makeFinger(p, 990 - 189, 748 - 122); } }));
    setTimeout(() => captionSeq(seq, () => pop.isConnected && p.style.display !== 'none', s2Cap), 0);   // pop 掛上之後才開始
  }
  V.popLayer.appendChild(pop);
}
// S2b 帶什麼出門？（第二頁，整頁）：只列背包裡有的；點整張卡切換；最多 3 樣；沒有價格、沒有付款
function preSelect(pop, s2, onStart) {
  s2.style.display = 'none';
  const lay = el('div', { cls: 'layer', style: { pointerEvents: 'auto', zIndex: 30 } }); pop.appendChild(lay);
  bgRoom(lay, { floorY: 870 });
  const items = unlockedPreItems().filter((id) => (S.inventory[id] || 0) > 0);   // v0.7.7：只列已開放、背包裡有的
  // 開放教學（U06c 等，tutorial.when 寫「進 S2b」）：頁首那一行換成教學字、手指停在該道具卡上（只一次）
  const s2bTip = tipsFor('s2b', { levelId: R.lv.id }).find((t) => !t.f || items.includes(t.f.item));
  if (s2bTip) markTip(s2bTip.id);
  const max = PRE().maxPerLevel, sel = [];
  let page = 0, hintMsg = '', hintTimer = null;
  const pages = Math.max(1, Math.ceil(items.length / 3));
  const close = () => { clearTimeout(hintTimer); };
  screenCleanup.push(close);
  // 已選字幕（broughtOne／broughtMany）：S2b 的主鈕在 y 828–956，和底部字幕帶（y 892 起）重疊，所以這行放在主鈕下方（y 964），不用字幕帶
  const capText = () => (!sel.length ? '' : sel.length === 1 ? U('shop.preLevel.broughtOne', { item: preName(sel[0]) }) : U('shop.preLevel.broughtMany', { n: sel.length }));
  const draw = () => {
    lay.innerHTML = ''; bgRoom(lay, { floorY: 870 });
    lay.appendChild(button(U('labels.home'), { x: 24, y: 24, w: 208, h: 88, icon: icon('home'), font: 40, always: true, name: 'home', onTap: () => { close(); showHome(); } }));
    lay.appendChild(textEl(U('shop.preLevel.title'), 283, 14, 800, 64));
    lay.appendChild(textEl(U(R.lv.blurb), 283, 96, 800, 34, { color: '#5A4C3C' }));
    lay.appendChild(el('div', { cls: 'abs', text: hintMsg || U('shop.preLevel.hint'), id: 'pre-top-hint', style: box(183, 134, 1000, 44, { fontSize: '38px', textAlign: 'center', fontWeight: 'bold' }) }));
    if (!items.length) {
      const card = el('div', { cls: 'card', style: box(183, 196, 1000, 320) }); lay.appendChild(card);
      card.appendChild(textEl(U('shop.preLevel.empty'), 0, 70, 988, 64));
      if (shopPurchaseOpen()) lay.appendChild(button(U('shop.preLevel.buyMore'), { x: 383, y: 380, w: 600, h: 96, font: 40, icon: skinPath(SK.shop.coin), iconSize: 56, name: 'buy-more', onTap: () => { close(); showShop('pre'); } }));   // 開放購買前不顯示
    } else {
      items.slice(page * 3, page * 3 + 3).forEach((id, i) => {
        const on = sel.includes(id), have = S.inventory[id] || 0;
        const c = button('', { x: 183, y: 190 + i * 152, w: 1000, h: 140, name: 'sel-' + id, onTap: () => {
          if (sel.includes(id)) sel.splice(sel.indexOf(id), 1);
          else if (sel.length >= max) { hintMsg = U('shop.preLevel.max'); clearTimeout(hintTimer); hintTimer = setTimeout(() => { hintMsg = ''; if (lay.isConnected) draw(); }, 2500); draw(); return; }
          else sel.push(id);
          hintMsg = ''; draw();
        } });
        if (on) Object.assign(c.style, { borderColor: COL.primary, borderWidth: '8px', background: '#E3F3E6' });
        c.appendChild(el('div', { cls: 'abs', style: box(18, 18, 100, 100, { background: '#FFF1CF', border: '4px solid #2A2118', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }) }, [el('img', { src: shopSrc(id, 76), style: { width: '76px', height: '76px' } })]));
        c.appendChild(el('div', { cls: 'abs', style: box(140, 12, 700, 56, { textAlign: 'left', fontSize: '44px', whiteSpace: 'nowrap', fontWeight: 'bold' }), text: preName(id) }));
        c.appendChild(heldBadge(have, 40, 88, { w: 80, h: 42, font: 30 }));
        c.appendChild(el('div', { cls: 'abs', text: preDesc(id), style: box(140, 76, 700, 44, { textAlign: 'left', fontSize: '32px', color: '#5A4C3C', whiteSpace: 'nowrap' }) }));
        c.appendChild(el('div', { cls: 'abs', style: box(1000 - 130, 14, 64, 64, { border: '5px solid #2A2118', borderRadius: '14px', background: on ? COL.primary : '#fff', color: '#fff', fontSize: '48px', lineHeight: '54px', textAlign: 'center' }), text: on ? '✓' : '' }));
        c.appendChild(el('div', { cls: 'abs', text: on ? U('shop.preLevel.bring') : U('shop.preLevel.notBring'), style: box(1000 - 150, 86, 104, 36, { fontSize: '30px', textAlign: 'center' }) }));
        lay.appendChild(c);
        // UIUX v0.9 wf14d：U06c 字條 283,390,800×84（44 pt）＋手指 (1100,262) 指便當卡（第一張）
        if (s2bTip && s2bTip.f && s2bTip.f.item === id && !sel.length) {
          const f = makeFinger(lay, 1100, 262 + i * 152); f.dataset.name = 'finger-s2b';
          lay.appendChild(el('div', { cls: 'abs hint-plain', id: 's2b-tip', text: tipText(s2bTip.id), style: box(283, 390 + (items.length > 1 ? 304 : 0), 800, 84, { background: '#fff', border: '5px solid #2A2118', borderRadius: '24px', fontSize: '44px', fontWeight: 'bold', textAlign: 'center', lineHeight: '74px', boxSizing: 'border-box', zIndex: 5 }) }));
        }
      });
      if (pages > 1) {
        if (page > 0) pagerArrow(lay, -1, 24, 272, 'pre-prev', () => { page--; draw(); });
        if (page < pages - 1) pagerArrow(lay, 1, 1202, 272, 'pre-next', () => { page++; draw(); });
      }
      lay.appendChild(textEl(pages > 1 ? (page + 1) + '／' + pages : '', 383, 668, 600, 44));
      lay.appendChild(button(U('shop.preLevel.none'), { x: 383, y: 718, w: 600, h: 88, font: 36, name: 'pre-none', onTap: () => { sel.length = 0; hintMsg = ''; draw(); } }));
    }
    lay.appendChild(button(U('startButton'), { kind: 'primary', x: 383, y: 828, w: 600, h: 128, font: 56, name: 'start-level', onTap: () => begin() }));
    const ct = capText();
    const capEl = el('div', { cls: 'abs', text: ct, id: 'pre-brought', style: box(283, 964, 800, 44, { fontSize: '36px', textAlign: 'center', fontWeight: 'bold' }) });
    lay.appendChild(capEl);
    if (sel.length > 1) {   // 多樣：並排圖示（不逐句報名）
      sel.forEach((id, i) => lay.appendChild(el('img', { src: shopSrc(id, 64), style: box(1000 + i * 76, 872, 64, 64, { background: '#fff', border: '4px solid #2A2118', borderRadius: '12px', padding: '4px', boxSizing: 'border-box' }) })));
    }
  };
  const begin = () => {
    close();
    sel.forEach((id) => { S.inventory[id] = Math.max(0, (S.inventory[id] || 0) - 1); });   // 進關扣一份（consumeOn=levelStart；過關也算）
    save();
    const idx = R.idx, seed = R.seed;
    if (sel.length) { R = makeRuntime(LEVELS[idx], null, sel.slice(), seed); R.idx = idx; R.broughtIds = sel.slice(); V.barShown = {}; V.growHold = null; renderLeft(); }   // 帶便當重建 runtime：畫面值重新從開局值（含便當 +20，尾段滿）開始
    pop.remove(); V.popupOpen = false;
    onStart();
    if (sel.length) {
      if (sel.length === 1) Caption.show(U('shop.preLevel.broughtOne', { item: preName(sel[0]) }), 'remind');
      else {
        Caption.show(U('shop.preLevel.broughtMany', { n: sel.length }), 'remind');
        const row = el('div', { cls: 'abs', style: { left: px(L.caption.x), top: '812px', width: '830px', display: 'flex', justifyContent: 'center', gap: '20px' } });
        sel.forEach((id) => row.appendChild(el('img', { src: shopSrc(id, 72), style: { width: '72px', height: '72px', background: '#fff', border: '4px solid #2A2118', borderRadius: '14px', padding: '6px' } })));
        V.root.appendChild(row); setTimeout(() => row.remove(), remindSec() * 1000);
      }
    }
  };
  draw();
}

// ---------------- 彈窗：暫停、回家確認、點心 ----------------
function popup(w, h, build, onDim) {
  V.popupOpen = true;
  const pop = el('div', { cls: 'layer fade-in', style: { pointerEvents: 'auto' } });
  const dim = el('div', { cls: 'dim' }); pop.appendChild(dim);
  const p = el('div', { cls: 'popup', style: box((1366 - w) / 2, (1024 - h) / 2, w, h) }); pop.appendChild(p);
  const close = () => { pop.remove(); V.popupOpen = false; lastActivity = performance.now(); };
  dim.addEventListener('pointerup', () => { close(); onDim && onDim(); });   // 點暗幕＝安全選項
  build(p, close);
  V.popLayer.appendChild(pop);
  return close;
}
function pausePopup() {
  popup(860, 730, (p, close) => {
    p.appendChild(textEl(U('pause.title'), 0, 40, 848, 64));
    p.appendChild(button(U('pause.resume'), { kind: 'primary', x: 64, y: 150, w: 720, h: 136, font: 56, onTap: close }));
    p.appendChild(button(U('pause.reviewGoal'), { x: 64, y: 318, w: 720, h: 104, font: 36, onTap: () => { close(); const ph = R.phase; introPopup(() => { R.phase = ph === 'intro' ? 'play' : ph; if (R.phase !== 'play') beginPlay(); }, { reopen: true }); } }));
    p.appendChild(toggleRow(64, 446, 720, 104, U('settings.sound'), 'sound'));   // UIUX S4：暫停裡放「音效」開／關
    p.appendChild(button(U('labels.backHome'), { x: 64, y: 574, w: 720, h: 104, font: 36, onTap: () => { close(); confirmHome(); } }));
  });
}
function confirmHome() {
  if (R && (R.phase === 'play' || R.phase === 'intro')) {
    popup(900, 560, (p, close) => {
      p.appendChild(textEl(U('homeConfirm.title'), 0, 40, 888, 52));
      p.appendChild(textEl(U('homeConfirm.line1') + U('homeConfirm.line2'), 0, 112, 888, 32));
      p.appendChild(button(U('homeConfirm.stay'), { kind: 'primary', x: 84, y: 190, w: 720, h: 160, font: 56, onTap: close }));
      p.appendChild(button(U('labels.backHome'), { x: 84, y: 382, w: 720, h: 120, font: 36, onTap: () => { close(); if (R.phase === 'play' && R.moves > 0) { S.resume = { id: R.lv.id, snap: snapshot(R) }; save(); } showHome(); } }));
    });
  } else showHome();
}
function snackPopup() {
  if (R.phase !== 'play' || R.locked) return;
  popup(1000, 560, (p, close) => {
    p.appendChild(textEl(U('vital.snackTitle'), 0, 36, 988, 52));
    const kinds = ['snack', 'feed', 'toy'].filter((k) => R.carry[k] > 0);
    const desc = { snack: U('vital.refill') + U('vital.label.stamina') + '、' + U('vital.label.mood'), feed: U('vital.refill') + U('vital.label.stamina'), toy: U('vital.refill') + U('vital.label.mood') };
    if (!kinds.length) p.appendChild(textEl(U('vital.snackEmpty'), 0, 200, 988, 40));
    kinds.forEach((k, i) => {
      const x = 494 - (kinds.length * 280 - 30) / 2 + i * 280;
      const b = button('', { x, y: 120, w: 250, h: 270, onTap: () => { useSupply(R, k); close(); barsSync('snack'); flashPet(k === 'toy' ? 'toy' : 'eat', 2000); floatHearts(V.root, L.leftCol.x + 316, 600, 2); renderLeft(); } });
      b.style.flexDirection = 'column'; b.style.gap = '4px';
      b.appendChild(el('img', { src: itemSrc(k), style: { width: '110px', height: '110px' } }));
      b.appendChild(el('span', { text: itemName(k) + ' ×' + R.carry[k], style: { fontSize: '36px' } }));
      b.appendChild(el('span', { text: desc[k], style: { fontSize: '28px' } }));
      p.appendChild(b);
    });
    p.appendChild(button(U('shop.buyConfirmNo'), { x: 314, y: 430, w: 360, h: 96, font: 36, onTap: close }));
  });
}

// =========================================================================
// 過關：慶祝 → 關後劇情 → S5 過關獎勵 → 餵小吉 → （升級）S11 → 下一關
// =========================================================================
function computeRewards(R) {
  const lv = R.lv, first = !S.cleared[lv.id];
  const items = { snack: 0, feed: 0, toy: 0 }, extras = [];
  if (first) (lv.rewards.onComplete || []).forEach((r) => {
    if (r.item) items[r.item] += r.count;
    if (r.furniture) extras.push({ type: 'furniture', id: r.furniture, name: catalogName(r.furniture) });
    if (r.unlockAction) extras.push({ type: 'action', id: r.unlockAction, name: catalogName('action_' + r.unlockAction) });
  });
  const cv = lv.rewards.conversion, conv = { snack: 0, feed: 0, toy: 0 }, rem = {};
  ['snack', 'feed', 'toy'].forEach((k) => {
    conv[k] = Math.min(cv.maxPerKind, Math.floor((R.conv[k] || 0) / cv.perTiles));
    rem[k] = cv.carryRemainder ? (R.conv[k] || 0) % cv.perTiles : 0;
    items[k] += conv[k] + (R.drops[k] || 0);
  });
  // 這一關的劇情向解鎖（affection_unlocks catalog：via levelClear）
  if (first) ECON.catalog.forEach((c) => {
    if (!(c.acquire || []).some((a) => a.via === 'levelClear' && a.level === lv.id)) return;
    if (['action', 'location', 'furniture'].includes(c.type)) extras.push({ type: c.type, id: c.id, name: c.name['zh-Hant'] });
  });
  const seen = new Set(); const ex2 = extras.filter((x) => (seen.has(x.type + x.id) ? false : (seen.add(x.type + x.id), true)));   // 關卡獎勵與 catalog 可能重複列同一件
  // 金幣：第一次過關 30＋5×關序；重玩已過的關 +10；停關不給
  const coins = TM.clearCoins(D.tuning, lv.order, first);
  // 成長提示（uiCopy.reward.growthUp／moodUp）：這次拿到的東西若會讓體力／心情變強
  const growth = [];
  ex2.forEach((x) => { const g = D.tuning.growth.sources[x.id]; if (!g) return; if ((g.staminaMax || g.staminaCostCutPct) && !growth.includes('growthUp')) growth.push('growthUp'); if ((g.moodMax || g.moodCostCutPct) && !growth.includes('moodUp')) growth.push('moodUp'); });
  const cascSnack = (R.casc && R.casc.bag) || 0; if (cascSnack) items.snack += cascSnack;   // v0.7.12 連續崩塌多拿的零食（累了停下／回家就丟掉，同一般獎勵）
  return { items, conv, rem, extras: ex2, first, coins, growth, cascSnack };
}
let petAfterLevel = null;   // v0.7.17：過關那一刻小吉的狀態（過關頁、回家時做一次）
function levelComplete() {
  R.phase = 'won'; clearHint(); Caption.hide();
  petAfterLevel = V && V.petStage ? Object.assign({}, V.petStage.debug().zones) : null;
  const rw = computeRewards(R);
  R.rewardsCalc = rw;
  // 點心：用掉的從點心櫃扣（免費補的不扣）
  ['snack', 'feed', 'toy'].forEach((k) => { S.cabinet[k] = Math.max(0, S.cabinet[k] - Math.max(0, R.used[k] - R.free[k])); });
  S.convRemainder = rw.rem;
  S.coins += rw.coins;
  S.cleared[R.lv.id] = true; S.unlocked = Math.max(S.unlocked, Math.min(R.idx + 1, LEVELS.length - 1));
  S.tiredStreak[R.lv.id] = 0; S.resume = null;
  rw.extras.forEach((x) => { if (x.type === 'furniture' && !S.furniture.includes(x.id)) S.furniture.push(x.id); if (x.type === 'action' && !S.actions.includes(x.id)) S.actions.push(x.id); });
  save();
  // v0.7.7 levelClear 功能（小店開門、開放購買、小吉的小物）：關後劇情（或章末劇情）的 storyGiftFrame 那格送禮；劇情播完才算開放；
  // 跳過、沒播（已看過／NOSTORY）照樣開放、照樣送。機器人模式直接開放。
  const clearFeats = featuresAt(R.lv, 'levelClear');
  if (BOT.on) { clearFeats.forEach((f) => grantFeature(f, { skipped: true })); BOT.result = { res: 'win', moves: R.moves, rw }; return; }
  celebrate(() => {
    const lv = R.lv, key = lv.id + ':outro', idx = R.idx;
    const gf = giftFrameOf(lv);
    const sgO = storyGrants(lv, 'storyOutro', gf && gf.part === 'storyOutro' ? clearFeats : []);
    const sgM = storyGrants(lv, 'storyMilestone', gf && gf.part === 'storyMilestone' ? clearFeats : []);
    const toReward0 = () => { sgO.finish(true); sgM.finish(true); clearFeats.forEach((f) => { if (!isUnlocked(f.id)) grantFeature(f, { skipped: false }); }); rewardScreen(idx, rw); };
    // 章末（L10／L20／L30 的 storyMilestone）：關後劇情之後、獎勵之前播一次
    const toReward = () => {
      const mk = lv.id + ':milestone';
      if (lv.storyMilestone && !S.storySeen[mk] && !NOSTORY) playStory(lv.storyMilestone, { seg: lv.id + '_ms', scene: 'home', title: U('storyRecall.milestone') + '　' + levelTitle(lv), skippable: lv.storySkip !== false, giftFrame: sgM.giftFrame, giftItem: sgM.giftItem, onFrame: sgM.onFrame },
        (skipped) => { S.storySeen[mk] = true; save(); sgM.finish(skipped); toReward0(); });
      else toReward0();
    };
    if (lv.storyOutro && !S.storySeen[key] && !NOSTORY) {
      const sc = (C.story.scene[lv.id] || {}).outro || 'home';
      playStory(lv.storyOutro, { seg: lv.id + '_outro', scene: sc, title: U('story.outroTag') + '　' + levelTitle(lv), skippable: lv.storySkip !== false, giftFrame: sgO.giftFrame, giftItem: sgO.giftItem, onFrame: sgO.onFrame },
        (skipped) => { S.storySeen[key] = true; save(); sgO.finish(skipped); toReward(); });
    } else toReward();
  });
}
function celebrate(done) {
  screen = 'celebrate';
  const ov = el('div', { cls: 'layer fade-in', style: { zIndex: 130 } });
  ov.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: 'rgba(255,248,231,.72)' }) }));
  const card = el('div', { cls: 'card', style: box(433, 150, 940 - 440, 150, { fontSize: '76px', display: 'flex', alignItems: 'center', justifyContent: 'center', left: '383px', width: '600px' }), text: U('reward.title') });
  ov.appendChild(card);
  ov.appendChild(mamaEl('cheer', 360, 420, 360));
  ov.appendChild(petEl('excited', 700, 470, 320, 'jump'));
  // 彩帶（緩慢飄落，不閃）
  const colors = ['#E57A9A', '#7CC38A', '#F5A04A', '#F2C230', '#1F3FA8'];
  for (let i = 0; i < 40; i++) {
    const c = el('div', { cls: 'abs', style: box(Math.random() * 1366, -40, 18, 30, { background: colors[i % 5], borderRadius: '4px' }) });
    ov.appendChild(c);
    c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${1000 + Math.random() * 200}px) rotate(${360 + Math.random() * 360}deg)` }], { duration: 2400 + Math.random() * 1200, delay: Math.random() * 600, fill: 'forwards', easing: 'ease-in' });
  }
  stage.appendChild(ov);
  setTimeout(done, sec(D.tuning.timing.introCelebrateSec || C.anim.celebrate));
}
function rewardRow(parent, rw, x, y, w) {
  const list = [];
  ['snack', 'feed', 'toy'].forEach((k) => { if (rw.items[k]) list.push({ src: itemSrc(k), label: U('reward.itemCount', { item: C.text.items[k], n: rw.items[k] }) }); });
  rw.extras.forEach((e) => list.push({ src: e.type === 'furniture' && e.id === 'rug' && v099Src('rug') ? v099Src('rug') : e.type === 'furniture' && ROOM_REAL[e.id] && v099Src(ROOM_REAL[e.id]) ? v099Src(ROOM_REAL[e.id]) : e.type === 'furniture' && SK.furniture[e.id] ? skinPath(SK.furniture[e.id]) : null,   // v0.9.9 擺設真圖
      label: e.type === 'action' ? U('affectionLevelUp.newAction', { item: e.name }) : e.name }));
  const cw = Math.min(260, (w - 40) / Math.max(1, list.length));
  list.forEach((it, i) => {
    const cx = x + 20 + cw * i;
    if (it.src) parent.appendChild(imgEl(it.src, cx + cw / 2 - 50, y, 100, 100));
    else parent.appendChild(el('div', { cls: 'abs', style: box(cx + cw / 2 - 50, y + 10, 100, 80, { border: '4px solid #2A2118', borderRadius: '16px', background: '#F3E2C4', fontSize: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }), text: '新' }));
    parent.appendChild(textEl(it.label, cx, y + 112, cw, it.label.length > 7 ? 28 : 32, { whiteSpace: 'normal' }));
  });
  return list.length;
}
function rewardScreen(idx, rw) {
  screen = 'reward'; clearStage();
  const lv = LEVELS[idx];
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: C.story.floorY });   // AR-01 與家共用，地平線 640（過關頁 wf05a／b）
  root.appendChild(homeButton(() => showHome()));
  root.appendChild(textEl(U('reward.title'), 560, 40, 760, 76));
  const card = el('div', { cls: 'card', style: box(640, 150, 700, 372) }); root.appendChild(card);
  card.appendChild(textEl(U('reward.got'), 0, 14, 692, 36));
  // v0.9.5 wf24e：reward.cascadeSnack 放在「小吉今天得到」下面、物品上面；有這句時物品整排往下挪 32（金幣、成長句子不動，仍在原本位置）
  const showCascLine = !!(rw.cascSnack && CUI.line);
  if (showCascLine) { const t = textEl(U('reward.cascadeSnack'), 0, 56, 692, 36, { color: '#0E5A32', fontWeight: 'bold' }); t.dataset.name = 'reward-cascade-snack'; card.appendChild(t); }
  const n = rewardRow(card, rw, 0, showCascLine ? 94 : 62, 692);
  if (!n) card.appendChild(textEl(U('reward.thanks'), 0, 110, 692, 40));
  // 金幣（uiCopy.reward.coins）與成長（growthUp／moodUp）
  const coinRow = el('div', { cls: 'abs', style: box(0, showCascLine ? 252 : 232, 692, 56, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', fontSize: '44px' }) });
  coinRow.dataset.name = 'reward-coins';
  coinRow.appendChild(el('img', { src: skinPath(SK.shop.coin), style: { width: '52px', height: '52px' } }));
  coinRow.appendChild(el('span', { text: U('reward.coins', { n: rw.coins }) }));
  card.appendChild(coinRow);
  if (rw.growth.length) card.appendChild(textEl(rw.growth.map((g) => U('reward.' + g)).join('　'), 0, showCascLine ? 316 : 300, 692, 36, { color: '#0E5A32' }));
  // v0.7.17：過關頁也是完整版；慶祝之後依過關時的狀態做一次（體力滿＝跑小圈＋跳×1.5、心情滿＝帶玩具給媽媽＋摸頭、其他＝跳一下）
  const rs = window.PetStage ? PetStage.create({ parent: root, rect: { x: 0, y: 360, w: 780, h: 560 }, place: 'reward', ui: C.petUi, tuning: () => D.tuning, reduce: reduceMotion, speed: () => C.anim.speed,
    itemSrc: (k) => itemSrc(k), lx: (x) => x, mirror: false, blocked: () => false }) : null;
  if (rs) {
    HOME_STAGE = rs; screenCleanup.push(() => { rs.destroy(); if (HOME_STAGE === rs) HOME_STAGE = null; });
    const z = petAfterLevel || {};
    const t = setTimeout(() => rs.oneShot([z.stamina === 'high' ? 'rewardBurst' : z.mood === 'high' ? 'bringToy' : 'smallJump']), 600); screenCleanup.push(() => clearTimeout(t));
  }
  livingTableEdge(root);   // v0.9.10 AR-70 前景
  const pet = { set src(v) { if (rs && /eat|excited/.test(v)) rs.happy(1, /excited/.test(v) ? 'toy' : 'eat'); } };   // 給零食／飼料：吃一次；給玩具：開心小跳
  Caption.attach(root);
  const hasItems = rw.items.snack + rw.items.feed + rw.items.toy > 0;
  if (!hasItems) { afterGive(false); return; }
  const give = button(U('reward.giveAll'), { kind: 'primary', x: 700, y: 548, w: 640, h: 160, font: 64, name: 'give-all', onTap: () => feedAnimation() });
  const later = button(U('reward.saveForLater'), { x: 800, y: 736, w: 440, h: 96, font: 36, name: 'give-later', onTap: () => {
    ['snack', 'feed', 'toy'].forEach((k) => (S.cabinet[k] += rw.items[k])); save(); afterGive(false);
  } });
  root.appendChild(give); root.appendChild(later);
  // v0.9.10（handoff §18.2）：過關領獎頁 wf05a 不放底下提示條（原本先顯示 reward.title、3 秒後換 reward.hintGive「按『全部給小吉』」）；標題「完成了，真好！」仍在上方
  let fing = null;
  const t1 = null;   // 原本 3 秒後換成提示條的計時器，已不需要（下面 clearTimeout 照舊）
  const t2 = setTimeout(() => { fing = makeFinger(root, 1020, 658); }, 1500);
  screenCleanup.push(() => { clearTimeout(t1); clearTimeout(t2); });

  // 把零食／飼料／玩具一個個給小吉（約 10–15 秒；每樣 0.9 秒）
  async function feedAnimation() {
    give.remove(); later.remove(); clearTimeout(t1); clearTimeout(t2); fing && fing.remove();
    Caption.show(U('reward.happy'), 'line');
    const seq = [];
    ['snack', 'feed', 'toy'].forEach((k) => { for (let i = 0; i < rw.items[k]; i++) seq.push(k); });
    const meter = affectionCard(660, 560, 440, S.affection); root.appendChild(meter);
    const total = textEl(U('reward.affection', { n: 0 }), 1130, 568, 200, 40, { textAlign: 'left' }); root.appendChild(total);
    let gained = 0, crossed = [];
    const per = sec(Math.min(C.anim.feedPerItem, 9 / Math.max(1, seq.length)));
    for (const k of seq) {
      const it = imgEl(itemSrc(k), 760, 220, 110, 110, { zIndex: 50 }); root.appendChild(it);
      await it.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(-340px,420px) scale(.6)', opacity: 0.9 }], { duration: per * 0.7, easing: 'ease-in', fill: 'forwards' }).finished;
      it.remove();
      pet.src = petSrc(k === 'toy' ? 'excited' : 'eat');
      floatHearts(root, 470, 600, 1);
      const v = ECON.giveValue[k] || 0; gained += v;
      const up = addAffection(v);
      if (up) up.crossed.forEach((l) => { if (!crossed.includes(l)) crossed.push(l); });
      meter.update(S.affection); total.textContent = U('reward.affection', { n: gained });
      await wait(per * 0.3);
    }
    // 最後一次吃東西要完整播完 8 格，再進入下一頁
    if (rs && window.PetStage && PetStage.sprites && seq.length) {
      const began = performance.now();
      while (performance.now() - began < 1500) {
        const d = rs.debug();
        if (rs.state.dead || d.clip !== 'happy' || (d.sub !== 'eat' && d.sub !== 'toy')) break;
        const elapsed = rs.state.clock - rs.state.curT0;
        if (elapsed >= 1) break;
        await wait(40);
      }
    }
    pet.src = petSrc('happy');
    afterGive(true, crossed);
  }
  function afterGive(gave, crossed) {
    const next = () => stage2(gave);
    if (crossed && crossed.length) levelUpScreen(crossed[crossed.length - 1], next, { crossed }); else next();
  }
  function stage2(gave) {
    screen = 'reward2'; clearStage();
    const r2 = el('div', { cls: 'layer' }); stage.appendChild(r2); fadeIn(r2);
    bgRoom(r2, { living: true, floorY: C.story.floorY });   // AR-01 與家共用，地平線 640
    r2.appendChild(homeButton(() => showHome()));
    r2.appendChild(textEl(gave ? U('reward.happy') : U('reward.later'), 560, 60, 760, 72));
    r2.appendChild(affectionCard(800, 190, 440, S.affection));
    const rs2 = window.PetStage ? PetStage.create({ parent: r2, rect: { x: 0, y: 360, w: 780, h: 560 }, place: 'reward', ui: C.petUi, tuning: () => D.tuning, reduce: reduceMotion, speed: () => C.anim.speed,
      itemSrc: (k) => itemSrc(k), lx: (x) => x, mirror: false, blocked: () => false }) : null;
    if (rs2) { HOME_STAGE = rs2; screenCleanup.push(() => { rs2.destroy(); if (HOME_STAGE === rs2) HOME_STAGE = null; }); if (gave) { const t = setTimeout(() => rs2.happy(1.2, 'happy'), 300); screenCleanup.push(() => clearTimeout(t)); } }
    livingTableEdge(r2);   // v0.9.10 AR-70 前景
    const last = idx >= LEVELS.length - 1;
    r2.appendChild(button(last ? U('labels.backHome') : U('reward.next'), { kind: 'primary', x: 720, y: 330, w: 600, h: 170, font: 72, name: 'next-level', onTap: () => (last ? showHome() : startLevel(idx + 1)) }));
    if (!last) r2.appendChild(button(U('labels.backHome'), { x: 800, y: 540, w: 440, h: 100, font: 36, name: 'go-home', onTap: () => showHome() }));
    // v0.9.10（handoff §18.2）：給完之後 wf05b 拿掉「按下一關繼續」（reward.hintNext）；最後一關的 reward.allDone 不在清單內，保留
    Caption.attach(r2); if (last) Caption.show(U('reward.allDone'), 'line');
  }
}
// S11 感情升級（wf11、UIUX v0.7 §14.2／§14.3）
// 一次跨多等：只出一次畫面、標題顯示最後到達的等；解鎖物每等一列、最多兩列（超過兩等列最後兩等，全部仍寫入存檔）
function levelUpScreen(lv, done, opt) {
  opt = opt || {};
  const crossed = (opt.crossed && opt.crossed.length) ? opt.crossed.slice() : [lv];
  screen = 'levelup'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: 820 });
  root.appendChild(homeButton(() => showHome()));
  const title = textEl(C.text.levelUpTitle, 183, 22, 1000, 72); root.appendChild(title);
  root.appendChild(textEl(U('affectionLevelUp.level', { n: lv }), 183, 108, 1000, 44));
  const hearts = el('div', { cls: 'abs', style: { left: '0', width: '1366px', top: '172px', display: 'flex', justifyContent: 'center', gap: '30px' } }); root.appendChild(hearts);
  const hs = [];
  for (let i = 1; i <= ECON.thresholds.length; i++) { const h = el('img', { src: icon(i < lv ? 'heart' : 'heartEmpty'), style: { width: '84px', height: '84px' } }); hearts.appendChild(h); hs.push(h); }
  // 存檔寫入跨過的每一等（含畫面沒列出的中間等）
  crossed.forEach((l) => grantUnlocks(ECON.levelUnlocks[l - 1] || []));
  const shown = crossed.length <= 2 ? crossed : crossed.slice(-2);
  const rows = shown.map(unlockLine).filter((r) => r.text);
  const two = rows.length > 1;
  const cardH = two ? 236 : 188;
  let cardEl = null;
  if (rows.length) {
    cardEl = el('div', { cls: 'card', style: box(83, 274, 1200, cardH, { borderWidth: '5px', borderRadius: '32px', opacity: 0 }) });
    cardEl.appendChild(textEl(U('affectionLevelUp.unlocked'), 0, 12, 1190, 32));
    cardEl.appendChild(el('div', { cls: 'abs', style: box(36, two ? 80 : 62, 100, two ? 110 : 96, { border: '4px solid #2A2118', borderRadius: '18px', background: '#F3E2C4', fontSize: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }), text: '新' }));
    rows.forEach((row, i) => {
      const y = (two ? 58 : 70) + i * 80;
      // 每等一行、不換行（36 pt 放得下「第 N 等　新動作：…＋新家具：…」）
      cardEl.appendChild(textEl(U('labels.affectionLv', { n: row.lv }) + '　' + row.text.replace(/　＋　/g, '＋'), 156, y, 1010, 36, { textAlign: 'left', whiteSpace: 'nowrap' }));
    });
    root.appendChild(cardEl);
  }
  root.appendChild(mamaEl('cheer', 220, 760, 260));
  root.appendChild(petEl('excited', 960, 800, 200, 'jump'));
  // 感情升級的金幣 +50 不彈提示（currency.coins.display.onAffectionLevelUp=false），只入帳、在小店頂端看得到
  const okBtn = button(U('affectionLevelUp.button'), { kind: 'primary', x: 383, y: two ? 548 : 530, w: 600, h: 128, font: 72, name: 'levelup-ok', onTap: () => { finishAnim(); done(); } });
  root.appendChild(okBtn);
  // 動畫：愛心依序亮起 0.4 秒／顆；標題淡入；解鎖卡滑入。點一下略過到完成態（v0.7 §14.2）
  const timers = [];
  let finished = false;
  const finishAnim = () => {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    title.style.opacity = '1';
    hs.forEach((h, i) => { if (i < lv) h.src = icon('heart'); h.style.transform = 'scale(1)'; });
    if (cardEl) { cardEl.style.opacity = '1'; cardEl.style.transform = 'none'; }
    okBtn.style.pointerEvents = ''; okBtn.style.opacity = '1';
  };
  title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
  for (let i = 0; i < lv; i++) {
    timers.push(setTimeout(() => { const h = hs[i]; if (!h || finished) return; h.src = icon('heart'); h.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 600 }); }, 400 * i));
  }
  if (cardEl) timers.push(setTimeout(() => { if (finished) return; cardEl.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 600, fill: 'forwards' }); }, 400 * lv + 200));
  timers.push(setTimeout(finishAnim, 400 * lv + 900));
  root.addEventListener('pointerup', (ev) => { if (ev.target.closest && ev.target.closest('.btn')) return; finishAnim(); });
  screenCleanup.push(() => timers.forEach(clearTimeout));
  Caption.attach(root);
}

// =========================================================================
// 停下：「小吉累了」過場（tired_cutscenes_v0.6.json）→ S8 新的一天・再帶小吉出門
// =========================================================================
// v0.7 停關過場：4 句旁白全讀 uiCopy.tired（firstLine[原因]、sleep、dawn、retryCaption）；F3 含兩拍畫面（F3a 月落日升、F3b 兩條逐格亮起），字幕同一句
function frameText(id, cause) {
  return id === 'F1' ? U('tired.firstLine.' + cause) : id === 'F2' ? U('tired.sleep') : id === 'F4' ? U('tired.retryCaption') : U('tired.dawn');
}
function frameAction(f, cause) { return f && typeof f.petAction === 'object' ? f.petAction[cause] : f && f.petAction; }
function startTired(cause) {
  R.phase = 'tired'; clearHint(); Caption.hide();
  S.tiredStreak[R.lv.id] = (S.tiredStreak[R.lv.id] || 0) + 1;
  if (R.broughtIds && R.broughtIds.length) S.keepNoteFor = R.lv.id;   // 停關後再來：S2 顯示「再出門要重新選喔」
  S.convRemainder = Object.assign({}, R.conv);        // keepConversion：這局累積的換算保留（停關不給金幣）
  S.resume = null; save();
  if (BOT.on) { BOT.result = { res: 'tired', moves: R.moves, cause }; return; }
  screen = 'tired';
  const idx = R.idx, lv = R.lv, startVals = {};
  Object.keys(R.vitals).forEach((k) => (startVals[k] = { v: R.vitals[k].start, max: R.vitals[k].max }));
  const frames = TIRED.frames, F = (id) => frames.find((f) => f.id === id);
  const F3 = F('F3'), beat = (id) => (F3.visualBeats || []).find((b) => b.id === id);
  const atMs = (sec0) => sec0 * 1000 / C.anim.speed;
  const T = { F2: F('F2').atSec[0], F3a: (beat('F3a') || F3).atSec[0], F3b: beat('F3b') ? beat('F3b').atSec[0] : F3.atSec[0] + 1.5, F4: F('F4').atSec[0] };
  const ov = el('div', { cls: 'layer', style: { zIndex: 130 } }); stage.appendChild(ov);
  const sky = el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: 'rgba(255,248,231,0)', transition: `background ${sec(1)}ms` }) }); ov.appendChild(sky);
  // v0.9.9 AR-04／AR-05（UIUX §14P.2「小吉累了」wf06a）：F2 夜晚天空、F3a 晨曦、F3b 日出，整片鋪滿畫面（等比放大裁左右）；
  //   月亮 68 pt、太陽 92 pt 是獨立透明層，位置照分鏡格（420×290）換算成畫面座標。沒有圖時退回原本的夜色＋線稿月亮／太陽。
  const SKY = v099Src('skyNight') ? (() => {
    const k = 1024 / 290, ox = (1366 - 420 * k) / 2;
    const mkSky = (key, name) => { const im = imgEl(v099Src(key), 0, 0, 1366, 1024, { objectFit: 'cover', opacity: 0, transition: `opacity ${sec(0.8)}ms` }); im.dataset.name = name; ov.appendChild(im); return im; };
    const orb = (key, size, cx, cy, name) => { const im = imgEl(v099Src(key), ox + cx * k - size / 2, cy * k - size / 2, size, size, { opacity: 0, transition: `opacity ${sec(0.8)}ms` }); im.dataset.name = name; ov.appendChild(im); return im; };
    return { night: mkSky('skyNight', 'tired-sky-night'), dawn: mkSky('skyDawn', 'tired-sky-dawn'), sunrise: mkSky('skySunrise', 'tired-sky-sunrise'),
      moon: orb('moon', 68 * k, 330, 70, 'tired-moon'), sunA: orb('sun', 92 * k, 70, 150, 'tired-sun-f3a'), sunB: orb('sun', 92 * k, 330, 70, 'tired-sun-f3b') };
  })() : null;
  const moon = imgEl(skinPath(SK.scene.moon), 1000, 90, 180, 180, { opacity: 0 }); ov.appendChild(moon);
  const stars = el('div', { cls: 'layer', style: { opacity: 0 } }); ov.appendChild(stars);
  [[200, 120], [420, 80], [640, 160], [860, 60], [300, 260], [1200, 300], [760, 280]].forEach(([x, y]) => stars.appendChild(el('div', { cls: 'abs', style: box(x, y, 12, 12, { background: '#FFF6D8', borderRadius: '50%' }) })));
  const sun = imgEl(skinPath(SK.scene.sun), 160, 700, 200, 200, { opacity: 0 }); ov.appendChild(sun);
  const bed = imgEl(skinPath(SK.scene.bed), 503, 606, 360, 144, { opacity: 0 }); ov.appendChild(bed);
  const pet = petEl('sleepy', 543, 360, 330); ov.appendChild(pet);
  const meters = el('div', { cls: 'abs', style: box(283, 812, 800, 60, { display: 'flex', gap: '24px', justifyContent: 'center', opacity: 0 }) }); ov.appendChild(meters);
  const act = textEl('', 283, 840, 800, 32, { color: '#5A4C3C' }); ov.appendChild(act);
  const cap = el('div', { cls: 'caption', style: { zIndex: 131 } }); ov.appendChild(cap);
  ov.appendChild(homeButton(() => { clearTimers(); showHome(); }));
  V.cv.style.transition = `opacity ${sec(0.5)}ms`; V.cv.style.opacity = '0.4';
  const timers = [];
  const clearTimers = () => timers.forEach(clearTimeout);
  screenCleanup.push(clearTimers);
  const setCap = (t, a, night, stageId) => { cap.textContent = t; cap.dataset.frame = stageId || ''; act.textContent = a ? '（' + a + '）' : ''; act.style.color = night ? '#E8E4DC' : '#5A4C3C'; cap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); };
  setCap(frameText('F1', cause), frameAction(F('F1'), cause), false, 'F1');
  if (!(window.PetStage && PetStage.sprites)) pet.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05,0.95)' }, { transform: 'scale(1)' }], { duration: 1000 });
  timers.push(setTimeout(() => {               // F2 夜晚睡著
    sky.style.background = COL.night; moon.style.transition = stars.style.transition = bed.style.transition = `opacity ${sec(1)}ms`;
    if (SKY) { SKY.night.style.opacity = 1; SKY.moon.style.opacity = 1; moon.style.opacity = 0; stars.style.opacity = 0; }
    else { moon.style.opacity = 1; stars.style.opacity = 1; }
    bed.style.opacity = 1;
    pet.src = petSrc('sleep'); pet.style.top = '340px';
    setCap(frameText('F2', cause), frameAction(F('F2'), cause), true, 'F2');
  }, atMs(T.F2)));
  timers.push(setTimeout(() => {               // F3a 月落日升（「天亮了」）
    sky.style.transition = `background ${sec(1.5)}ms`; sky.style.background = '#F6D7A4';
    if (SKY) { SKY.night.style.opacity = 0; SKY.moon.style.opacity = 0; SKY.dawn.style.opacity = 1; SKY.sunA.style.opacity = 1; }
    else {
      moon.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(520px)', opacity: 0 }], { duration: sec(1.5), fill: 'forwards' });
      sun.style.opacity = 1; sun.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-560px)' }], { duration: sec(1.5), fill: 'forwards' });
    }
    stars.style.opacity = 0;
    setCap(frameText('F3', cause), frameAction(F3, cause), false, 'F3a');
  }, atMs(T.F3a)));
  timers.push(setTimeout(() => {               // F3b 天亮：兩條逐格亮到本關開局值（同一句「天亮了」）
    sky.style.background = '#FFF3D6'; pet.src = petSrc('excited'); pet.classList.add('bob');
    if (SKY) { SKY.dawn.style.opacity = 0; SKY.sunA.style.opacity = 0; SKY.sunrise.style.opacity = 1; SKY.sunB.style.opacity = 1; }
    meters.style.opacity = 1; cap.dataset.frame = 'F3b';
    const iconK = { mood: 'heart', stamina: 'bolt' };
    let d = 0;
    C.vitals.order.forEach((k) => {
      if (startVals[k] == null) return;
      const g = el('div', { style: { display: 'flex', gap: '4px', alignItems: 'center' } });
      g.appendChild(el('img', { src: icon(iconK[k]), style: { width: '40px', height: '40px' } }));
      g.appendChild(miniBar(k, startVals[k].v, startVals[k].max, 170, 30, sec(C.petUi.bar.reviveSec), (d++) * sec(0.3)));   // 從空滑到本關開局值
      meters.appendChild(g);
    });
    act.style.top = '760px';
  }, atMs(T.F3b)));
  timers.push(setTimeout(() => toRetry(), atMs(T.F4)));    // F4：交叉淡入「新的一天，再試一次！」＋「再帶小吉出門」
  // 1.5 秒後點畫面任何地方 → 直接到最後一格
  const t0 = performance.now();
  ov.addEventListener('pointerup', (ev) => {
    if (ev.target.closest && ev.target.closest('.btn')) return;
    if (performance.now() - t0 < D.tuning.timing.tiredSkipAfterSec * 1000 / C.anim.speed) return;
    clearTimers(); toRetry();
  });
  let gone = false;
  function toRetry() { if (gone) return; gone = true; clearTimers(); retryScreen(idx, startVals, cause); }
}
// v0.7.17 迷你連續條（沒有格子、沒有數字）：animMs > 0 時從空滑到值
function miniBar(k, v, max, w, h, animMs, delayMs) {
  const tr = el('div', { style: { position: 'relative', width: px(w), height: px(h), border: '3px solid #2A2118', borderRadius: px(h / 2), background: '#fff', overflow: 'hidden', boxSizing: 'border-box', flex: '0 0 auto' } });
  const fw = v > 0 ? Math.max(D.tuning.bars.fill.minVisibleFillPt, (w - 6) * Math.min(v, max) / max) : 0;
  const f = el('div', { style: { position: 'absolute', left: '0', top: '0', bottom: '0', width: px(animMs ? 0 : fw), background: COL.meter[k], borderRight: fw > 0 ? '3px solid #2A2118' : 'none', borderRadius: px(h / 2), boxSizing: 'border-box' } });
  tr.appendChild(f); tr.dataset.name = 'mini-bar'; tr.dataset.vital = k;
  if (animMs && fw > 0) { const t = setTimeout(() => f.animate([{ width: '0px' }, { width: px(fw) }], { duration: animMs, easing: 'ease-out', fill: 'forwards' }), delayMs || 0); screenCleanup.push(() => clearTimeout(t)); }
  return tr;
}
function retryScreen(idx, startVals, cause) {
  screen = 'retry'; clearStage();
  const lv = LEVELS[idx];
  const root = el('div', { cls: 'layer' }); stage.appendChild(root);
  root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
  bgRoom(root, { living: true, floorY: 880 });
  root.appendChild(homeButton(() => showHome()));
  root.appendChild(textEl(C.text.retryTitle, 383, 14, 600, 64));
  root.appendChild(textEl(levelTitle(lv), 383, 100, 600, 36));
  root.appendChild(petEl('happy', 593, 140, 220, 'breathe'));
  root.appendChild(button(U('retryButton'), { kind: 'primary', x: 243, y: 380, w: 880, h: 210, font: 88, name: 'retry', onTap: () => startLevel(idx, { fresh: true, noStory: true, retry: true }) }));
  root.appendChild(textEl(C.text.retryReady, 383, 604, 600, 32));
  const row = el('div', { cls: 'abs', style: { left: '0', width: '1366px', top: '650px', display: 'flex', justifyContent: 'center', gap: '24px' } }); root.appendChild(row);
  const iconK = { mood: 'heart', stamina: 'bolt' };
  C.vitals.order.forEach((k) => {
    if (startVals[k] == null) return;
    const g = el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', background: '#fff', border: '4px solid #2A2118', borderRadius: '18px', padding: '6px 14px', fontSize: '28px' } });
    g.appendChild(el('img', { src: icon(iconK[k]), style: { width: '36px', height: '36px' } }));
    g.appendChild(el('span', { text: U('vital.label.' + k), style: { marginRight: '6px' } }));
    g.appendChild(miniBar(k, startVals[k].v, startVals[k].max, 160, 30));
    row.appendChild(g);
  });
  root.appendChild(button(U('labels.backHome'), { x: 443, y: 744, w: 480, h: 100, icon: icon('home'), font: 36, onTap: () => showHome() }));
  Caption.attach(root); Caption.show(U('tired.retryCaption'), 'line');
}


// 小吉的房間：長久好物剛放進來（UIUX v0.9 wf19，U24b）。地板 y=640、窗 760,100,300×150、標題 64 pt；
//  東西擺在 560,690（線稿 ×3.6）、小吉睡在上面；右上小卡 1050,330,260×190（圖＋名稱 30 pt）；底部資訊字條＋「知道了」→ 回小吉的家
function showRoomGift(id, tip, notes) {
  screen = 'room'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: 640 });
  livingDogHouse(root);   // v0.9.10 AR-69（AR-02 白天窗拿掉：AR-68 v2 已畫窗戶）
  root.appendChild(homeButton(() => showHome({ noDialog: true })));
  root.appendChild(el('div', { cls: 'abs', text: U('labels.room'), style: box(383, 22, 600, 76, { fontSize: '64px', fontWeight: 'bold', textAlign: 'center' }) }));
  if (S.furniture.includes('rug') && !v099Src('bgLiving')) { root.appendChild(imgEl(v099Src('rug') || skinPath(SK.furniture.rug), 150, 794, 420, 90)); }   // v0.9.9 AR-26；v0.9.10 AR-68 v2 已畫地毯，不再疊
  const src = artSrc(id);
  if (src) root.appendChild(imgEl(src, 560, 690, 360, 360));
  root.appendChild(petEl('sleep', 640, 600, 240));
  const cardEl = el('div', { cls: 'card', style: box(1050, 330, 260, 190, { boxSizing: 'border-box', borderWidth: '4px', borderRadius: '18px' }) });
  cardEl.dataset.name = 'room-new-item';
  if (src) cardEl.appendChild(imgEl(src, 62, 18, 100, 100));
  cardEl.appendChild(el('div', { cls: 'abs', text: giftName(id), style: box(0, 128, 252, 40, { fontSize: '30px', fontWeight: 'bold', textAlign: 'center' }) }));
  root.appendChild(cardEl);
  Caption.attach(root);
  const seq = (notes || []).map((n) => ({ text: giftCaptionText(n), kind: 'remind' }));
  seq.push({ text: tipText(tip), kind: 'info', mark: tip, after: () => showHome({ noDialog: true }) });
  captionSeq(seq, () => screen === 'room' && root.isConnected);
}

// 小吉的房間 S10（UIUX v0.9.2 wf19b／c／d／e；企劃 v0.7.10 room.*）：
//  左邊一次一個場地（客廳＝固定擺放點、院子＝草地 9 個固定點），上方「客廳」「院子」兩個 220×88 大字標籤（有院子物品才畫整排，預設先進客廳）；
//  右邊「衣櫃」常駐（2×2、每張 190×276；超過 4 件先照小店的翻頁箭頭【假設】），點一下穿上、再點脫下，一次一件，穿著中的卡有勾＋「穿著中」＋藍框＋淺黃底；
//  只有左上回家鈕與綠色「回小吉的家」兩顆按鈕。第一次進房間且有院子物品且沒看過 yardOpen：暗幕只留「院子」、手指指它、字幕 tutorial.yardOpen（動作型：點「院子」才算）。
//  存檔：wearing（穿著中的衣服 id 或 null；最小欄位【假設】）；yardOpen 記在 tutorialsSeen。
const ROOM_SLOTS = {   // 客廳：圖示左上角 x,y、邊長、名牌頂 y（wf19b／wf19e）；名牌水平置中在圖示中心
  red_lantern: [330, 236, 110, 352], flower_curtain: [500, 120, 150, 276], round_table: [90, 500, 200, 676], warm_lamp: [132, 462, 110, 722],
  sleep_pad: [470, 700, 250, 894], water_bowl: [640, 780, 120, 900], window_plant: [615, 138, 100, 244],
};
const ROOM_FALLBACK = [[700, 300], [560, 300], [700, 440], [560, 440], [820, 300], [820, 440], [700, 580], [820, 580]];   // 線框沒指定的擺設（wf19e：其餘擺設同樣放固定點）：備用固定點【假設】
const YARD_ORDER = ['garden_gate', 'flower_bed', 'bamboo_chair', 'clothesline', 'stone_path', 'doghouse', 'round_pond', 'osmanthus', 'pinwheel'];   // wf19c：由左到右、由上到下，沒拿到的點不畫
const HEAD_OUTFITS = ['straw_hat', 'knit_hat', 'bow_clip'];
const YARD_PET = { x: 255, y: 718, h: 270 };   // 院子小吉（前景草地、整隻看得到、不擋最下一排名牌）
// v0.9.9 房間擺設真圖（handoff §17.2）：水碗 (640,760) 120×120、盆栽 (620,140) 100×100、木頭玩具籃 (766,770) 140×110（暫定 #14）；名稱牌在物件下方
const ROOM_REAL = { water_bowl: 'waterBowl', window_plant: 'windowPlant', wood_toy_basket: 'toyBasket' };
const ROOM_REAL_SLOT = { water_bowl: [640, 760, 120, 120, 884], window_plant: [620, 140, 100, 100, 244], wood_toy_basket: [766, 770, 140, 110, 886] };
const roomStageOf = (id) => ((D.tuning.catalog || {})[id] || {}).stage || '';
function roomArt(id) { return artSrc(id) || (SK.furniture && SK.furniture[id] ? skinPath(SK.furniture[id]) : null); }
function artOrChar(id, x, y, w, h, parent) {
  const src = roomArt(id);
  if (src) parent.appendChild(imgEl(src, x, y, w, h));
  else parent.appendChild(el('div', { cls: 'abs', text: (catalogName(id) || '?')[0], style: box(x, y, w, h, { fontSize: Math.round(w * 0.5) + 'px', fontWeight: 'bold', lineHeight: h + 'px', textAlign: 'center', border: '3px dashed #2A2118', borderRadius: '16px', boxSizing: 'border-box' }) }));
}
function nameTag(parent, id, cx, topY) {
  const nm = catalogName(id), tw = 26 * nm.length + 36;
  parent.appendChild(el('div', { cls: 'abs', text: nm, style: box(cx - tw / 2, topY, tw, 44, { background: '#fff', border: '3px solid #2A2118', borderRadius: '14px', fontSize: '26px', fontWeight: 'bold', lineHeight: '38px', textAlign: 'center', boxSizing: 'border-box', whiteSpace: 'nowrap' }) }));
}
function roomOwned() {   // 已擁有的東西（furniture／outfits／owned 三處合併、去重），依 catalog.stage 分：客廳、院子、衣櫃
  const all = []; [].concat(S.owned || [], S.furniture || [], S.outfits || []).forEach((id) => { if (!all.includes(id) && U('catalog.' + id)) all.push(id); });
  return { living: all.filter((id) => roomStageOf(id) === 'livingroom' || (!roomStageOf(id) && (S.furniture || []).includes(id))),
    yard: YARD_ORDER.filter((id) => all.includes(id)).concat(all.filter((id) => roomStageOf(id) === 'yard' && !YARD_ORDER.includes(id))),
    ward: all.filter((id) => roomStageOf(id) === 'wardrobe' || (!roomStageOf(id) && (S.outfits || []).includes(id))) };
}
function showRoom(opt) {
  opt = opt || {};
  const own = roomOwned();
  if (!own.living.length && !own.yard.length && !own.ward.length) { Caption.show(U('home.roomSoon'), 'remind'); return; }
  screen = 'room'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  if (!bgLiving(root)) root.appendChild(el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { background: COL.wall }) }));   // v0.9.9 AR-01 客廳背景；牆色一整面；地板只在客廳場地才畫（wf19c 院子時右下是奶油底）
  const hasYard = own.yard.length > 0;
  let where = 'living';
  const world = el('div', { cls: 'layer', style: { pointerEvents: 'none' } }); world.dataset.name = 'room-world'; root.appendChild(world);
  const tabs = {};
  // ---- 標題、回家 ----
  root.appendChild(homeButton(() => showHome({ noDialog: true })));
  root.appendChild(el('div', { cls: 'abs', text: U('labels.room'), style: box(383, 22, 600, 76, { fontSize: '64px', fontWeight: 'bold', textAlign: 'center' }) }));
  // ---- 場地 ----
  const wear = el('div', { cls: 'abs', style: box(0, 0, 1366, 1024, { pointerEvents: 'none' }) }); wear.dataset.name = 'room-wearing';
  function drawWorld() {
    world.innerHTML = '';
    if (where === 'yard') {
      world.appendChild(el('div', { cls: 'abs', style: box(0, 222, 912, 802, { background: '#D5E8C0' }) }));
      world.appendChild(el('div', { cls: 'abs', style: box(0, 222, 912, 10, { background: '#A9C98B' }) }));
      own.yard.slice(0, 9).forEach((id) => {
        const i = Math.max(0, YARD_ORDER.indexOf(id)), idx = i < 9 ? i : own.yard.indexOf(id);
        const cx = [170, 456, 742][idx % 3], y = [232, 382, 532][Math.floor(idx / 3)];   // v0.9.3：列距 150、圖示 120、名牌在圖下 126（把小吉放前景、不擋名牌）
        const node = el('div', { cls: 'abs', style: box(0, 0, 1366, 1024) }); node.dataset.name = 'room-' + id;
        artOrChar(id, cx - 60, y, 120, 120, node); nameTag(node, id, cx, y + 126); world.appendChild(node);
      });
      { const pt = petEl('happy', YARD_PET.x, YARD_PET.y, YARD_PET.h, 'breathe'); pt.dataset.name = 'room-pet'; world.appendChild(pt); }   // 同一隻小吉：xiaoji_worn(380,990)，客廳是 (380,840)；縮到 0.9 倍才整隻放得進舞台（工程調整）
      world.appendChild(wear); refreshWear();
      return;
    }
    if (!v099Src('bgLiving')) world.appendChild(el('div', { cls: 'abs', style: box(0, 640, 1366, 384, { background: COL.floor, borderTop: '6px solid #D8C391' }) }));
    if (v099Src('bgLiving')) livingDogHouse(world);   // v0.9.10 AR-69；AR-02 白天窗拿掉（AR-68 v2 已畫窗戶）
    else if (v099Src('windowDay')) { const wd = imgEl(v099Src('windowDay'), 590, 135, 250, 125); wd.dataset.name = 'room-window'; world.appendChild(wd); }
    else {
      world.appendChild(el('div', { cls: 'abs', style: box(590, 130, 250, 130, { background: '#CFE8F7', border: '4px solid #2A2118', borderRadius: '12px', boxSizing: 'border-box' }) }));
      world.appendChild(el('div', { cls: 'abs', style: box(713, 130, 4, 130, { background: '#2A2118' }) }));
    }
    if (own.living.includes('rug') && !v099Src('bgLiving')) {   // v0.9.10 AR-68 v2 已畫地毯，不再疊舊地毯與名牌
      if (v099Src('rug')) { const rg = imgEl(v099Src('rug'), 60, 807, 360, 77); rg.dataset.name = 'room-rug'; world.appendChild(rg); }   // v0.9.9 AR-26 房間 (60,807) 360×77，底邊 884
      else world.appendChild(el('div', { cls: 'abs', style: box(60, 846, 360, 34, { background: '#C9A96B', borderRadius: '18px' }) }));
      world.appendChild(textEl(catalogName('rug'), 60, 888, 360, 28, { fontWeight: 'bold' }));   // 名稱在地毯下方，基線約 y=910
    }
    let fb = 0;
    own.living.filter((id) => id !== 'rug').forEach((id) => {
      const s = ROOM_SLOTS[id]; let x, y, w, ty;
      if (s) [x, y, w, ty] = s; else { const f = ROOM_FALLBACK[fb++ % ROOM_FALLBACK.length]; x = f[0]; y = f[1]; w = 110; ty = y + 114; }
      const node = el('div', { cls: 'abs', style: box(0, 0, 1366, 1024) }); node.dataset.name = 'room-' + id;
      const real = ROOM_REAL[id] && v099Src(ROOM_REAL[id]);
      if (real) { const [rx, ry, rw, rh, rty] = ROOM_REAL_SLOT[id]; const im = imgEl(real, rx, ry, rw, rh); node.appendChild(im); nameTag(node, id, rx + rw / 2, rty); }
      else { artOrChar(id, x, y, w, w, node); nameTag(node, id, x + w / 2, ty); }
      world.appendChild(node);
    });
    { const pt = petEl('happy', 245, 585, 300, 'breathe'); pt.dataset.name = 'room-pet'; world.appendChild(pt); }
    world.appendChild(wear); refreshWear();
  }
  function refreshWear() {
    wear.innerHTML = ''; const w = S.wearing;
    if (w) {   // 兩個場地同一個穿著狀態；院子的小吉縮到 0.9 倍，衣服跟著縮
      const y = where === 'yard', k = y ? YARD_PET.h / 300 : 1, ox = y ? YARD_PET.x : 245, oy = y ? YARD_PET.y : 585;
      if (HEAD_OUTFITS.includes(w)) artOrChar(w, ox + 84 * k, oy + 15 * k, 110 * k, 110 * k, wear); else artOrChar(w, ox + 74 * k, oy + 150 * k, 130 * k, 130 * k, wear);
    }
  }
  // ---- 場地標籤（有院子物品才畫整排）----
  function styleTabs() {
    Object.entries(tabs).forEach(([k, t]) => {
      const sel = k === where; t.b.style.background = sel ? '#FFF1CC' : '#fff'; t.b.style.border = (sel ? 7 : 4) + 'px solid #2A2118'; t.line.style.display = sel ? 'block' : 'none'; t.b.dataset.sel = sel ? '1' : '0';
    });
  }
  function go(k) { where = k; drawWorld(); styleTabs(); }
  if (hasYard) {
    [['living', 'room.living', 24], ['yard', 'room.yard', 260]].forEach(([k, key, x]) => {
      const b = el('div', { cls: 'abs btn room-tab', text: U(key), style: box(x, 124, 220, 88, { borderRadius: '20px', boxSizing: 'border-box', fontSize: '40px', fontWeight: 'bold', textAlign: 'center', lineHeight: '78px', cursor: 'pointer', zIndex: k === 'yard' ? 60 : 50, color: '#2A2118' }) });
      b.dataset.name = 'room-tab-' + k;
      const line = el('div', { cls: 'abs', style: box(30, 72 - 4, 160, 8, { background: '#1F3FA8', borderRadius: '4px', pointerEvents: 'none' }) }); b.appendChild(line);
      b.addEventListener('pointerup', () => { if (k === 'yard' && root.__yardTut) root.__yardTut(); go(k); });
      root.appendChild(b); tabs[k] = { b, line };
    });
  }
  // ---- 衣櫃（右邊常駐）----
  root.appendChild(el('div', { cls: 'abs', style: box(930, 124, 412, 688, { background: '#fff', border: '5px solid #2A2118', borderRadius: '26px', boxSizing: 'border-box' }) }));
  root.appendChild(el('div', { cls: 'abs', text: U('room.wardrobe'), style: box(930, 140, 412, 56, { fontSize: '40px', fontWeight: 'bold', textAlign: 'center', lineHeight: '56px' }) }));
  const ward = own.ward, perPage = 4; let page = 0; const pages = Math.max(1, Math.ceil(ward.length / perPage));
  const cardLayer = el('div', { cls: 'layer', style: { pointerEvents: 'none' } }); cardLayer.dataset.name = 'wardrobe'; root.appendChild(cardLayer);
  function drawCards() {
    cardLayer.innerHTML = '';
    if (!ward.length) {   // v0.9.3 wf19h：沒有衣服 → 空衣架（1076,340,120）＋ room.wardrobeEmpty（1136,520，36 pt 粗體置中），不畫空卡
      artOrChar('hanger', 1076, 340, 120, 120, cardLayer);
      const t = el('div', { cls: 'abs wardrobe-empty', text: U('room.wardrobeEmpty'), style: box(936, 490, 400, 60, { fontSize: '36px', fontWeight: 'bold', textAlign: 'center', lineHeight: '60px', whiteSpace: 'nowrap' }) }); cardLayer.appendChild(t); return;
    }
    const paged = pages > 1;   // 超過 4 件：卡 190×250、y＝210／468；4 件以內 190×276、y＝226／512
    ward.slice(page * perPage, page * perPage + perPage).forEach((id, i) => {
      const x = [948, 1146][i % 2], y = paged ? [210, 468][Math.floor(i / 2)] : [226, 512][Math.floor(i / 2)], on = S.wearing === id, ch = paged ? 250 : 276;
      const c = el('div', { cls: 'abs room-card', style: box(x, y, 190, ch, { borderRadius: '22px', boxSizing: 'border-box', cursor: 'pointer', pointerEvents: 'auto', background: on ? '#FFF1CC' : '#fff', border: on ? '9px solid #1F3FA8' : '4px solid #2A2118' }) });
      c.dataset.name = 'outfit-' + id; c.dataset.worn = on ? '1' : '0';
      const m = on ? 5 : 0;   // 9 pt 框比 4 pt 框粗 5：內容往回收，位置不跑掉
      const ic = el('div', { cls: 'abs', style: box(25 - m, 16 - m, 140, paged ? 130 : 140, { background: '#FFF1CC', border: '3px solid #2A2118', borderRadius: '22px', boxSizing: 'border-box' }) });
      artOrChar(id, 10, 10, 112, 112, ic); c.appendChild(ic);
      c.appendChild(el('div', { cls: 'abs', text: catalogName(id), style: box(-m, (paged ? 154 : 164) - m, 190, 40, { fontSize: '28px', fontWeight: 'bold', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: '40px' }) }));
      if (on) {
        const wy = paged ? 196 : 212;
        const ck = el('div', { cls: 'abs worn-mark', style: box(12 - m, wy - m, 44, 44, { background: '#0E5A32', border: '5px solid #2A2118', borderRadius: '14px', boxSizing: 'border-box' }) });
        ck.innerHTML = '<svg width="34" height="34" viewBox="0 0 64 64" style="position:absolute;left:0;top:0"><path d="M12 34 l13 14 l26 -30" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        c.appendChild(ck);
        c.appendChild(el('div', { cls: 'abs worn-text', text: U('room.wearing'), style: box(66 - m, wy - m, 120, 44, { fontSize: '30px', fontWeight: 'bold', lineHeight: '44px', whiteSpace: 'nowrap' }) }));
      }
      // 防誤觸（UIUX 追加）：按下＝同一張卡稍微縮小＋變暗（按壓回饋）；按住時手指稍微滑動不取消；
      //  放開時手指還在「按下的那張卡」範圍內才換衣服（外加 12 pt 寬容）；從別張卡滑過來、或滑到卡外放開都不算。
      let dn = null;
      const bg0 = c.style.background;   // UIUX v0.9.4 §10.3：以卡片中心為錨縮到 96%，底色略深 #F0E4B8，放開還原；回饋本身不改變穿著
      const press = (on) => { c.style.transform = on ? 'scale(0.96)' : ''; c.style.background = on ? '#F0E4B8' : bg0; c.dataset.pressed = on ? '1' : '0'; };
      c.style.transition = 'transform .08s, background .08s'; c.style.transformOrigin = '50% 50%';
      c.addEventListener('pointerdown', (ev) => { if (!ev.isPrimary) return; dn = ev.pointerId; try { c.setPointerCapture(ev.pointerId); } catch (e) {} press(true); ev.stopPropagation(); });
      c.addEventListener('pointerup', (ev) => {
        if (dn !== ev.pointerId) return; dn = null; press(false);
        const r = c.getBoundingClientRect(), sl = 12 * SCALE;   // 縮小回饋會讓框小一點，所以先還原再量
        const inside = ev.clientX >= r.left - sl && ev.clientX <= r.right + sl && ev.clientY >= r.top - sl && ev.clientY <= r.bottom + sl;
        if (!inside) return; S.wearing = S.wearing === id ? null : id; save(); drawCards(); refreshWear();
      });
      c.addEventListener('pointercancel', () => { dn = null; press(false); });
      cardLayer.appendChild(c);
    });
  }
  // v0.9.3 衣櫃翻頁（wf19f／g）：超過 4 件才出現；左 948,730,100×88、右 1224,730,100×88（樣式同小店 arrow_btn）；頁碼「n／m」1136,790 40 pt 粗體；
  //  第一頁不畫左箭頭、最後一頁不畫右箭頭（不灰、不畫禁用箭頭）；不靠滑動；不寫「上一頁／下一頁」。每次翻頁整層重畫。
  const pager = el('div', { cls: 'layer', style: { pointerEvents: 'none' } }); pager.dataset.name = 'wardrobe-pager'; root.appendChild(pager);
  function drawPager() {
    pager.innerHTML = ''; if (pages <= 1) return;
    [[-1, 948, 'room-prev'], [1, 1224, 'room-next']].forEach(([dir, x, name]) => {
      if ((dir < 0 && page === 0) || (dir > 0 && page === pages - 1)) return;
      const svg = '<svg width="52" height="80" viewBox="0 0 72 120"><path d="' + (dir < 0 ? 'M58 10 L14 60 L58 110' : 'M14 10 L58 60 L14 110') + '" fill="none" stroke="#2A2118" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const b = button('', { x, y: 730, w: 100, h: 88, name, onTap: () => { page += dir; drawCards(); drawPager(); } });
      b.style.pointerEvents = 'auto'; b.appendChild(el('div', { html: svg, style: { pointerEvents: 'none', display: 'flex' } })); pager.appendChild(b);
    });
    const pn = el('div', { cls: 'abs wardrobe-pageno', text: (page + 1) + '／' + pages, style: box(1036, 744, 200, 60, { fontSize: '40px', fontWeight: 'bold', textAlign: 'center', lineHeight: '60px' }) }); pager.appendChild(pn);   // 線框寫 1136,790＝文字基線；中心約 774
  }
  drawCards(); drawPager();
  root.appendChild(button(U('labels.backHome'), { kind: 'primary', x: 930, y: 832, w: 412, h: 104, font: 44, name: 'back-home', onTap: () => showHome({ noDialog: true }) }));
  drawWorld(); styleTabs();
  Caption.attach(root);
  // ---- 第一次教：院子在這裡（yardOpen；動作型，點「院子」才算）----
  if (hasYard && !S.tutorialsSeen.includes('yardOpen') && !opt.noTutorial) {
    const mask = el('div', { cls: 'layer fade-in', style: { zIndex: 55, pointerEvents: 'auto' } });
    mask.dataset.name = 'yard-mask';
    mask.innerHTML = '<svg width="1366" height="1024" viewBox="0 0 1366 1024"><path d="M0 0H1366V1024H0Z M280 124H460A20 20 0 0 1 480 144V192A20 20 0 0 1 460 212H280A20 20 0 0 1 260 192V144A20 20 0 0 1 280 124Z" fill="rgba(42,33,24,.62)" fill-rule="evenodd"/></svg>';
    const frame = el('div', { cls: 'abs', style: box(252, 116, 236, 104, { border: '6px solid #1F3FA8', outline: '10px solid #fff', borderRadius: '26px', zIndex: 56, pointerEvents: 'none', boxSizing: 'border-box' }) });
    const cap = el('div', { cls: 'abs hint-plain', text: U('tutorial.yardOpen'), style: box(24, 892, 880, 100, { background: '#fff', border: '4px solid #2A2118', borderRadius: '22px', boxSizing: 'border-box', fontSize: '44px', fontWeight: 'bold', textAlign: 'center', lineHeight: '92px', zIndex: 57 }) });
    cap.dataset.name = 'yard-caption';
    root.appendChild(mask); root.appendChild(frame); root.appendChild(cap);
    const f = makeFinger(root, 440, 262); f.dataset.name = 'finger-yard';
    root.__yardTut = () => { [mask, frame, cap, f].forEach((n) => n.remove()); if (!S.tutorialsSeen.includes('yardOpen')) S.tutorialsSeen.push('yardOpen'); save(); root.__yardTut = null; };
  }
}

// =========================================================================
// 小吉的小店 S14／購買確認 S15（UIUX v0.9 handoff §2–4：wf15a／wf15b／wf15／wf15d／wf16／wf16b；沒有真錢，只用金幣與零食）
//  v0.7.7（tuning.shop.visibility）：分頁＝出門用品（只列已開放的關前道具）＋小吉的小物（shopDecor 功能開放後）；
//  只有一個分頁時不畫分頁列、卡片從 y=200 起；兩個分頁時分頁列 183／695,168,488×88、卡片 y=276 起。未開放的東西完全不顯示。
//  ・L12–L14（shopVisit 已開、shopPurchase 未開，wf15a）：卡片只有圖、持有數、名稱、說明；沒有價錢、沒有買下鈕；金幣牌沒有點心櫃那行。
//  ・L15 起（wf15b／wf15）：價錢 740,y+64（38 pt）／零食價 740,y+112（32 pt）＋「買下」943,y+23,220×104；金幣牌高 124、多一行 shop.snackLeft。
//  ・背包滿 9 份／小物已買：拿掉價錢與「買下」，卡底 #F7F1E3＋虛線框（14/8），勾 803,y+43,64×64＋那一句 34 pt（887,y+89）。不用灰色按鈕。
//  ・小吉的小物（wf15d）：圖（線稿 90 pt）、名稱 343,y+90、價錢 740,y+88（40 pt）、買下；只收金幣（金幣牌沒有點心櫃行）。
//  頂端：標題 64 pt（683,86）、副標 34 pt（683,134）、金幣牌 1000,24,342×80；「買下」＝麥黃色次要鈕；確認窗「先不要」最上、綠色、最大；點暗幕＝先不要。
// =========================================================================
const DECOR = () => D.tuning.shop.decor || { listOrder: [], items: {} };
const decorOwned = (id) => { const d = DECOR().items[id] || {}; return (d.kind === 'outfit' ? S.outfits : S.furniture).includes(id); };
function checkMark(x, y, sz) {
  return el('div', { cls: 'abs', html: '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64"><rect x="2.5" y="2.5" width="59" height="59" rx="14" fill="#0E5A32" stroke="#2A2118" stroke-width="5"/><path d="M13 33 l13 14 l26 -29" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>', style: box(x, y, sz, sz, { display: 'flex' }) });
}
function showShop(tab, page) {
  const tabs = [['pre', U('shop.tabPreLevel')]];
  if (shopDecorOpen()) tabs.push(['decor', U('shop.tabDecor')]);
  if (tab === undefined && shopDecorOpen() && !S.tutorialsSeen.includes('U30b')) tab = 'decor';   // v0.7.10：tutorialsSeen 還沒有 U30b（L30 之後第一次進小店）→ 停在「小吉的小物」並播 U30b；有了之後預設「出門用品」
  tab = tabs.some((t) => t[0] === tab) ? tab : 'pre'; page = page || 0;
  screen = 'shop'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  root.dataset.name = 'shop-' + tab + (shopPurchaseOpen() ? '' : '-visit');
  bgRoom(root, { floorY: 860 });
  S.seenShopHint = true;
  const isPre = tab === 'pre', buyable = shopPurchaseOpen();
  root.appendChild(button(U('labels.home'), { x: 24, y: 24, w: 208, h: 88, icon: icon('home'), font: 40, always: true, name: 'home', onTap: () => showHome() }));
  root.appendChild(el('div', { cls: 'abs', text: U('shop.title'), style: box(383, 22, 600, 76, { fontSize: '64px', fontWeight: 'bold', textAlign: 'center', lineHeight: '76px' }) }));
  root.appendChild(el('div', { cls: 'abs', text: U('shop.subtitle'), style: box(383, 98, 600, 46, { fontSize: '34px', fontWeight: 'bold', textAlign: 'center', color: '#4A3F36' }) }));
  // 金幣牌（shopBalanceAlways）：出門用品頁且可付款（L15 起）才多一行 shop.snackLeft（牌高 124）；L12–L14 與小物頁 80 高
  const snackLine = isPre && buyable;
  const plate = el('div', { cls: 'card', style: box(1000, 24, 342, snackLine ? 124 : 80, { boxSizing: 'border-box', borderWidth: '4px', borderRadius: '22px' }) });
  plate.dataset.name = 'shop-balance';
  plate.appendChild(imgEl(skinPath(SK.shop.coin), 14, 14, 44, 44));
  plate.appendChild(el('div', { cls: 'abs', text: U('shop.balance', { n: S.coins }), style: box(66, 12, 266, 48, { fontSize: '36px', lineHeight: '48px', textAlign: 'left', fontWeight: 'bold', whiteSpace: 'nowrap' }) }));
  if (snackLine) plate.appendChild(el('div', { cls: 'abs', text: U('shop.snackLeft', { n: S.cabinet.snack || 0 }), style: box(14, 72, 320, 38, { fontSize: '30px', lineHeight: '38px', textAlign: 'left', fontWeight: 'bold', whiteSpace: 'nowrap' }) }));
  root.appendChild(plate);
  if (tabs.length > 1) tabs.forEach(([k, label], i) => {     // tabBarWhenSingleTab=false
    const sel = tab === k;
    const b = button('', { kind: sel ? 'dark' : 'secondary', x: 183 + i * 512, y: 168, w: 488, h: 88, font: 44, name: 'tab-' + k, onTap: () => showShop(k, 0) });
    if (sel) b.appendChild(el('span', { html: '<svg width="48" height="44" viewBox="0 0 48 44"><path d="M4 22 l14 16 l26 -34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>', style: { display: 'flex', marginRight: '6px' } }));
    b.appendChild(el('span', { text: label, style: { fontSize: '44px', fontWeight: 'bold' } }));
    root.appendChild(b);
  });
  Caption.attach(root);
  const ids = isPre ? unlockedPreItems() : (DECOR().listOrder || []).filter((id) => DECOR().items[id]);
  const pages = Math.max(1, Math.ceil(ids.length / 3));
  const cardY0 = tabs.length > 1 ? 276 : 200;
  // 買好：出門用品一般播 bought、剛好買到第 maxPerKind 份 → 只播 inventoryFull；小物播 decorBought（提醒型）
  const afterBuy = (id) => {
    showShop(tab, page);
    if (!isPre) { Caption.show(U('shop.decorBought'), 'remind'); return; }
    if ((S.inventory[id] || 0) >= invMax()) { Caption.show(U('shop.inventoryFull'), 'remind'); return; }
    Caption.show(U('shop.bought'), 'line'); setTimeout(() => { if (screen === 'shop' && Caption.kind === 'line') Caption.hide(); }, 2000);
  };
  const cards = [];
  ids.slice(page * 3, page * 3 + 3).forEach((id, i) => {
    const y = cardY0 + i * 166;
    const have = S.inventory[id] || 0;
    const full = isPre && buyable && have >= invMax();
    const owned = !isPre && decorOwned(id);
    const stopped = full || owned;
    const card = el('div', { cls: 'card', style: box(183, y, 1000, 150, { boxSizing: 'border-box', borderWidth: '5px', borderRadius: '26px' }) });
    if (stopped) Object.assign(card.style, { background: '#F7F1E3', borderStyle: 'dashed' });
    card.dataset.name = 'card-' + id; cards.push(card);
    // 卡內座標＝線框座標 −(183＋5, y＋5)
    const src = isPre ? shopSrc(id, 90) : artSrc(id);
    const pic = el('div', { cls: 'abs', style: box(15, 14, 112, 112, { background: '#FFF1CC', border: '4px solid #2A2118', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }) });
    if (src) pic.appendChild(el('img', { src, style: { width: '90px', height: '90px' } }));
    card.appendChild(pic);
    if (isPre && (have > 0 || !buyable)) card.appendChild(heldBadge(have, 67, 93, { w: 84, h: 44, font: 32, bg: '#2A2118', r: 14 }));   // wf15／wf15a：徽章 255,y+98   // 只能領取時一律顯示持有數（含 0）
    if (isPre) {
      card.appendChild(el('div', { cls: 'abs', style: box(155, 18, 440, 56, { textAlign: 'left', fontSize: '44px', whiteSpace: 'nowrap', fontWeight: 'bold' }), text: preName(id) }));
      card.appendChild(el('div', { cls: 'abs', text: preDesc(id), style: box(155, 82, 440, 44, { textAlign: 'left', fontSize: '32px', fontWeight: 'bold', color: '#4A3F36', whiteSpace: 'nowrap' }) }));
    } else card.appendChild(el('div', { cls: 'abs', style: box(155, 46, 420, 56, { textAlign: 'left', fontSize: '44px', whiteSpace: 'nowrap', fontWeight: 'bold' }), text: U('catalog.' + id) }));
    if (isPre && !buyable) { root.appendChild(card); return; }   // wf15a：L12–L14 只能領取，右側留白
    const price = isPre ? PRE().items[id].price : DECOR().items[id].price;
    if (stopped) {
      card.appendChild(checkMark(615, 38, 64));
      card.appendChild(el('div', { cls: 'abs', text: U(full ? 'shop.inventoryFull' : 'shop.decorOwned'), style: box(699, 46, 290, 48, { fontSize: '34px', fontWeight: 'bold', textAlign: 'left', whiteSpace: 'nowrap', lineHeight: '48px' }) }));
    } else {
      if (isPre) {
        card.appendChild(el('div', { cls: 'abs', text: U('shop.priceCoins', { n: price.coins }), style: box(552, price.snack ? 18 : 40, 200, 48, { fontSize: '38px', fontWeight: 'bold', textAlign: 'left', whiteSpace: 'nowrap' }) }));
        if (price.snack) card.appendChild(el('div', { cls: 'abs', text: U('shop.priceSnack', { n: price.snack }), style: box(552, 72, 200, 44, { fontSize: '32px', fontWeight: 'bold', textAlign: 'left', whiteSpace: 'nowrap' }) }));
      } else card.appendChild(el('div', { cls: 'abs', text: U('shop.priceCoins', { n: price.coins }), style: box(552, 46, 200, 50, { fontSize: '40px', fontWeight: 'bold', textAlign: 'left', whiteSpace: 'nowrap' }) }));
      card.appendChild(button(U('shop.buy'), { kind: 'wheat', x: 755, y: 18, w: 220, h: 104, font: 40, name: 'buy-' + id, onTap: () => {
        const coinsOk = S.coins >= price.coins, snackOk = isPre && !!price.snack && (S.cabinet.snack || 0) >= price.snack;
        if (!coinsOk && !snackOk) { Caption.show(U('shop.notEnoughCoins'), 'remind'); return; }    // 不進確認窗、不灰鈕、不催促
        buyPopup(id, isPre, price, afterBuy);
      } }));
    }
    root.appendChild(card);
  });
  if (pages > 1) {   // 翻頁：大箭頭 24／1202,360,140×280；頁碼 40 pt（683,806）
    // wf15d／wf15 兩邊箭頭都畫（第 1 頁也有「上一頁」、最後一頁也有「下一頁」）：交接文件沒寫到頭怎麼辦，工程假設＝循環（第 1 頁按上一頁到最後一頁）
    pagerArrow(root, -1, 24, 360, 'shop-prev', () => showShop(tab, (page - 1 + pages) % pages));
    pagerArrow(root, 1, 1202, 360, 'shop-next', () => showShop(tab, (page + 1) % pages));
    root.appendChild(el('div', { cls: 'abs', text: (page + 1) + '／' + pages, style: box(483, 766, 400, 52, { fontSize: '40px', fontWeight: 'bold', textAlign: 'center' }) }));
  }
  // 進小店的開放教學：出門用品頁＝小店開門（U12b、U12c）／開放購買（U15a、U15b：手指在第一張卡）；小物頁＝U30b
  // 已開放購買時，小店開門那幾句視為看過（不倒著教）
  if (isPre && buyable) allFeatures().filter((f) => f.kind === 'shopVisit').forEach((f) => (f.tutorialLines || []).map(tipId).filter((id) => tipPhase(id, f) === 'shop').forEach(markTip));
  const tips = isPre ? tipsFor('shop') : tipsFor('decorTab');
  if (tips.length) captionSeq(tips.map((t) => ({ text: tipText(t.id), kind: tipKind(t.id), mark: t.id,
    before: () => { if (tipKind(t.id) === 'action' && cards[0]) { const f = makeFinger(root, 683, 285); f.dataset.name = 'finger-card'; } } })), () => screen === 'shop' && root.isConnected);
  // S15 購買確認（UIUX v0.9 wf16／wf16b）：窗 233,96,900×760；圖示 283,132,120×120；標題 52 pt（443,194）；說明 34 pt；
  //  主鈕「先不要」293,292,780×140（綠、最上）；付款鈕 293,456／293,620,780×140（麥黃）；用零食付時 paySnackNote（y=814）。
  //  第一次出現時 U15c：窗頂外緣字條 383,18,600×72（44 pt，提醒型）。窗內座標＝線框座標 −(239,102)
  function buyPopup(id, isPre, price, done) {
    document.querySelectorAll('[data-name="finger-card"]').forEach((f) => f.remove()); Caption.hide();   // 窗打開：U15b 手指與字條收起（一次一件事）
    const sub = el('div', { cls: 'layer fade-in', style: { pointerEvents: 'auto', zIndex: 40 } });
    sub.appendChild(el('div', { cls: 'dim' }));
    const q = el('div', { cls: 'popup', style: box(233, 96, 900, 760) }); sub.appendChild(q);
    const close = () => sub.remove();
    const nm = isPre ? preName(id) : U('catalog.' + id);
    const src = isPre ? shopSrc(id, 92) : artSrc(id);
    const pic = el('div', { cls: 'abs', style: box(44, 30, 120, 120, { background: '#FFF1CC', border: '4px solid #2A2118', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }) });
    if (src) pic.appendChild(el('img', { src, style: { width: '92px', height: '92px' } }));
    q.appendChild(pic);
    q.appendChild(el('div', { cls: 'abs', text: U('shop.buyConfirmTitle', { item: nm }), style: box(204, 34, 640, 66, { textAlign: 'left', fontSize: '52px', fontWeight: 'bold', whiteSpace: 'nowrap' }) }));
    if (isPre) q.appendChild(el('div', { cls: 'abs', text: preDesc(id), style: box(204, 108, 640, 44, { textAlign: 'left', fontSize: '34px', fontWeight: 'bold', color: '#4A3F36', whiteSpace: 'nowrap' }) }));
    const msg = el('div', { cls: 'abs', text: '', id: 'buy-msg', style: box(40, 152, 820, 34, { fontSize: '28px', textAlign: 'center', color: '#7A3B14', fontWeight: 'bold' }) }); q.appendChild(msg);
    const ct = tipsFor('confirm')[0];
    if (ct) {
      sub.appendChild(el('div', { cls: 'abs hint-plain', id: 'buy-tip', text: tipText(ct.id), style: box(383, 18, 600, 72, { background: '#fff', border: '5px solid #2A2118', borderRadius: '22px', fontSize: '44px', fontWeight: 'bold', textAlign: 'center', lineHeight: '62px', boxSizing: 'border-box', whiteSpace: 'nowrap' }) }));
      markTip(ct.id);
    }
    q.appendChild(button(U('shop.buyConfirmPrimary') === 'buyConfirmNo' ? U('shop.buyConfirmNo') : U('shop.buyConfirmPrimary'), { kind: 'primary', x: 54, y: 190, w: 780, h: 140, font: 64, name: 'buy-no', onTap: close }));
    const payBtn = (label, sub2, y, name, fn) => {
      const b = button('', { kind: 'wheat', x: 54, y, w: 780, h: 140, name, onTap: fn });
      b.style.flexDirection = 'column'; b.style.gap = '4px';
      b.appendChild(el('span', { text: label, style: { fontSize: '52px', fontWeight: 'bold' } })); b.appendChild(el('span', { text: sub2, style: { fontSize: '40px', fontWeight: 'bold' } }));
      q.appendChild(b);
    };
    const finish = () => { save(); close(); done(id); };
    const addOne = () => {
      if (isPre) { S.inventory[id] = Math.min(invMax(), (S.inventory[id] || 0) + 1); return; }
      const bag = (DECOR().items[id] || {}).kind === 'outfit' ? 'outfits' : 'furniture';   // shop.decor.owned.saveField
      if (!S[bag].includes(id)) S[bag].push(id);
    };
    const snackPay = isPre && price.snack;
    payBtn(snackPay ? U('shop.payWithCoins') : U('shop.buyConfirmYes'), U('shop.priceCoins', { n: price.coins }), 354, snackPay ? 'pay-coins' : 'buy-yes', () => {
      if (S.coins < price.coins) { msg.textContent = U('shop.notEnoughCoins'); return; }
      S.coins -= price.coins; addOne(); finish();
    });
    if (snackPay) {
      payBtn(U('shop.payWithSnack'), U('shop.priceSnack', { n: price.snack }), 518, 'pay-snack', () => {
        if ((S.cabinet.snack || 0) < price.snack) { msg.textContent = U('shop.notEnoughSnack'); return; }
        S.cabinet.snack -= price.snack; addOne(); finish();
      });
      q.appendChild(el('div', { cls: 'abs', text: U('shop.paySnackNote'), style: box(40, 674, 820, 46, { fontSize: '34px', fontWeight: 'bold', textAlign: 'center' }) }));
    }
    sub.querySelector('.dim').addEventListener('pointerup', close);      // 點暗幕＝先不要
    root.appendChild(sub);
  }
}

// =========================================================================
// 設定（S9、wf08）：六項開／關，存 localStorage。音效、音樂在原型沒有作用（沒有聲音）
// =========================================================================
function toggleBadge(on) {
  return el('span', { text: on ? U('settings.on') : U('settings.off'), style: { width: '140px', height: '72px', lineHeight: '64px', fontSize: '44px', borderRadius: '16px', marginRight: '16px',
    background: on ? COL.primary : COL.toggleOff, color: on ? '#fff' : COL.ink, border: '4px solid #2A2118', textAlign: 'center' } });
}
// 整列可點；文字寫「開／關」，不只靠顏色（UIUX §3.8）。label 若空就用 settingsRows 的名稱
function toggleRow(x, y, w, h, label, key, onChange) {
  const row = button('', { x, y, w, h, font: 36, name: 'set-' + key, onTap: () => { S.settings[key] = !S.settings[key]; save(); paint(); onChange && onChange(S.settings[key]); } });
  const paint = () => {
    row.innerHTML = '';
    row.appendChild(el('span', { text: label, style: { flex: 1, textAlign: 'left', paddingLeft: '30px', fontSize: '36px' } }));
    row.appendChild(toggleBadge(!!S.settings[key]));
    row.dataset.on = S.settings[key] ? '1' : '0';
  };
  paint();
  return row;
}
function showSettings() {
  screen = 'settings'; clearStage();
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: 880 });
  root.appendChild(homeButton(() => showHome()));
  root.appendChild(textEl(C.text.settingsTitle, 383, 14, 600, 64));
  C.text.settingsRows.forEach(([k, label], i) => root.appendChild(toggleRow(440, 116 + 116 * i, 900, 96, label, k)));
  root.appendChild(mamaEl('idle', 60, 610, 280));
  root.appendChild(petEl('happy', 220, 690, 220, 'breathe'));
  root.appendChild(button(C.text.settingsDone, { kind: 'primary', x: 540, y: 816, w: 700, h: 100, font: 48, name: 'settings-done', onTap: () => showHome() }));
  if (C.text.settingsProtoNote) root.appendChild(textEl(C.text.settingsProtoNote, 440, 936, 900, 28, { color: '#5A4C3C' }));
}

// =========================================================================
// 回想剛才的故事（S12、wf12、UIUX §13.5–13.6）：大卡片＋左右大箭頭，只列已看過的關
// =========================================================================
function seenStoryLevels() {
  const out = [];
  LEVELS.forEach((lv, i) => {
    const intro = !!(lv.storyIntro && S.storySeen[lv.id + ':intro']), outro = !!(lv.storyOutro && S.storySeen[lv.id + ':outro']);
    const milestone = !!(lv.storyMilestone && S.storySeen[lv.id + ':milestone']);
    if (intro || outro || milestone) out.push({ idx: i, intro, outro, milestone });
  });
  return out;
}
let recallPos = 0;
function recallScreen(focusIdx) {
  screen = 'recall'; clearStage();
  const list = seenStoryLevels();
  if (focusIdx != null) { const k = list.findIndex((e) => e.idx === focusIdx); if (k >= 0) recallPos = k; }
  recallPos = Math.max(0, Math.min(list.length - 1, recallPos));
  const root = el('div', { cls: 'layer' }); stage.appendChild(root); fadeIn(root);
  bgRoom(root, { living: true, floorY: 640 });
  root.appendChild(homeButton(() => showHome()));
  root.appendChild(textEl(U('storyRecall.entry'), 283, 12, 800, 56));
  root.appendChild(textEl(C.text.recallSub, 383, 82, 600, 32, { color: '#5A4C3C' }));
  Caption.attach(root);
  if (!list.length) { Caption.show(C.text.recallEmpty, 'line'); return; }
  const cur = list[recallPos], lv = LEVELS[cur.idx];
  const card = el('div', { cls: 'popup', style: box(196, 150, 974, 630) }); root.appendChild(card);
  card.appendChild(textEl(U('labels.levelN', { n: lv.order }), 0, 24, 962, 44, { color: '#5A4C3C' }));
  card.appendChild(textEl(plainTitle(lv), 0, 84, 962, 64));
  card.appendChild(textEl(C.text.recallBlurb[lv.id] || '', 0, 178, 962, 32, { color: '#5A4C3C' }));
  const parts = [];
  if (cur.intro) parts.push(['intro', U('storyRecall.intro')]);
  if (cur.outro) parts.push(['outro', U('storyRecall.outro')]);
  if (cur.milestone) parts.push(['milestone', U('storyRecall.milestone')]);
  const pitch = parts.length > 2 ? 100 : 146, bh = parts.length > 2 ? 90 : 120;
  parts.forEach(([which, label], i) => card.appendChild(button(label, { kind: i === 0 ? 'primary' : 'secondary', x: 201, y: 250 + i * pitch, w: 560, h: bh, font: parts.length > 2 ? 48 : 56, name: 'recall-' + which, onTap: () => playRecall(cur.idx, which) })));
  const dots = el('div', { cls: 'abs', style: { left: '0', width: '962px', top: '560px', display: 'flex', gap: '40px', justifyContent: 'center' } }); card.appendChild(dots);
  list.forEach((e, k) => dots.appendChild(el('div', { cls: 'recall-dot', style: { width: '32px', height: '32px', borderRadius: '50%', border: '5px solid #2A2118', background: k === recallPos ? '#2A2118' : '#fff' } })));
  // 左右大箭頭 140×280（遠大於 88pt）；第一關／最後一關那側不出現（不用灰掉的按鈕）
  const arrow = (dir, x) => {
    const svg = '<svg width="72" height="120" viewBox="0 0 72 120"><path d="' + (dir < 0 ? 'M58 10 L14 60 L58 110' : 'M14 10 L58 60 L14 110') + '" fill="none" stroke="#2A2118" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const b = button('', { x, y: 357, w: 140, h: 280, name: dir < 0 ? 'recall-prev' : 'recall-next', onTap: () => { recallPos += dir; recallScreen(); } });
    b.appendChild(el('div', { html: svg, style: { pointerEvents: 'none', display: 'flex' } }));
    root.appendChild(b);
    root.appendChild(textEl(dir < 0 ? C.text.recallPrev : C.text.recallNext, x, 646, 140, 28, { color: '#5A4C3C' }));
  };
  if (recallPos > 0) arrow(-1, 24);
  if (recallPos < list.length - 1) arrow(1, 1202);
  Caption.show(C.text.recallFooter, 'line');
}
function playRecall(idx, which) {
  const lv = LEVELS[idx], lines = which === 'intro' ? lv.storyIntro : which === 'milestone' ? lv.storyMilestone : lv.storyOutro;
  const sc = (C.story.scene[lv.id] || {})[which] || 'home';
  // 自願重看：保留跳過與回家，不出確認窗；不改任何存檔（不重複發獎勵）
  playStory(lines, { seg: lv.id + '_' + (which === 'milestone' ? 'ms' : which), scene: sc, title: (which === 'intro' ? U('storyRecall.intro') : which === 'milestone' ? U('storyRecall.milestone') : U('storyRecall.outro')) + '　' + levelTitle(lv), noConfirm: true, force: true }, () => recallScreen(idx));
}

// =========================================================================
// 家中短選項（wf13、UIUX §13.7）：D01 在第 2 關獎勵後第一次進小吉的家；D10 在升 Lv2 後回到小吉的家
// 對話資料讀 tuning.uiCopy.dialogue（企劃檔）。一次進家只出一則；沒有答錯
// =========================================================================
function dialogData(id) { return ((D.tuning.uiCopy || {}).dialogue || {})[id]; }
function nextHomeDialog() {
  const d01 = dialogData('D01');
  if (d01 && d01.trigger === 'firstEnterHomeAfterL2' && S.cleared.L002 && !S.dialogSeen.D01) return 'D01';
  return S.pendingDialogs.find((k) => dialogData(k) && !S.dialogSeen[k]) || null;
}
function homeDialog(root, id, aff) {
  const d = dialogData(id);
  const ov = el('div', { cls: 'layer fade-in', style: { zIndex: 160 } }); root.appendChild(ov);
  ov.appendChild(el('div', { cls: 'dim' }));                 // 沒有「安全選項」，點暗幕不關
  const card = el('div', { cls: 'popup', style: box(241, 90, 1000, 850) }); ov.appendChild(card);
  const tag = (txt) => el('div', { cls: 'abs', style: box(78, 85, 170, 58, { background: COL.info, color: '#fff', borderRadius: '14px', border: '4px solid #2A2118', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }), text: txt });
  const faceFor = (a) => petFaceFor({ action: a || '' });
  ov.appendChild(button(U('labels.home'), { x: L.home.x, y: L.home.y, w: L.home.w, h: L.home.h, icon: icon('home'), font: 40, z: 170, always: true, name: 'home', onTap: () => ov.remove() }));
  card.appendChild(textEl(C.text.dialogTitle, 0, 22, 988, 44, { color: '#5A4C3C' }));
  card.appendChild(tag(C.story.names.pet));
  card.appendChild(textEl(d.line, 0, 158, 988, 64, { textAlign: 'center' }));
  d.choices.forEach((c, i) => card.appendChild(button(c.text, { x: 100, y: 298 + i * 130, w: 800, h: 110, font: 44, name: 'dlg-' + c.id, onTap: () => choose(c) })));
  card.appendChild(textEl(C.text.dialogFooter, 0, 764, 988, 32, { color: '#5A4C3C' }));
  function choose(c) {
    S.dialogSeen[id] = true; S.pendingDialogs = S.pendingDialogs.filter((k) => k !== id);
    const up = addAffection(c.affection || 0);
    aff.update(S.affection); save();
    // 小吉的反應：同樣大字（沒有反應字時用動作或一句預設）
    card.innerHTML = '';
    card.appendChild(textEl(C.text.dialogTitle, 0, 22, 988, 44, { color: '#5A4C3C' }));
    card.appendChild(tag(C.story.names.pet));
    const txt = c.reaction || (c.petAction ? '（' + c.petAction + '）' : C.text.dialogFallbackReaction);
    card.appendChild(textEl(txt, 0, 160, 988, 64, { textAlign: 'center' }));
    const face = faceFor(c.petAction);
    card.appendChild(stillWrap('pet', face, 380, 280, 240, 260, '', petSrc(face)));   // 追加：家裡短選項的反應原本是舊線稿小吉
    floatHearts(card, 500, 500, 3);
    if (c.reaction && c.petAction) card.appendChild(textEl('（' + c.petAction + '）', 0, 560, 988, 36, { color: '#5A4C3C' }));
    card.appendChild(button(C.text.dialogOk, { kind: 'primary', x: 200, y: 640, w: 600, h: 128, font: 72, name: 'dlg-ok', onTap: () => {
      if (up) levelUpScreen(up.to, () => showHome({ noDialog: true }), { crossed: up.crossed, from: up.from });
      else showHome({ noDialog: true });
    } }));
  }
}

// =========================================================================
// 開發者快捷：?debug=1 顯示工具列；window.DEV 供自動測試
// =========================================================================
function devBar() {
  const bar = el('div', { cls: 'devbar' });
  const add = (t, f) => { const b = el('button', { text: t }); b.addEventListener('pointerup', (e) => { e.stopPropagation(); f(); }); b.addEventListener('pointerdown', (e) => e.stopPropagation()); bar.appendChild(b); };
  add('過關', () => DEV.win()); add('扣數值', () => DEV.drain()); add('洗牌', () => R && doShuffle());
  LEVELS.forEach((lv, i) => add('L' + (i + 1), () => DEV.goto(i + 1)));
  add('好感+10', () => { addAffection(10); if (screen === 'home') showHome(); });
  add('重置存檔', () => { localStorage.removeItem(C.save.key); location.href = location.pathname + '?debug=1'; });
  stage.appendChild(bar);
}
// 測試用：把 R 裡可 JSON 的欄位（不含關卡定義與亂數函式）存起來／還原，讓「找盤面」不留下痕跡、重現時起點一致
const RT_SKIP = { _pristine: 1, lv: 1, vdef: 1, rnd: 1, spawnRnd: 1, grid: 1, casc: 1 };
const rtSnap = () => { const o = {}; Object.keys(R).forEach((k) => { if (!RT_SKIP[k] && typeof R[k] !== 'function') { try { o[k] = clone(R[k]); } catch (e) { /* 跳過 */ } } }); return o; };
const rtRestore = (o) => { Object.keys(o).forEach((k) => { R[k] = clone(o[k]); }); };
window.DEV = {
  win() { if (R && R.phase === 'play' && !R.locked) { R.goals.forEach((g) => (g.cur = goalTarget(g))); if (R.vitals.mood && R.goals.some((g) => g.type === 'reachMeter')) R.vitals.mood.v = 100; renderLeft(); levelComplete(); } },
  drain(kind) {  // 把兩條（或只 kind 那條）扣到剩 1，並關掉保底／自動點心 → 下一個有效交換就會停下
    if (!R || !R.vdef) { Caption.show('這一關沒有狀態條（加 ?tired=1 試玩）', 'remind'); return; }
    for (const k in R.vitals) {
      if (kind && k !== kind) { R.vitals[k].v = R.vitals[k].max; continue; }       // drain('mood')：只扣心情，體力補滿
      R.vitals[k].v = 1; delete R.vitals[k].floor; if (kind || !R.vitals[k].decay.length) R.vitals[k].decay = [{ on: 'move', amount: kind ? 60 : 5 }];   // 指定 kind：每步扣 60，抵得過連鎖補回的量
    }
    if (kind && R.vdef && R.vdef.refill) R.vdef.refill = R.vdef.refill.filter((rule) => !(rule.effects && rule.effects[kind]));   // 測試用：這條不再被消除補回
    R.carry = { snack: 0, feed: 0, toy: 0 }; R.autoSnack = false; renderLeft();
  },
  noDecay() { if (R) { for (const k in R.vitals) { R.vitals[k].decay = []; delete R.vitals[k].floor; } R.autoSnack = false; } },   // 測試用：每步不扣條（只看消除補了多少）
  conv() { return R && Object.assign({}, R.conv); },   // 測試用：目前的換算累積（v0.7.15 檢查 comfort 沒讓它變 NaN）
  tiles() { return Object.entries(C.tiles).map(([ch, t]) => { const im = IMG[SK.tiles[t.tile]]; return Object.assign({ ch }, t, { file: SK.tiles[t.tile], loaded: !!(im && im.complete && im.naturalWidth > 0), w: im && im.naturalWidth, h: im && im.naturalHeight }); }); },   // 測試用：五格對照＋圖是否載入
  setVital(k, v, kind) { if (R && R.vitals[k]) { R.vitals[k].v = v; renderMeters(); barsSync(kind || 'move', [k]); } },   // 測試用：直接設某條數值（照一步結算補間）
  // v0.7.17 小吉／連續條（測試、截圖用）
  pet(o) { const ps = (o === 'home' ? HOME_STAGE : (V && V.petStage)) || HOME_STAGE; return ps ? ps.debug() : null; },
  petStage(o) { return (o === 'home' ? HOME_STAGE : (V && V.petStage)) || HOME_STAGE; },
  petForce(kind, opt) { const ps = (V && V.petStage && screen === 'level') ? V.petStage : HOME_STAGE; return ps ? ps.force(kind, opt) : false; },
  petBars(o) { if (!R) return; for (const k in o) if (R.vitals[k]) R.vitals[k].v = R.vitals[k].max * o[k] / 100; barsSync((o && o.kind) || 'move'); },
  barGrow() { return (V && V.barGrowInfo) || null; },
  barShown() { return V && V.barShown ? Object.assign({}, V.barShown) : null; },
  barLog() { return (V && V.barLog) || []; },
  glowLog() { return (V && V.glowLog) || []; },
  swapProbe() { if (V && V.petStage) { V.petStage.onSwap(); setTimeout(() => V.petStage && V.petStage.onMoveEnd(), 400); } },   // 測試用：直接設某條數值
  goto(n) { startLevel(Math.max(0, Math.min(LEVELS.length - 1, n - 1)), { fresh: true }); },
  state() {
    return { screen, phase: R && R.phase, level: R && R.lv.id, moves: R && R.moves, locked: R && R.locked, blockBoard: R && R.blockBoard,
      goals: R && R.goals.map((g) => [g.type, g.cur, goalTarget(g)]), vitals: R && Object.fromEntries(Object.entries(R.vitals).map(([k, v]) => [k, v.v])), vitalMax: R && Object.fromEntries(Object.entries(R.vitals).map(([k, v]) => [k, v.max])), items: R && R.items && R.items.slice(), coins: S.coins, owned: S.owned && S.owned.slice(),
      tut: R && R.tut && R.tut.step, caption: Caption.node && !Caption.node.classList.contains('hidden') ? Caption.node.textContent : null,
      hintStage: R && R.hint && R.hint.stage, autoSnack: R && R.autoSnack, wearing: S.wearing, affection: S.affection, affLevel: affLevel(S.affection), cabinet: S.cabinet, inventory: S.inventory, difficulty: DIFF, brought: R && R.broughtIds, keepNoteFor: S.keepNoteFor, unlockedFeatures: S.unlockedFeatures.slice(), featureGiftsGiven: Object.assign({}, S.featureGiftsGiven), tutorialsSeen: S.tutorialsSeen.slice(), pendingGifts: S.pendingGifts.map((g) => Object.assign({}, g)), practiceTopUps: Object.assign({}, S.practiceTopUps), furniture: S.furniture.slice(), outfits: S.outfits.slice(), s2Caption: (() => { const c = document.getElementById('s2-caption'); return c && !c.classList.contains('hidden') ? c.textContent : null; })(), caption2: Caption.node && !Caption.node.classList.contains('hidden') ? Caption.node.textContent : null };
  },
  hint() { return R && bestHint(R); },
  geom() { return V && { bx: V.bx, by: V.by, ts: V.ts, rows: R.rows, cols: R.cols }; },
  grid() { return R && R.grid.map((r) => r.join('')); },
  board() { return R && { grid: R.grid.map((r) => r.join('')), leaf: R.leaf.map((r) => r.slice()), jam: R.jam.map((r) => r.slice()), lineMin: R.lineMin, moves: R.moves, lineClears: R.lineClears || 0, jamShake: V.jamShake ? performance.now() - V.jamShake.t0 : null, jamTaps: R.jamTaps || 0, jamWiped: R.jamWiped || 0, vitals: Object.fromEntries(Object.entries(R.vitals).map(([k, v]) => [k, { v: v.v, max: v.max, cells: v.cells, growthMax: v.growthMax }])), groups: R.groups, goals: R.goals.map((g) => g.cur) }; },
  // 測試用：直接擺盤面。layout＝每列一個字串；leaf／jam＝[[r,c]…]
  setBoard(o) {
    if (!R) return false;
    if (o.reset) { if (R._pristine) rtRestore(R._pristine); R.moves = 0; R.locked = false; Object.keys(R.vitals).forEach((k) => { R.vitals[k].v = R.vitals[k].max; }); R.casc.lastSettled = 0; R.casc.bag = 0; renderMeters(); renderLeft(); }   // 測試用：回到「第 0 步、兩條全滿」，讓找盤面與重現的起點一樣   // 測試用：固定補子亂數，同一個盤面＋種子可重現同一串連鎖
    if (o.layout) R.grid = E.fromLayout(o.layout);
    R.leaf = E.zeros(R.rows, R.cols); R.jam = E.zeros(R.rows, R.cols);
    (o.leaf || []).forEach(([r, c]) => { R.leaf[r][c] = 1; }); (o.jam || []).forEach(([r, c]) => { R.jam[r][c] = 1; });
    if (o.lineMin != null) R.lineMin = o.lineMin;
    if (o.spawnSeed != null) R.spawnRnd = E.rng(o.spawnSeed);
    buildTiles(); clearHint(); return true;
  },
  // ---- v0.7.12 連續崩塌（測試用）----
  casc() { return R && { plan: CASC_PLAN, reduce: reduceMotion(), ...R.casc, bonusOn: cascBonusOn(R.lv), newThing: !!LEVELS.find((l) => l.id === 'L020' && l.newThing), boardElements: ((D.tuning.unlock || {}).boardElements || []).map((b) => b.id), tuning: { fx: !!CASCFX(), bonus: D.tuning.cascadeBonus } }; },
  cascPlan(p) { return applyCascadePlan(p); },
  reduce(on) { REDUCE_OVERRIDE = on === null || on === undefined ? null : !!on; return reduceMotion(); },
  cascFxState() { const n = (k) => document.querySelectorAll('[data-name="' + k + '"]').length; return { glow: n('casc-glow'), frame: n('casc-frame'), frameOut: n('casc-frame-out'), dots: n('casc-dot'), petals: n('casc-petal'), bubble: n('casc-bubble'), bubbleText: (document.querySelector('[data-name="casc-bubble"]') || {}).textContent || null, heart: n('casc-heart'), snack: n('casc-snack'), bounce: !!(V && V.bounce), particles: casc.particles, locked: R && R.locked, blocking: Array.from(document.querySelectorAll('[data-name^="casc-"]')).filter((n) => getComputedStyle(n).pointerEvents !== 'none').length, petActs: R && R.casc.petActs || 0 }; },
  cascFxValues() { const V_ = casc.val(); return { values: V_, anim: (casc.anim || []).slice(), petalsDone: casc.petalsDone, glow: [2, 3, 4, 5].map((d) => casc.glowDef(d)), frame: casc.frameDef(), caps: casc.caps(), rm: casc.rm(), reward: V_.reward || {}, heartsCreated: null }; },
  cascUi(o) { if (o) Object.assign(CUI, o); return Object.assign({}, CUI); },
  cascSettle(depth) { return R && casc.settled(depth); },   // 測試用：直接以「這一步最高 depth 段」呼叫結算（讀表與上限）
  tutorialsSeen() { return S.tutorialsSeen.slice(); },
  setCascBag(n) { if (R) R.casc.bag = n; },
  // 用機器人模式（不播動畫）亂數找「一步最高 depth 段」的盤面：回傳 { layout, a, b, seed, depth }；拿到後用 setBoard({layout, spawnSeed}) 重現
  async findChain(depth, tries) {
    if (!R) return null;
    const cols = R.cols, rows = R.rows, colors = R.colors.slice(0, 4), on0 = BOT.on; BOT.on = true;
    const saveMoves = R.moves, saveV = clone(R.vitals), phase0 = R.phase, bb0 = R.blockBoard, po0 = V.popupOpen, casc0 = clone(R.casc), rt0 = rtSnap(); let found = null;
    if (!R._pristine) R._pristine = clone(rt0);
    try {
      for (let t = 1; t <= tries && !found; t++) {
        const rg = E.rng(t * 977 + 5); let lay, G;
        do { lay = []; for (let r = 0; r < rows; r++) { let row = ''; for (let c = 0; c < cols; c++) row += colors[Math.floor(rg() * colors.length)]; lay.push(row); } G = E.fromLayout(lay); } while (E.findMatches(G).length);
        const moves = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (c + 1 < cols && E.wouldMatch(G, [r, c], [r, c + 1]).length) moves.push([[r, c], [r, c + 1]]); if (r + 1 < rows && E.wouldMatch(G, [r, c], [r + 1, c]).length) moves.push([[r, c], [r + 1, c]]); }
        for (const [a, b] of moves) {
          if (found) break;
          const seed = t * 31 + a[0] * 7 + a[1];
          R.phase = 'play'; R.locked = false; R.blockBoard = false; V.popupOpen = false; R.casc.lastSettled = 0; R.casc.bag = 0;
          DEV.setBoard({ layout: lay, spawnSeed: seed, lineMin: 0, reset: true });
          await trySwap(a, b);
          if (R.casc.lastSettled === depth) found = { layout: lay, a, b, seed, depth };
        }
      }
    } finally { BOT.on = on0; rtRestore(rt0); R.moves = saveMoves; R.vitals = saveV; R.phase = phase0; R.blockBoard = bb0; V.popupOpen = po0; R.locked = false; R.casc = casc0; }
    return found;
  },
  barLayout(k) {   // v0.7.17：連續條幾何（主段長、間隙、尾段、填色寬）
    const f = V.fillEls && V.fillEls[k]; if (!f || !R.vitals[k]) return null;
    const G = barGeo(R.vitals[k]), tr = f.fill.parentNode;
    return { left: parseFloat(tr.style.left), L: G.L, main: G.main, gap: G.gap, tail: G.tail, total: G.main + G.gap + G.tail, fill: parseFloat(f.fill.style.width) || 0, tfill: f.tfill ? parseFloat(f.tfill.style.width) || 0 : 0, shown: V.barShown[k], face: f.face.dataset.face, rowBg: f.row.style.background };
  },
  barMarks() { return Array.from(document.querySelectorAll('[data-name="bar-frame"],[data-name="bar-oldedge"]')).map((d) => d.dataset.name); },
  cell(r, c) { return cellCenterStage(r, c); },
  setAffection(n) { S.affection = n; save(); },
  // 測試用：直接把進度設到「過完前 n 關、劇情都看過」，可再設感情、已看過的對話、設定
  progress(o) {
    o = o || {}; const n = o.upTo || 0;
    for (let i = 0; i < n; i++) { const id = LEVELS[i].id; S.cleared[id] = true; S.storySeen[id + ':intro'] = true; S.storySeen[id + ':outro'] = true; }
    S.unlocked = Math.max(S.unlocked, Math.min(n, LEVELS.length - 1));
    if (o.affection != null) S.affection = o.affection;
    if (o.coins != null) S.coins = o.coins;
    if (o.owned) S.owned = o.owned.slice();
    if (o.inventory) S.inventory = Object.assign({}, o.inventory);
    if (o.cabinet) Object.assign(S.cabinet, o.cabinet);
    // v0.7.7：過完的關所對應的功能視為已開放、教學看過、禮物送過（同舊存檔遷移，不補送）；要測教學可用 tutorialsSeen:[] 覆寫
    if (n > 0 && o.autoFeatures !== false) features().forEach((f) => {
      if (!S.cleared[f.levelId]) return;
      if (!S.unlockedFeatures.includes(f.id)) S.unlockedFeatures.push(f.id);
      if (f.freeGiftCount) S.featureGiftsGiven[f.id] = Math.max(S.featureGiftsGiven[f.id] || 0, f.freeGiftCount);
      (f.tutorialLines || []).map(tipId).forEach((id) => { if (!S.tutorialsSeen.includes(id)) S.tutorialsSeen.push(id); });
    });
    if (n > 0) for (let i = 0; i < n; i++) { const lo = LEVELS[i].order; features().forEach((f) => { if (f.kind === 'preLevelItem' && (f.practiceLevels || [])[0] === lo) { const k = 'practiceRemind:' + f.id; if (!S.tutorialsSeen.includes(k)) S.tutorialsSeen.push(k); } }); }
    if (o.unlockedFeatures) S.unlockedFeatures = o.unlockedFeatures.slice();
    if (o.featureGiftsGiven) S.featureGiftsGiven = Object.assign({}, o.featureGiftsGiven);
    if (o.tutorialsSeen) S.tutorialsSeen = o.tutorialsSeen.slice();
    if (o.pendingGifts) S.pendingGifts = o.pendingGifts.map((g) => Object.assign({}, g));
    if (o.practiceTopUps) S.practiceTopUps = Object.assign({}, o.practiceTopUps);
    if (o.furniture) S.furniture = o.furniture.slice();
    if (o.outfits) S.outfits = o.outfits.slice();
    if (o.wearing !== undefined) S.wearing = o.wearing;
    (o.dialogSeen || []).forEach((k) => (S.dialogSeen[k] = true));
    if (o.settings) Object.assign(S.settings, o.settings);
    save();
  },
  home(o) { showHome(o); },
  shop(tab) { showShop(tab); },
  features() { return features().map((f) => ({ id: f.id, kind: f.kind, levelId: f.levelId, unlockAt: f.unlockAt, item: f.item, unlocked: isUnlocked(f.id) })); },
  unlockedPreItems() { return unlockedPreItems(); },
  reload() { location.reload(); },
  growth() { return growthNow(); },
  setAutoSnack(on) { if (R) R.autoSnack = !!on; },
  noFreeMoves() { if (R) R.freeMoves = 0; },   // 測試用：關掉小水壺的免累步數（測停關）
  settings() { return Object.assign({}, S.settings); },
  showLevelUp(from, to) {
    from = from || 1; to = to || from + 1;
    const crossed = [];
    for (let l = from + 1; l <= to; l++) crossed.push(l);
    S.affection = Math.max(S.affection, ECON.thresholds[to - 1] || 0);
    save();
    levelUpScreen(to, () => showHome(), { crossed, from });
  },
  tutorial() { return R && R.lv.guidance; },
  levels: LEVELS,
  // ---- 機器人實測（tools/bot_sim.js 呼叫）：用真的引擎與關卡邏輯，不播動畫、不進畫面流程 ----
  botReset(o) {
    o = o || {};
    Object.keys(S).forEach((k) => delete S[k]);
    Object.assign(S, defaultSave(), o.save || {});
    S.settings.autoSnack = true;
    BOT.on = true; save();
  },
  botState() { return { aff: S.affection, affLevel: affLevel(S.affection), coins: S.coins, owned: S.owned.slice(), furniture: S.furniture.slice(), unlockedFeatures: S.unlockedFeatures.slice(), invItems: Object.assign({}, S.inventory), inv: Object.assign({}, S.cabinet), growth: growthNow(), streak: Object.assign({}, S.tiredStreak) }; },
  // 摸頭：感情 +pat（之後的升級照常），每天第一次 +金幣（與企劃模擬一致：L1、L6 後各摸 3 下）
  botPat(n) { for (let i = 0; i < n; i++) { const up = addAffection(ECON.pat); if (up) up.crossed.forEach((l) => grantUnlocks(ECON.levelUnlocks[l - 1] || [])); } S.coins += ECON.coins.earn.dailyFirstPat; save(); },
  async botLevel(idx, o) {
    o = o || {};
    const lv = LEVELS[idx]; S.tutorialDone[lv.id] = true;
    BOT.on = true; BOT.result = null;
    featuresAt(lv, 'introFrame').forEach((f) => grantFeature(f, { skipped: true }));   // v0.7.7：關前劇情送的（長久好物進 owned、會影響成長）
    enterLevel(idx, { items: o.items || [], seed: o.seed });
    const pr = E.rng((o.seed || 1) * 31 + 7), pHint = { hint: 1, typical: 0.55, novice: 0.25 }[o.policy || 'typical'];
    const info = { id: lv.id, items: R.items.slice(), carry: Object.assign({}, R.carry), max: Object.fromEntries(Object.entries(R.vitals).map(([k, v]) => [k, v.max])) };
    while (!BOT.result && R.moves < (o.maxMoves || 200)) {
      const mv = E.findMoves(R.grid, R.jam); if (!mv.length) { await doShuffle(); continue; }
      const m = pr() < pHint ? bestHint(R) : mv[Math.floor(pr() * mv.length)];
      const before = R.moves;
      R.phase = 'play'; R.locked = false;
      await trySwap(m.a, m.b);
      if (R.moves === before && !BOT.result) break;       // 不該發生：這步沒成立
    }
    const res = BOT.result || { res: 'cap', moves: R.moves };
    info.res = res.res; info.moves = res.moves; info.cause = res.cause || null;
    info.casc = { count: Object.assign({}, R.casc.count), moves: R.casc.moves, bonusMood: R.casc.bonusMood, moodGain: R.casc.moodGain || 0, bonusSnack: R.casc.bonusSnack, bag: R.casc.bag, hist: R.casc.hist || [] };
    info.dampened = R.dampened || 0; info.lineClears = R.lineClears || 0; info.jamWiped = R.jamWiped || 0; info.used = Object.assign({}, R.used);
    if (res.res === 'win') {                               // 全部給小吉（感情），與企劃模擬同一規則
      const rw = res.rw; let gained = 0, crossed = [];
      ['snack', 'feed', 'toy'].forEach((k) => { for (let i = 0; i < rw.items[k]; i++) { gained += ECON.giveValue[k]; } });
      const up = addAffection(gained); if (up) { crossed = up.crossed; crossed.forEach((l) => grantUnlocks(ECON.levelUnlocks[l - 1] || [])); }
      info.gained = gained; info.coinsEarned = rw.coins;
    }
    info.state = window.DEV.botState();
    return info;
  },
};

// =========================================================================
// 啟動
// =========================================================================
// 首頁不要等全部圖檔載完才出現。背景和角色一邊下載一邊畫，避免慢速網路超過十秒還是空白。
(() => {
  const lvParam = parseInt(Q.get('level') || '0', 10);
  if (lvParam > 0) { const i = Math.min(LEVELS.length, lvParam) - 1; S.unlocked = Math.max(S.unlocked, i); startLevel(i, { fresh: true }); }
  else showHome();
  // 媽媽和小吉先載。關卡小圖等他們到了再載，避免搶頻寬。
  const startRest = () => preload(() => {});
  if (window.PetStage) window.PetStage.preload().then(() => setTimeout(startRest, 200), startRest);
  else startRest();
  setTimeout(startRest, 12000);
})();
})();
