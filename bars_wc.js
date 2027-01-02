/* 心情／體力條水彩成品（預覽）：只換外觀，不改數值、補間與幾何。
   依賴 skins/lineart/bars_wc/ 內的圖；以 MutationObserver 在 renderMeters 重建後套用。 */
(function () {
  const DIR = 'skins/lineart/bars_wc/';
  const url = (n) => 'url("' + DIR + n + '.webp")';
  const css = `
  #stage .wc-bars-panel { background: ${url('panel')} center / 100% 100% no-repeat !important; border-color: transparent !important; box-shadow: none !important; }
  #stage .wc-track { border-color: transparent !important; background: ${url('track')} center / 100% 100% no-repeat !important; }
  #stage .wc-track.wc-tail { background-image: ${url('track_tail')} !important; }
  #stage .wc-fill { border-color: transparent !important; background-color: transparent !important; background-repeat: no-repeat !important; background-position: left center !important; }
  #stage .wc-fill.wc-mood { background-image: ${url('fill_mood')} !important; }
  #stage .wc-fill.wc-stamina { background-image: ${url('fill_stamina')} !important; }
  #stage .wc-face > svg, #stage .wc-marker > svg { display: none !important; }
  #stage .wc-face, #stage .wc-marker { background-repeat: no-repeat !important; background-position: center !important; background-size: 100% 100% !important; }
  #stage .wc-face { left: -3px !important; top: -1px !important; width: 104px !important; height: 104px !important; transform: none; }
  #stage .wc-marker { border-color: transparent !important; background-color: transparent !important; left: -4px !important; top: 68px !important; width: 36px !important; height: 36px !important; transform: none; z-index: 2; }
  #stage .wc-label { left: 109px !important; top: -1px !important; width: 306px !important; transform: none; }
  #stage .wc-track.wc-track { left: var(--wc-left) !important; width: var(--wc-width) !important; top: 51px !important; }
  #stage .wc-fill.wc-fill { width: var(--wc-fill) !important; }
  #stage .bar-mark { left: var(--wc-left) !important; width: var(--wc-width) !important; top: var(--wc-top) !important; }
  #stage .wc-row-low { border-color: transparent !important; background: rgba(255, 226, 170, 0.42) !important; border-radius: 22px !important; }
  `;
  const st = document.createElement('style'); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  function faceName(face, k) {
    const s = face.dataset.face || 'ok';
    return s === 'low' ? 'face_low_' + k : 'face_' + s + (k === 'stamina' ? '_stamina' : '');
  }
  function setVar(e, name, value) {
    if (e.style.getPropertyValue(name) !== value) e.style.setProperty(name, value);
  }
  function paintRow(row) {
    const k = row.dataset.vital; if (!k) return;
    const face = row.querySelector('[data-name="bar-face"]');
    if (face) { face.classList.add('wc-face'); const u = url(faceName(face, k)); if (face.style.backgroundImage !== u) face.style.backgroundImage = u; }
    const mk = row.querySelector('[data-name="bar-marker"]');
    if (mk) { mk.classList.add('wc-marker'); mk.style.backgroundImage = url(k === 'mood' ? 'icon_heart' : 'icon_bolt'); }
    const tracks = Array.from(row.querySelectorAll('[data-name="bar-track"],[data-name="bar-tail"]'));
    const originalEnd = tracks.reduce((end, tr) => Math.max(end, (parseFloat(tr.style.left) || 0) + (parseFloat(tr.style.width) || 0)), 3);
    const originalTotal = Math.max(1, originalEnd - 3);
    const targetTotal = Math.min(306, 298 + Math.max(0, originalTotal - 382) * 0.222);
    const ratio = targetTotal / originalTotal;
    const mapX = (x) => 109 + (x - 3) * ratio;
    tracks.forEach((tr) => {
      const oldLeft = parseFloat(tr.style.left) || 0, oldWidth = parseFloat(tr.style.width) || 0;
      const newWidth = oldWidth * ratio;
      setVar(tr, '--wc-left', mapX(oldLeft) + 'px');
      setVar(tr, '--wc-width', newWidth + 'px');
      tr.classList.add('wc-track'); if (tr.dataset.name === 'bar-tail') tr.classList.add('wc-tail');
      const cs = getComputedStyle(tr);
      const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
      const br = parseFloat(cs.borderRightWidth) || 0;
      const oldInner = Math.max(1, oldWidth - bl - br);
      const iw = Math.max(0, newWidth - bl - br);
      const ih = (parseFloat(tr.style.height) || 56) - 2 * bt;
      tr.querySelectorAll('[data-name="bar-fill"]').forEach((f) => {
        const fw = (parseFloat(f.style.width) || 0) * iw / oldInner;
        setVar(f, '--wc-fill', fw.toFixed(3) + 'px');
        f.classList.add('wc-fill', 'wc-' + k);
        const size = iw.toFixed(3) + 'px ' + ih + 'px';
        if (f.style.backgroundSize !== size) f.style.backgroundSize = size;
      });
    });
    row.querySelectorAll('.bar-mark').forEach((mark) => {
      const x = parseFloat(mark.style.left) || 0;
      const y = parseFloat(mark.style.top) || 0;
      const w = parseFloat(mark.style.width) || 0;
      setVar(mark, '--wc-left', mapX(x) + 'px');
      setVar(mark, '--wc-width', w * ratio + 'px');
      setVar(mark, '--wc-top', (y + 3) + 'px');
    });
    Array.from(row.children).forEach((ch) => {
      if (!ch.dataset.name && ch.children.length === 0 && ch.textContent.trim()) ch.classList.add('wc-label');
    });
    lowState(row);
  }
  function lowState(row) {
    // 低量：原本整列 5pt 深框容易像按鈕；改成柔和的暖色底，不加框
    const bg = row.style.background || '';
    const low = bg !== '' && bg !== 'transparent' && !row.classList.contains('wc-row-low') || row.dataset.wclow === '1' && bg !== 'transparent';
    if (low) { row.classList.add('wc-row-low'); row.dataset.wclow = '1'; }
    else if (row.dataset.wclow === '1' && (bg === 'transparent' || bg === '')) { row.classList.remove('wc-row-low'); row.dataset.wclow = ''; }
  }
  function scan(meters) {
    const panel = meters.querySelector(':scope > .card');
    if (panel) panel.classList.add('wc-bars-panel');
    meters.querySelectorAll(':scope > [data-vital]').forEach(paintRow);
  }
  function start() {
    const stage = document.getElementById('stage'); if (!stage) return;
    const run = () => { const m = stage.querySelector('.wc-bars-root'); };
    const obs = new MutationObserver((recs) => {
      const rows = new Set(), meters = new Set();
      for (const r of recs) {
        const t = r.target.nodeType === 1 ? r.target : r.target.parentElement; if (!t) continue;
        const row = t.closest('[data-vital]');
        if (row && row.parentElement && row.parentElement.querySelector(':scope > .card') === null && row.parentElement.children.length) {
          if (row.querySelector('[data-name="bar-track"]')) rows.add(row);
        }
        if (t.querySelector && t.querySelector(':scope > .card') && t.querySelector('[data-vital]')) meters.add(t);
        for (const n of r.addedNodes || []) {
          if (n.nodeType !== 1) continue;
          if (n.matches('.card') && n.parentElement && n.parentElement.querySelector('[data-vital]')) meters.add(n.parentElement);
          if (n.matches('[data-vital]') && n.querySelector('[data-name="bar-track"]')) rows.add(n);
        }
      }
      meters.forEach(scan); rows.forEach((r) => { if (r.isConnected) paintRow(r); });
    });
    obs.observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'data-face'] });
    stage.querySelectorAll('[data-vital]').forEach((r) => { if (r.querySelector('[data-name="bar-track"]')) { paintRow(r); r.parentElement.querySelector(':scope > .card') && r.parentElement.querySelector(':scope > .card').classList.add('wc-bars-panel'); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
