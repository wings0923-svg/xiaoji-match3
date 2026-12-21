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

  // 方塊：顏色字元 → {tile, kind, badge, name}（關卡 JSON 的 board.colors 用這些字元）
  // v0.7.15：唯一來源是 tuning.tiles.list（design/tuning_v0.7.json → data/tuning.js）。
  // config.js 先於 data/tuning.js 載入，所以這裡留空，由 game.js 開頭依 tuning.tiles.list 填入（不再手寫）。
  tiles: {},

  // 方塊角標（UIUX v0.9.6 §14M.2、handoff §12.2）：圓 r22、字 26 pt 粗體、外環 3 pt、圓心離格子右下角 25 pt。
  // 不跟方塊縮 0.84（縮成 18.5 pt 時「饅」「骨」筆畫縫隙對比 < 4.5）。字由 tuning.tiles.list 決定。
  tileBadge: { r: 22, fontPt: 26, ringPt: 3, insetPt: 25, fontWeight: 700, fill: '#FFFFFF', ink: '#2A2118',
               fontFamily: '"PingFang TC","Noto Sans CJK TC",sans-serif' },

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
    remindCells: 2,         // 剩 2 格時一句溫和提醒（uiCopy.vital.lowLine）；剩 1 格 → lastLine（v0.7.16 改名）
    rowPitch: 124,          // 左欄狀態列間距（v0.8）
  },

  // v0.7.17 連續條＋小吉狀態（pet_stage.js）。門檻／滯後／頻率／次數／邊界一律讀 tuning（petState、bars）；
  // 這裡只放 ①UIUX v0.9.7 §14N 的外觀／尺寸／位置，②tuning 只寫在文字欄位、沒有數字欄位的值（工程暫定，請企劃補數字欄位）。全部可調。
  petUi: {
    stageW: 1366,
    petHeightPt: 176,          // 小吉站高（UIUX §14N：176 pt，待雪月確認）；縮放＝petHeightPt ÷ petArtHeightPx（設 0 改用各 layout 的 petScale）
    petArtHeightPx: 801,
    momArtHeightPx: 985,       // 媽媽全身外框高（mom_parts：y 21–1006）
    // v0.9.8 媽媽平常的樣子（零件拼；角度照 uiux/tools/mkpet.py，cheer＝上臂 ∓40°、前臂 ∓115°、比讚手）
    momPoses: { idle: { eyes: 'open', mouth: 'smile', angles: {} }, smile: { eyes: 'smile', mouth: 'smile', angles: {} },
      cheer: { eyes: 'smile', mouth: 'laugh', handR: 'thumb', handL: 'thumb', angles: { mom_arm_R_upper: 40, mom_arm_R_fore: 115, mom_arm_L_upper: -40, mom_arm_L_fore: -115 } } },       // side rig 站姿外框高（1024 畫布：y 90–891，tools/gen_pet_meta.py 量的）
    tailMaxDeg: 12,            // UIUX v0.9.7：尾巴圖層轉角 ≤ ±12°（rig 上限 ±20° 再收緊；減少動態減半＝±6°）
    wrapSec: 0.3,              // 交換方塊／更高優先事件時收尾回站姿（規格：0.35 秒內；用 0.3 留餘裕）
    reduceCrossfadeSec: 0.2,   // 減少動態換姿勢（petState.reduceMotion 文字「0.2 秒」）
    idleGapSec: 0.6,           // 交換結束後多久才可以開始待機動作（工程暫定）
    momEaseSec: 0.12, momBreathDeg: 0.8, momBreathSec: 4,
    momLookSec: 1.5,           // 體力偏低／很低、減少動態時的「抬頭看媽媽」（momInteraction.withStamina 文字「1.5 秒」）
    sitStandWagSec: 0.6,       // 坐著時連鎖反應改「起身搖尾巴 0.6 秒再坐下」（events 文字）
    circleDepth: 0.35,         // 小繞圈往後（往上）的比例：半徑 16 → 最多往上 11 pt
    rewardBurstScale: 1.5,     // 過關頁跑小圈＋跳＝關內尺寸 ×1.5（places.reward 文字）
    toyDropOffset: 72, toyDropScale: 0.6, avatarScaleK: 0.85,
    walk: { travelPt: 24, walkSec: 1.6, pauseSec: 2.2 },        // 體力還好「小步來回」（tuning 沒給距離／秒數，工程暫定）
    momPat: { headDeg: -6, nodDeg: 3, upperDeg: 22, foreRelDeg: -4 },   // A5 摸頭（poses/README_poses）：頭 −6°、右上臂 +22°、前臂合計 +18°（相對上臂 −4°），不超過
    headFrac: { pose_sleepy: 0.3, pose_lie_droop: 0.3, pose_rest_eyes_closed: 0.3 },   // 趴姿的頭在外框左側（泡泡對頭頂）
    bubble: { scale: 1.05, fadeSec: 0.3, swapSec: 3, gapPt: 8, tip: [25, 74], circleCenter: [32, 32], iconPt: 40, sideShiftPt: 34, icon: { stamina: 'snack', mood: 'toy' },
      byPose: { pose_lie_headup: { rightPt: 405, topPt: 669 } } },   // v0.9.8 §14O.3
    home: { momEverySec: [25, 40], smallEverySec: [15, 25], smallWalkSec: 1.6, smallWalkPt: 60 },   // places.home／momInteraction.home 文字
    bar: { heightPt: 56, faceBorderPt: 4, fillBorderPt: 3, snackSec: 0.6, reviveSec: 0.8, reduceSec: 0.2, glowColor: '#FFF3C4', glowPeak: 0.35, faceColor: '#FFF1CC', ease: 'ease-out', growMarkSec: 1.5, growFillSec: 0.6 },
    layout: {
      // 關內左欄（UIUX v0.9.7 §14N.3／§14N.8 方案 B：媽媽半身 0.30、下半身在地板帶後面）；x 都是未鏡像座標
      level: { petX: 350, burstX: 340, groundY: 872, petScale: 0.22, facing: 1, momX: 100, momGroundY: 953, momScale: 0.30,
        rubX: 285, pickupX: 265, bringToyX: 285, exitX: -130, xMin: 0, xMax: 464, bubbleMinTop: 648,
        floorBand: { x0: 0, x1: 476, y0: 866, y1: 888, color: '#EADBB8', line: '#C9B48A' } },
      // 家（客廳）與過關頁：媽媽全身 408 pt（0.415）、小吉 176 pt（0.22），比例正確（§14N.8）
      home: { petX: 520, groundY: 890, petScale: 0.22, facing: 1, momX: 210, momGroundY: 890, momScale: 0.415, momHeightPt: 408, petMomRatio: 0.53, momIdle: 'smile', idlePose: 'front_idle', rubX: 385, pickupX: 325, bringToyX: 390, exitX: -150 },
      reward: { petX: 520, groundY: 880, petScale: 0.22, facing: 1, momX: 210, momGroundY: 880, momScale: 0.415, momHeightPt: 408, petMomRatio: 0.53, momIdle: 'cheer', idlePose: 'front_idle', rubX: 385, pickupX: 325, bringToyX: 390, exitX: -150, burstX: 520 },
    },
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
    scene: { L005: { intro: 'street', outro: 'park' } },
    floorY: 640,               // UIUX v0.9.8a §15：劇情格／過關頁與家共用 AR-01，地平線 y=640
    // v0.9.8 wf10a–d：劇情格角色（真圖）；腳底 y=920，外框中心 x（量 wf10a：媽媽 200–479、小吉 700–1099）
    chars: { groundY: 920, momX: 340, petX: 900 },  // 其他關預設 'home'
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
    L003: '小吉找到骨頭布偶，媽媽為她鋪上地毯',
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
