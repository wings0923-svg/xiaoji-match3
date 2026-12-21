/* 自動產生，請勿手改。來源：design/levels_1-10_story_v0.7.json（修改時間 2026-12-21T11:39:04.938Z）；產生於 2026-12-21T11:39:06.362Z
 * 重新產生：node prototype/tools/build_data.js */
window.DESIGN = window.DESIGN || {};
window.DESIGN.levels = {
 "schemaVersion": 1,
 "tuning": "tuning_v0.7.json",
 "source": "design/levels_1-10_v0.7.json 的 L001–L010（精簡寫法，共用值見 tuning_v0.7.json），另加 storySkip / storyIntro / storyOutro（L010 另有 storyMilestone）與頂層 storySkipConfirm（v0.6.2：跳過前先確認）。過場台詞本身未改。（v0.7 方案 B：非故事欄位與 levels_1-10_v0.7.json 一致；故事欄位與 v0.6 相同，只有 v0.7.5 的 L6、L9 storyIntro 改寫成由劇情遞出道具）",
 "chapter": "ch1",
 "storySkipConfirm": {
  "enabled": true,
  "confirm": true,
  "primary": "先不要，繼續看",
  "primaryRole": "continue",
  "secondary": "跳過",
  "tapBackdrop": "primary",
  "onlyIfUnfinished": true,
  "canonical": "tuning_v0.6.json#/uiCopy/storySkip",
  "notes": "點「跳過」後先出確認。主選是「先不要，繼續看」；次選「跳過」。點暗幕＝繼續看。若已是該段最後一格，不再問、直接結束。每關 storySkip:true 表示可跳過，確認規則用本物件／tuning。"
 },
 "tiredCutscenes": "design/tired_cutscenes_v0.7.json",
 "affectionUnlocks": "design/affection_unlocks_v0.6.json",
 "speechPolicy": {
  "status": "confirmed",
  "cutscene": "petUsesActionAndBarkOnly",
  "goalBubble": "petMaySpeakShortLines",
  "homeDialogue": "petMaySpeakShortLines",
  "notes": "【已定】過場（含停下過場）小吉不說人話，只用動作與狗叫；關卡目標對話泡泡與家裡對話樹可以說短句，維持現狀。"
 },
 "levels": [
  {
   "schemaVersion": 1,
   "id": "L001",
   "order": 1,
   "chapter": "ch1",
   "title": "levelTitle.L1",
   "blurb": "goalBubble.L1",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "今天，{pet}來家了。"
    },
    {
     "speaker": "player",
     "text": "來，我的女兒。"
    },
    {
     "speaker": "pet",
     "text": "嗚…汪？",
     "action": "靠在門邊，輕輕發抖"
    },
    {
     "speaker": "player",
     "text": "先洗香香，好不好？"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "用力甩水，濺了{player}一身"
    },
    {
     "speaker": "player",
     "text": "香香的了。"
    },
    {
     "speaker": "player",
     "text": "來吃點零食吧。"
    }
   ],
   "board": {
    "cols": 5,
    "rows": 5,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "layout": [
     "RGRBG",
     "BYBGR",
     "RBGGR",
     "RBGRY",
     "BRBRY"
    ],
    "seed": 1001
   },
   "goals": [
    {
     "id": "g1",
     "type": "clearGroups",
     "count": 14,
     "text": "goal.wash"
    }
   ],
   "retry": {
    "sameSeed": true
   },
   "hints": {
    "stage": "early",
    "afterDialogue": true
   },
   "guidance": {
    "script": [
     "T01a",
     "T01b",
     "T01c",
     "T01d"
    ],
    "forcedFirstMove": {
     "from": [
      0,
      0
     ],
     "to": [
      1,
      0
     ]
    }
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 2
     }
    ]
   },
   "difficulty": 1
  },
  {
   "schemaVersion": 1,
   "id": "L002",
   "order": 2,
   "chapter": "ch1",
   "title": "levelTitle.L2",
   "blurb": "goalBubble.L2",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "用鼻子拱{player}的手"
    },
    {
     "speaker": "player",
     "text": "餓了嗎？"
    },
    {
     "speaker": "player",
     "text": "這是小饅頭喔。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "眼睛發亮，坐直了"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼走餅乾，用力搖尾巴"
    },
    {
     "speaker": "player",
     "text": "好吃嗎？"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "轉了一圈"
    },
    {
     "speaker": "player",
     "text": "這裡就是我們的家。"
    }
   ],
   "board": {
    "cols": 5,
    "rows": 5,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "layout": [
     "RRGRG",
     "RGBYB",
     "BGYGB",
     "RBGRR",
     "YYBRB"
    ],
    "seed": 1002,
    "spawnBias": [
     {
      "filter": {
       "goalTarget": true
      }
     }
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "snack"
     },
     "count": 18,
     "text": "goal.snack"
    }
   ],
   "retry": {
    "sameSeed": true
   },
   "hints": {
    "stage": "early",
    "afterDialogue": true
   },
   "guidance": {
    "script": [
     "T02"
    ]
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 2
     }
    ]
   },
   "difficulty": 1
  },
  {
   "schemaVersion": 1,
   "id": "L003",
   "order": 3,
   "chapter": "ch1",
   "title": "levelTitle.L3",
   "blurb": "goalBubble.L3",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼著骨頭布偶跑過來"
    },
    {
     "speaker": "player",
     "text": "這是你的布偶呀。"
    },
    {
     "speaker": "player",
     "text": "我們一起收玩具吧。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "給你一張小地毯。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "在地毯上轉圈"
    },
    {
     "speaker": "player",
     "text": "這是你的位置。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "layout": [
     "YBYBYG",
     "YRBGGY",
     "GYYRRG",
     "GBGRBY",
     "YRYGRG",
     "YRGRBY"
    ],
    "seed": 1003
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "tile": "bone_heart_plush"
     },
     "count": 22,
     "text": "goal.plush"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 5
       }
      ],
      "floor": 10
     }
    }
   },
   "retry": {
    "sameSeed": true
   },
   "hints": {
    "stage": "mid"
   },
   "guidance": {
    "script": [
     "T03a",
     "T03b",
     "V03"
    ]
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "furniture": "rug"
     }
    ]
   },
   "difficulty": 1
  },
  {
   "schemaVersion": 1,
   "id": "L004",
   "order": 4,
   "chapter": "ch1",
   "title": "levelTitle.L4",
   "blurb": "goalBubble.L4",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "呼…",
     "action": "趴在小地毯上喘氣"
    },
    {
     "speaker": "player",
     "text": "玩累了吧。"
    },
    {
     "speaker": "player",
     "text": "該吃飯囉。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "飯碗滿了喔。"
    },
    {
     "speaker": "pet",
     "text": "咕嚕咕嚕。",
     "action": "低頭大口吃"
    },
    {
     "speaker": "player",
     "text": "吃飽才有力氣。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "layout": [
     "BGBBGR",
     "RYBGYG",
     "GYGYYR",
     "BRYYRG",
     "BBGBBG",
     "RGRYBY"
    ],
    "seed": 1004
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "feed"
     },
     "count": 22,
     "text": "goal.feed"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 6
       }
      ],
      "floor": 10
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 6
       }
      ],
      "floor": 10
     }
    }
   },
   "retry": {
    "sameSeed": true
   },
   "hints": {
    "stage": "mid"
   },
   "guidance": {
    "script": [
     "V04"
    ]
   },
   "rewards": {
    "onComplete": [
     {
      "item": "feed",
      "count": 2
     },
     {
      "item": "snack",
      "count": 1
     }
    ]
   },
   "difficulty": 2
  },
  {
   "schemaVersion": 1,
   "id": "L005",
   "order": 5,
   "chapter": "ch1",
   "title": "levelTitle.L5",
   "blurb": "goalBubble.L5",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "天氣真好。"
    },
    {
     "speaker": "player",
     "text": "帶你去散步好不好？"
    },
    {
     "speaker": "pet",
     "text": "汪汪汪！",
     "action": "跳起來轉圈"
    },
    {
     "speaker": "player",
     "text": "我們走到公園。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "走到公園了。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "在草地上打滾"
    },
    {
     "speaker": "player",
     "text": "以後常常來。"
    },
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "靠著{player}坐下"
    }
   ],
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "layout": [
     "RBYYGG",
     "BGBGYR",
     "BYRYRR",
     "RGBBRG",
     "BYBYBG",
     "YGRGGR"
    ],
    "seed": 1005
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 35,
    "stations": [
     "station.home",
     "station.alley",
     "station.market",
     "station.park"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 105,
     "text": "goal.walk.park"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 8
       }
      ],
      "floor": 10
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 8
       }
      ],
      "floor": 10
     }
    }
   },
   "supplies": true,
   "retry": {
    "sameSeed": true
   },
   "hints": {
    "stage": "mid"
   },
   "guidance": {
    "script": [
     "V05",
     "V05b",
     "V05c"
    ]
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 2
     },
     {
      "item": "feed",
      "count": 2
     },
     {
      "item": "toy",
      "count": 2
     }
    ]
   },
   "difficulty": 2
  },
  {
   "schemaVersion": 1,
   "id": "L006",
   "order": 6,
   "chapter": "ch1",
   "title": "levelTitle.L6",
   "blurb": "goalBubble.L6",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "叼著揪揪球跑過來"
    },
    {
     "speaker": "player",
     "text": "想玩接球呀。"
    },
    {
     "speaker": "player",
     "text": "做了便當，帶著吧。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "鼻子湊近便當盒聞一聞"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "呼…汪。",
     "action": "跑完喘氣"
    },
    {
     "speaker": "player",
     "text": "喝點水吧。"
    },
    {
     "speaker": "pet",
     "text": "咕嚕咕嚕。",
     "action": "低頭舔新的水碗"
    },
    {
     "speaker": "player",
     "text": "有自己的水碗了。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "playRounds",
     "count": 5,
     "text": "goal.play"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10.3
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 10.3
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "mid"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 1
     },
     {
      "item": "snack",
      "count": 1
     },
     {
      "furniture": "water_bowl"
     }
    ]
   },
   "difficulty": 3,
   "shop": {
    "preLevel": true
   },
   "newThing": {
    "feature": "bento",
    "kind": "preLevelItem",
    "storyGiftFrame": "storyIntro[2]",
    "tutorial": [
     "U06a",
     "U06c",
     "U06b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "bento",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "接球跑來跑去，體力是本關主要停下原因；帶便當體力多一截，比較撐得到最後",
    "tuning": "每步消耗沿用（前 10 關難度已定，不另外加重）；靠本關本來就吃緊的那條來展示。",
    "sim": {
     "feature": "bento",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 10,
      "moodMax": 0,
      "staminaCostCutPct": 0,
      "moodCostCutPct": 0
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "stamina",
     "typical": {
      "without": {
       "stop": 0.029,
       "med": 19,
       "lowLine": 0.975,
       "minCellsMedian": 0.6
      },
      "with": {
       "stop": 0.003,
       "med": 19,
       "lowLine": 0.931,
       "minCellsMedian": 0.6
      }
     },
     "novice": {
      "without": {
       "stop": 0.052,
       "med": 21,
       "lowLine": 0.985,
       "minCellsMedian": 0.5
      },
      "with": {
       "stop": 0.021,
       "med": 21,
       "lowLine": 0.973,
       "minCellsMedian": 0.5
      }
     }
    }
   },
   "guidance": {
    "script": [
     "U06a",
     "U06c",
     "U06b"
    ]
   }
  },
  {
   "schemaVersion": 1,
   "id": "L007",
   "order": 7,
   "chapter": "ch1",
   "title": "levelTitle.L7",
   "blurb": "goalBubble.L7",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "跑到門口轉圈"
    },
    {
     "speaker": "player",
     "text": "先吃飽再出門。"
    },
    {
     "speaker": "player",
     "text": "零食和飯都要吃。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "都吃完了喔。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "舔嘴，坐在門口等"
    },
    {
     "speaker": "player",
     "text": "吃飽就安心了。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "spawnBias": [
     {
      "filter": {
       "goalTarget": true
      }
     }
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "snack"
     },
     "count": 30,
     "text": "goal.pair.snack"
    },
    {
     "id": "g2",
     "type": "collect",
     "filter": {
      "kind": "feed"
     },
     "count": 30,
     "text": "goal.pair.feed"
    }
   ],
   "goalMode": "all",
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "mid"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     }
    ]
   },
   "difficulty": 3,
   "shop": {
    "preLevel": true
   },
   "practiceFor": "bento"
  },
  {
   "schemaVersion": 1,
   "id": "L008",
   "order": 8,
   "chapter": "ch1",
   "title": "levelTitle.L8",
   "blurb": "goalBubble.L8",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "pet",
     "text": "嗚…",
     "action": "耳朵微微下垂，靠過來"
    },
    {
     "speaker": "player",
     "text": "今天陪你玩。"
    },
    {
     "speaker": "player",
     "text": "要玩到你開心。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪汪！",
     "action": "轉圈，頭上冒愛心"
    },
    {
     "speaker": "player",
     "text": "看你笑我就好。"
    },
    {
     "speaker": "player",
     "text": "明天去逛菜市場。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "spawnBias": [
     {
      "filter": {
       "kind": "toy"
      }
     }
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "reachMeter",
     "vital": "mood",
     "value": 100,
     "text": "goal.mood100"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 8
       }
      ]
     },
     "mood": {
      "start": 20,
      "decay": []
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "mid"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 1
     }
    ]
   },
   "difficulty": 2,
   "shop": {
    "preLevel": true
   },
   "practiceFor": "bento"
  },
  {
   "schemaVersion": 1,
   "id": "L009",
   "order": 9,
   "chapter": "ch1",
   "title": "levelTitle.L9",
   "blurb": "goalBubble.L9",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "我們去市場囉。"
    },
    {
     "speaker": "pet",
     "text": "汪汪汪！",
     "action": "跳起來搖尾巴"
    },
    {
     "speaker": "player",
     "text": "路遠，帶個小水壺。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "聞聞水壺，尾巴搖不停"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "逛完市場回家了。"
    },
    {
     "speaker": "player",
     "text": "這盆花放窗邊。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "走近窗邊聞盆栽"
    },
    {
     "speaker": "player",
     "text": "我們的家更像家了。"
    }
   ],
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ]
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 50,
    "stations": [
     "station.home",
     "station.alley",
     "station.breakfast",
     "station.market"
    ],
    "stationDrops": [
     {
      "station": 2,
      "item": "snack",
      "count": 1
     },
     {
      "station": 3,
      "item": "snack",
      "count": 1
     }
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 150,
     "text": "goal.walk.market"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 9.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "mid"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "window_plant"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "newThing": {
    "feature": "water_bottle",
    "kind": "preLevelItem",
    "storyGiftFrame": "storyIntro[2]",
    "tutorial": [
     "U09a",
     "U09b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "water_bottle",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "150 步長途散步；前 6 步兩條都不掉，開局就領先",
    "tuning": "每步消耗沿用（前 10 關難度已定，不另外加重）；靠本關本來就吃緊的那條來展示。",
    "sim": {
     "feature": "water_bottle",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 10,
      "moodMax": 0,
      "staminaCostCutPct": 5,
      "moodCostCutPct": 0
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "both",
     "typical": {
      "without": {
       "stop": 0.054,
       "med": 26,
       "lowLine": 0.977,
       "minCellsMedian": 0.6
      },
      "with": {
       "stop": 0.005,
       "med": 26,
       "lowLine": 0.891,
       "minCellsMedian": 0.7
      }
     },
     "novice": {
      "without": {
       "stop": 0.14,
       "med": 28,
       "lowLine": 0.992,
       "minCellsMedian": 0.5
      },
      "with": {
       "stop": 0.016,
       "med": 28,
       "lowLine": 0.947,
       "minCellsMedian": 0.6
      }
     }
    }
   },
   "guidance": {
    "script": [
     "U09a",
     "U09b"
    ]
   }
  },
  {
   "schemaVersion": 1,
   "id": "L010",
   "order": 10,
   "chapter": "ch1",
   "title": "levelTitle.L10",
   "blurb": "goalBubble.L10",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "今天多玩一會兒。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "搖尾巴，把爪子搭上來"
    },
    {
     "speaker": "player",
     "text": "玩八回合，好不好？"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "小吉忽然坐下了。"
    },
    {
     "speaker": "player",
     "text": "你要握手嗎？"
    },
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "把爪子放到{player}手上"
    },
    {
     "speaker": "player",
     "text": "你是我的女兒。"
    }
   ],
   "storyMilestone": [
    {
     "speaker": "narrator",
     "text": "這是我們的家。"
    },
    {
     "speaker": "player",
     "text": "以後每天都在一起。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "靠在{player}腿邊"
    },
    {
     "speaker": "player",
     "text": "歡迎回家。"
    }
   ],
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 6,
    "rows": 6,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "playRounds",
     "count": 8,
     "text": "goal.play"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 9.3
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "mid"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 3
     },
     {
      "item": "snack",
      "count": 2
     },
     {
      "furniture": "wood_toy_basket"
     },
     {
      "unlockAction": "handshake"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "practiceFor": "water_bottle"
  },
  {
   "schemaVersion": 1,
   "id": "L011",
   "order": 11,
   "chapter": "ch1",
   "title": "levelTitle.L11",
   "blurb": "goalBubble.L11",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1011
   },
   "goals": [
    {
     "id": "g1",
     "type": "clearGroups",
     "count": 34,
     "text": "goal.clean"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     }
    ]
   },
   "difficulty": 3,
   "shop": {
    "preLevel": true
   },
   "levelRole": "boardElement",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "board7x7",
    "desc": "第一次 7×7 盤面",
    "tutorial": [
     "B11"
    ]
   },
   "practiceFor": "water_bottle",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "今天來大掃除。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼著抹布跑過來"
    },
    {
     "speaker": "player",
     "text": "客廳變好大呀。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "在乾淨的地板上打滾"
    },
    {
     "speaker": "player",
     "text": "好乾淨，真舒服。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L012",
   "order": 12,
   "chapter": "ch1",
   "title": "levelTitle.L12",
   "blurb": "goalBubble.L12",
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1012
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 40,
    "stations": [
     "station.home",
     "station.alley",
     "station.breakfast",
     "station.shop"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 120,
     "text": "goal.walk.shop"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 9
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 9
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "old_clock"
     }
    ]
   },
   "difficulty": 2,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "shop_visit",
    "kind": "shopVisit",
    "storyGiftFrame": "storyOutro[1]",
    "tutorial": [
     "U12a",
     "U12b",
     "U12c"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "巷口開了一家小店。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "鼻子貼著玻璃門"
    },
    {
     "speaker": "player",
     "text": "走到那裡看看。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "老闆娘笑著招手。"
    },
    {
     "speaker": "player",
     "text": "送我們便當？謝謝。"
    },
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "搖尾巴，聞聞便當袋"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L013",
   "order": 13,
   "chapter": "ch1",
   "title": "levelTitle.L13",
   "blurb": "goalBubble.L13",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1013
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "feed"
     },
     "count": 34,
     "text": "goal.feed"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 13
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 13
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     }
    ]
   },
   "difficulty": 3,
   "shop": {
    "preLevel": true
   },
   "levelRole": "practice",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "shop_visit",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "今天出太陽了。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "躺在陽光下伸懶腰"
    },
    {
     "speaker": "player",
     "text": "我們來曬棉被。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "呼嚕…",
     "action": "鑽進棉被裡睡著"
    },
    {
     "speaker": "player",
     "text": "曬過的被子好香。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L014",
   "order": 14,
   "chapter": "ch1",
   "title": "levelTitle.L14",
   "blurb": "goalBubble.L14",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1014,
    "elements": {
     "nuisance": {
      "id": "leaf",
      "count": 8
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "tile": "bone_heart_plush"
     },
     "count": 32,
     "text": "goal.plush"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 13
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 13
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "floral_sofa"
     }
    ]
   },
   "difficulty": 3,
   "shop": {
    "preLevel": true
   },
   "levelRole": "boardElement",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "nuisance",
    "desc": "小麻煩（落葉蓋在方塊上）",
    "tutorial": [
     "B14"
    ]
   },
   "practiceFor": "shop_visit",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "門口落葉好多。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "追著葉子跑"
    },
    {
     "speaker": "player",
     "text": "我們一起掃一掃。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "從葉子堆裡跳出來"
    },
    {
     "speaker": "player",
     "text": "又弄亂了，傻孩子。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L015",
   "order": 15,
   "chapter": "ch1",
   "title": "levelTitle.L15",
   "blurb": "goalBubble.L15",
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1015
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 40,
    "stations": [
     "station.home",
     "station.alley",
     "station.breakfast",
     "station.shop"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 120,
     "text": "goal.walk.shop"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     }
    ]
   },
   "difficulty": 2,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "shop_purchase",
    "kind": "shopPurchase",
    "storyGiftFrame": null,
    "tutorial": [
     "U15a",
     "U15b",
     "U15c"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "存了好多金幣呢。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼著小錢包跑過來"
    },
    {
     "speaker": "player",
     "text": "去小店買東西吧。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "老闆娘把東西排好。"
    },
    {
     "speaker": "player",
     "text": "以後可以自己買。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "開心地轉圈"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L016",
   "order": 16,
   "chapter": "ch1",
   "title": "levelTitle.L16",
   "blurb": "goalBubble.L16",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1016,
    "elements": {
     "nuisance": {
      "id": "leaf",
      "count": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "playRounds",
     "count": 7,
     "text": "goal.play"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 12
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "family_frame"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "practice",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "shop_purchase",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "來拍一張照片。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "歪著頭看鏡頭"
    },
    {
     "speaker": "player",
     "text": "看這裡，笑一個。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "咔嚓！"
    },
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "靠在{player}身邊"
    },
    {
     "speaker": "player",
     "text": "掛在客廳吧。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L017",
   "order": 17,
   "chapter": "ch1",
   "title": "levelTitle.L17",
   "blurb": "goalBubble.L17",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1017,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "tile": "squeaky_ball"
     },
     "count": 34,
     "text": "goal.squeaky"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "garden_gate"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "boardElement",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "lineClear",
    "desc": "線消（四個一排，整排消掉）",
    "tutorial": [
     "B17"
    ]
   },
   "practiceFor": "shop_purchase",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "院子裝了小木門。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "在門邊跑來跑去"
    },
    {
     "speaker": "player",
     "text": "以後在院子玩。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "坐在小木門前"
    },
    {
     "speaker": "player",
     "text": "這是你的院子。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L018",
   "order": 18,
   "chapter": "ch1",
   "title": "levelTitle.L18",
   "blurb": "goalBubble.L18",
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1018,
    "spawnBias": [
     {
      "filter": {
       "kind": "toy"
      },
      "multiplier": 0.8
     }
    ],
    "layout": [
     "BRRBRGB",
     "RYGGRGG",
     "GGRRGYR",
     "RBRGRRG",
     "YRGGYYG",
     "GRYYRGR",
     "GGRYRYR"
    ],
    "layoutNote": "showcase 特製開局：玩具方塊只占約三分之一（一般約一半），之後生成也偏少（×0.8），讓心情一開始就吃緊。",
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 50,
    "stations": [
     "station.home",
     "station.alley",
     "station.park",
     "station.vet"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 150,
     "text": "goal.walk.vet"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 14.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "happy_ball",
    "kind": "preLevelItem",
    "storyGiftFrame": "storyIntro[2]",
    "tutorial": [
     "U18a",
     "U18b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "happy_ball",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "心情特別吃緊（玩具方塊少、心情掉得快）；帶開心球心情掉得慢",
    "sim": {
     "feature": "happy_ball",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 10,
      "moodMax": 10,
      "staminaCostCutPct": 8,
      "moodCostCutPct": 5
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "mood",
     "typical": {
      "without": {
       "stop": 0.005,
       "med": 20,
       "lowLine": 0.736,
       "minCellsMedian": 1.1
      },
      "with": {
       "stop": 0,
       "med": 19,
       "lowLine": 0.058,
       "minCellsMedian": 3.5
      }
     },
     "novice": {
      "without": {
       "stop": 0.038,
       "med": 21,
       "lowLine": 0.854,
       "minCellsMedian": 0.6
      },
      "with": {
       "stop": 0,
       "med": 21,
       "lowLine": 0.177,
       "minCellsMedian": 3
      }
     }
    }
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "今天要打預防針。"
    },
    {
     "speaker": "pet",
     "text": "嗚…",
     "action": "躲到沙發後面"
    },
    {
     "speaker": "player",
     "text": "帶開心球去吧。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼起開心球"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "好勇敢，打完了。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "抱著開心球搖尾巴"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L019",
   "order": 19,
   "chapter": "ch1",
   "title": "levelTitle.L19",
   "blurb": "goalBubble.L19",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1019,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "tile": "bone_heart_plush"
     },
     "count": 34,
     "text": "goal.plush"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "flower_bed"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "practice",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "happy_ball",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "來種花吧。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "用前腳挖土"
    },
    {
     "speaker": "player",
     "text": "不是挖那裡啦！"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "花圃種好了。"
    },
    {
     "speaker": "pet",
     "text": "哈啾！",
     "action": "聞花聞到打噴嚏"
    },
    {
     "speaker": "player",
     "text": "呵呵，好香吧。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L020",
   "order": 20,
   "chapter": "ch1",
   "title": "levelTitle.L20",
   "blurb": "goalBubble.L20",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1020,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "playRounds",
     "count": 8,
     "text": "goal.play"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 2
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "bamboo_chair"
     }
    ]
   },
   "difficulty": 5,
   "shop": {
    "preLevel": true
   },
   "levelRole": "milestone",
   "milestone": true,
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "cascadeBonus",
    "desc": "連續崩塌有獎勵（v0.7.12 預設：連 3 段以上心情 +20（條的 1／5）；4 段以上再多一份零食）【已定 2026-12-08】",
    "tutorial": [
     "B20"
    ]
   },
   "practiceFor": "happy_ball",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "今天好熱呀。"
    },
    {
     "speaker": "pet",
     "text": "汪…",
     "action": "吐著舌頭"
    },
    {
     "speaker": "player",
     "text": "玩一下再午睡。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "竹躺椅搬來了。"
    },
    {
     "speaker": "pet",
     "text": "呼…",
     "action": "窩在{player}腳邊"
    },
    {
     "speaker": "player",
     "text": "一起午睡吧。"
    }
   ],
   "storyMilestone": [
    {
     "speaker": "narrator",
     "text": "院子越來越像家。"
    },
    {
     "speaker": "player",
     "text": "有你真好。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "舔舔{player}的手"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L021",
   "order": 21,
   "chapter": "ch1",
   "title": "levelTitle.L21",
   "blurb": "goalBubble.L21",
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1021,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 45,
    "stations": [
     "station.home",
     "station.alley",
     "station.market",
     "station.bridge",
     "station.temple"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 180,
     "text": "goal.walk.temple"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "red_bandana"
     }
    ]
   },
   "difficulty": 5,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "lucky_bell",
    "kind": "preLevelItem",
    "storyGiftFrame": "storyIntro[3]",
    "tutorial": [
     "U21a",
     "U21b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "lucky_bell",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "200 步長途，兩條都緊；快見底時平安鈴幫一把",
    "sim": {
     "feature": "lucky_bell",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 10,
      "moodMax": 10,
      "staminaCostCutPct": 8,
      "moodCostCutPct": 5
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "both",
     "typical": {
      "without": {
       "stop": 0.006,
       "med": 24,
       "lowLine": 0.765,
       "minCellsMedian": 1
      },
      "with": {
       "stop": 0,
       "med": 24,
       "lowLine": 0.751,
       "minCellsMedian": 1.1
      }
     },
     "novice": {
      "without": {
       "stop": 0.022,
       "med": 26,
       "lowLine": 0.891,
       "minCellsMedian": 0.7
      },
      "with": {
       "stop": 0.001,
       "med": 27,
       "lowLine": 0.895,
       "minCellsMedian": 0.7
      }
     }
    }
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "今天去廟裡拜拜。"
    },
    {
     "speaker": "player",
     "text": "求一個平安鈴。"
    },
    {
     "speaker": "pet",
     "text": "汪？",
     "action": "歪頭聽叮鈴聲"
    },
    {
     "speaker": "player",
     "text": "掛著保平安喔。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "鈴鐺叮叮響"
    },
    {
     "speaker": "player",
     "text": "平平安安的。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L022",
   "order": 22,
   "chapter": "ch1",
   "title": "levelTitle.L22",
   "blurb": "goalBubble.L22",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1022,
    "spawnBias": [
     {
      "filter": {
       "kind": "toy"
      }
     }
    ],
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "reachMeter",
     "vital": "mood",
     "value": 100,
     "text": "goal.mood100"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     },
     "mood": {
      "decay": [],
      "start": 20
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 1
     },
     {
      "furniture": "clothesline"
     }
    ]
   },
   "difficulty": 2,
   "shop": {
    "preLevel": true
   },
   "levelRole": "breather",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "lucky_bell",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "曬衣架搭好了。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "叼走一隻襪子"
    },
    {
     "speaker": "player",
     "text": "還我襪子呀！"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "把襪子放回籃子"
    },
    {
     "speaker": "player",
     "text": "好乖，會幫忙了。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L023",
   "order": 23,
   "chapter": "ch1",
   "title": "levelTitle.L23",
   "blurb": "goalBubble.L23",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1023,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     },
     "jam": {
      "count": 6,
      "layers": 1
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "snack"
     },
     "count": 34,
     "text": "goal.snack"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "striped_vest"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "boardElement",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "jam",
    "desc": "果醬（1 層，旁邊消就擦掉）",
    "tutorial": [
     "B23"
    ]
   },
   "practiceFor": "lucky_bell",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "今天來做果醬。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "鼻子沾到果醬"
    },
    {
     "speaker": "player",
     "text": "哎呀，黏黏的。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "洗乾淨換新背心。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "穿著條紋背心轉圈"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L024",
   "order": 24,
   "chapter": "ch1",
   "title": "levelTitle.L24",
   "blurb": "goalBubble.L24",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1024,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "playRounds",
     "count": 7,
     "text": "goal.play"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "stone_path"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "sleep_pad",
    "kind": "growthItem",
    "storyGiftFrame": "storyIntro[2]",
    "tutorial": [
     "U24a",
     "U24b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "sleep_pad",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "體力吃緊（要玩具、不太有飼料）；睡墊讓體力上限一直多一點",
    "sim": {
     "feature": "sleep_pad",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 15,
      "moodMax": 10,
      "staminaCostCutPct": 8,
      "moodCostCutPct": 8
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "stamina",
     "typical": {
      "without": {
       "stop": 0.012,
       "med": 21,
       "lowLine": 0.906,
       "minCellsMedian": 0.6
      },
      "with": {
       "stop": 0.008,
       "med": 21,
       "lowLine": 0.918,
       "minCellsMedian": 0.7
      }
     },
     "novice": {
      "without": {
       "stop": 0.041,
       "med": 23,
       "lowLine": 0.944,
       "minCellsMedian": 0.6
      },
      "with": {
       "stop": 0.038,
       "med": 23,
       "lowLine": 0.941,
       "minCellsMedian": 0.6
      }
     }
    }
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "天氣變冷了。"
    },
    {
     "speaker": "pet",
     "text": "嗚…",
     "action": "縮成一團發抖"
    },
    {
     "speaker": "player",
     "text": "送你軟軟睡墊。"
    },
    {
     "speaker": "pet",
     "text": "呼嚕…",
     "action": "窩進睡墊裡"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "睡飽了跳起來"
    },
    {
     "speaker": "player",
     "text": "暖暖的，真好。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L025",
   "order": 25,
   "chapter": "ch1",
   "title": "levelTitle.L25",
   "blurb": "goalBubble.L25",
   "requires": [
    "walk",
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B"
    ],
    "seed": 1025,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     },
     "jam": {
      "count": 4,
      "layers": 1
     }
    }
   },
   "walk": {
    "stepsPerTile": 1,
    "stationEvery": 45,
    "stations": [
     "station.home",
     "station.alley",
     "station.park",
     "station.bridge",
     "station.river"
    ]
   },
   "goals": [
    {
     "id": "g1",
     "type": "walk",
     "target": 180,
     "text": "goal.walk.river"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 11
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 2
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "knit_hat"
     }
    ]
   },
   "difficulty": 5,
   "shop": {
    "preLevel": true
   },
   "levelRole": "milestone",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "sleep_pad",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "起風了。"
    },
    {
     "speaker": "player",
     "text": "戴上毛線帽出門。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "帽子歪一邊"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "在河堤上奔跑"
    },
    {
     "speaker": "player",
     "text": "看，夕陽好美。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L026",
   "order": 26,
   "chapter": "ch1",
   "title": "levelTitle.L26",
   "blurb": "goalBubble.L26",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B",
     "O"
    ],
    "seed": 1026,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     },
     "jam": {
      "count": 4,
      "layers": 1
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "tile": "towel"
     },
     "count": 20,
     "text": "goal.towel"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11.3
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "doghouse"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "boardElement",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "boardElement": "color5",
    "desc": "第 5 色：小浴巾（comfort 種類，消了心情 +1，不補體力、不算零食）",
    "tutorial": [
     "B26"
    ]
   },
   "practiceFor": "sleep_pad",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "洗好香香囉。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "甩甩毛，水珠到處飛"
    },
    {
     "speaker": "player",
     "text": "別動，用小浴巾包起來。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "乖乖站好，眼睛瞇起來"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "院子多了小狗屋。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "裹著小浴巾，窩進狗屋"
    },
    {
     "speaker": "player",
     "text": "暖呼呼的，睡吧。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L027",
   "order": 27,
   "chapter": "ch1",
   "title": "levelTitle.L27",
   "blurb": "goalBubble.L27",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B",
     "O"
    ],
    "seed": 1027,
    "spawnBias": [
     {
      "filter": {
       "kind": "toy"
      },
      "multiplier": 0.8
     }
    ],
    "layout": [
     "RORROOG",
     "YGRRYBY",
     "OOGOGYO",
     "OGGOBRO",
     "GOBGGYY",
     "OGOROGR",
     "OOBRBYR"
    ],
    "layoutNote": "showcase 特製開局：玩具方塊只占約三分之一（一般約一半），之後生成也偏少（×0.8），讓心情一開始就吃緊。",
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "snack"
     },
     "count": 28,
     "text": "goal.pair.snack"
    },
    {
     "id": "g2",
     "type": "collect",
     "filter": {
      "kind": "feed"
     },
     "count": 28,
     "text": "goal.pair.feed"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 9.3
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 12.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "raincoat"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "featureUnlock",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "squeaky_toy",
    "kind": "preLevelItem",
    "storyGiftFrame": "storyIntro[2]",
    "tutorial": [
     "U27a",
     "U27b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "showcase": {
    "feature": "squeaky_toy",
    "intent": "不用也能過，用了明顯輕鬆（讓她自己感受到好用；提示只是輔助）",
    "howSheFeelsIt": "心情吃緊、玩具方塊少；玩具補心情變多",
    "sim": {
     "feature": "squeaky_toy",
     "N": 1000,
     "growthAssumed": {
      "staminaMax": 15,
      "moodMax": 10,
      "staminaCostCutPct": 8,
      "moodCostCutPct": 12
     },
     "lowLineMeaning": "這條（或兩條中較低的）曾掉到 2 格以下（出現「快累了／有點悶」提醒）的局數比例",
     "minCellsMedianMeaning": "整關最低點剩幾格（中位；5 格滿）",
     "bar": "mood",
     "typical": {
      "without": {
       "stop": 0.002,
       "med": 25,
       "lowLine": 0.643,
       "minCellsMedian": 1.4
      },
      "with": {
       "stop": 0,
       "med": 25,
       "lowLine": 0.421,
       "minCellsMedian": 2.2
      }
     },
     "novice": {
      "without": {
       "stop": 0.016,
       "med": 27,
       "lowLine": 0.738,
       "minCellsMedian": 1
      },
      "with": {
       "stop": 0.007,
       "med": 27,
       "lowLine": 0.561,
       "minCellsMedian": 1.8
      }
     }
    }
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "外面下大雨。"
    },
    {
     "speaker": "pet",
     "text": "嗚…",
     "action": "趴在窗邊看雨"
    },
    {
     "speaker": "player",
     "text": "來，吱吱玩具。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "咬得吱吱響"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "雨停再穿雨衣。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "穿著小雨衣踩水"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L028",
   "order": 28,
   "chapter": "ch1",
   "title": "levelTitle.L28",
   "blurb": "goalBubble.L28",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B",
     "O"
    ],
    "seed": 1028,
    "spawnBias": [
     {
      "filter": {
       "kind": "toy"
      }
     }
    ],
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "reachMeter",
     "vital": "mood",
     "value": 100,
     "text": "goal.mood100"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 10
       }
      ]
     },
     "mood": {
      "decay": [],
      "start": 20
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 1
     },
     {
      "furniture": "round_pond"
     }
    ]
   },
   "difficulty": 2,
   "shop": {
    "preLevel": true
   },
   "levelRole": "breather",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "squeaky_toy",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "雨後院子有水池。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "低頭看水裡的倒影"
    },
    {
     "speaker": "player",
     "text": "那是你自己啦。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "對著倒影搖尾巴"
    },
    {
     "speaker": "player",
     "text": "傻女兒。"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L029",
   "order": 29,
   "chapter": "ch1",
   "title": "levelTitle.L29",
   "blurb": "goalBubble.L29",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B",
     "O"
    ],
    "seed": 1029,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     },
     "nuisance": {
      "id": "leaf",
      "count": 4
     },
     "jam": {
      "count": 4,
      "layers": 1
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "clearGroups",
     "count": 34,
     "text": "goal.clean"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 11.8
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 13
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "snack",
      "count": 1
     },
     {
      "item": "toy",
      "count": 1
     },
     {
      "furniture": "bow_clip"
     }
    ]
   },
   "difficulty": 4,
   "shop": {
    "preLevel": true
   },
   "levelRole": "practice",
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "practiceFor": "squeaky_toy",
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "player",
     "text": "快過年了。"
    },
    {
     "speaker": "pet",
     "text": "汪？",
     "action": "看著紅色春聯"
    },
    {
     "speaker": "player",
     "text": "來大掃除貼春聯。"
    }
   ],
   "storyOutro": [
    {
     "speaker": "player",
     "text": "幫你夾蝴蝶結。"
    },
    {
     "speaker": "pet",
     "text": "汪～",
     "action": "照鏡子轉圈圈"
    }
   ]
  },
  {
   "schemaVersion": 1,
   "id": "L030",
   "order": 30,
   "chapter": "ch1",
   "title": "levelTitle.L30",
   "blurb": "goalBubble.L30",
   "requires": [
    "vitals"
   ],
   "board": {
    "cols": 7,
    "rows": 7,
    "colors": [
     "R",
     "G",
     "Y",
     "B",
     "O"
    ],
    "seed": 1030,
    "elements": {
     "lineClear": {
      "enabled": true,
      "minRun": 4
     }
    }
   },
   "goals": [
    {
     "id": "g1",
     "type": "collect",
     "filter": {
      "kind": "snack"
     },
     "count": 28,
     "text": "goal.pair.snack"
    },
    {
     "id": "g2",
     "type": "collect",
     "filter": {
      "kind": "feed"
     },
     "count": 28,
     "text": "goal.pair.feed"
    }
   ],
   "vitals": {
    "enabled": true,
    "items": {
     "stamina": {
      "decay": [
       {
        "on": "move",
        "amount": 8.8
       }
      ]
     },
     "mood": {
      "decay": [
       {
        "on": "move",
        "amount": 10.5
       }
      ]
     }
    }
   },
   "supplies": true,
   "assist": true,
   "retry": {
    "sameSeed": false
   },
   "hints": {
    "stage": "late"
   },
   "rewards": {
    "onComplete": [
     {
      "item": "toy",
      "count": 2
     },
     {
      "item": "snack",
      "count": 2
     },
     {
      "item": "feed",
      "count": 1
     },
     {
      "furniture": "tang_jacket"
     }
    ]
   },
   "difficulty": 5,
   "shop": {
    "preLevel": true
   },
   "levelRole": "milestone",
   "milestone": true,
   "assumption": "【假設】L11–L30 骨架：目標與每步消耗由模擬粗估；v0.7.8 起含落葉／線消／果醬，之後仍要以試玩校正。",
   "newThing": {
    "feature": "shop_decor",
    "kind": "shopDecor",
    "storyGiftFrame": "storyMilestone[1]",
    "tutorial": [
     "U30a",
     "U30b"
    ],
    "source": "tuning.unlock.features（以 tuning 為準；此欄供核對）"
   },
   "storySkip": true,
   "storyIntro": [
    {
     "speaker": "narrator",
     "text": "除夕到了。"
    },
    {
     "speaker": "player",
     "text": "穿上小唐裝。"
    },
    {
     "speaker": "pet",
     "text": "汪汪！",
     "action": "穿著唐裝跳來跳去"
    }
   ],
   "storyOutro": [
    {
     "speaker": "narrator",
     "text": "鞭炮聲響起來。"
    },
    {
     "speaker": "pet",
     "text": "汪！",
     "action": "躲進{player}懷裡"
    },
    {
     "speaker": "player",
     "text": "不怕，媽媽在。"
    },
    {
     "speaker": "player",
     "text": "新年快樂，女兒。"
    }
   ],
   "storyMilestone": [
    {
     "speaker": "narrator",
     "text": "一年過去了。"
    },
    {
     "speaker": "narrator",
     "text": "老闆娘送來紅燈籠。"
    },
    {
     "speaker": "player",
     "text": "謝謝你陪著我。"
    },
    {
     "speaker": "pet",
     "text": "汪。",
     "action": "把頭靠在{player}手上"
    }
   ]
  }
 ],
 "version": "0.7.18",
 "tiredCutscenesNote": "v0.7 方案 B：體力歸零用「小吉累了」、心情歸零用心情版第一句；飽足版已廢棄。文字以 tuning_v0.7.json uiCopy.tired 為準。",
 "extraSources": [
  "design/levels_11-30_story_v0.7.json",
  "design/levels_11-30_v0.7.json"
 ]
};
window.DESIGN.levelsSource = "design/levels_1-10_story_v0.7.json";
