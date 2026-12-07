/* =========================================================================
 * CONFIG：原型專用的「呈現」設定（版面、字級、顏色、動畫、文字、開發開關）。
 * 遊戲數值（下降、回補、點心、輔助、換算、提示秒數、好感度門檻…）不在這裡，
 * 一律來自企劃的 design/tuning_v0.7.json、affection_unlocks_v0.6.json、tired_cutscenes_v0.7.json（levels_1-10_story_v0.7.json），
 * 由 tuning_merge.js 合併產生（見 README「數值來源」）。
 * 來源：UIUX flow-and-guidance_v0.5。標【假設】者是工程自行假設。
 * ========================================================================= */
window.CONFIG = {
  canvas: { width: 1366, height: 1024, safe: 24, bg: '#FFF8E7' },

  layout: {
    leftCol: { x: 24, w: 440 },
    boardCol: { x: 464, w: 878 },
    boardArea: { top: 24, bottom: 880 },   // 棋盤垂直範圍（中心 y=452）
    boardFramePad: 14,
    tileMin: 50, tileMax: 120,
    caption: { x: 488, y: 892, w: 830, h: 100 },
    // 左欄
    home: { x: 24, y: 24, w: 208, h: 88 },
    pause: { x: 256, y: 24, w: 208, h: 88 },
    goalCard: { x: 24, y: 136, w: 440, h: 232 },
    meters: { x: 24, y: 384, w: 440, h: 262 },   // UIUX v0.8：兩條（心情在上、體力在下），每列 112、列距 124
    snackBtn: { x: 256, y: 888, w: 208, h: 104 },   // v0.8：提示（左）＋點心（右）並排，各 208×104
    hintBtn: { x: 24, y: 888, w: 208, h: 104 },
  },

  colors: {
    ink: '#2A2118', paper: '#FFF8E7', board: '#F3E7C9', cell: '#FFFBF0',
    primary: '#0E5A32', info: '#1F3FA8', lowTint: '#FFE3A0', night: '#1B2A5E',
    toggleOff: '#E8E4DC', floor: '#EADCB6', wall: '#FFF5DD',
    kichi: '#F6D58A', kichiDark: '#E2B65E',
    meter: { mood: '#E57A9A', stamina: '#7CC38A' },
    gem: { R: '#E0452F', G: '#1B8A3E', O: '#F28C28', Y: '#F2C230', B: '#2F6FED' },
  },

  // 方塊：顏色字元 → 種類（關卡 JSON 的 board.colors 用這些字元）
  tiles: {
    R: { tile: 'bone_biscuit', kind: 'snack', badge: '骨', name: '骨頭餅乾' },
    G: { tile: 'leaf_cracker', kind: 'feed', badge: '葉', name: '飼料' },
    Y: { tile: 'frisbee', kind: 'toy', badge: '盤', name: '飛盤' },
    B: { tile: 'tennis_ball', kind: 'toy', badge: '球', name: '網球' },
    O: { tile: 'cheese', kind: 'snack', badge: '起', name: '起司' },
  },

  // 動畫秒數（UIUX 2.5）。speed 可用 ?fast=1 加速（僅測試用）
  anim: {
    speed: 1.0,
    swap: 0.35, bounce: 0.30, clear: 0.50, fall: 0.40, fade: 0.35,
    celebrate: 3.0, shuffleShake: 0.4, debounce: 0.5,
    feedPerItem: 0.9,          // 給小吉時每樣東西的動畫【假設】
    tired: { f1: 1.5, f2: 3.0, f3: 4.5, f4: 6.0, f5: 6.5, skipAfter: 1.5 },
  },

  input: {
    dragSwapPt: 40,   // 拖曳位移 ≥ 40pt 才交換
    tapMaxPt: 24,     // 放開時位移 < 24pt 視為點
    buttonSlop: 12,   // 按鈕觸控外擴
  },

  // 閒置提示：第 1／2 階段秒數來自 tuning.hints.stages；以下是 UIUX 8.1 的呈現規則
  hints: { stage3After: 20, autoHint: true },

  captions: { reminderFadeSec: 8, infoFingerAfterSec: 15, gapBeforeTutorialSec: 0.5 },
  // v0.7.7 逐步開放教學（uiCopy.tutorial.U*／B*）在哪個時機播：依 uiCopy.tutorial.when 的描述比對（由上往下第一個符合的）。
  // 企劃沒有給機器可讀的觸發欄位，這是工程端的對照【假設】；沒比對到的一律當「開局」播。
  // v0.7.12：三項畫面／文案（UIUX v0.9.4 §14K）已定案，預設開；fly＝愛心飛心情列＋零食飛小吉腳邊、b20＝L20 提醒、line＝獎勵頁 reward.cascadeSnack 那句
  cascadeUi: { fly: true, b20: true, line: true },   // 2026-12-08 定案：連鎖獎勵用方案 A，L20 起；三項畫面／文案都開
  unlockTips: {
    phaseRules: [
      ['連續崩塌', 'cascade'], ['回到小吉的家', 'home'], ['購買確認窗', 'confirm'], ['分頁', 'decorTab'], ['進 S2b', 's2b'], ['S2', 's2'],
      ['第 1 步後', 'firstMove'], ['觸發', 'reviveTrigger'], ['消玩具', 'toyClear'],
    ],
    shopKinds: ['shopVisit', 'shopPurchase', 'shopDecor'],   // 這些功能的教學（home／confirm／decorTab 以外）都在進小店時播
  },

  board: { minMovesOnGenerate: 4, minMovesAfterShuffle: 2 },

  // 小吉兩條狀態（v0.7 方案 B：心情、體力；飽足已取消）。名稱來自 uiCopy.vital.label
  // 畫面順序＝UIUX（心情在上、體力在下；L3 只畫心情、L4 加體力）。自動給點心的順序在 tuning.supplies.autoUse.order
  vitals: {
    order: ['mood', 'stamina'],
    cells: 5,               // 顯示 5 格；一格＝上限／5（tuning.vitals.cellFormula，含成長，畫面不顯示數字）
    remindCells: 2,         // 剩 2 格時一句溫和提醒（uiCopy.vital.lowLine）；剩 1 格 → lastCellLine
    rowPitch: 124,          // 左欄狀態列間距（v0.8）
  },


  // 畫面文字（集中管理，日後換 strings.json）
  text: {
    // 畫面字一律讀 tuning.uiCopy（game.js 啟動時覆蓋 retryTitle／hint／settingsRows／items 名稱等）。v0.7.6 起已刪 text.noKey。
    items: { snack: '', feed: '', toy: '' },
  },

  // 劇情過場（storyIntro / storyOutro 來自關卡 JSON）
  story: {
    names: { player: '媽媽', pet: '小吉' },          // {player} / {pet} 代入
    textPt: 56, actionPt: 32,      // UIUX v0.6 §13.2：對話字 56pt、每行約 12 字、最多 2 行
    charsPerLine: 12, minFrameSec: 0.8,
    // 小吉不說人話：依 action 關鍵字選表情（可在台詞上加 face 欄位覆寫）
    actionFaces: [
      ['發抖', 'shy'], ['喘', 'sleepy'], ['趴', 'sleepy'], ['吃|咕嚕|叼', 'eat'],
      ['跳|轉|打滾|甩|發亮', 'excited'], ['搖尾巴|靠|坐', 'happy'],
    ],
    defaultPetFace: 'happy',
    scene: { L005: { intro: 'street', outro: 'park' } },  // 其他關預設 'home'
    skipEnabled: true,
  },

  // 皮膚：skins/<名稱>/manifest.js（也可用 ?skin=名稱）
  skin: 'lineart',

  // 開發／試玩開關（URL：?level=3、?debug=1、?tired=1、?fast=1、?reset=1、?nostory=1）
  dev: {
    forceStopFromLevel: 0,        // >0：從第 N 關起強制開啟「會停下」試玩模式（?tired=1 等於 1）
    tiredTest: {                  // 試玩模式下：拿掉 floor、關掉自動給點心、沒有點心存貨、加速下降
      decayMultiplier: 3,         // 在 difficultyMultiplier 之外再乘
      // 沒有 vitals 的關（L1–L2）補上這組，好讓數值歸零流程也能體驗
      injectVitals: { mood: 100, stamina: 100, decay: 6 },
    },
  },

  save: { key: 'kichi-proto-v1' },
};

// ---- 回想／家中短選項／設定（UIUX v0.7 §13.5–13.7、§3.8、S9）的畫面文字 ----
Object.assign(window.CONFIG.text, {
  // 回想卡的一句提要（wf12 的 32pt 小字）。企劃檔沒有這個欄位，暫由 story_L1-5_v0.6.md「故事事件」濃縮
  recallBlurb: {
    L001: '小吉第一天來家裡，媽媽幫她洗香香',
    L002: '洗完澡肚子餓，吃到第一口零食',
    L003: '小吉找到飛盤，媽媽為她鋪上地毯',
    L004: '玩累了，媽媽第一次裝滿飯碗',
    L005: '媽媽第一次帶小吉出門散步',
    L006: '媽媽陪小吉在客廳玩接球',
    L007: '出門前先把小吉餵飽',
    L008: '小吉悶悶的，媽媽陪她玩到開心',
    L009: '媽媽帶小吉去逛菜市場',
    L010: '小吉學會了握手',
  },
  recallSub: '只列出已經看過的關',
  recallEmpty: '還沒有看過的故事', recallPrev: '上一關', recallNext: '下一關',
  pagePrev: '上一頁', pageNext: '下一頁',
  dialogFooter: '都是溫柔的回答，沒有答錯', dialogOk: '好',
  dialogFallbackReaction: '小吉好開心',
  // 原型沒有聲音；留空字串就不顯示這行
  settingsProtoNote: '原型沒有聲音：音效和音樂的開關只會記住，不會有作用',
});
