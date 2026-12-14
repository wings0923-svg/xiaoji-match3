/* 自動產生，請勿手改。來源：design/tuning_v0.7.json（修改時間 2026-12-07T23:31:42.409Z）；產生於 2026-12-08T00:30:20.054Z
 * 重新產生：node prototype/tools/build_data.js */
window.DESIGN = window.DESIGN || {};
window.DESIGN.tuning = {
 "schemaVersion": 1,
 "id": "tuning_v0.7",
 "title": "小吉三消：難度與經濟可調參數（主設定檔）v0.7（方案 B 定案）",
 "notes": [
  "v0.7.6 補齊原型 text.noKey 畫面字（不改逐步開放）。v0.7.14（2026-12-08）：減少動態效果時第 4 段以上外框描邊改不透明（cascadeFx.values.reduceMotion.frameGlowOutlineOpacity 0.55→1.0；依 UIUX v0.9.5a）。 | v0.7.13（2026-12-08）：連續崩塌獎勵已定（木耳經雪月轉達）：方案 A，L20 起；cascadeFx 新增數值欄位 values。 | v0.7.12（2026-12-07）：連續崩塌加強：畫面與小吉反應 L1 起（cascadeFx）；獎勵預設方案 A＝L20 起連 3 段心情 +1 格、4 段以上再多一份零食（cascadeBonus，待木耳決定）；防連鎖 0.8 不改。 | v0.7.11（2026-12-07）：回覆 UIUX v0.9.2 §15.7：wf09c 保留回想鈕；沒有院子物品時連客廳標籤也不畫；衣服超過 4 件用小店翻頁箭頭；新增 room.wardrobeEmpty；院子畫面有小吉。 | v0.7.10（2026-12-07）：回覆 UIUX v0.9.1 §15.6：果醬點擊播 B23tap、L30 後第一次進小店停在小物分頁、衣服一次一件、第一章家裡只有主鈕進小店、提示不建議果醬換法；補房間小標與院子看法；更正 copyRules「元氣便當」為 4 字。 | v0.7.9（2026-12-07）：對照工程實測（BOT_SIM_v0.7.md）找出落差主因＝比較的是「含線消的模擬」對「還沒有線消的原型」；把 L17–L30 十關每步消耗再壓一點，使「沒有線消」也不尖峰，並新增 practiceTopUps 存檔欄位。 | v0.7.8（2026-12-07）：回覆 UIUX v0.9 §15.5：L30 後主鈕 home.visitShop、字數規則（空白不算、標點要算）、格子文案須真實、教學佇列、盤面新元素（落葉／線消／果醬）納入模擬。 | v0.7.7 定稿（使用者 2026-12-06 已選）：長久好物每樣直接送（不試用、不在小店賣）；小店改賣出門用品＋小吉的小物（L30 起）；金幣前期少給；其餘維持 v0.7.5。 | v0.7.5 功能逐步開放（使用者 2026-12-06 已定）：一次只開一樣新東西，道具由劇情帶出；開放順序見 unlock。v0.7.4 第 9 份「買下」鈕移除。v0.7.3 對齊 UIUX v0.8.2。v0.7 方案 B：體力或心情任一歸零就停關。尚未給工程套用。",
  "以 tuning_v0.6.json 為底；uiCopy 已擴充（v0.7 由遊戲企劃維護），copyRules 加了 {n}、{item} 占位符。",
  "三層架構：關內每關滿格開始、永久成長（有 cap）、關前道具（金幣或零食買，停關只用掉這次帶的）。第一階段沒有真錢。",
  "數值依 design/sim/sim_v07.py（照原型 engine.js／game.js 實際消除與連鎖邏輯）每關 500 局模擬調整。",
  "關卡 JSON 只寫與預設不同的覆寫；合併順序：預設 → perLevel → 關卡 JSON → 成長 → 關前道具 → difficultyMultiplier。",
  "L11–L30 的數值寫在 levels_11-30_v0.7.json（關卡 JSON 覆寫；perLevel 只有 L1–L10）。L11–L30 是骨架【假設】；v0.7.8 起盤面新元素（落葉、線消、1 層果醬）已定義並納入模擬，之後仍要以試玩校正。"
 ],
 "difficultyMultiplier": 1,
 "difficultyMultiplierInfo": {
  "label": "全域難度倍率（一鍵調難）",
  "value": 1,
  "description": "唯一的總開關。1.0＝目前設計（前 5 關不會停、L6–L10 期望每 5 關停約 0.25 次）。試玩後若覺得太容易，把這個數字調高即可；不必逐關改下降量。",
  "range": [
   0.7,
   1.5
  ],
  "step": 0.1,
  "suggestedSteps": {
   "較簡單": 0.8,
   "目前": 1,
   "稍難": 1.2,
   "明顯較難": 1.4
  },
  "harderWhenRaised": "harder",
  "harderWhenRaisedText": "調高會更難",
  "doesNotAffect": [
   "起始值、上限、保底 floor、warnAt、failAt",
   "收集換算、好感度門檻與物品好感",
   "提示延遲、過場秒數",
   "小背包保底／上限、自動給點心門檻",
   "目標數量、盤面大小、關卡結構",
   "L3–L5 的教學保底（floor 仍生效，前 5 關不會停下）",
   "下降量為 0 的條（例如 L8 心情不降，不會因倍率變成 1）"
  ],
  "formula": {
   "M": "difficultyMultiplier（預設 1.0）",
   "decayAmount": "amount × boardSizeDecayScale × colorCountDecayScale × (1 − 成長減耗) × (1 − 道具減耗) × M，算到 0.1（v0.7 不再四捨五入成整數；amount==0 仍為 0）",
   "decayEvery": "不變（L9 體力「每 2 步」的 every 不缩放）",
   "refillOnClear": "max(1, round(value ÷ M))",
   "itemUseHeal": "max(1, round(value ÷ M))",
   "spawnBiasMultiplier": "1 + (base − 1) ÷ M，再受 combinedCap 限制",
   "assist.decayMultiplier": "1 − (1 − base) ÷ M（倍率越高，輔助越弱）",
   "assist.refillSpawnBoost": "base ÷ M",
   "rounding": "四捨五入到整數（倍率本身與 spawnBias 保留小數）"
  }
 },
 "vitals": {
  "max": 100,
  "defaultStart": 100,
  "warnAt": 20,
  "failAt": 0,
  "failMode": "any",
  "timeDecay": null,
  "teachingFloor": 10,
  "lowHintBoost": 0.5,
  "displayCells": 5,
  "cellFormula": "格數＝ceil(目前值／(max／displayCells))，即每 20 點一格；畫面不顯示數字",
  "decayDefaults": {
   "stamina": {
    "on": "move",
    "amount": 10
   },
   "mood": {
    "on": "move",
    "amount": 4
   }
  },
  "refillOnClear": [
   {
    "on": "tileCleared",
    "filter": {
     "kind": "feed"
    },
    "effects": {
     "stamina": 2
    }
   },
   {
    "on": "tileCleared",
    "filter": {
     "kind": "snack"
    },
    "effects": {
     "stamina": 1,
     "mood": 1
    }
   },
   {
    "on": "tileCleared",
    "filter": {
     "kind": "toy"
    },
    "effects": {
     "mood": 2
    }
   }
  ],
  "boardSizeDecayScale": {
   "5": 1,
   "6": 1,
   "7": 0.88
  },
  "colorCountDecayScale": {
   "4": 1,
   "5": 0.92,
   "6": 0.88
  },
  "roles": {
   "stamina": "stop",
   "mood": "stop"
  },
  "rolesNote": "stop＝歸零就停關。方案 B：體力、心情都是 stop；飽足（satiety）取消，舊資料若寫 satiety 一律忽略。若日後要改成方案 A（心情只加成），把 mood 改 \"bonus\" 並開 moodBonus.enabled。",
  "moodBonus": {
   "enabled": false,
   "happyAt": 60,
   "staminaCostMultiplier": 0.8,
   "note": "【判斷：拿掉】方案 B 兩條各自都會停，再讓心情偷偷影響體力消耗，媽媽很難看出「為什麼這步扣得比較少」，也讓兩條不獨立、難調。參數保留、預設關閉，日後要做 A 方案才開。"
  }
 },
 "supplies": {
  "minStock": {
   "snack": 1,
   "feed": 1,
   "toy": 1
  },
  "maxCarry": 3,
  "autoUse": {
   "default": true,
   "belowPct": 20,
   "order": {
    "stamina": [
     "feed",
     "snack"
    ],
    "mood": [
     "toy",
     "snack"
    ]
   },
   "note": "任一條 ≤ belowPct 時自動給：體力先飼料、沒有再零食；心情先玩具、沒有再零食。同一步兩條都低，先體力。"
  }
 },
 "assist": {
  "tiers": [
   {
    "afterFails": 2,
    "decayMultiplier": 0.8,
    "startBonus": 0,
    "refillSpawnBoost": 0.2
   },
   {
    "afterFails": 4,
    "decayMultiplier": 0.6,
    "startBonus": 0,
    "refillSpawnBoost": 0.4
   }
  ],
  "scope": "perLevel",
  "silent": true
 },
 "conversion": {
  "perTiles": 24,
  "maxPerKind": 2,
  "carryRemainder": true,
  "mapping": {
   "snack": "snack",
   "feed": "feed",
   "toy": "toy"
  }
 },
 "retry": {
  "keepRewards": "keepConversion",
  "onTiredMode": "keepConversion"
 },
 "spawnBias": {
  "defaultMultiplier": 1.5,
  "presets": {
   "goalTarget": [
    {
     "filter": {
      "goalTarget": true
     },
     "multiplier": 1.5
    }
   ],
   "toy": [
    {
     "filter": {
      "kind": "toy"
     },
     "multiplier": 1.5
    }
   ]
  },
  "lowHintBoost": 0.5,
  "combinedCap": 2,
  "lateGameDefaultMultiplier": 1.3
 },
 "items": {
  "snack": {
   "label": "零食",
   "tileKind": "snack",
   "tiles": [
    "bone_biscuit",
    "cheese"
   ],
   "affection": 1,
   "use": {
    "stamina": 25,
    "mood": 10
   },
   "acquire": [
    {
     "via": "levelClear"
    },
    {
     "via": "conversion"
    }
   ]
  },
  "feed": {
   "label": "飼料",
   "tileKind": "feed",
   "tiles": [
    "feed_kibble"
   ],
   "tileArt": "專屬飼料圖案（已定）。美術到位前可用綠色葉形蔬菜脆餅占位；關卡資料只寫 kind:feed，不綁圖案 id。",
   "affection": 1,
   "use": {
    "stamina": 35
   },
   "acquire": [
    {
     "via": "levelClear"
    },
    {
     "via": "conversion"
    }
   ]
  },
  "toy": {
   "label": "玩具",
   "tileKind": "toy",
   "tiles": [
    "frisbee",
    "tennis_ball"
   ],
   "affection": 1,
   "use": {
    "mood": 40
   },
   "acquire": [
    {
     "via": "levelClear"
    },
    {
     "via": "conversion"
    }
   ]
  }
 },
 "affection": {
  "thresholds": [
   20,
   60,
   120,
   200
  ],
  "levels": 5,
  "onlyIncreases": true,
  "doesNotAffectDifficulty": true,
  "pet": {
   "perPat": 1,
   "dailyMax": 3,
   "hitAreaPt": 160
  }
 },
 "playRounds": {
  "tilesPerRound": 11,
  "kinds": [
   "toy"
  ]
 },
 "hints": {
  "stages": {
   "early": {
    "outlineSec": 2,
    "fingerSec": 4,
    "appliesTo": "L1–L2"
   },
   "mid": {
    "outlineSec": 3,
    "fingerSec": 6,
    "appliesTo": "L3–L10"
   },
   "late": {
    "outlineSec": 4,
    "fingerSec": 8,
    "appliesTo": "L11 起"
   }
  },
  "priority": [
   "refillLowVital",
   "advanceGoal",
   "anyMatch"
  ]
 },
 "timing": {
  "secondsPerValidSwapEstimate": 15,
  "introCelebrateSec": 3,
  "levelStartOverheadSec": 60,
  "tiredCutsceneSec": 6.5,
  "tiredSkipAfterSec": 1.5,
  "giveToPetSec": [
   10,
   15
  ],
  "remindCaptionSec": 8,
  "remindCaptionSecNote": "提醒型字幕的停留秒數（長輩閱讀時間）。進關 broughtOne／broughtMany、usedUp、vital.lowLine／lastCellLine／autoUse、教學 kind=remind（如 V05c）、買到第 9 份時的 inventoryFull 全部讀此值，不要另寫一份。目前 8 秒。資訊型字幕要按「知道了」才消失，不套用。閒置提示何時出現見 hints.stages.*.*Sec，那是出現時機，不是停留時間。"
 },
 "copyRules": {
  "lineCharTarget": 12,
  "lineCharMax": 15,
  "appliesTo": [
   "cutsceneBoxes",
   "goalBubbles",
   "goalCardLine",
   "homeDialogue",
   "tutorialSubtitles",
   "hintSubtitles",
   "shopCopy",
   "vitalLines",
   "buttonLabels"
  ],
  "countAfterSubstitution": true,
  "placeholders": {
   "{pet}": "小吉",
   "{player}": "媽媽",
   "{n}": "數字，代入該 key 實際會出現的最大位數後再計字（見 placeholderMax）",
   "{item}": "道具、小物或家具名稱。新名稱不得超過 5 字。計字用該處實際會出現的最長名稱；目前最長 5 字（院子小風車、粉紅小圍兜、星星小披風、藍色小襪子，以及若干過關擺設如窗邊小盆栽）。「元氣便當」是 4 字，不是 5 字，不要拿它當 5 字的例子。",
   "{cur}": "目前格數（劇情進度）"
  },
  "notes": "代入占位符後計字，含標點。目標 ≤12 字；超過 12 字由版面換行，不縮小字級；任何一句不得超過 15 字。畫面文案單一來源為 uiCopy。停下過場末句與再出發字幕只留 uiCopy.tired.retryCaption，不再使用頂層 uiCopy.retryCaption。 v0.7：{n} 以實際數字代入後計字。v0.7.2 新增 {cur}。v0.7.8：【已定，同意 UIUX】空白不算、標點要算；{n} 用該 key 實際最大位數（見 countSpaces、countPunctuation、placeholderMax）。v0.7.10：更正 {item} 例子——「元氣便當」是 4 字；計字改用實際最長名稱（目前 5 字）。",
  "countSpaces": false,
  "countPunctuation": true,
  "countMethod": "代入占位符後，去掉空白（半形空白、全形空白 U+3000、不換行空白）再計字；標點（，。！？、：；／…「」）要算。目標 ≤12、上限 15。",
  "placeholderMax": {
   "note": "scan_copy 依 key 代入該處實際會出現的最大數字，不用一律 99。位數以目前第一章＋已排的第二章為準。",
   "byKey": {
    "vital.cellsOf5": "5",
    "labels.affectionLv": "5",
    "affectionLevelUp.level": "5",
    "labels.heldCount": "9",
    "labels.heldCountLong": "9",
    "shop.preLevel.broughtMany": "3",
    "shop.items.water_bottle.desc": "6",
    "shop.items.extra_pouch.desc": "1",
    "shop.priceCoins": "350",
    "shop.priceSnack": "4",
    "shop.balance": "1159",
    "shop.snackLeft": "99",
    "reward.coins": "65",
    "reward.affection": "20",
    "reward.itemCount": "9",
    "story.tapToContinue": "4",
    "home.greetLevel": "30",
    "home.allPlayed": "30",
    "labels.levelN": "30",
    "labels.playLevelN": "30",
    "labels.nextLevelN": "30",
    "goal.*": "34"
   }
  }
 },
 "uiCopy": {
  "notes": "畫面文案單一來源（v0.7.3，對齊 UIUX v0.8.2）。工程與 UIUX 只讀本物件。goals[].text 的 {n} 由該目標自己的數字帶入。其他占位符：{item}、{pet}、{player}、{cur}。購買確認主鈕是「先不要」（最上、綠色）；「買下」與付款鈕不是主鈕。關前道具採庫存制：小店買下→背包→S2b 挑選。S2 主鈕「好，開始」直接開始＝不帶。感情升級 +20、每天第一次摸頭 +3 不即時彈提示，只在小店頂端顯示金幣數。教學不以顏色區分條（用愛心／閃電）。停下原因只有體力與心情。 v0.7.5：新增功能開放教學（tutorial.U*、B11、B26、giftCaption、practiceRemind）、L11–L30 關卡標題與目標泡泡、goal.clean／ball／cheese、goal.walk.shop／vet／temple／river、station 新站名。v0.7.7：shop.tabDecor／decorOwned／decorBought；tutorial.U30a／U30b；刪 tutorial.trialCaption；shop.tabGrowth／growthFull 廢棄。v0.7.10：新增 room.*（客廳／院子／衣櫃／穿著中）、tutorial.B23tap、tutorial.yardOpen。v0.7.11：新增 room.wardrobeEmpty；院子標籤規則改為沒有院子物品時整排不畫；衣服超過 4 件用小店同款翻頁箭頭；院子畫面有小吉。v0.7.12：新增 cascade.bark2／3／4（連續崩塌的小吉泡泡）、tutorial.B20、reward.cascadeSnack。 v0.7.6：補齊原型 text.noKey（home.*、storySkip.confirmTitle、labels.speakerNarrator、story.introTag／outroTag、reward.affection／thanks／later／allDone、vital.cellsOf5／snackTitle／refill／snackEmpty）。",
  "retryButton": "再帶小吉出門",
  "startButton": "好，開始",
  "playButton": "開始玩",
  "storySkip": {
   "enabledDefault": true,
   "confirm": true,
   "confirmPrimary": "先不要，繼續看",
   "confirmSecondary": "跳過",
   "tapBackdrop": "primary",
   "confirmOnlyIfUnfinished": true,
   "notes": "點「跳過」後先出確認彈窗。主選（最大、最上面、綠色）是「先不要，繼續看」；次選「跳過」。點暗幕＝繼續看。若這一格已是該段最後一格，不再問、直接結束。停下過場的「點畫面跳到最後一格」不是跳過劇情，不套用此確認。",
   "button": "跳過",
   "confirmTitle": "要跳過這段故事嗎？"
  },
  "tired": {
   "firstLine": {
    "stamina": "小吉累了",
    "mood": "小吉悶悶的，想睡了"
   },
   "sleep": "小吉睡著了",
   "dawn": "天亮了",
   "retryCaption": "新的一天，再試一次！",
   "newDayArrived": "新的一天到了",
   "ready": "小吉準備好了",
   "deprecated": {
    "satiety": "小吉肚子餓了",
    "moodOld": "小吉想休息一下",
    "note": "v0.7 方案 B：飽足取消；心情改用 firstLine.mood。這兩句只留紀錄，程式不要讀。"
   }
  },
  "reward": {
   "giveAll": "全部給小吉",
   "saveForLater": "先不要，下次再給",
   "coins": "金幣 +{n}",
   "growthUp": "小吉變強壯了",
   "moodUp": "小吉更開心了",
   "coinsNote": "只在過關獎勵頁顯示首通／重玩拿到的金幣。感情升級與摸頭不加提示。 reward.affection「感情 +{n}」是過關「全部給小吉」動畫上的好感加總，不是感情升級／摸頭的金幣提示（那兩個仍不彈窗）。thanks＝獎勵卡沒有物品時；later＝按了 saveForLater 之後；allDone＝本章最後一關，取代 hintNext。",
   "title": "完成了，真好！",
   "got": "小吉今天得到",
   "itemCount": "{item} ×{n}",
   "happy": "小吉好開心！",
   "next": "下一關",
   "hintGive": "按「全部給小吉」",
   "hintNext": "按下一關繼續",
   "cascadeSnack": "連著消掉，多了零食",
   "notes": " v0.7.12：cascadeSnack＝本關有因連續崩塌多拿零食時，獎勵頁「小吉今天得到」下面多這一句（沒有就不顯示）；見 tuning.cascadeBonus。",
   "affection": "感情 +{n}",
   "thanks": "謝謝媽媽陪我",
   "later": "下次再給小吉",
   "allDone": "這一段都玩完了！"
  },
  "affectionLevelUp": {
   "button": "真好",
   "title": "小吉更愛媽媽了",
   "level": "感情升到第 {n} 等",
   "unlocked": "解鎖了新東西",
   "newAction": "新動作：{item}"
  },
  "storyRecall": {
   "entry": "回想剛才的故事",
   "intro": "出門前",
   "outro": "回來後",
   "milestone": "章末",
   "notes": "家中次要入口（L3 後）進入回想清單。卡片上兩顆大鈕：出門前＝該關 storyIntro，回來後＝storyOutro；L10 若有 storyMilestone 再加章末。自願重看不必再出跳過確認窗。",
   "arrowHint": "按大箭頭，換一關",
   "summaries": {
    "L003": "找到飛盤，鋪上地毯"
   }
  },
  "goalBubble": {
   "L1": "媽媽，幫我洗香香！",
   "L2": "媽媽，我想吃零食！",
   "L3": "媽媽，我要玩具！",
   "L4": "媽媽，我想吃飯！",
   "L5": "媽媽，帶我去散步！",
   "L6": "媽媽，陪我玩接球！",
   "L7": "媽媽，出門前我要吃飽！",
   "L8": "媽媽，陪我玩到開心！",
   "L9": "媽媽，我想逛菜市場！",
   "L10": "媽媽，再玩久一點！",
   "L11": "媽媽，一起大掃除！",
   "L12": "媽媽，那裡有小店！",
   "L13": "媽媽，太陽好暖！",
   "L14": "媽媽，葉子掉滿地！",
   "L15": "媽媽，我們去小店！",
   "L16": "媽媽，我們拍照！",
   "L17": "媽媽，去院子玩！",
   "L18": "媽媽，我有點怕…",
   "L19": "媽媽，我們種花！",
   "L20": "媽媽，陪我玩一下！",
   "L21": "媽媽，去拜拜！",
   "L22": "媽媽，我來幫忙！",
   "L23": "媽媽，好香喔！",
   "L24": "媽媽，好冷喔…",
   "L25": "媽媽，去河堤走走！",
   "L26": "媽媽，我聞到起司！",
   "L27": "媽媽，外面下雨了…",
   "L28": "媽媽，水裡有狗狗！",
   "L29": "媽媽，我也要幫忙！",
   "L30": "媽媽，新年快樂！"
  },
  "levelTitle": {
   "L1": "小吉來家了",
   "L2": "第一口零食",
   "L3": "自己的小地毯",
   "L4": "滿滿的飯碗",
   "L5": "第一次散步",
   "L6": "一起玩接球",
   "L7": "出門前先吃飽",
   "L8": "陪你開心",
   "L9": "去逛菜市場",
   "L10": "會握手了",
   "L11": "一起大掃除",
   "L12": "巷口的小店",
   "L13": "曬太陽",
   "L14": "門口的落葉",
   "L15": "自己去買",
   "L16": "拍全家福",
   "L17": "新的小木門",
   "L18": "去打預防針",
   "L19": "種小花圃",
   "L20": "夏天的午後",
   "L21": "去廟裡拜拜",
   "L22": "曬衣服",
   "L23": "做果醬",
   "L24": "天氣變冷了",
   "L25": "河堤看夕陽",
   "L26": "起司的味道",
   "L27": "下雨天",
   "L28": "雨後的水池",
   "L29": "快過年了",
   "L30": "一起過年"
  },
  "goal": {
   "wash": "洗香香：搓 {n} 個泡泡",
   "walk": {
    "park": "帶小吉去散步：走到公園",
    "market": "帶小吉去逛菜市場",
    "shop": "帶小吉去巷口小店",
    "vet": "帶小吉去看醫生",
    "temple": "帶小吉去廟裡拜拜",
    "river": "帶小吉去河堤走走"
   },
   "pair": {
    "snack": "零食 {n} 個",
    "feed": "飼料 {n} 個"
   },
   "mood100": "讓小吉開心到滿格",
   "snack": "想吃骨頭餅乾：{n} 個",
   "frisbee": "收拾玩具：飛盤 {n} 個",
   "feed": "裝滿飯碗：飼料 {n} 個",
   "play": "陪小吉玩接球：{n} 回合",
   "clean": "大掃除：清 {n} 組",
   "ball": "撿網球：{n} 個",
   "cheese": "想吃起司：{n} 個"
  },
  "station": {
   "home": "家門口",
   "alley": "巷口",
   "market": "菜市場",
   "park": "公園",
   "breakfast": "早餐店",
   "shop": "小店",
   "vet": "動物醫院",
   "temple": "廟口",
   "river": "河堤",
   "bridge": "小橋"
  },
  "dialogue": {
   "notes": "家中對話樹 D01–D10。文案以此為準；core-loop §9 為說明抄本。小吉可以說短句（不受過場只汪叫限制）。不編造 D11–D20。",
   "D01": {
    "id": "D01",
    "trigger": "firstEnterHomeAfterL2",
    "triggerNotes": "第 2 關過關獎勵之後、第一次進入小吉的家（不插在關後劇情與獎勵中間）",
    "speaker": "pet",
    "line": "汪！這是我們的家",
    "choices": [
     {
      "id": "a",
      "text": "對啊，歡迎回家",
      "reaction": "最喜歡媽媽了！",
      "petAction": "搖尾巴",
      "affection": 2
     },
     {
      "id": "b",
      "text": "我們來布置吧",
      "reaction": "好啊好啊！",
      "petAction": "轉圈",
      "affection": 2
     },
     {
      "id": "c",
      "text": "先休息一下",
      "reaction": "呼嚕…",
      "petAction": "趴下",
      "affection": 1
     }
    ]
   },
   "D02": {
    "id": "D02",
    "trigger": "clearWithoutTired",
    "triggerNotes": "過關且這一關沒有累過（一次過關）",
    "speaker": "pet",
    "line": "我今天很厲害吧？",
    "choices": [
     {
      "id": "a",
      "text": "你最棒了！",
      "reaction": "嘿嘿！",
      "petAction": "轉圈",
      "affection": 3
     },
     {
      "id": "b",
      "text": "我們一起很棒",
      "reaction": "一起最棒！",
      "petAction": "蹭蹭",
      "affection": 2
     },
     {
      "id": "c",
      "text": "下次再加油",
      "reaction": "嗯！下次也一起",
      "petAction": "點頭",
      "affection": 1
     }
    ]
   },
   "D03": {
    "id": "D03",
    "trigger": "clearAfterTired",
    "triggerNotes": "過關但中途累過一次以上",
    "speaker": "pet",
    "line": "剛剛我睡了一覺耶",
    "choices": [
     {
      "id": "a",
      "text": "慢慢來就好",
      "reaction": "媽媽最溫柔",
      "petAction": "靠過來",
      "affection": 2
     },
     {
      "id": "b",
      "text": "我們都很努力",
      "reaction": "對呀！",
      "petAction": null,
      "affection": 2
     },
     {
      "id": "c",
      "text": "下次再試試",
      "reaction": "好！",
      "petAction": "跳一下",
      "affection": 1
     }
    ]
   },
   "D04": {
    "id": "D04",
    "trigger": "firstOpenMorning",
    "triggerNotes": "當天首次開啟，5–11 點",
    "speaker": "pet",
    "line": "媽媽早安！",
    "choices": [
     {
      "id": "a",
      "text": "早安，吃早餐沒？",
      "reaction": "我想吃骨頭餅乾",
      "petAction": null,
      "affection": 2
     },
     {
      "id": "b",
      "text": "今天天氣真好",
      "reaction": null,
      "petAction": "跑到窗邊",
      "affection": 1
     },
     {
      "id": "c",
      "text": "再睡一下吧",
      "reaction": null,
      "petAction": "打哈欠",
      "affection": 1
     }
    ]
   },
   "D05": {
    "id": "D05",
    "trigger": "firstOpenEvening",
    "triggerNotes": "當天首次開啟，18–22 點",
    "speaker": "pet",
    "line": "晚上了耶",
    "choices": [
     {
      "id": "a",
      "text": "今天辛苦了",
      "reaction": "媽媽也辛苦",
      "petAction": null,
      "affection": 2
     },
     {
      "id": "b",
      "text": "玩一關就睡",
      "reaction": "一關就好喔",
      "petAction": null,
      "affection": 1
     },
     {
      "id": "c",
      "text": "一起看月亮",
      "reaction": "月亮好圓",
      "petAction": null,
      "affection": 2
     }
    ]
   },
   "D06": {
    "id": "D06",
    "trigger": "openLateNight",
    "triggerNotes": "23–4 點開啟",
    "speaker": "pet",
    "line": "媽媽還不睡嗎？",
    "choices": [
     {
      "id": "a",
      "text": "好，一起去睡",
      "reaction": "晚安～",
      "petAction": null,
      "affection": 2
     },
     {
      "id": "b",
      "text": "再玩一下下",
      "reaction": "那我陪你",
      "petAction": null,
      "affection": 1
     }
    ]
   },
   "D07": {
    "id": "D07",
    "trigger": "petHeadThirdTimeToday",
    "triggerNotes": "當天摸頭第 3 次後",
    "speaker": "pet",
    "line": "再摸一下嘛",
    "choices": [
     {
      "id": "a",
      "text": "好啦，再摸摸",
      "reaction": "好舒服",
      "petAction": null,
      "affection": 1
     },
     {
      "id": "b",
      "text": "你好會撒嬌",
      "reaction": null,
      "petAction": "翻肚子",
      "affection": 2
     },
     {
      "id": "c",
      "text": "換你抱抱我",
      "reaction": null,
      "petAction": "撲進懷裡",
      "affection": 2
     }
    ]
   },
   "D08": {
    "id": "D08",
    "trigger": "afterGiveSnack",
    "triggerNotes": "給小吉點心後",
    "speaker": "pet",
    "line": "好好吃！",
    "choices": [
     {
      "id": "a",
      "text": "慢慢吃喔",
      "reaction": null,
      "petAction": "小口吃",
      "affection": 2
     },
     {
      "id": "b",
      "text": "還要不要？",
      "reaction": "肚子飽飽了",
      "petAction": null,
      "affection": 1
     },
     {
      "id": "c",
      "text": "媽媽做的喔",
      "reaction": "難怪這麼香",
      "petAction": null,
      "affection": 2
     }
    ]
   },
   "D09": {
    "id": "D09",
    "trigger": "firstPlayTogetherToday",
    "triggerNotes": "當天首次陪玩後",
    "speaker": "pet",
    "line": "再丟一次球！",
    "choices": [
     {
      "id": "a",
      "text": "最後一次喔",
      "reaction": null,
      "petAction": null,
      "affection": 1
     },
     {
      "id": "b",
      "text": "你跑好快",
      "reaction": "我是飛毛腿",
      "petAction": null,
      "affection": 2
     },
     {
      "id": "c",
      "text": "休息喝水吧",
      "reaction": "咕嚕咕嚕",
      "petAction": null,
      "affection": 2
     }
    ]
   },
   "D10": {
    "id": "D10",
    "trigger": "affectionReachedLv2",
    "triggerNotes": "好感度升 Lv2 後，按升級畫面「真好」、回到小吉的家時觸發一次（不出現在升級畫面）",
    "speaker": "pet",
    "line": "我們越來越熟了",
    "unlockAction": "flipBelly",
    "unlockActionNotes": "學會新動作：翻肚子",
    "choices": [
     {
      "id": "a",
      "text": "我也很喜歡你",
      "reaction": null,
      "petAction": null,
      "affection": 2
     },
     {
      "id": "b",
      "text": "以後天天見",
      "reaction": null,
      "petAction": null,
      "affection": 2
     }
    ]
   }
  },
  "labels": {
   "todayTask": "今天的任務",
   "hint": "提示",
   "home": "回家",
   "pause": "暫停",
   "settings": "設定",
   "room": "小吉的房間",
   "gotIt": "知道了",
   "heldCount": "×{n}",
   "heldCountLong": "有 {n} 個",
   "homeHere": "小吉的家",
   "backHome": "回小吉的家",
   "levelN": "第 {n} 關",
   "playLevelN": "玩第 {n} 關",
   "nextLevelN": "下一關：第 {n} 關",
   "speakerPlayer": "媽媽",
   "speakerPet": "小吉",
   "speakerNarrator": "旁白",
   "affection": "感情",
   "affectionLv": "第 {n} 等",
   "youAreHere": "（你在這裡）",
   "notes": "固定畫面標籤。heldCount 短式／heldCountLong 長式，由 tuning.ui.heldCountStyle 決定（預設 short）。home＝回家鈕，homeHere＝位置標籤「小吉的家」，backHome＝「回小吉的家」。affection／affectionLv 用於小吉的家愛心牌；youAreHere 標示目前所在。speakerNarrator＝劇情說話人「旁白」（與 speakerPlayer／speakerPet 並列）。"
  },
  "hintLines": {
   "swap": "點亮的兩格，換一換",
   "swapSlow": "慢慢來，點這兩格",
   "noMatch": "這兩個還沒辦法消",
   "shuffle": "幫你重新排一次",
   "homeFirst": "按這裡就可以玩",
   "pat": "摸摸小吉的頭"
  },
  "settings": {
   "title": "設定",
   "done": "好了，回小吉的家",
   "sound": "音效",
   "music": "音樂",
   "autoHint": "自動提示",
   "colorBlind": "色盲角標",
   "autoSnack": "自動給點心",
   "autoSnackHint": "低了會自動餵小吉",
   "boardLeft": "棋盤放左邊",
   "on": "開",
   "off": "關"
  },
  "vital": {
   "label": {
    "stamina": "體力",
    "mood": "心情"
   },
   "mark": {
    "stamina": "閃電",
    "mood": "愛心"
   },
   "snackButton": "點心",
   "lowLine": {
    "stamina": "小吉快累了，吃點東西",
    "mood": "小吉有點悶，玩個玩具"
   },
   "lastCellLine": {
    "stamina": "體力只剩一點點",
    "mood": "心情只剩一點點"
   },
   "autoUse": {
    "stamina": "小吉吃了{item}",
    "mood": "小吉玩了{item}"
   },
   "noSupply": "點心袋空了，繼續消方塊",
   "notes": "畫面用愛心／閃電記號，不只靠顏色。lowLine＝剩 2 格；lastCellLine＝剩 1 格。 cellsOf5＝心情達標卡的進度（接在 vital.label.mood 後面，例「心情 1／5 格」；5 是固定格數）。snackTitle／snackEmpty／refill＝關內點心窗：標題、點心袋空了、效果前綴（工程把 refill 接到 vital.label.* 前面，例「補體力」）。",
   "cellsOf5": "{n}／5 格",
   "snackTitle": "要給小吉什麼？",
   "refill": "補",
   "snackEmpty": "點心都給小吉了"
  },
  "tutorial": {
   "notes": "每句觸發見 when；kind＝action 要做對、info 按「知道了」、remind 讀 timing.remindCaptionSec 後淡出。L3–L5 有保底不會停。L6–L10 不再有教學彈窗（已從關卡腳本刪除 V06–V10）。V05 採用 UIUX v0.8：體力第一次降到 3 格以下。 v0.7.5 功能逐步開放：U06–U54 是各功能開放時的教學（一次只教一件事；action＝手指提示，不暗幕、不強迫，可直接按「好，開始」略過）。道具由關前劇情遞出，不再用送禮窗。B11／B14／B17／B20／B23／B23tap／B26 是盤面新元素（B20 是 v0.7.12 連續崩塌獎勵，提醒型，第一次 3 段以上連鎖後才出現）；yardOpen 是房間第一次出現院子時的教學。giftCaption／practiceRemind 是共用句（{item} 讀 shop.items／growthItems 的 name，或 catalog.<id>）。開放順序見 tuning.unlock。v0.7.7：trialCaption 已刪（長久好物改直接送，不試用）；新增 U30a／U30b（小物件）；U24b 改「睡墊放進小吉的房間」。",
   "T01a": "來，先點這一格",
   "T01b": "再點旁邊那格",
   "T01c": "對了，三個就會消",
   "T01d": "再消幾組就好了",
   "T02": "這是小吉的零食",
   "T03a": "格子變多一點了",
   "T03b": "這是小吉的玩具",
   "V03": "愛心是心情，消玩具補它",
   "V04": "閃電是體力，消飼料補它",
   "V05": "按「點心」，補一點力氣",
   "V05b": "零食體力心情都能補",
   "V05c": "兩條都別掉到底喔",
   "when": {
    "T01a": "L1 開始",
    "T01b": "已點第 1 格",
    "T01c": "第一次消除後（資訊型，按「知道了」）",
    "T01d": "T01c 之後；下一消即淡出，之後走一般提示",
    "T02": "L2 開始（資訊型）",
    "T03a": "L3 開始（資訊型）",
    "T03b": "T03a 之後（資訊型）",
    "V03": "L3 心情條首次出現（T03b 之後，資訊型）",
    "V04": "L4 體力條首次出現（資訊型）",
    "V05": "L5，體力第一次降到 3 格以下（≤3 格；動作型，按「點心」才換下一句）",
    "V05b": "V05 按完「點心」之後（資訊型）",
    "V05c": "V05b 按「知道了」之後；提醒型，不暗幕、不要求按鈕，停留時間見 timing.remindCaptionSec",
    "U06a": "L6 第一次 S2；手指在「帶什麼出門？」旁（取代 P06 的字；P06 的「最多帶 3 樣」改放 S2b 頁首）",
    "U06c": "L6 第一次進 S2b；手指在便當卡上",
    "U06b": "L6 帶了便當開局；體力條第 6 格亮起時",
    "U09a": "L9 第一次 S2；手指在「帶什麼出門？」旁",
    "U09b": "L9 帶了小水壺開局第 1 步後；小水壺用完照常播 usedUp",
    "U12a": "L12 過關回到小吉的家；手指在小店入口",
    "U12b": "第一次進小店（只有已認識的東西，沒有價錢、沒有買下鈕）",
    "U12c": "U12b 按「知道了」之後",
    "U15a": "L15 過關後第一次進小店（價錢與買下鈕第一次出現）",
    "U15b": "U15a 之後；手指在便當卡上",
    "U15c": "第一次出現購買確認窗；字在窗頂；不強迫買",
    "U18a": "L18 第一次 S2；手指在「帶什麼出門？」旁",
    "U18b": "L18 帶了開心球開局第 1 步後",
    "U21a": "L21 第一次 S2；手指在「帶什麼出門？」旁",
    "U21b": "第一次平安鈴觸發時（這一次取代 usedUp，之後照常播 usedUp）",
    "U24a": "L24 開局；體力條變長的那一刻（5 格不變、每格變長；不是多一格）",
    "U24b": "L24 過關回到小吉的家；睡墊已放進「小吉的房間」（資訊型，v0.7.7 取代原「長久好物」分頁）",
    "U30a": "L30 過關回到小吉的家；手指在小店入口（小店多了「小吉的小物」分頁，紅燈籠已送）",
    "U30b": "第一次進「小吉的小物」分頁（提醒型；只看、不加數值）",
    "U27a": "L27 第一次 S2；手指在「帶什麼出門？」旁",
    "U27b": "L27 帶了吱吱玩具，第一次消玩具方塊後",
    "U33a": "【假設】L33 開局，鈴鐺球已由劇情送出（直接送，不試用）；5 格不變、每格變長",
    "U36a": "【假設】L36 第一次 S2",
    "U36b": "【假設】L36 第一次消飼料後",
    "U39a": "【假設】L39 開局，營養碗已由劇情送出",
    "U42a": "【假設】L42 第一次 S2",
    "U42b": "【假設】L42 開局第 1 步後",
    "U45a": "【假設】L45 開局，舒服靠墊已由劇情送出",
    "U48a": "【假設】L48 第一次 S2",
    "U48b": "【假設】L48 開局",
    "U51a": "【假設】L51 第一次 S2",
    "U51b": "【假設】L51 開局第 1 步後",
    "U54a": "【假設】L54 開局，鈴鐺項圈已由劇情送出；5 格不變、每格變長",
    "B11": "L11 開始（資訊型）",
    "B14": "L14 開始（資訊型）",
    "B17": "L17 開始（資訊型）",
    "B20": "L20 起第一次出現 3 段以上連續崩塌、心情格補上之後（提醒型 8 秒；只教一次；L20 開局不先講）【已定 2026-12-08】",
    "B23": "L23 開始（資訊型）",
    "B23tap": "按到或拖到果醬格（提醒型；該格晃一下，不扣步數）",
    "B26": "L26 開始（資訊型）",
    "yardOpen": "第一次進小吉的房間、且已有至少一件院子物品時（最早是 L17 過關送的小木門）；手指在「院子」標籤；只教一次",
    "giftCaption": "跳過關前劇情時，或練習關補送時，在 S2 頂端顯示（不是彈窗）；長久好物與小物件（紅燈籠）跳過劇情時，回到小吉的家顯示",
    "practiceRemind": "練習關第一關的 S2，背包裡有這樣東西時，只出現一次"
   },
   "kind": {
    "T01a": "action",
    "T01b": "action",
    "T01c": "info",
    "T01d": "line",
    "T02": "info",
    "T03a": "info",
    "T03b": "info",
    "V03": "info",
    "V04": "info",
    "V05": "action",
    "V05b": "info",
    "V05c": "remind",
    "U06a": "action",
    "U06c": "action",
    "U06b": "remind",
    "U09a": "action",
    "U09b": "remind",
    "U12a": "action",
    "U12b": "info",
    "U12c": "remind",
    "U15a": "info",
    "U15b": "action",
    "U15c": "remind",
    "U18a": "action",
    "U18b": "remind",
    "U21a": "action",
    "U21b": "remind",
    "U24a": "remind",
    "U24b": "info",
    "U30a": "action",
    "U30b": "remind",
    "U27a": "action",
    "U27b": "remind",
    "U33a": "remind",
    "U36a": "action",
    "U36b": "remind",
    "U39a": "remind",
    "U42a": "action",
    "U42b": "remind",
    "U45a": "remind",
    "U48a": "action",
    "U48b": "remind",
    "U51a": "action",
    "U51b": "remind",
    "U54a": "remind",
    "B11": "info",
    "B14": "info",
    "B17": "info",
    "B20": "remind",
    "B23": "info",
    "B23tap": "remind",
    "B26": "info",
    "yardOpen": "action",
    "giftCaption": "remind",
    "practiceRemind": "remind"
   },
   "U06a": "按這裡，帶便當出門",
   "U06c": "點便當，再按「好，開始」",
   "U06b": "便當讓體力多一格",
   "U09a": "這次帶小水壺吧",
   "U09b": "前幾步不會累喔",
   "U12a": "小店開了，點點看",
   "U12b": "送的東西放在這裡",
   "U12c": "出門前可以帶上",
   "U15a": "現在可以買東西了",
   "U15b": "點便當，看看價錢",
   "U15c": "不買就按「先不要」",
   "U18a": "帶開心球去吧",
   "U18b": "心情掉得慢一點了",
   "U21a": "帶平安鈴出門吧",
   "U21b": "平安鈴幫小吉撐住了",
   "U24a": "格子變長一點了",
   "U24b": "睡墊放進小吉的房間",
   "U30a": "新的小物，點點看",
   "U30b": "喜歡的就買下來",
   "U27a": "帶吱吱玩具吧",
   "U27b": "玩玩具更開心了",
   "U33a": "心情格子變長了",
   "U36a": "帶涼涼毛巾吧",
   "U36b": "吃東西更有體力了",
   "U39a": "營養碗讓小吉不累",
   "U42a": "帶能量骨頭吧",
   "U42b": "體力掉得慢一點了",
   "U45a": "靠墊讓心情不易低",
   "U48a": "帶大點心袋吧",
   "U48b": "點心多帶一份了",
   "U51a": "帶尋寶燈吧",
   "U51b": "要的方塊變多了",
   "U54a": "兩條格子變長了",
   "B11": "盤子變大了，慢慢來",
   "B14": "葉子蓋著，消掉就走",
   "B17": "四個一排，整排消掉",
   "B20": "連著消掉，小吉更開心",
   "B23": "旁邊消掉，果醬就擦掉",
   "B23tap": "果醬黏住了，消旁邊",
   "B26": "起司也是零食喔",
   "yardOpen": "院子在這裡，點一下",
   "giftCaption": "送你一份{item}",
   "practiceRemind": "可以帶{item}喔"
  },
  "shop": {
   "notes": "第一階段只用金幣與零食，沒有真錢。L6 起開放。庫存制：小店買下進背包，S2b 只挑選不付款。購買確認：主鈕是「先不要」（最上、綠色）；「買下」與「用金幣／用零食」不是主鈕；點暗幕＝先不要。{n}／{item} 由 tuning 帶入。 v0.7.5：小店 L12 過關後才出現（只看、只領送的：沒有價錢、沒有買下鈕）；L15 過關後才能買。只顯示已開放的東西，未開放的完全不顯示（不灰掉）。 v0.7.7：長久好物（睡墊、鈴鐺球等）一律由劇情直接送，不在小店賣；小店只賣兩類：出門用品（L15 起，消耗品）、小吉的小物（L30 過關後，衣服與家裡擺設，只看不加數值）。小吉的小物分頁 L30 才出現；之前只有「出門用品」一個分頁，不顯示分頁列。decorOwned＝已買過的小物卡上的字（不是按鈕）；decorBought＝第一次買小物後的提醒字幕（8 秒）。v0.7.10：L30 後第一次進小店停在「小吉的小物」（見 shop.decor.firstVisitTab）；之後預設「出門用品」。",
   "title": "小吉的小店",
   "subtitle": "用金幣買好東西",
   "coinName": "金幣",
   "tabPreLevel": "出門用品",
   "priceCoins": "{n} 金幣",
   "priceSnack": "{n} 個零食",
   "payWithCoins": "用金幣",
   "payWithSnack": "用零食",
   "paySnackNote": "這些零食就不能給小吉了",
   "buy": "買下",
   "buyConfirmTitle": "要買{item}嗎？",
   "buyConfirmYes": "買下",
   "buyConfirmNo": "先不要",
   "buyConfirmPrimary": "buyConfirmNo",
   "bought": "買好了！",
   "notEnoughCoins": "金幣還不夠，多玩幾關就有",
   "notEnoughSnack": "零食不夠喔，先存一些",
   "balance": "有 {n} 金幣",
   "snackLeft": "點心櫃有 {n} 個零食",
   "inventoryFull": "這個已經滿了",
   "inventoryEmpty": "還沒有出門用品",
   "preLevel": {
    "title": "帶什麼出門？",
    "hint": "最多帶 3 樣，可以不帶",
    "none": "什麼都不帶",
    "start": "帶著出門",
    "startUnused": "S2 與 S2b 的主鈕都用 startButton「好，開始」；本鍵保留但不使用。",
    "max": "最多帶 3 樣喔",
    "empty": "還沒有出門用品",
    "buyMore": "去小店逛逛",
    "broughtOne": "帶了{item}",
    "broughtMany": "帶了 {n} 樣東西",
    "broughtRule": "只帶 1 樣：顯示 broughtOne「帶了{item}」。帶 2–3 樣：先顯示 broughtMany「帶了 {n} 樣東西」，再並排顯示各道具圖示（不逐句報名）。停留時間讀 timing.remindCaptionSec（與其他提醒型字幕同一個參數，目前 8 秒）。",
    "usedUp": "這次的{item}用完了",
    "bring": "帶",
    "notBring": "不帶",
    "keepNote": "再出門要重新選喔"
   },
   "items": {
    "bento": {
     "name": "元氣便當",
     "desc": "體力多一格"
    },
    "water_bottle": {
     "name": "小水壺",
     "desc": "前 {n} 步不會累"
    },
    "energy_bone": {
     "name": "能量骨頭",
     "desc": "體力掉得慢一點"
    },
    "happy_ball": {
     "name": "開心球",
     "desc": "心情掉得慢一點"
    },
    "squeaky_toy": {
     "name": "吱吱玩具",
     "desc": "玩玩具更開心"
    },
    "cool_towel": {
     "name": "涼涼毛巾",
     "desc": "吃東西更有體力"
    },
    "lucky_bell": {
     "name": "平安鈴",
     "desc": "快撐不住時幫一把"
    },
    "extra_pouch": {
     "name": "大點心袋",
     "desc": "點心多帶 {n} 份"
    },
    "goal_lamp": {
     "name": "尋寶燈",
     "desc": "要的方塊多一點"
    }
   },
   "growthItems": {
    "sleep_pad": {
     "name": "軟軟睡墊",
     "desc": "體力格子變長"
    },
    "nutrition_bowl": {
     "name": "營養碗",
     "desc": "走路比較不累"
    },
    "bell_ball": {
     "name": "鈴鐺球",
     "desc": "心情格子變長"
    },
    "cushion": {
     "name": "舒服靠墊",
     "desc": "心情不容易低"
    },
    "lucky_collar": {
     "name": "鈴鐺項圈",
     "desc": "兩條格子變長"
    }
   },
   "deprecated": {
    "owned": "已經有了",
    "capReached": "小吉已經很強壯了",
    "note": "v0.7.3 起畫面統一用 shop.growthFull「已經滿了」（已擁有或效果已滿都是這句）。owned／capReached 已廢棄，程式不要讀。 v0.7.7：tabGrowth「長久好物」分頁與 growthFull「已經滿了」廢棄（長久好物改由劇情直接送，不在小店賣；已有的小物件用 decorOwned）。 v0.7.5：lockedFromLevel 廢棄（未開放的東西不顯示，不寫「第幾關開放」）；firstGift 廢棄（送禮改由關前劇情遞出，字幕用 tutorial.giftCaption「送你一份{item}」）。",
    "lockedFromLevel": "第 {n} 關後開放",
    "firstGift": "送你一份元氣便當",
    "tabGrowth": "長久好物",
    "growthFull": "已經滿了"
   },
   "tabDecor": "小吉的小物",
   "decorOwned": "已經有了",
   "decorBought": "去小吉的房間看看"
  },
  "collectible": {
   "notes": "獎勵頁、點心袋與換算用的收集物名稱。key 與 items.*.id、items.*.tiles、conversion.mapping 對齊。獎勵頁 reward.itemCount 的 {item} 讀這裡（種類用 snack／feed／toy）；家具讀 catalog.*。",
   "snack": "零食",
   "feed": "飼料",
   "toy": "玩具",
   "bone_biscuit": "骨頭餅乾",
   "cheese": "起司",
   "feed_kibble": "飼料",
   "frisbee": "飛盤",
   "tennis_ball": "網球"
  },
  "pause": {
   "title": "休息一下",
   "resume": "繼續玩",
   "reviewGoal": "再看一次說明"
  },
  "homeConfirm": {
   "title": "要回小吉的家嗎？",
   "line1": "這一關會幫你記著，",
   "line2": "下次回來接著玩。",
   "stay": "先不要，繼續玩"
  },
  "story": {
   "bark": "汪汪！",
   "tapToContinue": "{n}／{n}　點一下繼續",
   "momWelcome": "來，我的女兒。",
   "introTag": "關前對話",
   "outroTag": "關後對話",
   "notes": "說話人標籤用 labels.speakerPlayer／speakerPet／speakerNarrator。introTag／outroTag＝關前／關後劇情畫面標題（後面可接關卡標題）。tapToContinue 兩個 {n}：第一個＝目前格、第二個＝總格。momWelcome 與 L1 關前第一句相同，供畫面核對；劇情對白仍以關卡故事 JSON 為準。"
  },
  "homeTalk": {
   "title": "小吉想跟媽媽說話"
  },
  "home": {
   "greetLevel": "媽媽，我們玩第 {n} 關！",
   "greetAll": "媽媽，謝謝你陪我！",
   "allPlayed": "前 {n} 關都玩過了",
   "visitShop": "去小店看看",
   "roomSoon": "這裡還在準備中",
   "resume": "我們接著玩",
   "notes": "小吉的家（S1）畫面字。greetLevel／greetAll＝小吉問候（字幕帶）；allPlayed＝本章都過完時取代 labels.levelN（{n}＝本章最後一關，不要寫死 10），是小吉的話／狀態字，不是按鈕。visitShop＝本章最後一關過完、下一章還沒寫（或還沒開放）時，家裡唯一綠色主鈕；按下去進小店。L30 剛開「小吉的小物」，U30a 也指小店入口，主鈕與教學同一件事。不寫「玩第 31 關」（第二章尚未提供），也不做「再玩一次」類入口。【v0.7.10／v0.7.11 定稿】第一章 L30 後，「只有主鈕」指的是通往小店的入口只有這顆 visitShop，家裡不要再放次要的小店鈕（兩顆都通小店會讓媽媽不知道按哪顆）。實際的次要入口是「小吉的房間」「回想剛才的故事」「設定」（三顆都保留；回想是 L3 後既有入口）。第二章寫好後，主鈕改回 labels.playLevelN，visitShop 不再當主鈕，那時小店才改回次要入口。roomSoon＝「小吉的房間」尚未開放時的提醒。resume＝從家裡接著未完成的關，進關時的提醒型字幕（與 pause.resume「繼續玩」不同）。"
  },
  "petAction": {
   "action_belly": "翻肚子",
   "action_paw_highfive": "擊爪",
   "action_lean_on_leg": "撒嬌靠腿",
   "action_handshake": "握手",
   "action_wait_for_food": "坐等開飯",
   "action_wait_at_door": "坐在門口等出門",
   "action_sit_together": "靠著媽媽坐下"
  },
  "catalog": {
   "rug": "小地毯",
   "water_bowl": "水碗",
   "window_plant": "窗邊小盆栽",
   "wood_toy_basket": "木頭玩具籃",
   "old_clock": "老時鐘",
   "floral_sofa": "碎花小沙發",
   "family_frame": "全家福相框",
   "wicker_bed": "藤編小睡窩",
   "garden_gate": "小木門",
   "flower_bed": "小花圃",
   "bamboo_chair": "竹編躺椅",
   "clothesline": "曬衣架",
   "stone_path": "石頭小路",
   "doghouse": "小狗屋",
   "round_pond": "圓形小水池",
   "osmanthus": "桂花樹",
   "red_bandana": "紅色小領巾",
   "striped_vest": "條紋小背心",
   "knit_hat": "毛線小帽",
   "raincoat": "雨天小雨衣",
   "bow_clip": "蝴蝶結髮夾",
   "tang_jacket": "唐裝小外套",
   "floral_cape": "花布小斗篷",
   "xmas_sweater": "聖誕小毛衣",
   "round_table": "小圓桌",
   "warm_lamp": "暖暖檯燈",
   "flower_curtain": "花窗簾",
   "pinwheel": "院子小風車",
   "pink_bib": "粉紅小圍兜",
   "blue_socks": "藍色小襪子",
   "straw_hat": "小草帽",
   "twinkle_cape": "星星小披風",
   "red_lantern": "紅燈籠",
   "sleep_pad": "軟軟睡墊",
   "bell_ball": "鈴鐺球",
   "nutrition_bowl": "營養碗",
   "cushion": "舒服靠墊",
   "lucky_collar": "鈴鐺項圈"
  },
  "cascade": {
   "bark2": "汪！",
   "bark3": "汪汪！",
   "bark4": "汪汪汪！",
   "notes": "v0.7.12 連續崩塌時小吉的泡泡（小吉只汪叫，不說人話）。bark2＝第 2 段、bark3＝第 3 段、bark4＝第 4 段以上；顯示秒數見 tuning.cascadeFx。L1 起就有，不需要教。"
  },
  "room": {
   "living": "客廳",
   "yard": "院子",
   "wardrobe": "衣櫃",
   "wearing": "穿著中",
   "wardrobeEmpty": "以後會有衣服喔",
   "notes": "S10 小吉的房間小標與狀態字。【v0.7.10／v0.7.11 定稿】左邊大塊是場地，上方並排兩個大字標籤 living／yard（建議 40 pt，不是小分頁、不是圖示）；選中的有底或底線，沒選中的仍可點、不灰掉。右邊是衣櫃，小標 wardrobe，常駐不跟著切換。wearing＝目前穿著的那張衣服卡上的字（另加勾號＋藍框＋淺黃底，不只靠顏色）。左邊一次只顯示一個場地。擁有任何院子物品（catalog.stage＝yard，目前最早是 L17 過關送的小木門）之前，客廳與院子兩個標籤整排都不畫（只有一個場地，單獨一顆「客廳」沒有用處，也不做灰掉的按鈕）；有院子物品後兩顆一起出現，預設仍先看到客廳場地。第一次進房間且已有院子物品時，只教這一件：手指指「院子」、播 tutorial.yardOpen，只一次。不把窗戶當唯一入口。不做成客廳／院子／衣櫃三個分頁。穿衣：一次只能穿一件，點另一件就換上，再點同一件脫下；立即生效、沒有確認窗。衣服超過 4 件時，用跟小店一樣的左右大箭頭翻頁（每頁 4 件、頁碼 n／m 為非文案；超過 4 件才出現箭頭；第一頁不畫左箭頭、最後一頁不畫右箭頭，不灰掉；不靠滑動；不寫「上一頁／下一頁」按鈕）。wardrobeEmpty＝衣櫃還沒有任何衣服時的一句話（小標仍在，下面是空衣架＋這句，不畫空卡）；房間已開放（L3 後）且擁有的 catalog.stage＝wardrobe 為 0 時顯示；第一件是 L21 過關送的紅色小領巾，拿到後不再出現。小吉切換場地時跟著過去：客廳與院子同一時間只有一隻、不分身，穿著的衣服兩邊一致。"
  }
 },
 "goalCaps": {
  "singleColorCollect": {
   "6x6": 30,
   "7x7": 36
  },
  "note": "v0.7：配合連鎖抑制與 4 色盤，6×6 單色上限 14→30。{n} 文案最多 2 位數，目標數字請維持 ≤99。"
 },
 "designTargets": {
  "source": "design/sim/sim_v07.py 每關 500 局（out_v07_base.txt）；基準＝全部給小吉、不買道具、只拿免費成長",
  "movesTypical": {
   "L1-L2": [
    8,
    15
   ],
   "L5": [
    18,
    25
   ]
  },
  "maxExpectedStopsPer5Levels_novice": 1,
  "affection": {
   "afterL5": [
    20,
    40
   ],
   "afterL10": [
    60,
    85
   ],
   "simMedian": {
    "L005": 31,
    "L010": 72
   }
  },
  "firstAttemptStopRate": {
   "typical": {
    "L006": 0.018,
    "L007": 0.036,
    "L008": 0,
    "L009": 0.05,
    "L010": 0.1
   },
   "novice": {
    "L006": 0.058,
    "L007": 0.078,
    "L008": 0,
    "L009": 0.15,
    "L010": 0.218
   },
   "hint": {
    "L006": 0.002,
    "L007": 0,
    "L008": 0,
    "L009": 0.02,
    "L010": 0.018
   }
  },
  "expectedStopsL6toL10": {
   "typical": 0.22,
   "novice": 0.58,
   "hint": 0.04
  }
 },
 "catalog": {
  "rug": {
   "stage": "livingroom",
   "label": "小地毯",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L003"
    }
   ]
  },
  "water_bowl": {
   "stage": "livingroom",
   "label": "水碗",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L006"
    }
   ]
  },
  "window_plant": {
   "stage": "livingroom",
   "label": "窗邊小盆栽",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L009"
    }
   ]
  },
  "wood_toy_basket": {
   "stage": "livingroom",
   "label": "木頭玩具籃",
   "acquire": [
    {
     "via": "milestone",
     "level": "L010"
    }
   ]
  },
  "old_clock": {
   "stage": "livingroom",
   "label": "老時鐘",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L012"
    }
   ]
  },
  "floral_sofa": {
   "stage": "livingroom",
   "label": "碎花小沙發",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L014"
    }
   ]
  },
  "family_frame": {
   "stage": "livingroom",
   "label": "全家福相框",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L016"
    }
   ]
  },
  "wicker_bed": {
   "stage": "livingroom",
   "label": "藤編小睡窩",
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 2
    }
   ]
  },
  "garden_gate": {
   "stage": "yard",
   "label": "小木門",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L017"
    }
   ]
  },
  "flower_bed": {
   "stage": "yard",
   "label": "小花圃",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L019"
    }
   ]
  },
  "bamboo_chair": {
   "stage": "yard",
   "label": "竹編躺椅",
   "acquire": [
    {
     "via": "milestone",
     "level": "L020"
    }
   ]
  },
  "clothesline": {
   "stage": "yard",
   "label": "曬衣架",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L022"
    }
   ]
  },
  "stone_path": {
   "stage": "yard",
   "label": "石頭小路",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L024"
    }
   ]
  },
  "doghouse": {
   "stage": "yard",
   "label": "小狗屋",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L026"
    }
   ]
  },
  "round_pond": {
   "stage": "yard",
   "label": "圓形小水池",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L028"
    }
   ]
  },
  "osmanthus": {
   "stage": "yard",
   "label": "桂花樹",
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 3
    }
   ]
  },
  "red_bandana": {
   "stage": "wardrobe",
   "label": "紅色小領巾",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L021"
    }
   ]
  },
  "striped_vest": {
   "stage": "wardrobe",
   "label": "條紋小背心",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L023"
    }
   ]
  },
  "knit_hat": {
   "stage": "wardrobe",
   "label": "毛線小帽",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L025"
    }
   ]
  },
  "raincoat": {
   "stage": "wardrobe",
   "label": "雨天小雨衣",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L027"
    }
   ]
  },
  "bow_clip": {
   "stage": "wardrobe",
   "label": "蝴蝶結髮夾",
   "acquire": [
    {
     "via": "levelClear",
     "level": "L029"
    }
   ]
  },
  "tang_jacket": {
   "stage": "wardrobe",
   "label": "唐裝小外套",
   "acquire": [
    {
     "via": "milestone",
     "level": "L030"
    }
   ]
  },
  "floral_cape": {
   "stage": "wardrobe",
   "label": "花布小斗篷",
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 4
    }
   ]
  },
  "xmas_sweater": {
   "stage": "wardrobe",
   "label": "聖誕小毛衣",
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 5
    }
   ]
  },
  "round_table": {
   "stage": "livingroom",
   "label": "小圓桌",
   "acquire": [
    {
     "via": "shop",
     "coins": 150
    }
   ],
   "statEffect": false
  },
  "warm_lamp": {
   "stage": "livingroom",
   "label": "暖暖檯燈",
   "acquire": [
    {
     "via": "shop",
     "coins": 200
    }
   ],
   "statEffect": false
  },
  "flower_curtain": {
   "stage": "livingroom",
   "label": "花窗簾",
   "acquire": [
    {
     "via": "shop",
     "coins": 250
    }
   ],
   "statEffect": false
  },
  "pinwheel": {
   "stage": "yard",
   "label": "院子小風車",
   "acquire": [
    {
     "via": "shop",
     "coins": 300
    }
   ],
   "statEffect": false
  },
  "pink_bib": {
   "stage": "wardrobe",
   "label": "粉紅小圍兜",
   "acquire": [
    {
     "via": "shop",
     "coins": 150
    }
   ],
   "statEffect": false
  },
  "blue_socks": {
   "stage": "wardrobe",
   "label": "藍色小襪子",
   "acquire": [
    {
     "via": "shop",
     "coins": 180
    }
   ],
   "statEffect": false
  },
  "straw_hat": {
   "stage": "wardrobe",
   "label": "小草帽",
   "acquire": [
    {
     "via": "shop",
     "coins": 250
    }
   ],
   "statEffect": false
  },
  "twinkle_cape": {
   "stage": "wardrobe",
   "label": "星星小披風",
   "acquire": [
    {
     "via": "shop",
     "coins": 350
    }
   ],
   "statEffect": false
  },
  "red_lantern": {
   "stage": "livingroom",
   "label": "紅燈籠",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "shop_decor",
     "level": "L030"
    }
   ],
   "statEffect": false
  },
  "sleep_pad": {
   "stage": "livingroom",
   "label": "軟軟睡墊",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "sleep_pad",
     "level": "L024"
    }
   ],
   "statEffect": true
  },
  "bell_ball": {
   "stage": "livingroom",
   "label": "鈴鐺球",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "bell_ball",
     "level": "L033"
    }
   ],
   "statEffect": true
  },
  "nutrition_bowl": {
   "stage": "livingroom",
   "label": "營養碗",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "nutrition_bowl",
     "level": "L039"
    }
   ],
   "statEffect": true
  },
  "cushion": {
   "stage": "livingroom",
   "label": "舒服靠墊",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "cushion",
     "level": "L045"
    }
   ],
   "statEffect": true
  },
  "lucky_collar": {
   "stage": "wardrobe",
   "label": "鈴鐺項圈",
   "acquire": [
    {
     "via": "featureGift",
     "feature": "lucky_collar",
     "level": "L054"
    }
   ],
   "statEffect": true
  }
 },
 "perLevel": {
  "L001": {
   "hintsStage": "early",
   "sameSeed": true,
   "goals": {
    "clearGroups": 14
   }
  },
  "L002": {
   "hintsStage": "early",
   "sameSeed": true,
   "spawnBias": "goalTarget",
   "goals": {
    "collectSnack": 18
   }
  },
  "L003": {
   "hintsStage": "mid",
   "sameSeed": true,
   "vitalsPresent": [
    "mood"
   ],
   "decay": {
    "mood": {
     "on": "move",
     "amount": 5
    }
   },
   "floor": {
    "mood": 10
   },
   "goals": {
    "collectFrisbee": 22
   }
  },
  "L004": {
   "hintsStage": "mid",
   "sameSeed": true,
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 6
    },
    "mood": {
     "on": "move",
     "amount": 6
    }
   },
   "floor": {
    "stamina": 10,
    "mood": 10
   },
   "goals": {
    "collectFeed": 22
   }
  },
  "L005": {
   "hintsStage": "mid",
   "sameSeed": true,
   "useSupplies": true,
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 8
    },
    "mood": {
     "on": "move",
     "amount": 8
    }
   },
   "floor": {
    "stamina": 10,
    "mood": 10
   },
   "goals": {
    "walk": 105,
    "stationEvery": 35
   }
  },
  "L006": {
   "hintsStage": "mid",
   "sameSeed": false,
   "useSupplies": true,
   "useAssist": true,
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 10.3
    },
    "mood": {
     "on": "move",
     "amount": 10.3
    }
   },
   "goals": {
    "playRounds": 5
   }
  },
  "L007": {
   "hintsStage": "mid",
   "sameSeed": false,
   "useSupplies": true,
   "useAssist": true,
   "spawnBias": "goalTarget",
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 10.5
    },
    "mood": {
     "on": "move",
     "amount": 11
    }
   },
   "goals": {
    "collectSnack": 30,
    "collectFeed": 30
   }
  },
  "L008": {
   "hintsStage": "mid",
   "sameSeed": false,
   "useSupplies": true,
   "useAssist": true,
   "note": "喘息關：心情從 20（1 格）補到 100；心情本關不下降，體力每步最低。",
   "spawnBias": "toy",
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 8
    },
    "mood": null
   },
   "start": {
    "mood": 20
   },
   "goals": {
    "reachMood": 100
   }
  },
  "L009": {
   "hintsStage": "mid",
   "sameSeed": false,
   "useSupplies": true,
   "useAssist": true,
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 9.5
    },
    "mood": {
     "on": "move",
     "amount": 10
    }
   },
   "goals": {
    "walk": 150,
    "stationEvery": 50
   }
  },
  "L010": {
   "hintsStage": "mid",
   "sameSeed": false,
   "useSupplies": true,
   "useAssist": true,
   "vitalsPresent": [
    "stamina",
    "mood"
   ],
   "decay": {
    "stamina": {
     "on": "move",
     "amount": 9.3
    },
    "mood": {
     "on": "move",
     "amount": 10
    }
   },
   "goals": {
    "playRounds": 8
   }
  }
 },
 "mergeRules": {
  "order": [
   "1. 套用本檔的預設（vitals 共用欄、refillOnClear、supplies、assist、conversion、hints.stages、spawnBias.defaultMultiplier、retry）",
   "2. 套用 perLevel[id]（下降量、起始覆寫、floor、useSupplies／useAssist、hintsStage、spawnBias 預設組）",
   "3. 套用關卡 JSON 裡實際寫出的欄位（若有，覆蓋第 2 步；避免雙邊不一致時關卡檔勝出）",
   "4. 套用永久成長 growth（體力／心情上限、消耗減免，各維度受 caps 限制）",
   "5. 套用本次帶進關的關前道具 shop.preLevel（不受 growth.caps 限制）",
   "6. 最後套用 difficultyMultiplier（公式見 difficultyMultiplierInfo.formula）",
   "7. refill、supplies、assist 只作用在該關有出現的狀態條／有開啟的功能上"
  ],
  "omitInLevelJson": [
   "vitals.max / failMode / warnAt / failAt / start（等於 defaultStart 時）/ timeDecay / lowHintBoost / refill",
   "rewards.conversion、rewards.onTired（等於預設時）",
   "supplies 與 assist 的細項（改寫 true 表示用預設）",
   "hints.outlineSec / fingerSec（改寫 hints.stage）",
   "spawnBias[].multiplier（等於 defaultMultiplier 時省略）",
   "retry.keepRewards（等於預設時仍會寫上，因為這是行為標記；也可省略）"
  ],
  "levelJsonWinsIfPresent": true,
  "containerField": {
   "tuning": "tuning_v0.7.json"
  }
 },
 "paramDocs": {
  "difficultyMultiplier": {
   "description": "全域難度倍率，一鍵調難的總開關。1.0 為目前設計。",
   "range": [
    0.7,
    1.5
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "step": 0.1,
   "note": "建議先只動這個。0.8 較輕鬆、1.2 稍難、1.4 明顯較難。"
  },
  "vitals.max": {
   "description": "三條狀態的上限。",
   "range": [
    80,
    150
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "點",
   "step": 10
  },
  "vitals.defaultStart": {
   "description": "進關時三條的預設起始值（L8 心情例外，見 perLevel）。",
   "range": [
    60,
    100
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5,
   "note": "調高＝開場更滿，較不容易停下。"
  },
  "vitals.warnAt": {
   "description": "進入「偏低」提醒與自動給點心判定的門檻（對應畫面剩 1 格）。",
   "range": [
    10,
    40
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5,
   "note": "調高＝更早提醒、更早自動給點心，較簡單。"
  },
  "vitals.failAt": {
   "description": "歸零線。任一條降到此值（且未達標）就觸發停下過場。",
   "range": [
    0,
    10
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "點",
   "step": 1,
   "note": "通常保持 0。調高＝更早停下，更難。"
  },
  "vitals.teachingFloor": {
   "description": "教學關保底，狀態不會低於此值。L3–L5 使用，讓條會動但不會停下。",
   "range": [
    5,
    30
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "vitals.lowHintBoost": {
   "description": "偏低時，提示與生成悄悄偏向能補該條的方塊（玩家看不出）。",
   "range": [
    0,
    1
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.1
  },
  "vitals.decayDefaults.mood.amount": {
   "description": "心情每步預設下降量（多數關的基準；各關覆寫見 perLevel）。",
   "range": [
    2,
    12
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "點／步",
   "step": 1
  },
  "vitals.decayDefaults.stamina.amount": {
   "description": "體力每步預設下降量。體力是最容易見底的那條。",
   "range": [
    2,
    14
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "點／步",
   "step": 1
  },
  "vitals.refillOnClear[snack].mood": {
   "description": "每消 1 個零食方塊，心情回補。",
   "range": [
    0,
    3
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點／格",
   "step": 1
  },
  "vitals.refillOnClear[feed].stamina": {
   "description": "每消 1 個飼料方塊，體力回補。",
   "range": [
    1,
    4
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點／格",
   "step": 1
  },
  "vitals.refillOnClear[toy].mood": {
   "description": "每消 1 個玩具方塊，心情回補。",
   "range": [
    1,
    4
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點／格",
   "step": 1
  },
  "vitals.boardSizeDecayScale.7": {
   "description": "7×7 盤面對下降量的縮放（6×6 為 1.0）。小於 1 是因為大盤每步消得較多。",
   "range": [
    0.7,
    1
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "step": 0.02,
   "note": "調高（接近 1）＝7×7 降得跟 6×6 一樣多，更難。"
  },
  "vitals.colorCountDecayScale.5": {
   "description": "5 色盤面對下降量的縮放。",
   "range": [
    0.8,
    1
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "step": 0.02
  },
  "supplies.minStock.*": {
   "description": "進關時點心櫃不足的種類免費補到的數量（每種）。",
   "range": [
    0,
    3
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "份",
   "step": 1,
   "note": "調到 0＝沒有保底，新手 L9–L10 停下率會大幅上升。"
  },
  "supplies.maxCarry": {
   "description": "每種點心最多帶進關的份數。",
   "range": [
    1,
    5
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "份",
   "step": 1
  },
  "supplies.autoUse.belowPct": {
   "description": "自動給點心的觸發線（相對 max 的百分比；20＝warnAt 20）。",
   "range": [
    10,
    40
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "%",
   "step": 5,
   "note": "調高＝更早自動餵，較簡單。"
  },
  "assist.tiers[0].afterFails": {
   "description": "第一層輔助要連續停下幾次才生效。",
   "range": [
    1,
    4
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "次",
   "step": 1,
   "note": "調高＝更晚才幫忙，較難。"
  },
  "assist.tiers[0].decayMultiplier": {
   "description": "連停 2 次後，下降量再乘這個值（0.8＝降得比較慢）。",
   "range": [
    0.5,
    1
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "越接近 0 越輕鬆；1.0＝沒有輔助。",
   "step": 0.05
  },
  "assist.tiers[0].refillSpawnBoost": {
   "description": "連停 2 次後，回補方塊生成再加的倍率。",
   "range": [
    0,
    0.5
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.05
  },
  "assist.tiers[1].afterFails": {
   "description": "第二層輔助的連停次數門檻。",
   "range": [
    2,
    8
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "次",
   "step": 1,
   "note": "調高＝更晚進入第二層，較難。"
  },
  "assist.tiers[1].decayMultiplier": {
   "description": "連停 4 次後的下降倍率。",
   "range": [
    0.4,
    0.9
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.05
  },
  "assist.tiers[1].refillSpawnBoost": {
   "description": "連停 4 次後的回補生成加成。",
   "range": [
    0,
    0.8
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.05
  },
  "spawnBias.defaultMultiplier": {
   "description": "目標方塊或指定種類的生成倍率（L1–L10 用 1.5）。",
   "range": [
    1,
    2
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.1
  },
  "spawnBias.combinedCap": {
   "description": "目標偏向＋低量偏向＋輔助加成之後的合計倍率上限。",
   "range": [
    1.3,
    2.5
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "調高＝允許盤面更偏，較簡單但可能不自然。",
   "step": 0.1
  },
  "spawnBias.lateGameDefaultMultiplier": {
   "description": "L11 起的預設目標偏向倍率。",
   "range": [
    1,
    1.8
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.1
  },
  "conversion.perTiles": {
   "description": "每消幾個同種方塊換 1 份對應點心。",
   "range": [
    2,
    8
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "格／份",
   "step": 1,
   "note": "調高＝同樣消除量換到較少點心，經濟變緊、關內稍難。"
  },
  "conversion.maxPerKind": {
   "description": "每種每局最多換到幾份。",
   "range": [
    1,
    6
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "份",
   "step": 1
  },
  "items.snack.affection": {
   "description": "過關後「全部給小吉」時，1 份零食加的好感度。",
   "range": [
    1,
    3
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "items.feed.affection": {
   "description": "1 份飼料加的好感度。",
   "range": [
    1,
    3
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "items.toy.affection": {
   "description": "1 份玩具加的好感度。",
   "range": [
    1,
    4
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "items.snack.use.mood": {
   "description": "關內使用 1 份零食，心情回補量。",
   "range": [
    0,
    20
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "items.feed.use.stamina": {
   "description": "關內使用 1 份飼料，體力回補量。",
   "range": [
    20,
    60
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "items.toy.use.mood": {
   "description": "關內使用 1 份玩具，心情回補量。",
   "range": [
    20,
    60
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "affection.thresholds": {
   "description": "好感度 Lv2–Lv5 的門檻（陣列 4 個數字）。",
   "range": null,
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "note": "調高門檻＝升級較慢，不影響關卡難度。"
  },
  "affection.pet.dailyMax": {
   "description": "每天摸頭加好感的次數上限。",
   "range": [
    1,
    5
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "次",
   "step": 1
  },
  "playRounds.tilesPerRound": {
   "description": "玩接球時，幾個玩具方塊算 1 回合。",
   "range": [
    4,
    10
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "格／回合",
   "step": 1
  },
  "hints.stages.early.outlineSec": {
   "description": "L1–L2 第一階段提示（外框）出現秒數。",
   "range": [
    1,
    5
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5,
   "note": "對長輩是可讀性，不建議用這個來調難。調高＝提示較晚出現。"
  },
  "hints.stages.early.fingerSec": {
   "description": "L1–L2 第二階段提示（手指＋字幕）出現秒數。",
   "range": [
    2,
    8
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "hints.stages.mid.outlineSec": {
   "description": "L3–L10 外框提示秒數。",
   "range": [
    2,
    6
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "hints.stages.mid.fingerSec": {
   "description": "L3–L10 手指提示秒數。",
   "range": [
    3,
    10
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "hints.stages.late.outlineSec": {
   "description": "L11 起外框提示秒數。",
   "range": [
    2,
    8
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "hints.stages.late.fingerSec": {
   "description": "L11 起手指提示秒數。",
   "range": [
    4,
    12
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "timing.tiredCutsceneSec": {
   "description": "停下過場長度。",
   "range": [
    4,
    10
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "timing.tiredSkipAfterSec": {
   "description": "停下過場幾秒後可以點跳過。",
   "range": [
    0.5,
    3
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 0.5
  },
  "goalCaps.singleColorCollect.6x6": {
   "description": "6×6 單色收集目標建議上限。",
   "range": [
    8,
    36
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "個",
   "step": 1
  },
  "goalCaps.singleColorCollect.7x7": {
   "description": "7×7 單色收集目標建議上限。",
   "range": [
    10,
    24
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "個",
   "step": 1
  },
  "perLevel.*.decay.*.amount": {
   "description": "該關該條每步下降量（或 every 步合計下降量）。這是細調旋鈕；先動全域倍率。",
   "range": [
    0,
    16
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "unit": "點",
   "step": 1,
   "note": "0 表示本關此條不降（L8 心情）。"
  },
  "perLevel.L008.start.mood": {
   "description": "L8 心情起始值（要補到 100）。",
   "range": [
    20,
    80
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5,
   "note": "調高＝較快滿格，這關更輕鬆。"
  },
  "perLevel.*.floor": {
   "description": "該關保底。未寫則不保底（L6 起可停下）。",
   "range": [
    5,
    30
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "cascade.refillNoMatchChance": {
   "description": "補進方塊不立刻連成 3 個的機率（抑制免費連鎖）。",
   "range": [
    0,
    1
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "step": 0.1
  },
  "cascade.goalWeight": {
   "description": "連鎖（第 2 波起）消掉的格子計入目標的權重。",
   "range": [
    0,
    1
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 0.25
  },
  "cascade.rewardWeight": {
   "description": "連鎖格子計入換算的權重。",
   "range": [
    0,
    1
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 0.25
  },
  "vitals.moodBonus.enabled": {
   "description": "心情高時少扣體力的加成（方案 B 預設關）。",
   "range": [
    false,
    true
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單"
  },
  "growth.caps.staminaMax": {
   "description": "永久成長體力上限加成總上限。",
   "range": [
    0,
    50
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "growth.caps.moodMax": {
   "description": "永久成長心情上限加成總上限。",
   "range": [
    0,
    50
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "點",
   "step": 5
  },
  "growth.caps.staminaCostCutPct": {
   "description": "永久成長體力消耗減免總上限。",
   "range": [
    0,
    30
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "%",
   "step": 5
  },
  "growth.caps.moodCostCutPct": {
   "description": "永久成長心情消耗減免總上限。",
   "range": [
    0,
    30
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "unit": "%",
   "step": 5
  },
  "shop.preLevel.items.*.price": {
   "description": "關前道具價格。",
   "range": [
    20,
    200
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 10
  },
  "shop.inventory.maxPerKind": {
   "description": "背包每種道具持有上限。",
   "range": [
    1,
    20
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "timing.remindCaptionSec": {
   "description": "提醒型字幕（含進關帶了什麼）停留秒數。全部提醒型字幕共用，不要另寫一份。",
   "range": [
    4,
    12
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "unit": "秒",
   "step": 1
  },
  "ui.heldCountStyle": {
   "description": "背包數量徽章文案：short＝×{n}，long＝有 {n} 個。",
   "range": [
    "short",
    "long"
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）"
  },
  "unlock.features.*.unlockLevel": {
   "description": "各功能開放的關。改了要重跑 make_v07.py 驗證間隔（兩次開放至少隔 2 關、一關只一樣新東西）。",
   "range": [
    6,
    60
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "unlock.features.*.freeGiftCount": {
   "description": "功能開放時在劇情裡送的份數。",
   "range": [
    0,
    3
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 1
  },
  "unlock.practiceTopUp.count": {
   "description": "購買開放前，練習關背包為 0 時補送的份數。",
   "range": [
    0,
    2
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 1
  },
  "shop.purchaseUnlockLevel": {
   "description": "小店開始能買東西的關（過關後）。",
   "range": [
    12,
    30
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "currency.coins.earn.firstClear[0].base": {
   "description": "L1–L14 第一次過關基本金幣（前期少給）。",
   "range": [
    0,
    20
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  },
  "currency.coins.earn.firstClear[1].base": {
   "description": "L15 起第一次過關基本金幣。調高＝金幣累積變多、花不完；調低＝買不動道具。",
   "range": [
    10,
    80
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 5
  },
  "currency.coins.earn.affectionLevelUp": {
   "description": "感情升級金幣（不彈提示）。",
   "range": [
    0,
    60
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 5
  },
  "shop.decor.items.*.price": {
   "description": "小吉的小物價錢（只看不加數值）。",
   "range": [
    100,
    600
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 10
  },
  "cascade.refillNoMatchChanceInChain": {
   "description": "已連到第 2 段之後補進方塊的防連鎖機率（null＝同 refillNoMatchChance）。調低＝長連鎖變多。",
   "range": [
    0,
    1
   ],
   "harderWhenRaised": "harder",
   "harderWhenRaisedText": "調高會更難",
   "step": 0.1
  },
  "cascadeBonus.enabled": {
   "description": "連續崩塌獎勵開關（false＝方案 C，只有畫面）。",
   "range": [
    false,
    true
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單"
  },
  "cascadeBonus.fromLevel": {
   "description": "連續崩塌獎勵從第幾關開始（20 或 29；不可 ≤10）。",
   "range": [
    11,
    60
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 1
  },
  "cascadeBonus.tiers[*].refill.mood": {
   "description": "連 3／4 段以上補心情（20＝1 格）。",
   "range": [
    0,
    40
   ],
   "harderWhenRaised": "easier",
   "harderWhenRaisedText": "調高會更簡單",
   "step": 10
  },
  "cascadeBonus.bagItemsPerLevelCap": {
   "description": "每關因連鎖多拿零食的上限。",
   "range": [
    0,
    3
   ],
   "harderWhenRaised": "none",
   "harderWhenRaisedText": "與關卡難度無關（經濟或體驗）",
   "step": 1
  }
 },
 "version": "0.7.14",
 "changelog": [
  {
   "version": "0.7.14",
   "date": "2026-12-08",
   "summary": [
    "無障礙修正（UIUX v0.9.5a）：減少動態效果時，第 4 段以上的棋盤外框描邊 #A86B12 從 0.55 改成 1.0（不透明）：0.55 只有 2.1:1，低於非文字元件需要的 3:1；不透明 4.15:1。欄位 cascadeFx.values.reduceMotion.frameGlowOutlineOpacity。一般版的外框暖光 #FFE28C 0.55 不變。"
   ]
  },
  {
   "version": "0.7.13",
   "date": "2026-12-08",
   "summary": [
    "連續崩塌獎勵定案（木耳經雪月轉達，2026-12-08）：方案 A，L20 起。連 3 段＝心情 +1 格（+20）；連 4 段以上＝心情 +1 格＋本關獎勵零食 +1（每關最多 2）；一步只看最高段、只給一次；不加金幣。數值與 v0.7.12 預設相同，沒有改。cascadeBonus.status、unlock.boardElements L020、boardElementDefs.cascadeBonus、tutorial.B20 的 when 都改成【已定 2026-12-08】。",
    "cascadeFx 新增數值欄位 values：每段的光（顏色、透明度、暖褐描邊、亮／停／淡秒數）、粒子數與秒數、方塊彈跳 pt 與秒數、小吉動作、泡泡秒數、第 4 段外框光與 0.6 秒淡出、獎勵飛行（愛心 3 顆 0.6 秒、零食 0.8＋0.5 秒）、上限（亮暗 <1 次／秒、同時粒子 ≤40、彈跳 ≤6 pt）、減少動態效果各值。原本的文字說明保留。",
    "採用 iOS 假設：每一波「找三連 → 消除 → 落下補進」算一段；洗牌、開局整理不算。iOS 的方案 B 是工程自己的解讀，方案 A 已定，不再討論。iOS 實測 BOT_SIM_v0.7.12.md：全部在正常起伏內。"
   ]
  },
  {
   "version": "0.7.12",
   "date": "2026-12-07",
   "summary": [
    "連續崩塌（一次交換帶出好幾段消除）加強。新增 tuning.cascadeFx：第 2／3／4 段以上的光、粒子、方塊彈跳、小吉動作與汪汪泡泡、秒數與上限（亮暗 <1 次／秒、粒子 ≤40、彈跳 ≤6 pt、不震動、不出大字橫幅）；L1 起就有，不影響難度。",
    "新增 tuning.cascadeBonus（預設方案 A，待木耳決定）：L20 起，一步連到 3 段＝心情 +1 格；4 段以上＝心情 +1 格＋本關獎勵多一份零食（每關最多 2）。不加金幣、不生成特殊方塊。L20 新增盤面新元素 cascadeBonus（教學 tutorial.B20，第一次 3 段以上之後才提醒）。",
    "防連鎖 cascade.refillNoMatchChance 維持 0.8：模擬量到每局已有數次 2–4 段連鎖。新增開關 refillNoMatchChanceInChain（null＝不用）留給試玩。",
    "新增 uiCopy.cascade.bark2／3／4、tutorial.B20「連著消掉，小吉更開心」、reward.cascadeSnack「連著消掉，多了零食」。模擬 sim_v07 新增每步連鎖段數統計與 cascadeBonus；實驗在 design/sim/exp_v0712/。"
   ]
  },
  {
   "version": "0.7.11",
   "date": "2026-12-07",
   "summary": [
    "回覆 UIUX v0.9.2 §15.7：三件都採用。wf09c 保留「回想剛才的故事」；「只有主鈕」僅指小店入口，次要入口是房間、回想、設定。沒有院子物品時，客廳與院子標籤整排不畫。衣服超過 4 件用跟小店一樣的左右大箭頭翻頁（每頁 4 件、頁碼 n／m）。",
    "新增 room.wardrobeEmpty「以後會有衣服喔」：房間已開放且還沒有任何衣櫃衣服時顯示；第一件是 L21 過關送的紅色小領巾。",
    "院子畫面要有小吉：同一隻跟著切換，不分身，穿著兩邊一致。",
    "美術待辦列入 core-loop §12.16 與 uiux_handoff §13：L21 起 6 件衣服、其他客廳擺設、院子 8 樣占位。清理 handoff 檔案中 v0.7.10 寫入時殘留的重複正文。"
   ]
  },
  {
   "version": "0.7.10",
   "date": "2026-12-07",
   "summary": [
    "回覆 UIUX v0.9.1 §15.6：按到果醬格＝晃一下＋tutorial.B23tap「果醬黏住了，消旁邊」，不扣步數；提示鈕與閒置提示不建議碰到果醬的換法。",
    "L30 後第一次進小店停在「小吉的小物」（shop.decor.firstVisitTab；U30b 看過後預設回出門用品）。第一章 L30 後家裡只有主鈕 home.visitShop 進小店，不另放次要小店鈕；小店改回次要入口是第二章的事。",
    "S10 房間補 key：room.living／yard／wardrobe／wearing。院子用左邊兩個大字標籤切換（不是點窗戶、不是三分頁）；第一次有院子物品再顯示「院子」，進房間時用 tutorial.yardOpen 只教一次。衣服一次穿一件，點另一件就換掉，再點脫下。",
    "更正 copyRules：{item} 例子「元氣便當」是 4 字不是 5 字；計字改用實際最長名稱（目前 5 字，如院子小風車）。睡墊效果維持 +5（使用者已定）；core-loop 新增試玩觀察項。"
   ]
  },
  {
   "version": "0.7.9",
   "date": "2026-12-07",
   "summary": [
    "對照工程 N=300 實測（BOT_SIM_v0.7.md）：原型與「沒有盤面新元素」的模擬一致（每 5 關期望停關 一般 0.33 vs 0.29、新手 0.82 vs 0.89 等）。落差來自我方模擬已含 v0.7.8 的線消，而工程當時只套到 v0.7.7、線消只是記號。不是原型錯，也不是模擬算錯。",
    "保險：L17–L30 十關每步消耗再下修（L17 13.5→12.5、L18 11/15.5→10.5/14.5、L19 13→12.5、L20 12/12.5→11/11.5、L21 12→11、L23 13.5→12.5、L25 12→11、L26 13→12.5、L27 11.5/13.5→10.5/12.5、L30 11.5/12→10/10.5），使線消沒做出來、或玩家很少打出四連時，每關第一次停關也大多 ≤5%、L30 ≤2%。L1–L16 不動（含 L6、L9）。",
    "新增存檔欄位 unlock.saveFields.practiceTopUps（關卡 id → 功能 id，每關最多補送 1 次），採工程原型的命名；featureGiftsGiven 改為只算劇情送的那份。",
    "模擬新增「不含盤面新元素」對照（out_v075_campaign30.json 的 noBuyNoElements）：當作工程原型的下限；線消規則細節見 balance §8。"
   ]
  },
  {
   "version": "0.7.8",
   "date": "2026-12-07",
   "summary": [
    "回覆 UIUX v0.9 §15.5：L30 過關後家裡主鈕新增 home.visitShop「去小店看看」（allPlayed 不是按鈕）；下一章寫好後改回 playLevelN。",
    "copyRules：空白不算、標點要算；{n} 依 key 代入實際最大位數。scan_copy_v07.py 同步。",
    "格子文案須真實：便當仍寫「多一格」（+20＝第 6 格）；睡墊／鈴鐺球／項圈改「格子變長」（+5 不到一格，5 格不變）。U24a、U33a、U54a 與 growthItems.desc 已改。",
    "教學佇列 unlock.tutorialQueue：一次只教一件；過關後固定順序為關後劇情→獎勵→感情升級→回家→家裡教學；同一畫面按下表優先序。",
    "盤面新元素定稿並納入模擬：L14 落葉（B14）、L17 線消（B17）、L23 1 層果醬（B23）；沒有計時、沒有失敗。"
   ]
  },
  {
   "version": "0.7.7",
   "date": "2026-12-06",
   "summary": [
    "定稿（使用者已回覆 unlock_proposal 第 4 節）：開放速度 A（維持）、練習補送 A（維持）、長久好物 B（每樣直接送，含第二章；取消試用 trial）、睡墊 A（效果不變）、金幣 C（前期少給）、L6／L9 A（維持）。",
    "長久好物不再賣：shop.growth.sellable=false、移除價格；shop.tabGrowth、shop.growthFull 廢棄；tutorial.trialCaption 刪除；U24b 改「睡墊放進小吉的房間」。送出的東西併進 catalog（sleep_pad 等 5 樣＋紅燈籠）。",
    "新增功能 shop_decor（L30 過關後）：小店多「小吉的小物」分頁，賣 4 樣擺設＋4 樣衣服（只看不加數值，150–350 金幣，共 1830）；送 1 個紅燈籠（L30 章末劇情第 2 格）。新增 shop.decor、shop.tabDecor、shop.decorOwned、shop.decorBought、tutorial.U30a／U30b、catalog 8＋6 項。",
    "金幣 C：第一次過關 L1–L14 為 3＋1×關序、L15 起 35＋1×關序（原 30＋5×關序）；感情升級 +20（原 50）；每天第一次摸頭 +3（原 5）；earn 改為 firstClear 分段陣列（firstClearBase／firstClearPerOrder 廢棄）。currency.coins.simCurve 記模擬金幣曲線。",
    "成長 cap 不變（+30、−20%）；目前最多仍是 +20、−13%／−17%，來源改成「故事直接送」。"
   ]
  },
  {
   "version": "0.7.6",
   "date": "2026-12-06",
   "summary": [
    "補齊原型 config.js text.noKey 的畫面字（17 句皆為新增 key，逐步開放資料未改）。",
    "新增 home.greetLevel／greetAll／allPlayed／roomSoon／resume；storySkip.confirmTitle；labels.speakerNarrator；story.introTag／outroTag；reward.affection／thanks／later／allDone；vital.cellsOf5／snackTitle／refill／snackEmpty。"
   ]
  },
  {
   "version": "0.7.5",
   "date": "2026-12-06",
   "summary": [
    "功能逐步開放（使用者已定）：新增 unlock 區塊（id、unlockLevel、freeGiftCount、tutorialId、practiceLevels 等）、shop.purchaseUnlockLevel=15、shop.visibility（未開放不顯示）、存檔 unlockedFeatures。",
    "開放順序：L6 元氣便當、L9 小水壺、L12 小店開門（只領送的）、L15 開放購買、L18 開心球、L21 平安鈴、L24 軟軟睡墊（長久好物）、L27 吱吱玩具；其餘 8 樣第二章【假設】。",
    "道具由關前劇情遞出，取消送禮窗（shop.firstShopGift 廢棄，改 unlock.gift）。新增 tutorial.U*、B11、B26、giftCaption、practiceRemind、trialCaption。",
    "新增 levels_11-30_v0.7.json、levels_11-30_story_v0.7.json（骨架＋劇情）；L6、L9 關前劇情改寫成遞出道具；開放關有 showcase 欄位。",
    "沉浸原則 immersion：沒有計時、星等、分數、排名、步數顯示（已檢查，現有檔案沒有）。shop.lockedFromLevel、shop.firstGift 廢棄。"
   ]
  },
  {
   "version": "0.7.4",
   "date": "2026-12-06",
   "summary": [
    "對齊 UIUX v0.8.3：買到第 9 份後「買下」鈕移除（不灰掉），原位置顯示 inventoryFull。不加新 key。"
   ]
  },
  {
   "version": "0.7.3",
   "date": "2026-12-06",
   "summary": [
    "對齊 UIUX v0.8.2 §15.3：補 labels.affection／affectionLv／youAreHere、settings.on／off；收集物 uiCopy.collectible.*；storySkip.button。",
    "shop.owned／capReached 移入 shop.deprecated，畫面統一用 growthFull。",
    "firstShopGift.deferUntilSlot＝下一次任一關 S2、背包有空位時送出，已教過「帶什麼出門」不再重教。",
    "買到第 9 份只播 inventoryFull（停留 remindCaptionSec），不播 bought；之後該種道具的「買下」鈕移除（不灰掉），原位置固定顯示 inventoryFull，樣式同 growthFull 停售卡。",
    "成長 cap 是留給後續章節與第二階段的安全天花板；目前最多 +20、消耗 −13%／−17%，碰不到 cap。數值不改。"
   ]
  },
  {
   "version": "0.7.2",
   "date": "2026-12-06",
   "summary": [
    "對齊 UIUX v0.8.1 §15.2：firstShopGift.trigger＝第一次出現 L6 的 S2 時先送便當再教帶出門；算進 9 份上限，滿了延後。",
    "補齊畫面字串 key（獎勵頁、暫停與回家確認、感情升級、關卡編號、帶／不帶、劇情標籤等）；labels.heldCountLong＋ui.heldCountStyle。",
    "usedUp 只用在小水壺與平安鈴；進關字幕與提醒型字幕統一讀 timing.remindCaptionSec（8 秒）；刪除舊鍵 broughtLine。",
    "成長達上限後家具／衣服獎勵照給、外觀永遠有效；商城已滿的成長品項顯示 shop.growthFull「已經滿了」並停止販售。"
   ]
  },
  {
   "version": "0.7.1",
   "date": "2026-12-06",
   "summary": [
    "對齊 UIUX v0.8：關前道具改庫存制（小店買下→背包→S2b 挑選；進關與過關都消耗這次帶的；停關只用掉這次帶的）。",
    "S2 只多次要鈕「帶什麼出門？」；購買確認主鈕改為「先不要」（最上、綠色）。",
    "補齊教學 T01a–T03b；V05c 寫進 L5；刪除關卡檔 V06–V10；V03／V04 改愛心／閃電；V05 觸發＝體力第一次降到 3 格以下。",
    "補 labels／settings／hintLines、零食付款說明、多樣道具字幕、背包滿／空提示；levelTitle L8／L10 去括號。",
    "元氣便當改「體力多一格」；% 說明改口語；金幣升級／摸頭不加即時提示；firstShopGift 第一次到 L6 送 1 個元氣便當。"
   ]
  },
  {
   "version": "0.7.0-B",
   "date": "2026-12-06",
   "summary": [
    "採用方案 B：體力、心情都會停關；取消「心情高時少扣體力」加成（moodBonus.enabled=false）。",
    "成長與關前道具都涵蓋心情（moodMax、moodCostCutPct、happy_ball、squeaky_toy）；平安鈴對兩條都有效。",
    "uiCopy 擴充：goal 文案改 {n}、tired 第一句依原因、vital／tutorial／shop 新鍵。"
   ]
  },
  {
   "version": "0.7.0-proposal",
   "date": "2026-12-06",
   "summary": [
    "新增 growth、currency、shop、cascade；playRounds.tilesPerRound 6→11；goalCaps 調高；好感：玩具 2→1、換算 4→24、最多 3→2。"
   ]
  }
 ],
 "cascade": {
  "refillNoMatchChance": 0.8,
  "goalWeight": 1,
  "rewardWeight": 1,
  "refillNoMatchChanceInChain": null,
  "notes": "refillNoMatchChance：落下補進的新方塊若會立刻和旁邊連成 3 個，依此機率改成不會連的顏色（仍照生成權重挑）。goalWeight／rewardWeight：第 2 波以後（連鎖）消掉的格子計入目標／換算的權重；1.0＝看到消掉的都算（建議維持，媽媽看得懂）。v0.7.12：refillNoMatchChanceInChain＝已經連到第 2 段之後，那一波補進的方塊改用這個機率（null＝同 refillNoMatchChance，不另外處理）。本版維持 null、0.8 不改：模擬量到一般玩家 L11 起每局（每次出門）約有 2 段 3–5 次、3 段 1.3–2 次、4 段以上 1–1.5 次，連鎖本來就看得到（見 core-loop §V.12）；放寬會讓 L6–L10 也變簡單（已定的難度不能動），只留這個開關給試玩後再用。"
 },
 "cascadeBonus": {
  "status": "【已定 2026-12-08，木耳經雪月轉達】方案 A，L20 起：連 3 段＝心情 +1 格（+20）；連 4 段以上＝心情 +1 格（+20）＋本關獎勵零食 +1（每關最多 2 份）；一步只看最高段、只給一次；不加金幣。比較過的方案 B／C 見 options（不採用）。",
  "enabled": true,
  "fromLevel": 20,
  "depthDefinition": "【v0.7.13 採用 iOS 假設】每一波「找三連 → 消除 → 落下補進」算一段。一次交換之後：第 1 次消除＝第 1 段；方塊落下補進後自己又消掉＝第 2 段，再消＝第 3 段…。只算同一步之內；洗牌、開局整理不算。線消、果醬擦掉都照常算在那一段裡。",
  "perMove": "一步只看達到的最高段、只給一次（不是每段都給）。",
  "tiers": [
   {
    "minDepth": 3,
    "refill": {
     "mood": 20
    }
   },
   {
    "minDepth": 4,
    "refill": {
     "mood": 20
    },
    "bagItems": {
     "snack": 1
    }
   }
  ],
  "bagItemsPerLevelCap": 2,
  "refillNote": "mood 20＝心情補 1 格（以基礎上限 100 算；成長品讓上限變大時仍是 +20，不乘倍率）。已滿就不補、不另外提示。L22／L28 的目標就是心情滿格，連鎖也會幫忙，這是想要的（連著消＝小吉更開心）。",
  "bagItemsNote": "多的零食加進本關過關獎勵（獎勵頁「零食 ×n」多 1，並顯示 reward.cascadeSnack），不是馬上進點心櫃；同一般獎勵，這一局累了停下或按回家就不給。每關最多 2 份。",
  "noCoins": "不加金幣：L15 開放購買、L30 小物店的金幣節奏不受影響。",
  "noSpecialTiles": "不生成特殊方塊：那是要再教一次的新操作，違反一次只教一件事。",
  "teach": {
   "tutorial": "tutorial.B20",
   "when": "L20 起第一次出現 3 段以上、心情格補上之後（提醒型 8 秒，只一次；排隊照 unlock.tutorialQueue 的 otherRemind）"
  },
  "options": {
   "A": "【已定 2026-12-08】連 3 段：心情 +1 格；連 4 段以上：心情 +1 格＋本關獎勵多一份零食（每關最多 2 份）。L20 起。",
   "B": "連 3 段：比較低的那條 +1 格（體力或心情）；連 4 段以上：同上＋多一份零食。L20 起。比較救急，但『哪條會補』媽媽比較不容易看懂。",
   "C": "只有畫面與小吉反應，不給任何東西（enabled=false）。對平衡零影響。",
   "strength": "A10：A 的強度減半（心情 +10，半格）；格子看不出半格，不建議。",
   "timing": "fromLevel 20（預設，L20 里程碑關＝L18 開心球之後第 2 個練習關，盤面新元素空位）或 29（L27 吱吱玩具之後第 2 個練習關）；L1–L10 不可開（難度已定）。"
  },
  "sim": "sim_v07.Run._cascade_bonus；實驗 design/sim/exp_v0712/（casc.py、show.py、res_*.json）。"
 },
 "cascadeFx": {
  "status": "【畫面已定稿】畫面與小吉反應不影響難度，L1 起就有；獎勵（cascadeBonus）L20 起，已定方案 A（2026-12-08）。v0.7.13：數值欄位見 values。",
  "fromLevel": 1,
  "sync": "特效疊在既有的消除（0.5 秒）與落下（0.4 秒）動畫上，不另外拉長每一段；只有最後外框光的淡出可能多 ≤0.6 秒，而且淡出時就能繼續交換。",
  "tiers": {
   "2": {
    "glow": "消掉的那幾格外圈暖黃柔光 #FFE9A8，透明度 35%：亮起 0.2 秒、停 0.2 秒、淡出 0.4 秒（只亮一次）",
    "particles": "小光點 12 顆（圓點，不用星形），從消掉處往上飄 0.8 秒淡出",
    "tileBounce": "落下停住的方塊彈 4 pt、0.15 秒",
    "pet": "小吉搖尾巴 0.8 秒；泡泡 uiCopy.cascade.bark2 顯示 1.0 秒",
    "sfx": "消除『叮』升高半音（音效可關；沒有聲音也看得懂）"
   },
   "3": {
    "glow": "金黃柔光 #FFD36B，透明度 45%：亮 0.2 秒、停 0.3 秒、淡出 0.5 秒（只亮一次）",
    "particles": "小光點 20 顆往上飄 0.8 秒；有獎勵時另有 3 顆小愛心從棋盤飛到左欄心情列 0.6 秒",
    "tileBounce": "6 pt、0.18 秒",
    "pet": "小吉原地跳一下（16 pt，0.6 秒）；泡泡 uiCopy.cascade.bark3 顯示 1.2 秒；有獎勵時心情列補 1 格（沿用既有補格動畫）",
    "sfx": "再升半音"
   },
   "4": {
    "glow": "棋盤外框一圈暖光：淡入 0.4 秒，連鎖還沒停就一直亮著（不閃），全部停住後淡出 0.6 秒",
    "particles": "淡粉小花瓣 24 片從棋盤上緣慢慢落下 1.5 秒（不用星形、不用彩帶，彩帶留給過關）",
    "tileBounce": "6 pt、0.18 秒（不再加大）",
    "pet": "小吉原地轉一圈 0.8 秒、開心臉；泡泡 uiCopy.cascade.bark4 顯示 1.5 秒；有零食獎勵時一個零食圖從棋盤飛到左欄小吉腳邊 0.8 秒，停 0.5 秒後淡出",
    "sfx": "同第 3 段的音高再升半音，之後不再升"
   },
   "5+": "不加新特效：外框光持續、每段消除用第 3 段的金黃柔光；小吉不重播動作（已在轉圈或開心臉）。"
  },
  "caps": {
   "flash": "任何元件亮暗循環 < 1 次／秒（UIUX §2.5）；每一段的光只亮一次，不閃白、不閃紅、不閃爍",
   "particlesOnScreenMax": 40,
   "tileBounceMaxPt": 6,
   "screenShake": false,
   "petActionPerMove": "一步只演一個動作：段數升高時直接換成更高段的動作與泡泡（不疊加、不排隊），整步小吉動作合計 ≤ 2.0 秒",
   "bannerText": "不出現「連鎖 ×3」「Combo」這類大字橫幅或數字（像在算分數）",
   "inputBlocking": "特效不擋操作：連鎖停住後就能交換，淡出中的光與花瓣不吃點擊"
  },
  "text": "畫面上的字只有小吉的汪汪泡泡（44 pt 以上，同既有小吉泡泡），以及獎勵開了以後的兩句：tutorial.B20（第一次）與 reward.cascadeSnack（獎勵頁）。",
  "reduceMotion": "系統開啟減少動態效果時：不放粒子、花瓣、方塊彈跳；光改 0.2 秒淡入淡出；小吉不跳不轉，只換成開心臉；泡泡照常；愛心／零食改為在終點淡入。數值見 values.reduceMotion。",
  "values": {
   "note": "v0.7.13 新增（iOS 問 cascadeFx 是否可改成數值欄位 → 是）。tiers／caps／reduceMotion 的文字說明保留；兩者不一致時以本物件的數值為準。單位寫在欄位名：Sec＝秒、Pt＝pt（iPad 邏輯點）。原型目前的秒數與粒子數多半寫在程式裡，v0.7.13 起請改讀這裡。",
   "depthDefinition": "一步之內，每一波「找三連 → 消除 → 落下補進」算一段；第 1 波＝第 1 段。洗牌、開局整理不算。段數＝這一步最高到第幾段。",
   "tiers": {
    "2": {
     "glow": {
      "where": "cells",
      "color": "#FFE9A8",
      "opacity": 0.35,
      "outlineColor": "#A86B12",
      "fadeInSec": 0.2,
      "holdSec": 0.2,
      "fadeOutSec": 0.4,
      "pulsesPerWave": 1
     },
     "particles": {
      "kind": "dot",
      "count": 12,
      "durationSec": 0.8
     },
     "tileBounce": {
      "pt": 4,
      "durationSec": 0.15
     },
     "pet": {
      "action": "wagTail",
      "durationSec": 0.8
     },
     "bark": {
      "key": "uiCopy.cascade.bark2",
      "durationSec": 1
     }
    },
    "3": {
     "glow": {
      "where": "cells",
      "color": "#FFD36B",
      "opacity": 0.45,
      "outlineColor": "#A86B12",
      "fadeInSec": 0.2,
      "holdSec": 0.3,
      "fadeOutSec": 0.5,
      "pulsesPerWave": 1
     },
     "particles": {
      "kind": "dot",
      "count": 20,
      "durationSec": 0.8
     },
     "tileBounce": {
      "pt": 6,
      "durationSec": 0.18
     },
     "pet": {
      "action": "hop",
      "hopPt": 16,
      "durationSec": 0.6
     },
     "bark": {
      "key": "uiCopy.cascade.bark3",
      "durationSec": 1.2
     }
    },
    "4": {
     "glow": {
      "where": "cells",
      "useTier": "3"
     },
     "frameGlow": {
      "color": "#FFE28C",
      "opacity": 0.55,
      "outlineColor": "#A86B12",
      "fadeInSec": 0.4,
      "hold": "untilMoveSettled",
      "fadeOutSec": 0.6
     },
     "particles": {
      "kind": "petal",
      "count": 24,
      "durationSec": 1.5,
      "oncePerMove": true
     },
     "tileBounce": {
      "pt": 6,
      "durationSec": 0.18
     },
     "pet": {
      "action": "spin",
      "happyFace": true,
      "durationSec": 0.8
     },
     "bark": {
      "key": "uiCopy.cascade.bark4",
      "durationSec": 1.5
     }
    },
    "5+": {
     "useTier": "4",
     "newEffects": false,
     "petRepeat": false,
     "perWaveGlowUseTier": "3"
    }
   },
   "reward": {
    "when": "cascadeBonus 生效（L20 起）且這一步有給獎勵時；v0.7.13 起要做。",
    "hearts": {
     "count": 3,
     "from": "boardCenter",
     "to": "leftMoodRow",
     "flySec": 0.6,
     "on": "這一步補了心情"
    },
    "snack": {
     "count": 1,
     "from": "boardCenter",
     "to": "petFeet",
     "flySec": 0.8,
     "holdSec": 0.5,
     "on": "這一步多拿了零食"
    },
    "tip": {
     "key": "tutorial.B20",
     "kind": "remind",
     "durationSec": 8,
     "once": true
    }
   },
   "caps": {
    "flashCyclesPerSecMax": 1,
    "particlesOnScreenMax": 40,
    "tileBounceMaxPt": 6,
    "petActionPerMoveMaxSec": 2,
    "screenShake": false
   },
   "capsNote": "particlesOnScreenMax 同時也在 cascadeFx.caps.particlesOnScreenMax（同值）；flashCyclesPerSecMax 對應 caps.flash 的文字（亮暗 <1 次／秒）。",
   "reduceMotion": {
    "particles": false,
    "tileBounce": false,
    "petMotion": false,
    "petHappyFace": true,
    "barkBubble": true,
    "glowFadeInSec": 0.2,
    "glowHoldSec": 0,
    "glowFadeOutSec": 0.2,
    "frameGlow": "outlineOnlyDim",
    "frameGlowOutlineOpacity": 1,
    "frameGlowFadeInSec": 0.2,
    "frameGlowFadeOutSec": 0.2,
    "rewardFly": "fadeInAtDestination",
    "note": "光：0.2 秒淡入、直接接 0.2 秒淡出（不停留；UIUX v0.9.4 §14K）。外框：只留外框描邊 #A86B12、不透明（frameGlowOutlineOpacity 1.0，v0.7.14；0.55 只有 2.1:1，不透明 4.15:1，非文字對比要 ≥3:1，依 UIUX v0.9.5a），不加外暈；0.2 秒淡入、整步結束後 0.2 秒淡出。"
   }
  }
 },
 "growth": {
  "caps": {
   "staminaMax": 30,
   "moodMax": 30,
   "staminaCostCutPct": 20,
   "moodCostCutPct": 20
  },
  "capsNote": "caps（體力／心情上限 +30、每步消耗 −20%）是刻意留的安全天花板，給之後的章節與第二階段用；以目前全部來源加總都還碰不到。關前道具不計入 cap。達上限後，家具與衣服的獎勵仍照給；家具外觀與擺設永遠有效，只是數值加成不再疊加超過 cap。目前最多能到的值見 currentMaxAttainable（上限 +20、體力消耗 −13%、心情消耗 −17%）。數值不改。",
  "currentMaxAttainable": {
   "staminaMax": 20,
   "moodMax": 20,
   "staminaCostCutPct": 13,
   "moodCostCutPct": 17,
   "note": "目前全部來源加總（家具、衣服、故事直接送的長久好物、感情等級）的最大值，低於 caps。體力上限 +20＝小地毯、藤編小睡窩、軟軟睡墊、鈴鐺項圈各 5。心情上限 +20＝窗邊小盆栽、鈴鐺球、鈴鐺項圈、感情 Lv4 各 5。體力消耗 −13%＝水碗 5、營養碗 5、感情 Lv3 的 3。心情消耗 −17%＝木頭玩具籃 5、紅色小領巾 3、舒服靠墊 5、感情 Lv5 的 4。因此小店「已經滿了」現在只會因已擁有出現；兩種效果只滿一種的情形，要等後面章節加了更多來源才會發生。"
  },
  "overCap": {
   "statBonus": "clamp",
   "furnitureReward": "always",
   "outfitReward": "always",
   "furnitureVisual": "always",
   "shopWhenCapped": "notApplicable（v0.7.7：長久好物不在小店賣，沒有停售問題）",
   "shopWhenCappedCopy": null,
   "shopWhenCappedIf": "allEffectsAtCapOrOwned",
   "note": "數值加成用 min(cap, Σ) 計算，不會超過上限。過關禮與感情升級給的家具／衣服一律照給，外觀與擺設永遠有效。商城成長品項若已擁有，或買了也不再增加任何尚未滿的加成（該品項所有效果都已達 cap），卡片顯示 uiCopy.shop.growthFull「已經滿了」，停止販售（無購買鈕），避免白花金幣。若一項有兩種效果且其中一種還未滿，仍可買。"
  },
  "sources": {
   "rug": {
    "staminaMax": 5,
    "label": "小地毯"
   },
   "wicker_bed": {
    "staminaMax": 5,
    "label": "藤編小睡窩"
   },
   "water_bowl": {
    "staminaCostCutPct": 5,
    "label": "水碗"
   },
   "window_plant": {
    "moodMax": 5,
    "label": "窗邊小盆栽"
   },
   "wood_toy_basket": {
    "moodCostCutPct": 5,
    "label": "木頭玩具籃"
   },
   "red_bandana": {
    "moodCostCutPct": 3,
    "label": "紅色小領巾"
   },
   "sleep_pad": {
    "staminaMax": 5,
    "label": "軟軟睡墊"
   },
   "nutrition_bowl": {
    "staminaCostCutPct": 5,
    "label": "營養碗"
   },
   "bell_ball": {
    "moodMax": 5,
    "label": "鈴鐺球"
   },
   "cushion": {
    "moodCostCutPct": 5,
    "label": "舒服靠墊"
   },
   "lucky_collar": {
    "staminaMax": 5,
    "moodMax": 5,
    "label": "鈴鐺項圈"
   }
  },
  "affectionLevels": {
   "2": {},
   "3": {
    "staminaCostCutPct": 3
   },
   "4": {
    "moodMax": 5
   },
   "5": {
    "moodCostCutPct": 4
   }
  },
  "affectionLevelsNote": "Lv2 的成長由升級禮藤編小睡窩（wicker_bed）提供，等級本身不重複加。",
  "apply": "進關時：staminaMax = vitals.max + min(caps.staminaMax, Σ)；moodMax 同理；起始＝各自上限（L8 心情起點例外）。每步消耗 = base × boardScale × colorScale × (1 − min(caps.*CostCutPct, Σ)/100) × (1 − 道具減耗%) × 連停輔助 × difficultyMultiplier，不四捨五入成整數（算到 0.1）。",
  "expectedByL10": "照常玩到 L10（全部給小吉、不買東西）：小地毯＋藤編小睡窩 → 體力上限 +10；水碗 → 體力消耗 −5%；窗邊小盆栽（L9）→ 心情上限 +5；感情 Lv3 → 體力消耗再 −3%（約 L9–L10）；木頭玩具籃（L10 過關後）→ 心情消耗 −5%。"
 },
 "currency": {
  "coins": {
   "label": "金幣",
   "realMoney": false,
   "startBalance": 0,
   "earn": {
    "firstClear": [
     {
      "fromLevel": 1,
      "toLevel": 14,
      "base": 3,
      "perOrder": 1
     },
     {
      "fromLevel": 15,
      "toLevel": 999,
      "base": 35,
      "perOrder": 1
     }
    ],
    "replayClear": 10,
    "affectionLevelUp": 20,
    "dailyFirstPat": 3,
    "formula": "第一次過關金幣＝所在區段的 base ＋ perOrder × 關序（關序＝order，L12＝12）"
   },
   "note": "【已定 2026-12-06，v0.7.7 金幣方案 C：前期少給】第一次過關：L1–L14 每關 3＋1×關序（L1 4、L14 17）；L15 起 35＋1×關序（L15 50、L30 65）。重玩已過的關 +10；感情升級 +20（原 50）；每天第一次摸頭 +3（原 5）。停關不給金幣（這局換算照舊保留）。購買 L15 過關後才開，所以 L15 前少給；L15 起給到每關約能補一樣道具。實際金幣曲線見 simCurve。",
   "display": {
    "onRewardClear": true,
    "onAffectionLevelUp": false,
    "onDailyFirstPat": false,
    "shopBalanceAlways": true,
    "note": "【已定 2026-12-06】感情升級 +20、每天第一次摸頭 +3（v0.7.7 起；原 +50／+5）：遊戲中不即時彈出提示；只在小店頂端 uiCopy.shop.balance 顯示目前金幣數。過關（首通／重玩）的金幣在獎勵頁用 reward.coins 顯示。"
   },
   "simCurve": {
    "levels": "L1–L30（每關結算完的金幣，一般玩家中位數）",
    "buyer": [
     7,
     12,
     18,
     45,
     53,
     65,
     75,
     86,
     118,
     131,
     145,
     160,
     179,
     196,
     106,
     97,
     109,
     112,
     116,
     121,
     60,
     117,
     5,
     64,
     74,
     105,
     7,
     30,
     54,
     79
    ],
    "mid": [
     7,
     12,
     18,
     45,
     53,
     65,
     75,
     86,
     118,
     131,
     145,
     160,
     179,
     196,
     106,
     117,
     169,
     172,
     226,
     231,
     230,
     227,
     225,
     224,
     234,
     245,
     307,
     345,
     394,
     429
    ],
    "noBuy": [
     7,
     12,
     18,
     45,
     53,
     65,
     75,
     86,
     118,
     131,
     145,
     160,
     179,
     196,
     246,
     297,
     369,
     422,
     476,
     531,
     590,
     647,
     705,
     764,
     824,
     905,
     967,
     1030,
     1094,
     1159
    ]
   }
  },
  "snackAsCurrency": {
   "enabled": true,
   "note": "部分關前道具可用點心櫃裡的零食付（用掉就不能給小吉，好感少拿；玩家自己選）。付款確認時顯示 uiCopy.shop.paySnackNote。"
  }
 },
 "ui": {
  "heldCountStyle": "short",
  "heldCountStyleNote": "short＝uiCopy.labels.heldCount「×{n}」；long＝labels.heldCountLong「有 {n} 個」。預設 short。徽章尺寸兩種都放得下；試玩若看不懂再改 long。"
 },
 "shop": {
  "phase1": {
   "realMoney": false,
   "currencies": [
    "coins",
    "snack"
   ]
  },
  "inventory": {
   "saveField": "inventory",
   "maxPerKind": 9,
   "onReachMaxPerKind": {
    "copy": "shop.inventoryFull",
    "captionSec": "timing.remindCaptionSec",
    "thenDisableBuy": true,
    "note": "買到第 9 份時，用 uiCopy.shop.inventoryFull「這個已經滿了」跳一句字幕，停留時間與其他提醒型字幕共用 timing.remindCaptionSec（8 秒）。這次不播 bought「買好了！」（徽章變 ×9 即表示買到）。之後該種道具的「買下」鈕直接移除（不是灰掉，長輩規則：不用灰掉的按鈕），原位置固定顯示 inventoryFull，樣式同 growthFull 停售卡。不加新 key。"
   },
   "note": "存檔欄位 inventory：物件，鍵是道具 id、值是持有數（整數 ≥0）。小店買下 +1（付金幣或零食）；進關時對這次帶的每樣 −1。每種上限 maxPerKind（預設 9）。買到上限時見 onReachMaxPerKind。成長品項不進 inventory，寫入 owned。"
  },
  "firstShopGift": {
   "deprecated": true,
   "replacedBy": "unlock.features[id=bento]＋unlock.gift",
   "note": "v0.7.5 起第一次到 L6 的便當改由關前劇情遞出（storyGiftFrame），不再跳送禮窗 G06。deferUntilSlot 規則移到 unlock.gift。舊存檔欄位 firstShopGiftGiven 只用在搬移。"
  },
  "preLevel": {
   "maxPerLevel": 3,
   "payAt": "shop",
   "selectAt": "S2b",
   "consumeOn": "levelStart",
   "consumeOnClear": true,
   "onStop": "consumeThisAttemptOnly",
   "unlockFromLevel": "L006",
   "usedUpAppliesTo": [
    "water_bottle",
    "lucky_bell"
   ],
   "usedUpNote": "usedUp 只在這兩樣一次性效果結束時播出：小水壺 freeMoves 用完、平安鈴 reviveOnceTo 觸發後。其餘關前道具都是整關有效，不播 usedUp。",
   "entry": {
    "s2Secondary": "shop.preLevel.title",
    "s2Primary": "startButton",
    "s2PrimaryMeans": "none",
    "s2bPrimary": "startButton"
   },
   "note": "【庫存制，已定】在小店付費買下→放進 inventory→S2 目標頁只多一顆次要鈕「帶什麼出門？」（進 S2b 挑選）→按「好，開始」進關時從背包扣這次帶的各 1 份。S2 直接按「好，開始」＝不帶。S2b 不顯示價格、不付款。過關也消耗（帶進去就算用掉，consumeOnClear=true）。停關只用掉這次帶的；「再帶小吉出門」回 S2，不自動再帶、已扣的不退。名稱與說明見 uiCopy.shop.items。",
   "items": {
    "bento": {
     "price": {
      "coins": 80,
      "snack": 3
     },
     "effect": {
      "staminaMaxThisLevel": 20
     }
    },
    "water_bottle": {
     "price": {
      "coins": 60
     },
     "effect": {
      "freeMoves": 6
     }
    },
    "energy_bone": {
     "price": {
      "coins": 100,
      "snack": 4
     },
     "effect": {
      "staminaCostCutPctThisLevel": 15
     }
    },
    "happy_ball": {
     "price": {
      "coins": 50
     },
     "effect": {
      "moodCostCutPctThisLevel": 30
     }
    },
    "squeaky_toy": {
     "price": {
      "coins": 40,
      "snack": 2
     },
     "effect": {
      "moodRefillMultiplier": 1.2
     }
    },
    "cool_towel": {
     "price": {
      "coins": 40,
      "snack": 2
     },
     "effect": {
      "staminaRefillMultiplier": 1.2
     }
    },
    "lucky_bell": {
     "price": {
      "coins": 120
     },
     "effect": {
      "reviveOnceTo": 30
     }
    },
    "extra_pouch": {
     "price": {
      "coins": 70
     },
     "effect": {
      "carryBonus": 1
     }
    },
    "goal_lamp": {
     "price": {
      "coins": 60
     },
     "effect": {
      "goalSpawnBias": 1.3
     }
    }
   },
   "showOnlyUnlocked": true,
   "unlockNote": "unlockFromLevel＝S2「帶什麼出門？」鈕最早出現的關（L6，元氣便當開放）。各道具何時出現看 tuning.unlock.features。"
  },
  "growth": {
   "note": "v0.7.7：長久好物（睡墊、鈴鐺球、營養碗、舒服靠墊、鈴鐺項圈）一律由劇情直接送，不在小店賣、沒有價格、沒有分頁。永久成長仍計入 growth.caps 與 owned；送出的東西同時放進小吉的房間或衣櫃。名稱與說明見 uiCopy.shop.growthItems（也用在 tutorial.giftCaption 的 {item}）。",
   "items": {
    "sleep_pad": {
     "unlockFromLevel": "L024",
     "unlockFeature": "sleep_pad",
     "gift": true
    },
    "nutrition_bowl": {
     "unlockFromLevel": "L039",
     "unlockFeature": "nutrition_bowl",
     "gift": true
    },
    "bell_ball": {
     "unlockFromLevel": "L033",
     "unlockFeature": "bell_ball",
     "gift": true
    },
    "cushion": {
     "unlockFromLevel": "L045",
     "unlockFeature": "cushion",
     "gift": true
    },
    "lucky_collar": {
     "unlockFromLevel": "L054",
     "unlockFeature": "lucky_collar",
     "gift": true
    }
   },
   "sellable": false
  },
  "phase2Reserved": "第二階段若要收費，只在本物件加 currencies／價格，不改關卡數值。",
  "visitUnlockLevel": 12,
  "purchaseUnlockLevel": 15,
  "unlockFeatures": {
   "visit": "shop_visit",
   "purchase": "shop_purchase"
  },
  "visibility": {
   "homeEntry": "afterFeature:shop_visit",
   "items": "unlockedOnly",
   "locked": "hidden",
   "beforePurchase": {
    "price": false,
    "buyButton": false,
    "desc": true,
    "heldCount": true
   },
   "afterPurchase": {
    "price": true,
    "buyButton": true
   },
   "decorTab": "afterFeature:shop_decor",
   "tabBarWhenSingleTab": false,
   "balance": "shopBalanceAlways（小店出現後頂端永遠顯示金幣）",
   "note": "未開放的商品不顯示（不灰掉、不寫第幾關開放）。小店開門到開放購買之間（L12–L14），卡片只有圖、名稱、說明、持有數，沒有價錢與買下鈕。S2b 也只列出已開放的道具。"
  },
  "decor": {
   "unlockFeature": "shop_decor",
   "unlockLevel": 30,
   "currencies": [
    "coins"
   ],
   "realMoney": false,
   "statEffect": false,
   "tab": "uiCopy.shop.tabDecor",
   "listOrder": [
    "pink_bib",
    "round_table",
    "blue_socks",
    "warm_lamp",
    "flower_curtain",
    "straw_hat",
    "pinwheel",
    "twinkle_cape"
   ],
   "items": {
    "round_table": {
     "kind": "furniture",
     "stage": "livingroom",
     "price": {
      "coins": 150
     },
     "name": "uiCopy.catalog.round_table"
    },
    "warm_lamp": {
     "kind": "furniture",
     "stage": "livingroom",
     "price": {
      "coins": 200
     },
     "name": "uiCopy.catalog.warm_lamp"
    },
    "flower_curtain": {
     "kind": "furniture",
     "stage": "livingroom",
     "price": {
      "coins": 250
     },
     "name": "uiCopy.catalog.flower_curtain"
    },
    "pinwheel": {
     "kind": "furniture",
     "stage": "yard",
     "price": {
      "coins": 300
     },
     "name": "uiCopy.catalog.pinwheel"
    },
    "pink_bib": {
     "kind": "outfit",
     "stage": "wardrobe",
     "price": {
      "coins": 150
     },
     "name": "uiCopy.catalog.pink_bib"
    },
    "blue_socks": {
     "kind": "outfit",
     "stage": "wardrobe",
     "price": {
      "coins": 180
     },
     "name": "uiCopy.catalog.blue_socks"
    },
    "straw_hat": {
     "kind": "outfit",
     "stage": "wardrobe",
     "price": {
      "coins": 250
     },
     "name": "uiCopy.catalog.straw_hat"
    },
    "twinkle_cape": {
     "kind": "outfit",
     "stage": "wardrobe",
     "price": {
      "coins": 350
     },
     "name": "uiCopy.catalog.twinkle_cape"
    }
   },
   "total": 1830,
   "owned": {
    "saveField": {
     "furniture": "furniture",
     "outfit": "outfits"
    },
    "card": "uiCopy.shop.decorOwned",
    "buyButton": "removed"
   },
   "afterBuy": {
    "caption": "uiCopy.shop.decorBought",
    "captionSec": "timing.remindCaptionSec",
    "noPopup": true
   },
   "firstVisitTab": "decor",
   "laterDefaultTab": "preLevel",
   "firstVisitUntilTutorial": "U30b",
   "note": "【已定 2026-12-06，長久好物選 B 後的金幣用途】【v0.7.10】L30 後第一次進小店（U30b 還沒看過）直接停在「小吉的小物」分頁，並播 U30b；之後預設回到「出門用品」。小吉的衣服與家裡擺設，用金幣買（不能用零食）；只看、不加任何數值，不計入 growth.caps。一個清單，依價格由低到高，每項一張圖卡（圖、名稱、價錢、買下鈕）；買過的卡片把買下鈕移除、原位置顯示 decorOwned（不灰掉）；金幣不夠點「買下」時只出一句 notEnoughCoins 字幕。購買確認沿用 shop.buyConfirm*（主鈕「先不要」）。買到的東西寫進 furniture（擺設）或 outfits（衣服），在「小吉的房間」擺放或穿上，沿用既有 S10。第二章可再加新品（【假設】，價錢照同一級距）。"
  },
  "currenciesNote": "出門用品可用金幣或零食；小吉的小物只能用金幣。"
 },
 "unlock": {
  "decided": "【已定 2026-12-06】使用者經雪月轉達：功能不要一次全開；先讓媽媽了解、用習慣一樣，再開下一樣。道具由劇情帶出，開放關刻意設計成「不用也能過、用了明顯輕鬆」。",
  "rules": {
   "oneNewThingPerLevel": true,
   "minPracticeLevelsBetweenFeatures": 2,
   "firstPracticeLevelIsClean": true,
   "boardElementsNeverOnFeatureLevel": true,
   "giftDelivery": "story",
   "systemPopup": false,
   "lockedDisplay": "hidden",
   "note": "一關最多一樣新東西（功能或盤面新元素）。兩次功能開放之間至少隔 2 關練習；開放後的第 1 個練習關不放任何新東西，第 2 個練習關可能有盤面新元素。禮物在關前劇情裡遞出（不跳送禮窗）。未開放的東西完全不顯示（不灰掉、不寫第幾關開放）。"
  },
  "features": [
   {
    "id": "bento",
    "kind": "preLevelItem",
    "item": "bento",
    "levelId": "L006",
    "unlockLevel": 6,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U06",
    "tutorialLines": [
     "tutorial.U06a",
     "tutorial.U06c",
     "tutorial.U06b"
    ],
    "practiceLevels": [
     7,
     8
    ],
    "storyHook": "接球前，媽媽做了便當",
    "showcaseLevel": "L006",
    "howSheFeelsIt": "接球跑來跑去，體力是本關主要停下原因；帶便當體力多一格，比較撐得到最後"
   },
   {
    "id": "water_bottle",
    "kind": "preLevelItem",
    "item": "water_bottle",
    "levelId": "L009",
    "unlockLevel": 9,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U09",
    "tutorialLines": [
     "tutorial.U09a",
     "tutorial.U09b"
    ],
    "practiceLevels": [
     10,
     11
    ],
    "storyHook": "去菜市場要走很遠，帶小水壺",
    "showcaseLevel": "L009",
    "howSheFeelsIt": "150 步長途散步；前 6 步兩條都不掉，開局就領先"
   },
   {
    "id": "shop_visit",
    "kind": "shopVisit",
    "item": "bento",
    "levelId": "L012",
    "unlockLevel": 12,
    "unlockAt": "levelClear",
    "freeGiftCount": 1,
    "tutorialId": "U12",
    "tutorialLines": [
     "tutorial.U12a",
     "tutorial.U12b",
     "tutorial.U12c"
    ],
    "practiceLevels": [
     13,
     14
    ],
    "storyHook": "散步到巷口，發現一家小店，老闆娘送便當",
    "howSheFeelsIt": "輕鬆關；小店只看得到已經認識的東西，沒有價錢、沒有買下鈕"
   },
   {
    "id": "shop_purchase",
    "kind": "shopPurchase",
    "item": null,
    "levelId": "L015",
    "unlockLevel": 15,
    "unlockAt": "levelClear",
    "freeGiftCount": 0,
    "tutorialId": "U15",
    "tutorialLines": [
     "tutorial.U15a",
     "tutorial.U15b",
     "tutorial.U15c"
    ],
    "practiceLevels": [
     16,
     17
    ],
    "storyHook": "存了好多金幣，自己去小店買便當",
    "howSheFeelsIt": "輕鬆關；過關後小店的東西才出現價錢與買下鈕",
    "giftNote": "購買本身不是道具，不送；v0.7.7 金幣前期少給：這時金幣約 200（模擬中位），買得起便當與小水壺"
   },
   {
    "id": "happy_ball",
    "kind": "preLevelItem",
    "item": "happy_ball",
    "levelId": "L018",
    "unlockLevel": 18,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U18",
    "tutorialLines": [
     "tutorial.U18a",
     "tutorial.U18b"
    ],
    "practiceLevels": [
     19,
     20
    ],
    "storyHook": "去打預防針，小吉害怕，帶開心球壯膽",
    "showcaseLevel": "L018",
    "howSheFeelsIt": "心情特別吃緊（玩具方塊少、心情掉得快）；帶開心球心情掉得慢"
   },
   {
    "id": "lucky_bell",
    "kind": "preLevelItem",
    "item": "lucky_bell",
    "levelId": "L021",
    "unlockLevel": 21,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U21",
    "tutorialLines": [
     "tutorial.U21a",
     "tutorial.U21b"
    ],
    "practiceLevels": [
     22,
     23
    ],
    "storyHook": "去廟裡拜拜，求一個平安鈴",
    "showcaseLevel": "L021",
    "howSheFeelsIt": "200 步長途，兩條都緊；快見底時平安鈴幫一把"
   },
   {
    "id": "sleep_pad",
    "kind": "growthItem",
    "item": "sleep_pad",
    "levelId": "L024",
    "unlockLevel": 24,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U24",
    "tutorialLines": [
     "tutorial.U24a",
     "tutorial.U24b"
    ],
    "practiceLevels": [
     25,
     26
    ],
    "storyHook": "天冷了，小吉發抖，媽媽送軟軟睡墊",
    "showcaseLevel": "L024",
    "howSheFeelsIt": "體力吃緊（要玩具、不太有飼料）；睡墊讓體力上限一直多一點",
    "giftNote": "v0.7.7：長久好物一律由劇情直接送，永遠有，放進小吉的房間；不在小店賣、不再有「長久好物」分頁"
   },
   {
    "id": "squeaky_toy",
    "kind": "preLevelItem",
    "item": "squeaky_toy",
    "levelId": "L027",
    "unlockLevel": 27,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U27",
    "tutorialLines": [
     "tutorial.U27a",
     "tutorial.U27b"
    ],
    "practiceLevels": [
     28,
     29
    ],
    "storyHook": "下大雨不能出門，在家玩吱吱玩具",
    "showcaseLevel": "L027",
    "howSheFeelsIt": "心情吃緊、玩具方塊少；玩具補心情變多"
   },
   {
    "id": "shop_decor",
    "kind": "shopDecor",
    "item": "red_lantern",
    "levelId": "L030",
    "unlockLevel": 30,
    "unlockAt": "levelClear",
    "freeGiftCount": 1,
    "tutorialId": "U30",
    "tutorialLines": [
     "tutorial.U30a",
     "tutorial.U30b"
    ],
    "practiceLevels": [
     31,
     32
    ],
    "storyHook": "過年了，老闆娘送來紅燈籠；小店多了「小吉的小物」",
    "howSheFeelsIt": "第一章結尾；過關後小店多一個「小吉的小物」分頁，可以用金幣買小吉的衣服、家裡擺設（只看、不加數值）",
    "giftNote": "送 1 個紅燈籠（家裡擺設，不加數值）；L31、L32 是第二章開頭【假設】，練習＝自己買買看"
   },
   {
    "id": "bell_ball",
    "kind": "growthItem",
    "item": "bell_ball",
    "levelId": "L033",
    "unlockLevel": 33,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U33",
    "tutorialLines": [
     "tutorial.U33a"
    ],
    "practiceLevels": [
     34,
     35
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "cool_towel",
    "kind": "preLevelItem",
    "item": "cool_towel",
    "levelId": "L036",
    "unlockLevel": 36,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U36",
    "tutorialLines": [
     "tutorial.U36a",
     "tutorial.U36b"
    ],
    "practiceLevels": [
     37,
     38
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "nutrition_bowl",
    "kind": "growthItem",
    "item": "nutrition_bowl",
    "levelId": "L039",
    "unlockLevel": 39,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U39",
    "tutorialLines": [
     "tutorial.U39a"
    ],
    "practiceLevels": [
     40,
     41
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "energy_bone",
    "kind": "preLevelItem",
    "item": "energy_bone",
    "levelId": "L042",
    "unlockLevel": 42,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U42",
    "tutorialLines": [
     "tutorial.U42a",
     "tutorial.U42b"
    ],
    "practiceLevels": [
     43,
     44
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "cushion",
    "kind": "growthItem",
    "item": "cushion",
    "levelId": "L045",
    "unlockLevel": 45,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U45",
    "tutorialLines": [
     "tutorial.U45a"
    ],
    "practiceLevels": [
     46,
     47
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "extra_pouch",
    "kind": "preLevelItem",
    "item": "extra_pouch",
    "levelId": "L048",
    "unlockLevel": 48,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U48",
    "tutorialLines": [
     "tutorial.U48a",
     "tutorial.U48b"
    ],
    "practiceLevels": [
     49,
     50
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "goal_lamp",
    "kind": "preLevelItem",
    "item": "goal_lamp",
    "levelId": "L051",
    "unlockLevel": 51,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U51",
    "tutorialLines": [
     "tutorial.U51a",
     "tutorial.U51b"
    ],
    "practiceLevels": [
     52,
     53
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   },
   {
    "id": "lucky_collar",
    "kind": "growthItem",
    "item": "lucky_collar",
    "levelId": "L054",
    "unlockLevel": 54,
    "unlockAt": "introFrame",
    "freeGiftCount": 1,
    "tutorialId": "U54",
    "tutorialLines": [
     "tutorial.U54a"
    ],
    "practiceLevels": [
     55,
     56
    ],
    "assumption": "【假設】第二章排程，關卡與劇情尚未寫；之後要模擬"
   }
  ],
  "order": [
   "bento",
   "water_bottle",
   "shop_visit",
   "shop_purchase",
   "happy_ball",
   "lucky_bell",
   "sleep_pad",
   "squeaky_toy",
   "shop_decor",
   "bell_ball",
   "cool_towel",
   "nutrition_bowl",
   "energy_bone",
   "cushion",
   "extra_pouch",
   "goal_lamp",
   "lucky_collar"
  ],
  "unlockAtDefs": {
   "introFrame": "第一次進該關、關前劇情播到 storyGiftFrame 那一格時開放並送禮（加進背包／owned）。劇情被跳過也照樣開放、照樣送，並在 S2 頂端顯示 tutorial.giftCaption。",
   "levelClear": "第一次過該關、關後劇情播完時開放（禮物在關後劇情 storyOutro 或 storyMilestone 的 storyGiftFrame 那一格加進背包或房間／衣櫃）。教學在回到小吉的家之後。"
  },
  "gift": {
   "once": true,
   "countsTowardCap": true,
   "paysNothing": true,
   "ifInventoryFull": "deferUntilSlot",
   "deferUntilSlot": {
    "deliverAt": "nextS2WithSlot",
    "scope": "anyLevelS2",
    "reteach": false,
    "copy": "tutorial.giftCaption"
   },
   "giftTargets": {
    "preLevelItem": "inventory",
    "growthItem": "owned（同時放進小吉的房間或衣櫃；有數值效果，見 growth.sources）",
    "shopDecor": "紅燈籠進 furniture（只看、不加數值）",
    "shopVisit": "inventory（便當）"
   },
   "note": "送禮只送一次、不扣金幣、算進 shop.inventory.maxPerKind（只算 inventory 的道具）。v0.7.7：長久好物（睡墊、鈴鐺球、營養碗、舒服靠墊、鈴鐺項圈）一律直接送，不試用、不在小店賣。新開放的道具背包裡不可能已經有 9 份（還買不到），所以 deferUntilSlot 只會在小店開門的便當（L12）理論上發生。"
  },
  "practiceTopUp": {
   "enabled": true,
   "count": 1,
   "onlyIfZero": true,
   "untilFeature": "shop_purchase",
   "at": "S2",
   "levels": "該功能的 practiceLevels",
   "copy": "tutorial.giftCaption",
   "note": "購買還沒開放前（L15 前），練習關的 S2 若背包裡這樣道具是 0，就補送 1 份，讓她能再練一次「帶出門」。每個練習關最多補 1 次；購買開放後不補。目前會用到：便當（L7、L8）、小水壺（L10、L11）。"
  },
  "practiceRemind": {
   "copy": "tutorial.practiceRemind",
   "when": "第一個練習關的 S2，背包裡有這樣東西時，只出現一次",
   "kind": "remind"
  },
  "saveFields": {
   "unlockedFeatures": "陣列，已開放的功能 id（如 [\"bento\",\"water_bottle\"]）。跨裝置存檔欄位；以這個為準，不從關卡進度反推。",
   "featureGiftsGiven": "物件，功能 id → 已送份數（只算劇情送的那份；練習補送不算在這裡，記在 practiceTopUps）。",
   "practiceTopUps": "物件，關卡 id → 功能 id，記哪一關補送過練習用的那 1 份（每關最多 1 次；對應 unlock.practiceTopUp）。【v0.7.9 定稿，採工程原型的欄位名】舊存檔缺這欄時當 {}。",
   "tutorialsSeen": "陣列，已看過的教學 id（U06a 等）。",
   "pendingGifts": "陣列，因背包滿而延後的禮物（deferUntilSlot）。",
   "migration": "舊存檔（v0.7.4 以前）：已過的關所對應的功能全部視為已開放、教學視為已看過、不補送禮物；firstShopGiftGiven=true 視為 bento 已送。"
  },
  "boardElements": [
   {
    "level": "L011",
    "id": "board7x7",
    "desc": "第一次 7×7 盤面",
    "tutorial": "tutorial.B11"
   },
   {
    "level": "L014",
    "id": "nuisance",
    "desc": "小麻煩（落葉蓋在方塊上）",
    "tutorial": "tutorial.B14"
   },
   {
    "level": "L017",
    "id": "lineClear",
    "desc": "線消（四個一排，整排消掉）",
    "tutorial": "tutorial.B17"
   },
   {
    "level": "L020",
    "id": "cascadeBonus",
    "desc": "連續崩塌有獎勵（v0.7.12 預設：連 3 段以上心情 +1 格；4 段以上再多一份零食）【已定 2026-12-08】",
    "tutorial": "tutorial.B20"
   },
   {
    "level": "L023",
    "id": "jam",
    "desc": "果醬（1 層，旁邊消就擦掉）",
    "tutorial": "tutorial.B23"
   },
   {
    "level": "L026",
    "id": "color5",
    "desc": "第 5 色：起司",
    "tutorial": "tutorial.B26"
   }
  ],
  "boardElementsMovedToChapter2": [
   "髒髒襪（原 L17）",
   "2 層果醬（原 L21）",
   "灰塵寶寶（原 L25）",
   "木箱（原 L26）",
   "害羞大泡泡（原 L30）"
  ],
  "boardElementDefs": {
   "cascadeBonus": {
    "id": "cascadeBonus",
    "name": "連續崩塌獎勵",
    "introLevel": "L020",
    "tutorial": "tutorial.B20",
    "look": "見 tuning.cascadeFx（L1 起就有畫面與小吉反應）；L20 起連 3 段以上，愛心飛到心情列、補 1 格；4 段以上再有零食飛到小吉腳邊。",
    "rule": "不需要新操作、不生成特殊方塊、不加金幣。數值見 tuning.cascadeBonus。【已定 2026-12-08，方案 A】",
    "sim": "sim_v07.Run._cascade_bonus：一步只看最高段，補心情、加過關零食（每關上限 2）。"
   },
   "nuisance": {
    "id": "nuisance",
    "name": "小麻煩",
    "introLevel": "L014",
    "tutorial": "tutorial.B14",
    "look": "乾枯落葉半透明蓋在方塊上，還看得到下面的顏色與圖案（葉脈淺淺畫出來）。不是新的一種方塊。",
    "rule": "可以照常交換。消掉被蓋住的那幾個方塊，落葉就一起走。開局放固定片數，不會再掉下來，也不會卡住。沒有計時、不會因此停下。",
    "sim": "不擋交換；被消除的格子上落葉清掉，並隨方塊一起掉落。"
   },
   "lineClear": {
    "id": "lineClear",
    "name": "線消",
    "introLevel": "L017",
    "tutorial": "tutorial.B17",
    "look": "四個同樣的排成一橫排或一直列時，那一條亮起一道淺淺的光（像掃把掃過去），整排或整列一起消掉。",
    "rule": "不需要新操作，也不另外生成要再點一次的特殊方塊。平常三個就消；四個或以上排成一條，整條線上的方塊都消掉（落葉一起走，果醬減一層）。從 L17 起一直都有。沒有計時、不會因此停下。",
    "sim": "橫或直的連線長度 ≥ minRun（4）時，清除該行或該列全部格子。"
   },
   "jam": {
    "id": "jam",
    "name": "果醬",
    "introLevel": "L023",
    "tutorial": "tutorial.B23",
    "look": "薄薄一層果醬（半透明橘紅色）蓋在格子上，還看得到下面的顏色。只有 1 層（2 層果醬在第二章）。",
    "rule": "被果醬蓋住的格子暫時不能交換。在它上下左右旁邊消一次，果醬就擦掉，下面的方塊可以照常玩。連消或線消掃到這格，果醬也會擦掉。沒有計時、不會因此停下。",
    "tap": "按到或拖到果醬格：該格左右輕晃（±6 pt、0.3 秒、兩個來回），字幕播 tutorial.B23tap（提醒型，timing.remindCaptionSec）。不扣步數、不扣體力或心情。字幕還在時再按只晃、不重計時。",
    "tapTutorial": "tutorial.B23tap",
    "hintExcludesJam": true,
    "hintNote": "提示鈕與閒置提示都只從可走步裡選；可走步不含任何一端是果醬的換法（果醬格本來就不能換）。",
    "sim": "有果醬的格子不能交換；相鄰格子被消除時果醬 −1 層；被線消掃到則直接擦掉。"
   }
  },
  "tutorialQueue": {
   "oneAtATime": true,
   "afterLevelClear": [
    "storyOutroOrMilestone",
    "reward",
    "affectionLevelUp",
    "returnHome",
    "homeTutorials"
   ],
   "priorityOnSameScreen": [
    "featureUnlockTutorial",
    "tutorialScriptNext",
    "giftCaption",
    "practiceRemind",
    "otherRemind"
   ],
   "quietScreen": "沒有彈窗、沒有過場、沒有獎勵頁、沒有感情升級、也沒有正在播的教學。通常是回到小吉的家、剛走進小店、或 S2。",
   "note": "【已定 2026-12-07】一次只教一件事。過關後固定先播關後劇情、再獎勵頁、若有感情升級就接著播（例如 L12、L30 可能同時發生），然後回家，家裡的教學（U12a、U24b、U30a 等）排在回家之後。若同一畫面同時有好幾件到期，按下表優先序只播一件，其餘排到下一個安靜畫面。教學腳本的下一句必須在它指定的畫面（例如 U12b 在進小店時），不到那個畫面就繼續排。"
  },
  "renames": {},
  "renamesNote": "道具改名對照。本版沒有改名（便當、小水壺、開心球、平安鈴、軟軟睡墊、吱吱玩具都已配合劇情）。若改名，只改 uiCopy.shop.items.<id>.name，id 不變，並在這裡記舊名。",
  "chapter2Note": "L33 之後的排程是【假設】：第二章關卡、劇情與模擬之後再做。v0.7.7：L30 加開「小吉的小物」（小店賣衣服與家裡擺設）；第二章長久好物 L33／L39／L45／L54 一樣一樣直接送。",
  "coinsAtUnlock": {
   "L006": 53,
   "L009": 86,
   "L012": 145,
   "L015": 196,
   "L018": 109,
   "L021": 121,
   "L024": 5,
   "L027": 105,
   "L030": 54
  },
  "coinsAtUnlockNoBuy": {
   "L006": 53,
   "L009": 86,
   "L012": 145,
   "L015": 196,
   "L018": 369,
   "L021": 531,
   "L024": 705,
   "L027": 905,
   "L030": 1094
  },
  "coinsNote": "模擬（一般玩家）在該關開始前的金幣中位數。coinsAtUnlock＝愛買（L15 起補貨、每關帶 1 樣）；coinsAtUnlockNoBuy＝完全不買，金幣只進不出。給工程與企劃參考。"
 },
 "immersion": {
  "timer": false,
  "countdown": false,
  "starRating": false,
  "score": false,
  "ranking": false,
  "leaderboard": false,
  "movesCounterShown": false,
  "moveLimit": false,
  "speedBonus": false,
  "dailyStreakPressure": false,
  "note": "【已定 2026-12-06】沉浸、情感優先，不是速通：沒有計時與倒數、沒有步數上限與步數顯示、沒有星等或分數、沒有排名。模擬裡的「步數」只給企劃估長度，畫面不顯示。v0.7.5 已檢查 tuning、關卡、故事檔：沒有這類欄位。"
 }
};
window.DESIGN.tuningSource = "design/tuning_v0.7.json";
