/* 關前／關後對話：方案 A 互動插圖（預覽）。
   每段對話一張插圖 skins/lineart/dialog_wc/L0xx_{intro|outro|ms}.webp，只載入目前這一段（並預載下一關的關前插圖）。
   沒有插圖的段落，game.js 會照原本的對話畫面顯示。 */
(function () {
  const dir = 'skins/lineart/dialog_wc/';
  const HAVE = ['L001_intro','L001_outro','L002_intro','L002_outro','L003_intro','L003_outro','L004_intro','L004_outro','L005_intro','L005_outro','L006_intro','L006_outro','L007_intro','L007_outro','L008_intro','L008_outro','L009_intro','L009_outro','L010_intro','L010_outro','L010_ms','L011_intro','L011_outro','L012_intro','L012_outro','L013_intro','L013_outro','L014_intro','L014_outro','L015_intro','L015_outro','L016_intro','L016_outro','L017_intro','L017_outro','L018_intro','L018_outro','L019_intro','L019_outro','L020_intro','L020_outro','L020_ms','L021_intro','L021_outro','L022_intro','L022_outro','L023_intro','L023_outro','L024_intro','L024_outro','L025_intro','L025_outro','L026_intro','L026_outro','L027_intro','L027_outro','L028_intro','L028_outro','L029_intro','L029_outro','L030_intro','L030_outro','L030_ms'];
  const style = document.createElement('style');
  style.textContent = [
    '#stage .dlg-art { position:absolute; left:0; top:0; width:1366px; height:1024px; background:#F6EBD6 center/100% 100% no-repeat; pointer-events:none; }',
    '#stage .dlg-panel { position:absolute; filter: drop-shadow(6px 8px 8px rgba(60,40,20,.28)); pointer-events:none; }',
    '#stage .dlg-face { position:absolute; border-radius:50%; box-sizing:border-box; background:#FAECD6 center/cover no-repeat; }',
    '#stage .dlg-pill { position:absolute; border-radius:18px; color:#fff; font-weight:bold; display:flex; align-items:center; justify-content:center; }',
    '#stage .dlg-next { z-index:20; }',
    '#stage .dlg-next .dlg-arrow { display:inline-block; width:0; height:0; margin-left:14px; border-top:13px solid transparent; border-bottom:13px solid transparent; border-left:20px solid #fff; }'
  ].join('\n');
  document.head.appendChild(style);

  const px = (v) => v + 'px';
  function el(tag, opt) { const e = document.createElement(tag); opt = opt || {}; if (opt.cls) e.className = opt.cls; if (opt.style) Object.assign(e.style, opt.style); if (opt.text != null) e.textContent = opt.text; if (opt.src) e.src = opt.src; return e; }
  function box(x, y, w, h, extra) { return Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h) }, extra || {}); }
  function imgEl(src, x, y, w, h, extra) { return el('img', { cls: 'abs', src, style: box(x, y, w, h, Object.assign({ objectFit: 'contain' }, extra || {})) }); }
  function textEl(text, x, y, w, size, extra) { return el('div', { cls: 'abs', text, style: Object.assign({ left: px(x), top: px(y), width: px(w), fontSize: px(size), textAlign: 'center', whiteSpace: 'nowrap' }, extra || {}) }); }
  function button(label, o) { return window.__dlgButton ? window.__dlgButton(label, o) : el('div'); }
  const cache = {};
  function load(seg) {
    if (cache[seg]) return cache[seg];
    const img = new Image(); img.src = dir + seg + '.webp';
    cache[seg] = img; return img;
  }
  function nextSeg(seg) {
    const m = /^(L\d{3})_(\w+)$/.exec(seg); if (!m) return null;
    const n = parseInt(m[1].slice(1), 10);
    if (m[2] === 'intro') return m[1] + '_outro';
    if (m[2] === 'outro' && (n === 10 || n === 20)) return m[1] + '_ms';
    const k = n + 1; return k <= 30 ? 'L' + String(k).padStart(3, '0') + '_intro' : null;
  }
  window.dialogArtHas = function (seg) { return HAVE.indexOf(seg) >= 0; };
  window.dialogArtChars = function () {
    const noop = function () {};
    return { mama: null, pet: null, setMom: noop, setPet: noop, bob: noop, reset: noop };
  };
  window.dialogArtShow = function (root, seg) {
    const art = el('div', { cls: 'abs dlg-art' }); art.dataset.name = 'dialog-art'; art.dataset.seg = seg;
    const img = load(seg);
    const paint = () => { art.style.backgroundImage = 'url("' + img.src + '")'; };
    if (img.complete && img.naturalWidth) paint(); else img.addEventListener('load', paint);
    root.appendChild(art);
    const nx = nextSeg(seg);
    if (nx && HAVE.indexOf(nx) >= 0) setTimeout(() => load(nx), 1500);

    const px_ = 183, py_ = 148, pw = 1000, ph = 262;
    const panel = el('div', { cls: 'abs dlg-panel', style: box(px_, py_, pw, ph, { background: 'url(skins/lineart/bars_wc/panel.webp) center/100% 100% no-repeat', pointerEvents: 'none' }) });
    panel.classList.add('dlg-panel'); root.appendChild(panel);
    const card = panel;

    // 說話人大頭貼：疊在面板左上角
    const r = 58, tx = px_ + 92, ty = py_ + 6;
    const face = el('div', { cls: 'abs dlg-face', style: box(tx - r, ty - r, 2 * r, 2 * r) }); root.appendChild(face);
    const pill = el('div', { cls: 'abs dlg-pill', style: box(tx + 78, ty - 30, 116, 60, { fontSize: '36px' }) }); root.appendChild(pill);
    const tag = el('div', { style: { display: 'none' } });   // 佔位（說話人由大頭貼與名牌顯示）

    const txt = el('div', { cls: 'abs', style: box(px_ + 40, py_ + 78, pw - 40, 100, { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '68px', fontWeight: 'bold', whiteSpace: 'pre-line', lineHeight: '1.05', color: '#2A2118', pointerEvents: 'none' }) });
    root.appendChild(txt);
    const dots = el('div', { cls: 'abs', style: { left: px(px_ + 20), width: px(pw - 40), top: px(py_ + 201), display: 'flex', gap: '20px', justifyContent: 'center', pointerEvents: 'none' } });
    root.appendChild(dots);
    const foot = textEl('', px_ + pw - 250, py_ + 196, 190, 30, { color: '#7A6A55', textAlign: 'right', pointerEvents: 'none' });
    root.appendChild(foot);

    const isIntro = /_intro$/.test(seg);
    const next = button('下一句', { kind: 'primary', x: 56, y: 858, w: 380, h: 124, font: 50, name: 'dialog-next', always: true, onTap: () => { if (next.__dlgAdvance) next.__dlgAdvance(); } });
    next.classList.add('dlg-next');
    next.style.color = '#fff';
    const arrow = el('span', { cls: 'dlg-arrow' }); next.appendChild(arrow);
    root.appendChild(next);
    // 按鈕本身是 .btn，root 的 pointerup 會忽略；改成直接呼叫前進：用自訂事件旗標
    

    const ui = {
      card, tag, txt, dots, foot,
      setSpeaker(sp, who) {
        const ring = sp === 'pet' ? '#2B4C9B' : sp === 'narrator' ? '#7A5A3A' : '#2F6B45';
        face.style.border = '7px solid ' + ring;
        face.style.boxShadow = '0 0 0 3px #8A6A45';
        face.textContent = '';
        if (sp === 'narrator') {
          face.style.backgroundImage = 'none'; face.style.background = '#F3E3C3';
          face.style.display = 'flex'; face.style.alignItems = 'center'; face.style.justifyContent = 'center';
          face.style.fontSize = '36px'; face.style.fontWeight = 'bold'; face.style.color = '#5A4C3C';
          face.textContent = '旁白';
          pill.style.display = 'none';
        } else {
          face.style.display = 'block';
          face.style.background = '#FAECD6 url("' + (sp === 'pet' ? 'skins/lineart/bars_wc/face_ok.png' : dir + 'face_mom.png') + '") center/cover no-repeat';
          pill.style.display = 'flex'; pill.style.background = ring; pill.textContent = who;
        }
      },
      setNext(last) {
        const label = last ? (isIntro ? '開始' : '繼續') : '下一句';
        const span = next.querySelector('span:not(.dlg-arrow)');
        if (span) span.textContent = label;
      }
    };
    ui.card = card;
    return ui;
  };
})();
