# 小吉的家｜網頁可試玩原型（企劃 tuning v0.7.15・對齊 UIUX v0.9.5／v0.9.5a）

iPad 13 吋橫放（1366×1024 pt）三消原型。這份是**畫面與流程驗證用**，正式版用 SwiftUI＋SpriteKit。
不連網、不用 CDN 或外部字型，雙擊 `index.html` 用 `file://` 就能玩。

## 怎麼打開
- **電腦**：直接用 Chrome、Edge 或 Safari 打開 `prototype/index.html`。畫面固定 1366×1024，會等比例縮放並置中。
- **iPad**：把整個 `prototype/` 資料夾放進「檔案」App，用 Safari 打開不一定能讀到本機 JS。比較穩的做法是在電腦上跑
  `cd prototype && python3 -m http.server 8000`，iPad 和電腦在同一個 Wi-Fi 下，用 Safari 開 `http://<電腦IP>:8000/`。
- 直式拿著時會出現「請把 iPad 橫過來」。

## 操作
- **交換**：手指（或滑鼠）按住一格，往旁邊拖。也可以先點一格，再點旁邊那格。點錯格會取消選取，沒有懲罰。
- **按鈕**：放開手才算按，判定範圍往外多 12pt，0.5 秒內連點只算一次。
- **劇情過場**：點畫面任何地方就到下一格（每格至少停 0.8 秒，防連點）。右上「跳過」會先問「要跳過這段故事嗎？」，主鈕是「先不要，繼續看」。最後一格按跳過不再問。
- **提示**：閒置 L1–2 2 秒、L3 起 3 秒，先框出可以換的兩格；再過 2 秒（L3 起 3 秒）加手指和字幕。左下「提示」按鈕隨時可以叫出提示。
- **小吉累了過場**：開始 1.5 秒後點一下，直接跳到「新的一天」。

## 流程
小吉的家 → 關前劇情（第一次才播）→ S2 目標說明 → 遊戲（教學）→ 完成了，真好！ → 關後劇情（第一次過關才播）→ S5 過關獎勵 →「全部給小吉」餵食動畫 → 感情升級 S11（有跨門檻才出現）→「下一關」或「回小吉的家」。

停下（只有 L6 起才會發生；L1–5 要用 `?tired=1` 試玩）：
**只有體力或心情歸零才停**（v0.7 方案 B：飽足取消，零食改補體力）。過場旁白 4 句，全讀 `uiCopy.tired`：
F1「小吉累了」（體力）／「小吉悶悶的，想睡了」（心情）→ F2「小吉睡著了」→ F3a「天亮了」（月落日升）→ F3b「天亮了」（兩條逐格亮回本關開局值）→ F4「新的一天，再試一次！」＋主鈕「再帶小吉出門」（`uiCopy.retryButton`）→ **整關重來，回到 S2 目標說明頁，不重播劇情**。每次出門兩條都是滿的（L8 心情 20 例外）。這局收集到的零食換算保留（keepConversion），停關不給金幣。

## 連續崩塌獎勵定案收尾：tuning v0.7.14＋UIUX v0.9.5／v0.9.5a（2026-12-08，疊在下面 v0.7.12／v0.7.13 之上）
- **方案 A，L20 起**（木耳決定）：連 3 段心情 +20（1 格）；連 4 段以上心情 +20＋本關零食 +1（每關最多 2）；不給金幣、一步最多給一次。`?cascade=B|C` 只是開發用開關。
- **data 已是 tuning 0.7.14**（`node tools/build_data.js`）：`cascadeFx.values.reduceMotion.frameGlowOutlineOpacity` = **1.0**。程式不再有「tuning 沒給就用預設值」的暫時值，外框、格子光、獎勵飛行都直接讀 `cascadeFx.values`。
- **wf24e（§14L／handoff §11）**：
  - 愛心 3 顆從棋盤中心飛到心情列（飛 0.6 秒，終點是心情列上排右邊空位，不壓到格子）→ 到了才補格（補格動畫 0.35 秒）→ 淡出。
  - 零食從棋盤中心飛到小吉腳邊右側：飛 0.8 秒 → 停 0.5 秒 → 淡出 0.2 秒。
  - 減少動態：不飛，在終點淡入 0.2 秒 → 停 → 淡出 0.2 秒（讀 `reduceMotion.glowFadeInSec／glowFadeOutSec`）。
  - B20「連著消掉，小吉更開心」在補格動畫播完後出現，提醒型 8 秒，只一次（`tutorialsSeen`），別的字幕在就等下一步（otherRemind）。
  - 獎勵頁 `reward.cascadeSnack` 在「小吉今天得到」下面、物品上面，有連鎖零食才顯示。
- **外框**：一般 4 段以上外框光 `#FFE28C` 0.55＋`#A86B12` 描邊，淡入 0.4／淡出 0.6；減少動態只畫不透明 `#A86B12` 描邊、沒有外暈，淡入淡出各 0.2（v0.9.5a）。外框淡出改成從當下的不透明度開始（連鎖比淡入早停時不會先跳亮）。
- **衣櫃箭頭** y=730（已對齊 §10.3）。
- **新增測試（K 段）**：K10 減少動態外框看截圖像素（線 `#A86B12`、線外 6 pt 是底色）；K11 一般飛行時間軸、減少動態在終點淡入、愛心到了才補格；獎勵頁那句的位置改用截圖像素判斷。
- **截圖**：`95_L20_B20_tutorial`、`96_L20_bonus_fly`、`97_L20_reward_cascade_snack`、`98_reduce_motion_frame_opaque_v0714`、`99_normal_frame_glow`。
- **和線框不一致**：愛心、零食用現有圖示；愛心終點畫在心情列標題右邊；獎勵淡出秒數 tuning 沒給，用減少動態的 0.2 秒。

## 企劃 v0.7.12／v0.7.13「連續崩塌」＋UIUX v0.9.4（2026-12-08，疊在下面 v0.9.3 之上）
- **段數**：一次交換後，每一波「找三連→清除→落下補進」算一段，同一步累計（`trySwap` 迴圈，洗牌與開局整理不走這裡所以不算；線消、果醬擦掉算在那一段裡）。一步只取**最高段**、只記一次（`R.casc.count[2/3/4+]`、`R.casc.hist`）。
- **畫面特效（L1 起，不靠獎勵；照 `wf24a`–`wf24d`，`game.js` 的 `casc` 物件）**：
  - 第 2 段：暖黃光 `#FFE9A8` 35%（亮 0.2／停 0.2／淡 0.4，只亮一次）＋暖褐描邊 `#A86B12`、12 顆光點上飄 0.8 秒、落下停住的方塊彈 4 pt／0.15 秒、小吉搖尾 0.8 秒、泡泡 `cascade.bark2` 1.0 秒。
  - 第 3 段：金黃光 `#FFD36B` 45%（0.2／0.3／0.5）、20 顆光點、彈 6 pt／0.18 秒、小吉跳 16 pt／0.6 秒、泡泡 `bark3` 1.2 秒。
  - 第 4 段以上：棋盤外框暖光（淡入 0.4、連鎖還沒停就一直亮、整步結束淡出 0.6；可見線索＝暖褐描邊）＋每一波格子光用第 3 段的金光＋24 片淡粉花瓣從上緣落下 1.5 秒（只在進入 4 段時放一次）＋彈 6 pt／0.18 秒＋小吉轉一圈 0.8 秒＋開心臉＋泡泡 `bark4` 1.5 秒。第 5 段以上不再加特效（外框留著、每波金光、小吉不重做、不換泡泡）。
  - 光點用深褐外框小圓點、花瓣用玫瑰褐 `#A85A6A` 描邊；不用星星、不用彩帶、不顯示數字或 Combo；不震動、不閃白、不閃紅；同時粒子最多 40 顆（`cascadeFx.caps`）。
  - 汪汪泡泡：白底深褐框、48 pt 粗體，放在小吉頭上方（左欄 x＝240、底 y＝752，不擋目標卡與兩條狀態）。一步只演一個小吉動作，段數升高直接換、不排隊。
- **不擋操作**：特效只畫在 `V.fx`（pointer-events:none）與盤面 canvas，不設 `R.locked`、不 await。連鎖停住就能交換，淡出中的光、泡泡、花瓣都吃不到點擊。
- **減少動態效果**（`wf24d`）：跟系統 `prefers-reduced-motion` 走，或網址 `?reduce=1`（`?reduce=0` 強制關）。沒有光點、花瓣、方塊彈跳；光改 0.2 秒淡入、0.2 秒淡出；4 段以上只留較淡的外框描邊；小吉不跳不轉，只換開心臉；泡泡照常。
- **連鎖獎勵（`cascadeBonus`，2026-12-08 定案：方案 A，L20 起）**：連 3 段＝心情 +20（＝1 格，狀態條 5 格）；連 4 段以上＝心情 +20＋本關獎勵零食 +1，每關最多 2 份（`bagItemsPerLevelCap`）；一步只看最高段、只給一次；**不給金幣**。一步結束時 `casc.settled(最高段)` 取 `tiers` 中 `minDepth ≤ 段數` 的最後一項；補心情不超過上限、滿了不補、不乘成長倍率；零食加進本關過關獎勵（`R.casc.bag`；累了停下或回家就不給）。數值全讀 `tuning.cascadeBonus`。
- **方案開關**：網址 `?cascade=A|B|C`（預設 A）或 `DEV.cascPlan(...)`。正式版只用 A；**B、C 只是開發用開關**。C＝`enabled=false`＋拿掉 L20 的 `newThing` 與 `unlock.boardElements` 的 `cascadeBonus`。B＝每個 tier 的 `refill.mood` 改成補「比較低的那條」（工程自己的解讀，企劃 v0.7.13 說 B 不再討論）。
- **三項畫面／文案已打開（2026-12-08 定案）**：愛心飛心情列＋零食飛小吉腳邊、L20 提醒 B20「連著消掉，小吉更開心」、獎勵頁 `reward.cascadeSnack` 那句。`config.js` 的 `cascadeUi: { fly:true, b20:true, line:true }`（可用 `?cascadeui=` 或 `DEV.cascUi({...})` 關）。已依 wf24e 對齊（見上一段）。
- **v0.7.13 特效數值改讀 `tuning.cascadeFx.values`**：光（顏色、不透明度、暖褐描邊、淡入／停／淡出秒數）、光點與花瓣（數量、秒數、`oncePerMove`）、方塊彈跳（pt、秒數）、小吉動作（`action`、`hopPt`、秒數、`happyFace`）、汪汪泡泡（`bark.key`、`durationSec`）、外框光（`#FFE28C`、0.55、描邊、淡入 0.4、停到整步結束、淡出 0.6）、獎勵飛行（愛心 3 顆 0.6 秒；零食飛 0.8 秒停 0.5 秒）、上限（粒子 40、彈跳 6 pt）、減少動態（格子光淡入 0.2／停 0／淡出 0.2；外框只畫描邊，v0.7.14 起不透明 1.0、淡入淡出各 0.2）。數字欄位與文字說明不一致時以數字為準。程式裡只剩造型用的尺寸（光點／花瓣大小、描邊粗細、泡泡位置、泡泡淡入淡出 0.12–0.2 秒、開心臉 1.2 秒）。`DEV.cascFxValues()` 可看讀到的數值與實際套用的動畫參數。
- **兩個不動的值**：`cascade.refillNoMatchChance` 維持 0.8；`refillNoMatchChanceInChain` 為 null 時不啟用（程式只在它非 null 時，第 2 段起的補子才改用它）。
- **開發用**：`DEV.casc()`、`DEV.cascPlan(p)`、`DEV.cascUi(o)`、`DEV.reduce(true|false|null)`、`DEV.cascSettle(depth)`、`DEV.cascFxState()`、`DEV.findChain(depth, tries)`（機器人模式亂數找「一步最高 depth 段」的盤面）、`DEV.setBoard({layout, spawnSeed, reset:true})`（固定補子亂數，同盤面同種子重現同一串連鎖）。
- **衣服卡點按（UIUX v0.9.4 §10.3）**：按下以卡片中心為錨縮到 **96%**、底色略深 `#F0E4B8`，放開還原；回饋本身不換衣服。**放開才換**，且手指要還在按下的**同一張卡**（外加 12 pt 寬容）；按住時小幅移動不取消；從別張卡滑進來放開、在卡外放開都不算。
- **果醬提醒的手指與圈**：照 `uiux/wf23d_jam_tap_remind.svg` 畫（兩圈 r34／r56 深藍圈＋手指，指尖在格子中心），約 1.2 秒再淡出。
- **維持現狀**：頁碼中心 y＝774；院子小吉 0.9 倍（270 高）。**衣櫃箭頭 y 已改成 730**（對齊 handoff §10.3，中心 774），測試跟著更新。小吉的搖晃（尾巴）與翻轉（轉圈）、wf24d 減少動態的 55% 外框描邊不加外暈：UIUX 同意，維持現狀。
- **截圖（`screenshots-review/`）**：`90_wf24a_casc2`、`91_wf24b_casc3`、`92_wf24c_casc4`、`93_wf24d_reduce_motion`、`94_wardrobe_card_pressed_wf19f`、`95_L20_B20_tutorial`（L20 提示）、`96_L20_bonus_fly`（愛心／零食飛入）、`97_L20_reward_cascade_snack`（獎勵頁文案）、`74_L23_jam_tap_remind`。
- **機器人**：`bot_sim.js` 每關加連鎖統計；`node tools/bot_report_v0712.js` 產 `/workspace/match3-game/BOT_SIM_v0.7.12.md`，與 `design/sim/exp_v0712/res_A20_all.json` 對照。

## UIUX v0.9.3＋企劃 v0.7.11（2026-12-07，疊在下面 v0.7.10 之上）
- **衣櫃翻頁**（wf19f／g，`showRoom`）：衣服**超過 4 件**才出現箭頭與頁碼，每頁 4 件，取得順序（過關 6 件在前、小店 4 件在後）。左箭頭 948,728,100×88、右箭頭 1224,728,100×88（`room-prev`／`room-next`，白底粗框深褐箭頭）、頁碼「n／m」1136,790（40 pt 粗體）。**第一頁不畫左箭頭、最後一頁不畫右箭頭**（不灰、不畫禁用箭頭；不再繞圈）；不靠滑動；不寫「上一頁／下一頁」。翻頁時卡 190×250、y＝210／468（4 件以內仍 190×276、y＝226／512）。最後一頁未滿 4 件只畫剩下的卡。穿著中的那件在別頁：這一頁沒有「穿著中」，身上仍戴著。
- **衣服卡的點法**（v0.7.12 已改成寬容版，見上）：同一張卡按下再放開才換；從別張卡滑進來放開不算。
- **空衣櫃**（wf19e／h）：`catalog.stage＝wardrobe` 持有 0 件 → 小標「衣櫃」常駐＋空衣架（1076,340,120）＋`room.wardrobeEmpty`「以後會有衣服喔」（1136,520，36 pt 粗體置中），不畫空卡；拿到第一件（L21 紅色小領巾）後不再出現。
- **院子裡的小吉**（wf19c）：切到院子時同一隻小吉站前景草地（比客廳往下 150＝xiaoji_worn(380,990)），穿著狀態與客廳相同；院子 9 點改為列起點 y＝232／382／532、圖示 120、名牌在圖下 126（不擋名牌）。同一時間畫面上只有一隻（`data-name=room-pet`）。
- **截圖（`screenshots-review/`，v0.9.3）**：`70` L30 後的家、`71` L14 落葉、`72` L17 線消、`73` L23 果醬、`74_L23_jam_tap_remind` 按果醬提醒、`75` 條變長、`76` U06b 便當第 6 格、`77` L30 過關回家 U30a、`80` 沒有院子標籤的房間、`81` 穿衣、`82` wf19d 院子教學、`83` wf19c 院子、`84` wf19b 客廳＋標籤、`85` wf19e 空衣櫃（無院子）、`86` wf19h 空衣櫃（有院子）、`87` wf19f 衣櫃第 1 頁、`88` wf19g 衣櫃最後一頁、`89` wf19c 院子 9 樣＋同一隻小吉。過期的圖在 `/workspace/match3-game/screenshots-stale-v076/`。
- **與線框不一致**：①頁碼線框寫 1136,790（文字基線），我們以中心 774 畫，才不壓到面板下緣；②院子小吉縮到 0.9 倍（270 高）才整隻放得進 1024 舞台；③果醬按下提醒線框畫手指與圈，原型沒畫手指；④盤面方塊用線稿皮膚，不是線框的彩色圖；⑤衣服卡「同卡按下放開」才算點，是工程補強；⑥沒線框的客廳擺設用備用固定點。
- 沒有院子物品：兩個場地標籤整排不畫（v0.9.2 已是這樣，維持）。
- 資料：`tuning_v0.7.json` v0.7.11 重建 data 無差異；`gen_art_v09.py` 重產 32 張線稿（含 6 件過關衣占位）。
- 測試：`ONLY=V` 新增衣櫃空、4 件不翻頁、10 件 3 頁、左右箭頭端頁消失、滑動不翻頁不換衣、院子同一隻小吉。

## v0.7.10＋UIUX v0.9.2（2026-12-07，疊在下面 v0.7.8／v0.7.9 之上）
- **果醬格**：按到或拖到（或從果醬格拖出）→ 該格 ±6 pt、0.3 秒、兩個來回；字幕改播 `tutorial.B23tap`（提醒型 8 秒、沒有按鈕），**不再重播 B23**（開局仍播 B23 資訊型一次）；字幕還在時再按只晃、不重新計時，淡出後再按再播。不扣步數、不扣體力心情。提示鈕與閒置提示本來就只從 `findMoves(grid, jam)` 選，不會選到果醬格。線框 wf23d_jam_tap_remind。
- **L30 後第一次進小店**：判斷改成 `tutorialsSeen` 沒有 `U30b` → 停在「小吉的小物」並播 U30b；有了之後預設「出門用品」（不再用 `shopDecorFirst`，沒有新存檔欄位）。
- **wf09c**：L30 後首頁只有主鈕 `visitShop`，次要鈕＝房間、回想剛才的故事、設定（沒有小店次要鈕）。
- **S10 房間改版**（wf19b／c／d／e）：左上「客廳」「院子」兩個 220×88、40 pt 標籤（`room.living`／`room.yard`；選中＝淺黃底＋7 pt 框＋藍底線，沒選中白底、不灰、可點；預設先進客廳）；**有院子物品（`catalog.<id>.stage=yard`）才畫整排標籤**，沒有就不畫、也不畫院子（wf19e）；院子＝草地＋9 個固定點（小木門、小花圃、竹編躺椅、曬衣架、石頭小路、小狗屋、圓形小水池、桂花樹、院子小風車，沒拿到的點不畫），右邊「衣櫃」（`room.wardrobe`）常駐；穿著中的卡＝勾號＋`room.wearing`＋9 pt 藍框＋淺黃底；沒有衣服時只畫空衣架。**第一次進房間且有院子物品且沒看過 `yardOpen`**：暗幕只留「院子」、手指指它、字幕 `tutorial.yardOpen`，點「院子」才算看過（只點回家離開，下次再出現）。院子與衣架的線稿由 `tools/gen_art_v09.py` 從 uiux 的 ART 產出並寫進 `skins/lineart/manifest.js`。
- 衣服超過 4 件：v0.9.3 已改為端頁不畫該側箭頭（不循環）；院子物品用 uiux 線稿；沒有線框的客廳擺設（沙發、時鐘…）用備用固定點＋文字占位圖【假設】。
- `scan_hardcoded.py` 的字數檢查 `{item}` 改用 uiCopy 裡實際最長名稱（目前「窗邊小盆栽」5 字）。
- 測試：`ONLY=V node tools/play_test.js` 只跑 v0.7.8–v0.7.10 的新區段（盤面元素、條變長、教學排隊、小店、S10）。

## v0.7.8／v0.7.9＋UIUX v0.9.1（2026-12-07）
- **盤面新元素**（讀 `levels[].board.elements`，規則 `tuning.unlock.boardElementDefs`，對照企劃 `sim_v07.py`）：L14 起**落葉**（不擋交換，跟著原本的方塊走、被消掉就除掉）；L17 起**線消**（同色連成 ≥4 → 整排／整列都消，不生成特殊方塊，多算 1 組 clearGroups；`R.lineClears` 計次）；L23 起**果醬**（1 層、固定在格子上、擋交換；自己被消掉或旁邊被消掉一次就擦掉）。`engine.js`：`findMoves`／`shuffle` 避開果醬、新增 `lineSweep`／`wipeJam`／`moveLeaf`；`game.js`：`setupElements`、`trySwap` 連消迴圈、`snapshot` 帶落葉與果醬。按到果醬格＝那格晃一下、重播 B23、不扣步；提示鈕與閒置提示不建議碰果醬的換法。B14／B17／B23 字條照 wf23a–e。
- **L30 之後的家**（wf09c）：唯一的綠鈕是 `home.visitShop`（`visit-shop`），`home.allPlayed` 只是狀態字；沒有「玩第 31 關」、「從第 1 關重玩」。第一次進小店直接停在「小吉的小物」分頁（用 `tutorialsSeen` 的 `shopDecorFirst` 記，不加存檔欄位）。
- **條變長／便當第 6 格**（wf19a／wf03d）：便當＝總共 6 格（格寬 58、格距 64、第 6 格藍框）；睡墊、鈴鐺球、鈴鐺項圈＝仍 5 格，條長＝382＋1.2×上限加成、格距 8、左緣不動，1.2 秒拉過頭再彈回，舊右緣虛線＋藍框留到字幕結束。
- **教學排隊**（`unlock.tutorialQueue`，§14D.5）：過關後 劇情 → 獎勵頁 → 感情升級 → 回家 → 家裡的教學；同一畫面優先序＝開放教學 > 腳本下一句 > giftCaption > practiceRemind > 其他。S2 有開放教學時，giftCaption／練習提醒讓位到進關後第一個字幕位置（`giftNotes.start`）；家裡有教學時，送禮字幕留到下一次回家。
- **S10 小吉的房間**：見上方 v0.7.10。存檔多一個最小欄位 `wearing`（穿著中的衣服 id 或 null；舊存檔當 null）【假設】。
- 「知道了」鈕 224×92；小店兩邊箭頭都畫（wf15d），到頭**循環**【假設】。
- **字數檢查**：`python3 tools/scan_hardcoded.py game.js` 最後會照 `copyRules`（空白不算、標點要算、`{n}` 用 `placeholderMax.byKey`；目標 ≤12、上限 ≤15）掃 uiCopy，超過 15 字回傳失敗。

## v0.7.7 逐步開放＋UIUX v0.9（2026-12-07）
**一律讀 `tuning.unlock.features[]`，程式裡不寫關卡號。** 目前資料：L6 便當、L9 小水壺、L12 小店開門（只能領）、L15 開放購買、L18 開心球、L21 平安鈴、L24 軟軟睡墊、L27 吱吱玩具、L30 小吉的小物。
- **何時開放**：`unlockAt`＝`introFrame`（關前劇情播到 `levels[].newThing.storyGiftFrame` 那一格）或 `levelClear`（關後／章末劇情的那一格）。**劇情被跳過照樣開放、照樣送**：S2 上方提醒字條（wf02d `tutorial.giftCaption`「送你一份○○」）；長久好物則回家時顯示。
- **送禮**：每樣只送一次（`featureGiftsGiven`），算進背包每種 9 份上限；**滿了就延後**（`pendingGifts`），之後任一關、有空位的 S2 補送，不重教。送禮窗（wf17）與 firstShopGift 整套已刪。
- **長久好物**（睡墊、吱吱玩具、紅燈籠…）只從劇情來，寫進 `owned`（或 furniture／outfits），**小店不賣**。
- **練習補送**：L15 開放購買前，若某出門用品 0 份且這關會教它，S2 補 1 份（`practiceTopUps` 每關記一次），並提醒一次（`tutorialsSeen` 的 `practiceRemind:<關>`）。
- **未開放的東西完全不顯示**（首頁沒有小店入口、S2 沒有「帶什麼出門？」、S2b 只列已開放且有庫存的）。
- **小店兩階段**：L12–14 只能領（wf15a：沒有價錢、沒有買下鈕、只顯示持有數），首頁入口在 L12 過關後出現（wf09b，U12a 手指 1270,524）；L15 起可買（wf15b U15a → wf15 → 確認窗 wf16／wf16b，第一次 U15c 窗外字條）。只有一個分頁時不畫分頁列。
- **小吉的小物（L30 起）**：小店第二分頁（wf15d／wf15e，8 張卡、價錢由低到高），只是擺設／衣服（不加數值）；家具進 `furniture`、衣服進 `outfits`。**買過的卡拿掉價錢與買下鈕，改顯示勾＋`shop.decorOwned`、米白底虛線框**（不是灰按鈕）。確認窗只有「先不要」＋「買下（金幣）」。
- **金幣**：讀 `currency.coins.earn.firstClear[]`（L1–14＝3＋1×關序、L15 起＝35＋1×關序；L30 首通 65），重玩 10、每天第一次摸頭 3、感情升等 20。
- **教學 U06a–U30b、B11／B26**：讀 `uiCopy.tutorial` 與 unlock 的 `tutorial`；出現時機用 `tutorial.when` 的字比對（`config.js` 的 `C.unlockTips.phaseRules`，工程假設）。看過寫進 `tutorialsSeen`。B11（L11 7×7 盤，格 118、外框 476,25,854×854）與 B26（L26 第 5 色起司，wf22c 楔形三孔）是資訊型字條＋藍框，不加暗幕。
- **U24b**：L24 過關回家 → 進「小吉的房間」（wf19），睡墊已擺好、小吉睡在上面，按「知道了」回家。
- **L30 之後**：見上方 v0.7.8（主鈕＝`home.visitShop`）。
- **存檔新欄位**：`unlockedFeatures`、`featureGiftsGiven`、`tutorialsSeen`、`pendingGifts`、`practiceTopUps`。**舊存檔遷移**：已過的關卡所開放的功能直接算已開放、算已送、教學算看過，**不補送**；舊 `firstShopGift*`、`seenPreHint` 刪除。
- **線稿圖**：`tools/gen_art_v09.py` 從 `uiux/tools/gen.py` 文字解析 ART（不 import，避免改到 uiux 的 SVG），產 `skins/lineart/art_*.svg`（8 小物、6 房間圖示、便當），並把 art 對照表補進 manifest（v0.7.15 起不再產起司方塊）。

### 與 UIUX v0.9／v0.9.1 線框的差異（工程列出）
- B17（wf23b）線框畫的是盤面上真的有一排四連；產生的盤面沒有現成連線，所以只在中間一列畫示範帶＋弧形箭頭，不改盤面。
- S10 房間：衣服在小吉身上用簡單疊圖（帽子在頭上、其他在胸前），線框 wf19b 只有帽子。
- 沒有線框的擺設（沙發、盆栽…）用備用擺放點與文字占位圖。
- 條變長到 B=30 時，條會比體力卡右緣多出幾 pt。
- 「去小店看看」主鈕圖示是金幣，線框是小店屋頂圖。
- S2 字條、S2b 字條是畫在 S2 彈窗裡，位置換算後和線框差約 6 px（彈窗邊框粗細）。
- 劇情人物用造型包圖片，比例與線框向量人物略不同。
- wf19 的「小地毯」標籤只在已擁有小地毯時顯示。
- **五色方塊（v0.7.15，吉吉的東西）**：唯一來源是 `design/tuning_v0.7.json` 的 `tiles.list`（ch／tile／kind／badge／name／art）。`config.js` 的 `tiles` 留空，`game.js` 開頭依 `tuning.tiles.list` 填入，缺欄位或沒有對應圖就報錯。
  B 揪揪球（toy、啾）、Y 骨頭布偶（toy、骨）、R 小饅頭（snack、饅）、O 小浴巾（comfort、巾）、G 飼料（feed、葉）。圖是 `art/tiles/final/` 的 240×240 PNG，由 `tools/gen_skin_lineart.py` 複製成 `skins/lineart/tile_<id>.png` 並寫進 manifest（改圖或 tuning 後重跑 gen_skin_lineart.py、gen_art_v09.py、build_data.js）。
  comfort（小浴巾）：消 1 個心情 +1、不補體力、不進 `R.conv`（不換獎勵）、不算零食／飼料／玩具目標。
  UIUX v0.9.6：角標固定大小（`config.js` 的 `tileBadge`：圓 r22、字 26 pt 粗體、外環 3 pt、圓心離格子右下角 25 pt），不跟方塊縮 0.84；L14 楓葉蓋子用 `art/tiles/final/overlay_maple_leaf.png`（不透明度上限讀 `tuning.tiles.assets`），圖層順序：方塊 → 楓葉 → 角標；物品圖示（獎勵頁、補給彈窗、連鎖零食）用 `art/tiles/final/items/*.png`。目標卡小圖 52／60 pt 沿用方塊圖（不畫角標）。
  tuning v0.7.17 的連續條還沒做：條仍是 5 格；`vital.cellsOf5`／`vital.lastCellLine` 改讀 `vital.deprecated.cellsOf5`／`vital.lastLine`（只為了接上新 tuning，畫面不變）。
  `config.js` 不再手寫方塊；L14 起的落葉維持原樣。

## v0.7.2 新系統（金幣、背包、關前道具、小店）
流程與線框以 uiux 最新版為準（v0.6 作廢）；數值與文字以 `design/tuning_v0.7.json`（資料檔 v0.7.3；v0.7.4 只改行為、不加 key）為準。
- **兩條狀態條**：心情（愛心）在上、體力（閃電）在下。一格＝上限／5（上限含成長與道具）。衰減不取整（算到 0.1）。L3–5 有保底 floor 10，不會停。V05 在 L5 體力**第一次降到 3 格以下**才觸發（動作型，按「點心」才換下一句；接 V05b「知道了」、V05c 提醒型 8 秒淡出）；L6 起沒有教學彈窗。
- **新方塊防連鎖**：補進的方塊有 0.8 機率改色（`cascade.refillNoMatchChance`，`engine.js` 的 `dampenSpawns`）。
- **金幣**：數值見上方 v0.7.7（firstClear[]）；停關不給。**感情升級與摸頭得金幣不彈任何提示**；只有過關頁（S5）顯示「金幣 +N」，其餘只在小店頂端常駐「有 N 金幣」牌（小吉的家沒有金幣牌）。
- **背包（庫存制）**：小店「出門用品」買下 → 進背包（存檔 `inventory`，itemId→持有數，每種上限 `shop.inventory.maxPerKind`＝9。**買到第 9 份**只播「這個已經滿了」（提醒型，停留 `remindCaptionSec`），不播「買好了！」；之後該道具的「買下」鈕**移除**（不是灰掉），原位置固定顯示「這個已經滿了」，樣式同成長品停售卡）→ L6 起目標頁（S2）按「帶什麼出門？」進 **S2b 整頁**挑（最多 3 樣、可以不帶；只列背包有的；沒有價格）→ **按「好，開始」進關才各扣 1 份**（帶進關就算用掉，過關也一樣；停關後不退、「再帶小吉出門」不自動再帶，S2 顯示「再出門要重新選喔」）。`inventory` 是背包；`cabinet` 才是點心櫃（零食／飼料／玩具，要給小吉的）；`owned` 是小店成長品。背包空 → S2b 顯示「還沒有出門用品」＋「去小店逛逛」（只在空的時候）。圖示右下角有數量徽章，樣式讀 `tuning.ui.heldCountStyle`（short「×3」／long「有 3 個」；`?held=long` 可直接試）。
- **第一次送便當**：v0.7.7 起改由劇情送（見上方「逐步開放」），送禮窗已刪。
- **小吉的小店（v0.7.7：L12 只能領、L15 起可買；首頁「玩第 N 關」正下方）**：頂端右上常駐「有 N 金幣」＋「點心櫃有 N 個零食」；兩個分頁「出門用品」（9 樣）／「長久好物」（5 樣成長品），一頁 3 張卡，左右大箭頭換頁；沒有綠色主鈕，「買下」是麥黃色次要鈕。購買確認（S15）最上面是綠色「先不要」，點暗幕也是「先不要」；用零食付款的說明句常駐；金幣／零食不夠只出字幕，不灰鈕。**成長品滿了**（`growth.overCap`）：已擁有、或該品項所有效果都已達 cap，一律顯示「已經滿了」（`shop.growthFull`；v0.7.3 起 `shop.owned`／`capReached` 廢棄不讀）並**停售**（沒有買下鈕、不顯示價格）；兩種效果只滿一種仍可買。數值加成一律取 min(cap, Σ)；家具、衣服獎勵照給。
- **提醒型字幕共用 `timing.remindCaptionSec`（8 秒）**：進關「帶了○○／帶了 N 樣東西」、體力心情提醒、自動點心、洗牌、「這次的小水壺用完了」。`usedUp` 只用在小水壺（前 6 步免扣結束那一步）與平安鈴（撐過一次後）。
- **數值合併順序**：tuning 預設 → perLevel → 關卡 JSON → 永久成長（含感情等級、家具、已買商城品；各維度封頂）→ 關前道具 → difficultyMultiplier。
- **文案**：畫面文字一律讀 `tuning.uiCopy`（`U('a.b.c', {n,item})`）。v0.7.2 起獎勵頁、暫停／回家確認、感情升級、第 N 關、帶／不帶、劇情標籤、家具與動作名稱（`catalog.*`、`petAction.*`）都改讀 key。v0.7.3 再改讀 `labels.affection／affectionLv／youAreHere`、`settings.on／off`、`storySkip.button`、`collectible.*`（獎勵頁 `reward.itemCount` 的 {item}）。**v0.7.6** 把原先 `config.js` 的 `text.noKey` 17 句全部改讀 uiCopy（`home.greetLevel／greetAll／allPlayed／roomSoon／resume`、`storySkip.confirmTitle`、`labels.speakerNarrator`、`story.introTag／outroTag`、`vital.cellsOf5／refill／snackTitle／snackEmpty`、`reward.affection／thanks／later／allDone`），並刪掉 `text.noKey`。`home.allPlayed` 的 {n} 是本章最後一關（從關卡資料計算，不要寫死 10）。v0.7.7 起套用 `unlock`、載入 30 關（見上方）。用 `python3 design/sim/scan_copy_v07.py` 可檢查資料檔文案字數；`node tools/` 旁的 `python3 tools/scan_hardcoded.py game.js` 掃畫面寫死字。

## 回想剛才的故事／家中短選項／設定（UIUX v0.7）
- **回想剛才的故事**：過完第 3 關後，小吉的家右欄多一顆次要鈕。進去是一次一關的大卡片，左右 140×280 大箭頭換關（第一關沒有左箭頭、最後一關沒有右箭頭，不灰掉），卡上「出門前」「回來後」兩顆大鈕，點了用同一套過場重播。只列**已經看過**（含跳過過）的關；自願重看按「跳過」不再確認，也不改感情、不發獎勵。播完回到同一張卡。
- **D01**：第 2 關過關後，第一次進小吉的家就出現「汪！這是我們的家」（3 個選項）。
- **D10**：感情升到第 2 等後，按「真好」不會馬上出現；之後回到小吉的家才出現「我們越來越熟了」。一次跨好幾等也只出一次。
- 對話文字與加分都讀 `design/tuning_v0.7.json` 的 `uiCopy.dialogue`（透過 `data/tuning.js`）。選完先看小吉的反應，再按「好」回到小吉的家。一次進家只出一則；點暗幕不會關（沒有安全選項）；左上「回家」只是把這則先收起來，還沒答的會下次再問。
- **設定**：小吉的家「設定」鈕（過第 3 關後出現）。六項：音效、音樂、自動提示、色盲角標（寶石角落小字）、自動給點心、棋盤放左邊。前五項預設開，最後一項預設關。存在 localStorage（key `kichi-proto-v1` 的 `settings`）。暫停彈窗也有「音效」開／關。
  - 自動提示關：只關閒置提示，關卡左下「提示」鈕仍能叫出。
  - 自動給點心：L5 起（有點心的關）才有作用，進關時套用。
  - 棋盤放左邊：關卡畫面左右鏡像，下次進關生效。

## 前 10 關內容（企劃 levels_1-10_story_v0.7；L11–30 為骨架關，可玩）
| 關 | 名稱 | 目標 | 狀態條 | 備註 |
|---|---|---|---|---|
| L1 | 小吉來家了 | 消 14 次（洗香香） | 無 | T01 強制第一步 |
| L2 | 第一口零食 | 收 18 個零食 | 無 | T02 |
| L3 | 自己的小地毯 | 收 22 個骨頭布偶 | 心情（保底 10） | T03＋V03 |
| L4 | 滿滿的飯碗 | 收 22 個飼料 | 心情、體力（保底） | V04 |
| L5 | 第一次散步 | 走到公園（105） | 心情、體力（保底） | V05 點心補體力 |
| L6 | 一起玩接球 | 玩 5 回合 | 兩條 | 關前道具、商城開放 |
| L7 | 出門前先吃飽 | 零食 30＋飼料 30 | 兩條 | |
| L8 | 陪你開心（喘息關） | 心情到 100 | 兩條（心情從 20 起） | 不會停 |
| L9 | 去逛菜市場 | 走 150 | 兩條 | 路上撿 2 個零食 |
| L10 | 會握手了（章末） | 玩 8 回合 | 兩條 | 解鎖握手 |

L1–5 狀態條有保底，會掉但不會停（企劃規定）。

## 開發者網址參數
| 參數 | 用途 |
|---|---|
| `?level=N` | 直接進第 N 關（1–30），會播那一關的關前劇情（加 `&nostory=1` 就不播） |
| `?debug=1` | 顯示底部開發列：過關、扣數值、洗牌、跳關、好感 +10、重置存檔。也會在右上角顯示目前的難度倍率 |
| `?tired=1` | 試玩「小吉累了」：L1 起就會停下。拿掉保底、消耗 ×3、關掉自動點心。L1–2 原本沒有狀態條，會加上兩條試玩用的。`?tired=3` 表示從 L3 起才停 |
| `?difficulty=1.2` | 覆寫 tuning 的 difficultyMultiplier（只在 debug 顯示） |
| `?fast=2` | 動畫加速 2 倍（測試用） |
| `?reset=1` | 清空存檔 |
| `?nostory=1` | 不播劇情 |
| `?held=long` | 背包數量徽章改成「有 N 個」（預設讀 `tuning.ui.heldCountStyle`＝short「×N」） |
| `?skin=lineart` | 換造型包 |

自動測試與手動除錯可用 `window.DEV`（例如 `DEV.progress({upTo:3, affection:30, dialogSeen:['D01'], settings:{mirror:true}})` 直接設進度、`DEV.home()` 回家、`DEV.showLevelUp(1,3)` 看升級畫面）。v0.7.7：`DEV.progress({upTo, coins, owned, inventory:{bento:3}, cabinet:{snack:5}, unlockedFeatures, tutorialsSeen, autoFeatures:false})`（`upTo>0` 預設自動把那些關的功能算開放、教學算看過；`autoFeatures:false` 可關掉）、`DEV.shop()`、`DEV.features()`、`DEV.unlockedPreItems()`、`DEV.reload()`、`DEV.noFreeMoves()`、`DEV.growth()`、`DEV.setAutoSnack(false)`、`DEV.drain('mood'|'stamina')`（只扣那一條，並讓它不被消除補回）、`DEV.state()` 含 `vitalMax／items／coins／owned／inventory／cabinet／furniture／outfits／unlockedFeatures／featureGiftsGiven／tutorialsSeen／pendingGifts／practiceTopUps`；機器人用 `DEV.botReset／botLevel／botState／botPat`（`tools/bot_sim.js` 呼叫，不播動畫）。

CONFIG 也可以設 `dev.forceStopFromLevel`（等同 `?tired=N`）。

## 檔案與資料
| 檔案 | 內容 |
|---|---|
| `index.html` | 頁面、CSS、載入順序 |
| `config.js` | **只放畫面設定**：版面座標、顏色、動畫秒數、字幕文字、劇情字級、開發參數 |
| `data/*.js` | 企劃 JSON 轉成的 JS（**不要手改**） |
| `tuning_merge.js` | 數值合併函式（可移植到 Swift） |
| `engine.js` | 三消純邏輯：找配對、找可換步、生盤、洗牌、落下（可移植到 Swift） |
| `game.js` | 畫面、流程、教學、存檔 |
| `skins/lineart/` | 線稿造型包 |
| `tools/` | 產資料、測試、截圖工具 |
| `screenshots-review/` | 自動測試截圖與 `test_log.txt` |

### 企劃數值 → data/*.js（改了 design/ 的 JSON 要重跑）
```
node prototype/tools/build_data.js            # 在 /workspace/match3-game 執行
# 讀 design/ 的關卡（L1–10＋L11–30 骨架）、tuning_v0.7.json（0.7.7）、tired_cutscenes_v0.7.json
LEVELS=design/levels_1-5_story_v0.7.json node prototype/tools/build_data.js   # 換關卡檔
```
會產出 `data/levels.js`、`tuning.js`、`affection.js`、`tired.js`（用 `<script>` 載入，避免 file:// 的 CORS 限制）。

### 數值合併（tuning_merge.js）
順序是 tuning 預設值 → tuning.perLevel → 關卡自己的覆寫 → 永久成長（封頂）→ 關前道具 → difficultyMultiplier（公式照 `difficultyMultiplierInfo.formula`：消耗 ×M、補充 ÷M、生成偏好 1+(b−1)/M、保底不受倍率影響）。另有 `resolveGrowth／resolveItems／resolveEconomy／clearCoins`。
自我測試：`node prototype/tools/test_merge.js`（成長封頂、道具、金幣、倍率公式；全過印「全部通過」）。

### 劇情資料格式
寫在關卡 JSON 的 `storyIntro`／`storyOutro`：
```json
{ "speaker": "player" | "pet" | "narrator", "text": "來，我的女兒。", "action": "搖尾巴", "face": "happy" }
```
`storySkip:false` 表示不能跳過。小吉在劇情裡只有動作和叫聲。`face` 沒填時，用 `config.js` 的 `story.actionFaces` 依動作關鍵字選表情。

## 換造型（skins）
1. 複製 `skins/lineart/` 成 `skins/<新名字>/`，換掉裡面的圖。SVG 或 PNG 都可以，檔名寫在 `manifest.js`。
2. `manifest.js` 把 `window.SKINS.lineart` 改成 `window.SKINS['<新名字>']`。
3. 用 `config.js` 的 `skin: '<新名字>'` 或 `?skin=<新名字>` 切換。

建議尺寸（PNG 用 2 倍）：
- 方塊：正方形，240×240
- 小吉：240×260 的比例
- 媽媽：200×300
- 點心：200×200
- 圖示：96×96
- 場景物件：依 manifest 註解

規則：單色粗線＋很淡的填色，每種方塊只看形狀也要分得出來，不用 emoji。

## 自動測試
```
cd prototype/tools && npm i     # 第一次（playwright-core）
node play_test.js               # 用系統 Chrome，在 1366×1024 下用滑鼠／觸控玩完 L1–L5，再測 wf12／wf13／設定、v0.7 系統
ONLY=E node play_test.js        # 建議分段（A、D、B、E［含 V］、C）各自背景跑再讀 log，全套一次跑要 15 分鐘以上；只跑某一段（A 主流程、B 停關過場、C 跳過、D wf12／wf13／設定、E v0.7.7＋UIUX v0.9：U1–U11 開放時機、跳過劇情、延後補送、L12 小店、L15 購買、L18、L24 房間、L30 小物、舊存檔遷移、未開放不顯示、練習補送、B11／B26、背包、金幣、停關）
```
結果寫在 `screenshots-review/test_log.txt`（分段跑時每段會覆蓋，目前檔案是 A／D／B／E／C 合併：226 ok、0 FAIL、console 0，2026-12-07 18:48）。

機器人實測（跑真的引擎與結算，不播動畫，和企劃模擬比對）：
```
node prototype/tools/bot_sim.js 300 6 base        # 每型態 300 局、6 個程序（30 關）；加 nodampen 看沒有防連鎖的對照
node prototype/tools/bot_sim.js 300 6 noline      # 線消關掉（下限）
node prototype/tools/bot_report_v078.js           # v0.7.8／v0.7.9：L1–30，和 design/sim/out_v075_* 比，加線消次數與線消關掉的欄位，產 /workspace/match3-game/BOT_SIM_v0.7.md
```
企劃端：`python3 design/sim/make_v07.py`、`design/sim/scan_copy_v07.py`（文案字數與禁用詞）。

## 目前限制
- 沒有聲音（音效／語音都沒做）。設定裡的「音效」「音樂」只會記住開關，沒有作用（設定頁底部有一行小字說明，`config.js` 的 `text.settingsProtoNote` 設成空字串就不顯示）。
- 「小吉的房間」S10 已做（wf19b），但沒有線框的擺設用占位圖；衣服只有簡單疊圖。
- 「棋盤放左邊」只在關卡畫面鏡像（左欄整個換到右邊，回家、暫停也跟著換邊）；其他畫面不鏡像。規格沒寫鏡像細節，這是工程假設。
- 回想卡上那一行提要，企劃檔沒有欄位，暫放在 `config.js` 的 `text.recallBlurb`（取自 story_L1-5 的「故事事件」）。
- 小店、購買確認改照 UIUX v0.9（wf15a–e、wf16／wf16b）；S2b 仍照 v0.8.1 wf14；工程假設：S2b 主鈕與「已選字幕」在 y 828–956 重疊，所以「帶了…」那行放在主鈕下方（y 964）；小店頂端金幣牌兩個分頁都帶「點心櫃有 N 個零食」；成長品鎖定字用 n＝關序−1（「第 5 關後開放」＝要過完 5 關）。
- 數量徽章位置依 §14B.7 貼在圖示右下，因版面不同略有調整（S14 卡 40,96；S2b 卡 40,88）。
- 家中短選項目前只有 D01、D10 有觸發規則；D02–D09 的觸發條件（過關、早晚、摸頭、給點心…）還沒做，D11 之後企劃沒寫內容。
- 摸小吉一天最多 3 次加感情，用裝置日期判斷，沒有防改時間。
- 感情升級只出一次畫面；一次跨兩個以上門檻時，標題顯示最後到達的那一等，解鎖物每等一列、最多兩列（超過兩等時列最後兩等，中間等的解鎖仍寫入存檔）。
- iCloud 同步沒做，只存 localStorage（key `kichi-proto-v1`）。
- 劇情背景只有家、街道、公園三種簡單線稿。
- v0.7.7：沒有「會買東西」的機器人型態（bot_sim 只比 noBuy）；第二章沒有載入；`tutorial.when` 以文字比對決定時機。
