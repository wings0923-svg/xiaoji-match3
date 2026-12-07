/* 自動產生，請勿手改。來源：design/affection_unlocks_v0.6.json（修改時間 2026-12-06T07:33:46.448Z）；產生於 2026-12-07T22:26:58.963Z
 * 重新產生：node prototype/tools/build_data.js */
window.DESIGN = window.DESIGN || {};
window.DESIGN.affection = {
 "schemaVersion": 1,
 "deprecated": true,
 "deprecatedNote": "請改用 v0.7。本檔僅作歷史對照，除 deprecated／deprecatedNote 外其餘不改。",
 "id": "affection_unlocks_v0.6",
 "notes": "解鎖清單（每級解鎖、關卡／里程碑／套裝集滿）只放在本設定表，程式不要把解鎖寫死。好感門檻、等級數、只加不減、不影響難度、摸頭與物品好感點數，一律以 design/tuning_v0.6.json 為準；本表若抄了對照數字，與 tuning 不一致時以 tuning 為準。第一階段解鎖來源只有 levelClear、affectionLevelUp、milestone、setComplete、chapter（後者僅占位）。家具／衣服 id 與名稱一律跟 tuning_v0.6.json 的 catalog 裸 id（如 rug、family_frame、round_pond、red_bandana）；類別用 type（furniture／outfit）。",
 "affection": {
  "min": 0,
  "onlyIncreases": true,
  "levels": [
   {
    "level": 1,
    "threshold": 0,
    "unlocks": [],
    "thresholdNote": "起點。tuning.affection.thresholds 從 Lv2 起列。"
   },
   {
    "level": 2,
    "threshold": 20,
    "unlocks": [
     "action_belly",
     "wicker_bed",
     "dialogue_d10"
    ],
    "expectedAround": "L005",
    "thresholdFrom": "tuning_v0.6.json#/affection/thresholds/0"
   },
   {
    "level": 3,
    "threshold": 60,
    "unlocks": [
     "osmanthus",
     "action_paw_highfive",
     "dialogue_lv3"
    ],
    "expectedAround": "L010",
    "thresholdFrom": "tuning_v0.6.json#/affection/thresholds/1"
   },
   {
    "level": 4,
    "threshold": 120,
    "unlocks": [
     "floral_cape",
     "action_lean_on_leg",
     "dialogue_lv4"
    ],
    "expectedAround": "L018-L020",
    "thresholdFrom": "tuning_v0.6.json#/affection/thresholds/2"
   },
   {
    "level": 5,
    "threshold": 200,
    "unlocks": [
     "xmas_sweater",
     "dialogue_lv5"
    ],
    "expectedAround": "L028-L030",
    "thresholdFrom": "tuning_v0.6.json#/affection/thresholds/3"
   }
  ],
  "paceNotes": [
   "門檻以 tuning_v0.6.json affection.thresholds（20／60／120／200）為準。",
   "L1–L10 固定過關禮全給＝好感 43（零食 13＋飼料 6＋玩具 12）。加上收集換算與摸頭，core-loop v0.6 預估第 10 關約 60–85，約 Lv3。",
   "L5 固定禮累計 19，加上 D01／換算／摸頭，多半在第 5 關結束升 Lv2。",
   "Lv4、Lv5 的關卡估計是假設，等 L11–30 獎勵表定案後再校正本表 expectedAround。"
  ],
  "canonical": "tuning_v0.6.json",
  "canonicalPaths": {
   "thresholds": "affection.thresholds",
   "levelCount": "affection.levels",
   "onlyIncreases": "affection.onlyIncreases",
   "doesNotAffectDifficulty": "affection.doesNotAffectDifficulty",
   "petting": "affection.pet",
   "itemAffection": "items.*.affection"
  },
  "sourcesNote": "零食／飼料／玩具好感點數見 tuning.items.*.affection；摸頭見 tuning.affection.pet（perPat、dailyMax）。家裡對話樹選項 +1～3 沿用 v0.4／core-loop v0.6，tuning 尚未列此項。",
  "doesNotAffectDifficulty": true,
  "reservedLevels": [
   {
    "level": 6,
    "threshold": 300,
    "status": "reservedDisabled",
    "intendedChapter": "ch4",
    "unlocks": [],
    "notes": "【企劃決定】給第 4 章以後預留，預設不啟用。前 30 關只用 Lv1–5。",
    "decision": "design"
   },
   {
    "level": 7,
    "threshold": 420,
    "status": "reservedDisabled",
    "intendedChapter": "ch6",
    "unlocks": [],
    "notes": "【企劃決定】給第 6 章（第一個過年，順序【暫定】）預留，預設不啟用。",
    "decision": "design"
   }
  ]
 },
 "holdIfAreaClosed": true,
 "holdContainer": {
  "id": "gift_box",
  "name": {
   "zh-Hant": "小吉的禮物盒"
  }
 },
 "sets": {
  "livingroom": {
   "name": {
    "zh-Hant": "溫暖小客廳"
   },
   "items": [
    "rug",
    "water_bowl",
    "window_plant",
    "wood_toy_basket",
    "old_clock",
    "floral_sofa",
    "family_frame",
    "wicker_bed"
   ],
   "completeUnlocks": [
    "scene_livingroom_photo"
   ],
   "notes": "集滿約在 L16（若 Lv2 的藤編小睡窩已拿到）。翻肚子改在好感 Lv2 解鎖，集滿只給合照場景。"
  },
  "yard": {
   "name": {
    "zh-Hant": "陽光小院子"
   },
   "items": [
    "garden_gate",
    "flower_bed",
    "bamboo_chair",
    "clothesline",
    "stone_path",
    "doghouse",
    "round_pond",
    "osmanthus"
   ],
   "completeUnlocks": [
    "action_chase_butterfly",
    "scene_yard_photo"
   ],
   "unlocksAreaAt": "L017"
  },
  "wardrobe": {
   "name": {
    "zh-Hant": "小吉的衣櫃"
   },
   "items": [
    "red_bandana",
    "striped_vest",
    "knit_hat",
    "raincoat",
    "bow_clip",
    "tang_jacket",
    "floral_cape",
    "xmas_sweater"
   ],
   "completeUnlocks": [
    "action_dress_spin",
    "scene_wardrobe_photo"
   ]
  }
 },
 "catalog": [
  {
   "id": "home_unlock",
   "type": "area",
   "name": {
    "zh-Hant": "小吉的家"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L002"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "dialogue_d01",
   "type": "dialogue",
   "name": {
    "zh-Hant": "第一次進家（D01）"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L002"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "rug",
   "type": "furniture",
   "name": {
    "zh-Hant": "小地毯"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L003"
    }
   ],
   "area": "livingroom",
   "chapter": "ch1"
  },
  {
   "id": "action_rug_spin",
   "type": "action",
   "name": {
    "zh-Hant": "在地毯上轉圈坐好"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L003"
    }
   ],
   "chapter": "ch1",
   "notes": "故事向解鎖，過場與之後在家裡偶爾會做"
  },
  {
   "id": "action_wait_for_food",
   "type": "action",
   "name": {
    "zh-Hant": "坐等開飯"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L004"
    }
   ],
   "chapter": "ch1",
   "notes": "看到飯碗會坐直等待"
  },
  {
   "id": "location_park",
   "type": "location",
   "name": {
    "zh-Hant": "公園"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L005"
    }
   ],
   "chapter": "ch1",
   "kind": "walk"
  },
  {
   "id": "starter_bag",
   "type": "item_bundle",
   "name": {
    "zh-Hant": "新手點心袋"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L005"
    }
   ],
   "chapter": "ch1",
   "contents": {
    "snack": 2,
    "feed": 2,
    "toy": 2
   },
   "notes": "即 L005 固定過關禮，不另發一份"
  },
  {
   "id": "water_bowl",
   "type": "furniture",
   "name": {
    "zh-Hant": "水碗"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L006"
    }
   ],
   "area": "livingroom",
   "chapter": "ch1"
  },
  {
   "id": "action_wait_at_door",
   "type": "action",
   "name": {
    "zh-Hant": "坐在門口等出門"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L007"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "action_sit_together",
   "type": "action",
   "name": {
    "zh-Hant": "靠著媽媽坐下"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L008"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "window_plant",
   "type": "furniture",
   "name": {
    "zh-Hant": "窗邊小盆栽"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L009"
    }
   ],
   "area": "livingroom",
   "chapter": "ch1"
  },
  {
   "id": "location_market",
   "type": "location",
   "name": {
    "zh-Hant": "菜市場"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L009"
    }
   ],
   "chapter": "ch1",
   "kind": "walk",
   "viaStations": [
    "station.home",
    "station.alley",
    "station.breakfast",
    "station.market"
   ]
  },
  {
   "id": "location_breakfast",
   "type": "location",
   "name": {
    "zh-Hant": "早餐店"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L009"
    }
   ],
   "chapter": "ch1",
   "kind": "walk_station",
   "notes": "L9 路線途經，不是獨立目的地"
  },
  {
   "id": "wood_toy_basket",
   "type": "furniture",
   "name": {
    "zh-Hant": "木頭玩具籃"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L010"
    }
   ],
   "area": "livingroom",
   "chapter": "ch1"
  },
  {
   "id": "action_handshake",
   "type": "action",
   "name": {
    "zh-Hant": "握手"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L010"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "story_ch1_home",
   "type": "story_scene",
   "name": {
    "zh-Hant": "這是我們的家（第 1 章章末）"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L010"
    }
   ],
   "chapter": "ch1"
  },
  {
   "id": "action_belly",
   "type": "action",
   "name": {
    "zh-Hant": "翻肚子"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 2
    }
   ]
  },
  {
   "id": "wicker_bed",
   "type": "furniture",
   "name": {
    "zh-Hant": "藤編小睡窩"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 2
    }
   ],
   "area": "livingroom",
   "holdIfAreaClosed": true
  },
  {
   "id": "dialogue_d10",
   "type": "dialogue",
   "name": {
    "zh-Hant": "好感升 Lv2（D10）"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 2
    }
   ]
  },
  {
   "id": "osmanthus",
   "type": "furniture",
   "name": {
    "zh-Hant": "桂花樹"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 3
    }
   ],
   "area": "yard",
   "holdIfAreaClosed": true,
   "notes": "預估約 L10 升 Lv3，院子約 L17 才開放；先放禮物盒"
  },
  {
   "id": "action_paw_highfive",
   "type": "action",
   "name": {
    "zh-Hant": "擊爪"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 3
    }
   ]
  },
  {
   "id": "dialogue_lv3",
   "type": "dialogue",
   "name": {
    "zh-Hant": "好感升 Lv3"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 3
    }
   ]
  },
  {
   "id": "floral_cape",
   "type": "outfit",
   "name": {
    "zh-Hant": "花布小斗篷"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 4
    }
   ],
   "area": "wardrobe",
   "holdIfAreaClosed": true
  },
  {
   "id": "action_lean_on_leg",
   "type": "action",
   "name": {
    "zh-Hant": "撒嬌靠腿"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 4
    }
   ]
  },
  {
   "id": "dialogue_lv4",
   "type": "dialogue",
   "name": {
    "zh-Hant": "好感升 Lv4"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 4
    }
   ]
  },
  {
   "id": "xmas_sweater",
   "type": "outfit",
   "name": {
    "zh-Hant": "聖誕小毛衣"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 5
    }
   ],
   "area": "wardrobe",
   "holdIfAreaClosed": true
  },
  {
   "id": "dialogue_lv5",
   "type": "dialogue",
   "name": {
    "zh-Hant": "好感升 Lv5"
   },
   "acquire": [
    {
     "via": "affectionLevelUp",
     "level": 5
    }
   ]
  },
  {
   "id": "old_clock",
   "type": "furniture",
   "name": {
    "zh-Hant": "老時鐘"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L012"
    }
   ],
   "area": "livingroom",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "floral_sofa",
   "type": "furniture",
   "name": {
    "zh-Hant": "碎花小沙發"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L014"
    }
   ],
   "area": "livingroom",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "family_frame",
   "type": "furniture",
   "name": {
    "zh-Hant": "全家福相框"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L016"
    }
   ],
   "area": "livingroom",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "scene_livingroom_photo",
   "type": "story_scene",
   "name": {
    "zh-Hant": "客廳第一張合照"
   },
   "acquire": [
    {
     "via": "setComplete",
     "set": "livingroom"
    }
   ],
   "area": "livingroom",
   "chapter": "ch2",
   "status": "planned",
   "notes": "客廳 8 件集滿。翻肚子已在 Lv2 解鎖，集滿不再重複給同一動作，改給合照場景與照片框展示。"
  },
  {
   "id": "area_yard",
   "type": "area",
   "name": {
    "zh-Hant": "陽光小院子"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L017"
    }
   ],
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "garden_gate",
   "type": "furniture",
   "name": {
    "zh-Hant": "小木門"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L017"
    }
   ],
   "area": "yard",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "location_riverside",
   "type": "location",
   "name": {
    "zh-Hant": "河堤"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L018"
    }
   ],
   "chapter": "ch2",
   "kind": "walk",
   "status": "planned",
   "notes": "第 2 章假設散步地點，實際關卡待 L11–30 目標草案"
  },
  {
   "id": "flower_bed",
   "type": "furniture",
   "name": {
    "zh-Hant": "小花圃"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L019"
    }
   ],
   "area": "yard",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "bamboo_chair",
   "type": "furniture",
   "name": {
    "zh-Hant": "竹編躺椅"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L020"
    }
   ],
   "area": "yard",
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "action_sunbathe",
   "type": "action",
   "name": {
    "zh-Hant": "在躺椅邊曬太陽"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L020"
    }
   ],
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "story_ch2_yard",
   "type": "story_scene",
   "name": {
    "zh-Hant": "院子裡的午後（第 2 章章末）"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L020"
    }
   ],
   "chapter": "ch2",
   "status": "planned"
  },
  {
   "id": "red_bandana",
   "type": "outfit",
   "name": {
    "zh-Hant": "紅色小領巾"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L021"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "clothesline",
   "type": "furniture",
   "name": {
    "zh-Hant": "曬衣架"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L022"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "striped_vest",
   "type": "outfit",
   "name": {
    "zh-Hant": "條紋小背心"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L023"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "stone_path",
   "type": "furniture",
   "name": {
    "zh-Hant": "石頭小路"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L024"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "knit_hat",
   "type": "outfit",
   "name": {
    "zh-Hant": "毛線小帽"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L025"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "doghouse",
   "type": "furniture",
   "name": {
    "zh-Hant": "小狗屋"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L026"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "raincoat",
   "type": "outfit",
   "name": {
    "zh-Hant": "雨天小雨衣"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L027"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "round_pond",
   "type": "furniture",
   "name": {
    "zh-Hant": "圓形小水池"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L028"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "bow_clip",
   "type": "outfit",
   "name": {
    "zh-Hant": "蝴蝶結髮夾"
   },
   "acquire": [
    {
     "via": "levelClear",
     "level": "L029"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "tang_jacket",
   "type": "outfit",
   "name": {
    "zh-Hant": "唐裝小外套"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L030"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "action_chase_butterfly",
   "type": "action",
   "name": {
    "zh-Hant": "追蝴蝶"
   },
   "acquire": [
    {
     "via": "setComplete",
     "set": "yard"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "scene_yard_photo",
   "type": "story_scene",
   "name": {
    "zh-Hant": "院子照片框"
   },
   "acquire": [
    {
     "via": "setComplete",
     "set": "yard"
    }
   ],
   "area": "yard",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "action_dress_spin",
   "type": "action",
   "name": {
    "zh-Hant": "穿衣服轉圈"
   },
   "acquire": [
    {
     "via": "setComplete",
     "set": "wardrobe"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "scene_wardrobe_photo",
   "type": "story_scene",
   "name": {
    "zh-Hant": "全身照框"
   },
   "acquire": [
    {
     "via": "setComplete",
     "set": "wardrobe"
    }
   ],
   "area": "wardrobe",
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "story_ch3_family",
   "type": "story_scene",
   "name": {
    "zh-Hant": "我們是一家人（第 3 章章末）"
   },
   "acquire": [
    {
     "via": "milestone",
     "level": "L030"
    }
   ],
   "chapter": "ch3",
   "status": "planned"
  },
  {
   "id": "location_clinic",
   "type": "location",
   "name": {
    "zh-Hant": "寵物診所"
   },
   "acquire": [
    {
     "via": "chapter",
     "chapter": "ch4"
    }
   ],
   "kind": "walk",
   "status": "proposed"
  },
  {
   "id": "story_ch4_doctor",
   "type": "story_scene",
   "name": {
    "zh-Hant": "第一次看病"
   },
   "acquire": [
    {
     "via": "chapter",
     "chapter": "ch4"
    }
   ],
   "status": "proposed"
  },
  {
   "id": "story_ch5_birthday",
   "type": "story_scene",
   "name": {
    "zh-Hant": "小吉的生日"
   },
   "acquire": [
    {
     "via": "chapter",
     "chapter": "ch5"
    }
   ],
   "status": "proposed"
  },
  {
   "id": "location_nye_market",
   "type": "location",
   "name": {
    "zh-Hant": "年貨大街"
   },
   "acquire": [
    {
     "via": "chapter",
     "chapter": "ch6"
    }
   ],
   "kind": "walk",
   "status": "proposed"
  },
  {
   "id": "story_ch6_newyear",
   "type": "story_scene",
   "name": {
    "zh-Hant": "第一個過年"
   },
   "acquire": [
    {
     "via": "chapter",
     "chapter": "ch6"
    }
   ],
   "status": "proposed"
  }
 ],
 "laterChapters": {
  "status": "tentative",
  "order": [
   "ch4_doctor",
   "ch5_birthday",
   "ch6_newyear"
  ],
  "notes": "【暫定】第 4 章看醫生 → 第 5 章小吉的生日 → 第 6 章第一個過年。只定方向，尚未設計關卡。"
 },
 "speechPolicy": {
  "status": "confirmed",
  "cutscene": "petUsesActionAndBarkOnly",
  "goalBubble": "petMaySpeakShortLines",
  "homeDialogue": "petMaySpeakShortLines",
  "notes": "【已定】過場小吉不說人話，只用動作與狗叫；關卡目標對話泡泡與家裡對話樹可以說短句，維持現狀。"
 }
};
window.DESIGN.affectionSource = "design/affection_unlocks_v0.6.json";
