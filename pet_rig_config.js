// 小吉骨架試玩頁設定（獨立於遊戲本體，不影響 prototype/game.js）
// 角度單位：度。正值＝逆時針（和美術 compose.py 用的 OpenCV 旋轉方向相同；畫布 y 向下時，正值看起來是往左轉）。
// 座標：1024×1024 畫布、左上原點、y 向下（和 README 表格的 pivot px 相同）。
window.PET_RIG_CONFIG = {
  artRoot: 'art/xiaoji_parts/',
  stage: { width: 1366, height: 1024 },
  bg: '#CDD7E1',

  // 安全轉角（絕對值上限，度）。來源：art/xiaoji_parts/README.md「建議旋轉範圍」
  limits: {
    legUpper: 20,   // 腿上段 ±20°（工程第二輪放寬值；美術建議上限是 ±25°）
    legLower: 25,   // 腿下段 ±25°（工程第二輪放寬值；美術建議上限是 ±30°）
    tail: 20,       // 尾巴每段 ±20°（-25° 左右尾根上方會露白毛）
    headSide: 12,   // 側面頭 ±12°
    headFront: 14,  // 正面頭 ±14°（超過約 14° 脖子旁露白）
    ear: 15,        // 耳朵 ±15°
    body: 8,        // 身體整體傾斜（README 沒給，工程自訂保守值）
    frontTail: 20,  // 正面尾巴
  },

  // 側面骨架：依 README A 表。z 小的在下層。
  side: {
    root: 'side_body',
    parts: [
      { name: 'side_shadow',               z: 0,  pivot: [455, 887], parent: null, group: 'shadow' },
      { name: 'side_leg_hind_far_lower',   z: 1,  pivot: [279, 734], parent: 'side_leg_hind_far_upper', kind: 'legLower' },
      { name: 'side_leg_hind_far_upper',   z: 2,  pivot: [300, 584], parent: 'side_body', kind: 'legUpper' },
      { name: 'side_leg_front_far_lower',  z: 3,  pivot: [649, 734], parent: 'side_leg_front_far_upper', kind: 'legLower' },
      { name: 'side_leg_front_far_upper',  z: 4,  pivot: [652, 614], parent: 'side_body', kind: 'legUpper' },
      { name: 'side_ear_far',              z: 5,  pivot: [738, 192], parent: 'side_head', kind: 'ear' },
      { name: 'side_tail_tip',             z: 6,  pivot: [124, 640], parent: 'side_tail_base', kind: 'tail' },
      { name: 'side_tail_base',            z: 7,  pivot: [165, 560], parent: 'side_body', kind: 'tail' },
      { name: 'side_body',                 z: 8,  pivot: [470, 560], parent: null, kind: 'body' },
      { name: 'side_leg_hind_near_lower',  z: 9,  pivot: [207, 762], parent: 'side_leg_hind_near_upper', kind: 'legLower' },
      { name: 'side_leg_hind_near_upper',  z: 10, pivot: [228, 612], parent: 'side_body', kind: 'legUpper' },
      { name: 'side_leg_front_near_lower', z: 11, pivot: [631, 760], parent: 'side_leg_front_near_upper', kind: 'legLower' },
      { name: 'side_leg_front_near_upper', z: 12, pivot: [634, 640], parent: 'side_body', kind: 'legUpper' },
      { name: 'side_head',                 z: 13, pivot: [690, 385], parent: 'side_body', kind: 'headSide' },
      { name: 'side_eye_open',             z: 14, pivot: [690, 385], parent: 'side_head', expr: 'eyeOpen' },
      { name: 'side_eye_happy',            z: 15, pivot: [690, 385], parent: 'side_head', expr: 'eyeHappy' },
      { name: 'side_eye_closed',           z: 16, pivot: [690, 385], parent: 'side_head', expr: 'eyeClosed' },
      { name: 'side_mouth_closed',         z: 17, pivot: [690, 385], parent: 'side_head', expr: 'mouthClosed' },
      { name: 'side_mouth_open_tongue',    z: 18, pivot: [690, 385], parent: 'side_head', expr: 'mouthTongue' },
      { name: 'side_ear_near',             z: 19, pivot: [668, 292], parent: 'side_head', kind: 'ear' },
    ],
  },

  // 正面骨架：依 README B 表。
  front: {
    root: 'front_body',
    parts: [
      { name: 'front_tail',        z: 0, pivot: [665, 821], parent: 'front_body', kind: 'frontTail' },
      { name: 'front_ear_left',    z: 1, pivot: [396, 274], parent: 'front_head', kind: 'ear' },
      { name: 'front_ear_right',   z: 2, pivot: [628, 274], parent: 'front_head', kind: 'ear' },
      { name: 'front_body',        z: 3, pivot: [513, 683], parent: null, kind: 'body' },
      { name: 'front_head',        z: 4, pivot: [513, 478], parent: 'front_body', kind: 'headFront' },
      { name: 'front_eyes_open',   z: 5, pivot: [513, 478], parent: 'front_head', expr: 'eyeOpen' },
      { name: 'front_eyes_closed', z: 6, pivot: [513, 478], parent: 'front_head', expr: 'eyeHappy' },
      { name: 'front_mouth_closed',z: 7, pivot: [513, 478], parent: 'front_head', expr: 'mouthClosed' },
      { name: 'front_mouth_tongue',z: 8, pivot: [513, 478], parent: 'front_head', expr: 'mouthTongue' },
    ],
  },

  actions: [
    { id: 'side_idle',   label: '側面待機', group: 'side' },
    { id: 'walk',        label: '走',       group: 'side', move: true },
    { id: 'run',         label: '跑',       group: 'side', move: true },
    { id: 'jump',        label: '跳',       group: 'side', move: true },
    { id: 'circle',      label: '繞圈',     group: 'side', move: true },
    { id: 'side_happy',  label: '開心',     group: 'side' },
    { id: 'front_idle',  label: '正面待機', group: 'front' },
    { id: 'front_happy', label: '正面開心', group: 'front' },
    { id: 'belly',       label: '翻肚子',   group: 'pose' },
    { id: 'sleepy',      label: '愛睏',     group: 'pose' },
  ],

  scale: 0.78,          // 1024 畫布畫到舞台的倍率
  groundY: 905,         // 舞台上的地面線（影子中心附近）
  fadeSec: 0.35,        // 切換動作淡入淡出
  blink: { period: 3.2, dur: 0.16 },
};
