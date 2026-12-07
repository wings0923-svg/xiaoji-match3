/* 自動產生，請勿手改。來源：design/tired_cutscenes_v0.7.json（修改時間 2026-12-07T15:32:37.704Z）；產生於 2026-12-07T22:26:58.963Z
 * 重新產生：node prototype/tools/build_data.js */
window.DESIGN = window.DESIGN || {};
window.DESIGN.tired = {
 "schemaVersion": 1,
 "id": "tired_cutscenes_v0.7",
 "notes": "v0.7 方案 B：關卡因體力或心情歸零而停下。飽足已取消。其餘規則同 v0.6。文案以 tuning_v0.7.json uiCopy.tired 為準（firstLine.stamina|mood、sleep、dawn、retryCaption；主鈕 uiCopy.retryButton）。畫面不出現「失敗」。",
 "skippable": true,
 "skipRule": "1.5 秒後點畫面任何地方跳到最後一格；「回家」鈕全程可按。此過場沒有「跳過劇情」鈕，不必再出確認窗。",
 "durationSec": 6.5,
 "priorityIfMultiple": [
  "stamina",
  "mood"
 ],
 "judgeOrder": "每一步（含連鎖）結算完後先判目標、再判狀態；同一步既達標又歸零＝過關",
 "retry": {
  "button": "再帶小吉出門",
  "caption": "新的一天，再試一次！",
  "restartWholeLevel": true,
  "realTimeLock": false,
  "nextScreen": "levelIntro",
  "buttonRef": "uiCopy.retryButton",
  "captionRef": "uiCopy.tired.retryCaption"
 },
 "speakers": {
  "narrator": "旁白大字；【已定】小吉在過場中不說人話，只用動作與狗叫",
  "pet": "只在動作欄出現汪叫或呼吸聲，可省略 text"
 },
 "variants": {
  "stamina": {
   "reason": "stamina",
   "firstLine": "小吉累了",
   "firstLineRef": "uiCopy.tired.firstLine.stamina"
  },
  "mood": {
   "reason": "mood",
   "firstLine": "小吉悶悶的，想睡了",
   "firstLineRef": "uiCopy.tired.firstLine.mood"
  }
 },
 "frames": [
  {
   "id": "F1",
   "atSec": [
    0,
    1.5
   ],
   "visual": "小吉打哈欠，棋盤淡出",
   "textByReason": {
    "stamina": "小吉累了",
    "mood": "小吉悶悶的，想睡了"
   },
   "petAction": {
    "stamina": "打了個大哈欠，身體晃一下",
    "mood": "耳朵垂下來，慢慢走去地毯，尾巴不搖"
   },
   "textByReasonRef": {
    "stamina": "uiCopy.tired.firstLine.stamina",
    "mood": "uiCopy.tired.firstLine.mood"
   }
  },
  {
   "id": "F2",
   "atSec": [
    1.5,
    3
   ],
   "visual": "夜晚，小吉蜷在小地毯上睡著",
   "text": "小吉睡著了",
   "petAction": "閉上眼，輕輕喘氣",
   "textRef": "uiCopy.tired.sleep"
  },
  {
   "id": "F3",
   "atSec": [
    3,
    6
   ],
   "visual": "月落日升，接著天亮；兩條狀態逐格亮到本關開局值（多數關＝5 格；如 L8 心情只亮到 1 格，不是一律亮滿）",
   "text": "天亮了",
   "visualBeats": [
    {
     "id": "F3a",
     "atSec": [
      3,
      4.5
     ],
     "visual": "月落日升（遊戲裡的一天過去）"
    },
    {
     "id": "F3b",
     "atSec": [
      4.5,
      6
     ],
     "visual": "天亮，兩條逐格亮到本關開局值"
    }
   ],
   "petAction": "伸懶腰，搖尾巴",
   "textRef": "uiCopy.tired.dawn"
  },
  {
   "id": "F4",
   "atSec": [
    6,
    6.5
   ],
   "visual": "淡入「再帶小吉出門」畫面，大鈕可按",
   "text": "新的一天，再試一次！",
   "petAction": "坐直，看向媽媽",
   "textRef": "uiCopy.tired.retryCaption"
  }
 ],
 "speechPolicy": {
  "status": "confirmed",
  "cutscene": "petUsesActionAndBarkOnly",
  "notes": "【已定】停下過場屬過場，小吉不說人話，只用動作與狗叫。此規則不套用到關卡目標對話泡泡與家裡對話樹（兩者可以說短句）。"
 },
 "copySource": "tuning_v0.7.json#/uiCopy"
};
window.DESIGN.tiredSource = "design/tired_cutscenes_v0.7.json";
