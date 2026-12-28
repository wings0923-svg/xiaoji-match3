(function () {
  const assets = window.WC_BUTTONS || [];
  const dir = 'skins/lineart/buttons_wc/';
  const kinds = ['primary','secondary','info','wheat','dark','quiet'];
  const cache = new WeakMap();

  function kindOf(b) {
    if (b.classList.contains('room-tab')) return b.dataset.sel === '1' ? 'selected' : 'secondary';
    if ((b.dataset.name || '').startsWith('sel-') && b.style.borderWidth === '8px') return 'item';
    return kinds.find(k => b.classList.contains(k)) || 'secondary';
  }

  function wantsDecor(b, w, h) {
    if (w < 440 || h < 70 || w / h < 2.8) return false;
    const children = Array.from(b.children);
    if (!children.length) return false;
    if (children.some(c => c.classList.contains('abs') || getComputedStyle(c).position === 'absolute')) return false;
    if (children.some(c => c.style.flex || c.style.textAlign === 'left')) return false;
    const r = b.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const sx = r.width / w;
    let left = Infinity, right = -Infinity;
    for (const c of children) {
      const cr = c.getBoundingClientRect();
      if (!cr.width) continue;
      left = Math.min(left, (cr.left-r.left)/sx);
      right = Math.max(right, (cr.right-r.left)/sx);
    }
    if (!isFinite(left)) return false;
    const k = Math.min(1.25, Math.max(.72, (h-10)/100));
    const reserve = 108*k + 12;
    return left >= reserve && w-right >= reserve;
  }

  function update(b) {
    if (b.classList.contains('hint-plain')) return;
    const w = parseFloat(b.style.width) || b.offsetWidth;
    const h = parseFloat(b.style.height) || b.offsetHeight;
    if (!w || !h) return;
    const kind = kindOf(b);
    const pressed = b.classList.contains('pressed');
    const decor = wantsDecor(b,w,h);
    const cs = getComputedStyle(b);
    const borders = [cs.borderTopWidth,cs.borderRightWidth,cs.borderBottomWidth,cs.borderLeftWidth];

    let pool = assets.filter(a => a.kind === kind && a.pressed === pressed && a.decor === decor);
    if (!pool.length) pool = assets.filter(a => a.kind === kind && a.pressed === pressed && !a.decor);
    let best = null, score = Infinity;
    for (const a of pool) {
      const s = Math.abs(Math.log((a.w/a.h)/(w/h))) * 2 + Math.abs(Math.log(a.h/h));
      if (s < score) { score=s; best=a; }
    }
    if (!best) return;
    const url = 'url("' + dir + best.file + '")';
    const key = [url,...borders].join('|');
    if (cache.get(b) === key) return;
    cache.set(b,key);
    b.style.setProperty('--wc-image',url);
    ['t','r','b','l'].forEach((side,i) => b.style.setProperty('--wc-'+side,'-'+borders[i]));
    b.dataset.wc = best.file;
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches('.btn')) update(root);
    root.querySelectorAll('.btn').forEach(update);
  }

  function start() {
    const stage=document.getElementById('stage');
    const observer=new MutationObserver(records => {
      const dirty=new Set();
      for (const rec of records) {
        const t=rec.target.nodeType===1 ? rec.target : rec.target.parentElement;
        const b=t && t.closest ? t.closest('.btn') : null;
        if (b) dirty.add(b);
        for (const n of rec.addedNodes || []) {
          if (n.nodeType===1) {
            if (n.matches('.btn')) dirty.add(n);
            n.querySelectorAll('.btn').forEach(x=>dirty.add(x));
          }
        }
      }
      dirty.forEach(b=>{if(b.isConnected) update(b);});
    });
    scan(stage);
    observer.observe(stage,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','data-sel']});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
