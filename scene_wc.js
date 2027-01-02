/* 關卡畫面：依本關目標顯示媽媽與小吉互動的故事場景（預覽）。
   平常以故事插畫取代並排站著的角色；吃點心、被摸、開心跳時暫時改回原本的動畫角色。趴下休息時顯示小床場景。 */
(function () {
  const dir = 'skins/lineart/scene_wc/';
  const scenes = ['wash', 'feed', 'play', 'walk', 'plush', 'bed'];
  const q = (new URLSearchParams(location.search).get('story') || '').toLowerCase();
  const forced = scenes.indexOf(q) >= 0 ? q : null;
  let webp = false;
  try { webp = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (e) {}

  const style = document.createElement('style');
  style.textContent = [
    '#stage .scene-wc { position:absolute; pointer-events:none; user-select:none; background-repeat:no-repeat; background-size:100% 100%; background-position:center; }',
    '#stage canvas.pet-stage.scene-live-hidden { opacity:0; }'
  ].join('\n');
  document.head.appendChild(style);

  const cache = {};
  let current = null;
  let readyName = null;

  function goalText() {
    const cards = document.querySelectorAll('#stage .card');
    for (const c of cards) {
      const t = (c.textContent || '').replace(/\s+/g, '');
      if (t.indexOf('今天的任務') >= 0) return t;
    }
    return '';
  }
  function sceneFor(text) {
    if (forced) return forced;
    if (/小浴巾|大掃除|睡覺|休息|午睡/.test(text)) return 'bed';
    if (/洗香香/.test(text)) return 'wash';
    if (/散步|逛菜|小店|醫生|廟|河堤|走到/.test(text)) return 'walk';
    if (/接球|拔河/.test(text)) return 'play';
    if (/玩具|布偶|開心到旗子/.test(text)) return 'plush';
    if (/飯碗|飼料|小饅頭|零食/.test(text)) return 'feed';
    return 'wash';
  }
  function reacting(cv) {
    const s = cv && cv.dataset ? cv.dataset.sprite : '';
    return s === 'eat_treat' || s === 'pet_happy' || s === 'happy_hop';
  }
  function load(name, cb) {
    if (cache[name] && cache[name].ok) { cb(cache[name]); return; }
    const rec = cache[name] || (cache[name] = { ok: false, img: new Image(), triedPng: false });
    rec.img.onload = function () { rec.ok = true; cb(rec); };
    rec.img.onerror = function () {
      if (!rec.triedPng && webp) { rec.triedPng = true; rec.img.src = dir + 'story_' + name + '.png'; }
    };
    rec.img.src = dir + 'story_' + name + (webp ? '.webp' : '.png');
  }
  function apply() {
    const cv = document.querySelector('[data-name="pet-stage-level"]');
    const node = document.querySelector('#stage .scene-wc');
    if (!cv || !node) return;
    const text = goalText();
    // 目標卡尚未出現時不先載入預設場景。
    if (!forced && !text) { syncLive(cv, node); return; }
    // 等第一格角色狀態出來再載入，避免疲累的關卡先載入另一張圖。
    if (!forced && !node.dataset.story && !cv.dataset.sprite && !cv._sceneWaitExpired) {
      if (!cv._sceneWait) {
        cv._sceneWait = setTimeout(function () { cv._sceneWaitExpired = true; apply(); }, 600);
      }
      syncLive(cv, node);
      return;
    }
    const name = forced || (cv.dataset.sprite === 'tired_rest' ? 'bed' : sceneFor(text));
    if (node.dataset.story !== name) {
      node.dataset.story = name;
      load(name, function (rec) {
        if (node.dataset.story !== name) return;
        node.style.backgroundImage = 'url("' + rec.img.src + '")';
        readyName = name;
        syncLive(cv, node);
      });
    }
    syncLive(cv, node);
  }
  function syncLive(cv, node) {
    const live = reacting(cv) || !node.style.backgroundImage;
    cv.classList.toggle('scene-live-hidden', !live);
    node.style.opacity = live ? '0' : '1';
  }
  function attach(canvas) {
    const root = canvas.parentElement;
    if (!root || root.querySelector(':scope > .scene-wc')) return;
    const meters = Array.from(root.children).find(e => e.style && e.style.top === '384px' && e.style.width === '440px');
    const left = meters ? parseFloat(meters.style.left) : (parseFloat(canvas.style.left) || 0) + 24;
    const scene = document.createElement('div');
    scene.className = 'scene-wc';
    scene.dataset.name = 'scene-background';
    scene.setAttribute('aria-hidden', 'true');
    Object.assign(scene.style, { left: left + 'px', top: '650px', width: '440px', height: '236px', opacity: '0' });
    const anchor = root.querySelector(':scope > [data-name="pet-anchor"]');
    root.insertBefore(scene, anchor || canvas);
    apply();
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches('[data-name="pet-stage-level"]')) attach(root);
    else root.querySelectorAll('[data-name="pet-stage-level"]').forEach(attach);
  }
  function start() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    const obs = new MutationObserver(function () { 
      stage.querySelectorAll('[data-name="pet-stage-level"]').forEach(attach);
      apply();
    });
    obs.observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sprite', 'class'] });
    scan(stage);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
