# 小吉 心情／體力姿勢（poses）— README_poses

座標規則和 art/xiaoji_parts 一樣：1024×1024 透明 PNG，左上原點、y 往下（像素）。換成 SpriteKit 時 y 要翻轉（y_sk = 1024 − y）。
狗高約 800 px，畫在 1024 畫布上；顯示尺寸照 planner 的規格（關卡內 176 pt；家、過關頁可以放大）。站姿和坐姿的腳底都對齊 y≈899，可以直接換圖不會跳。
anchor 建議：腳底點 ÷ 1024 →（x/1024, 1 − y/1024）。

## 對應 planner continuous_bars_v0.7.17 §12

| 編號 | 檔案 | 說明 |
|---|---|---|
| A1 | pose_beg_stand.png（＋ layers/pose_beg_stand_body / _tail） | 照 §12：坐姿、兩前腳離地、抬頭。正面偏 3/4。 |
| A1 備選 | pose_beg_stand_hind.png（＋ layers） | 後腳站立、前腳舉高（第一版）。§12 要坐姿，所以只當備選。 |
| A2 | pose_carry_toy.png（全圖含玩具）＋ layers/pose_carry_toy_body / _tail ＋ props/pose_carry_toy_prop_plush.png | 小步走、嘴叼骨頭布偶（用 Y_jiji_toy_bone_heart 的設計）。玩具是獨立一層，畫在 body 上面。 |
| A2（側面 rig） | ../side/side_prop_toy_in_mouth.png | §12 指定「側面、玩具露在嘴前」：給現有 side rig 用的道具層，1024 畫布、對齊 side_head，掛在 head 節點下、畫在 side_head 和 side_mouth_* 上面。bbox 733,315 – 983,477。 |
| A3 | rub_sway/rub_sway_{m2,m1,0,p1,p2}.png（每張另有 _body / _tail） | 蹭小腿的左右擺動。以地面 y=900 為軸做水平斜切，背部頂端位移 −16／−8／0／+8／+16 px（約 ±6 pt），腳不動。建議播放 0→p1→p2→p1→0→m1→m2→m1，每格約 0.08–0.1 秒。rub_sway_strip_preview.png 是和媽媽腿一起看的預覽。 |
| A4 | ../../ui_hint_bubble/hint_bubble.png（64×78 pt @1x）、@2x、@3x、hint_bubble_master.png | 水彩圓泡泡＋往左下的小尾巴，外框 #5A3A26 系。內容圓：中心 (32, 32) pt，半徑 30.5 pt，可放圖示的內圈半徑約 28 pt（建議 items/ 圖示放 36–40 pt 置中）。尾巴尖在 (25, 75.5) pt，讓尾巴尖對準小吉頭頂。 |
| A5 | pair/mom_pat_head_preview.png、pair/mom_pat_head_flat.png、pair/mom_pat_head_hand_overlay.png | 用 mom_parts 現有分件拼的，沒有重畫（參數見下）。 |
| A6 | pose_turn_34front.png（＋ layers） | 小繞圈的中間畫：側面 → 3/4 前側 → 正面。和 pose_circle_back（背面）搭配，可以補 side → back → 3/4 → front 的轉身。 |

## UIUX 姿勢清單

| 檔案 | 用途 | bbox (x0,y0 – x1,y1) | 腳底／底部點 | 尾巴根部 pivot | 圖層 |
|---|---|---|---|---|---|
| pose_beg_stand.png | A1 要抱抱 | 283,80 – 741,899 | 514,899 | 613,807 | body + tail |
| pose_beg_stand_hind.png | A1 備選 | 276,40 – 748,899 | 622,899 | 637,654 | body + tail |
| pose_carry_toy.png | A2 叼玩具 | 123,100 – 899,899 | 661,899 | 235,566 | tail（最下）→ body → prop plush（最上） |
| pose_rub_legs.png | 蹭媽媽腿 | 66,100 – 957,898 | 555,898 | 848,589 | body + tail |
| pose_lie_droop.png | 心情低：趴著、耳朵下垂 | 87,553 – 936,899 | 410,899 | — | 單張（尾巴捲在身體旁，分層效果不好） |
| pose_circle_back.png | 繞圈背面 | 198,101 – 826,898 | 623,898 | 727,515 | body + tail |
| pose_turn_34front.png | A6 轉身中間畫 | 116,100 – 907,899 | 621,899 | 214,568 | body + tail |
| pose_sit_pant.png | 坐著喘氣（開心累） | 299,100 – 724,899 | 513,899 | 639,811 | body + tail（尾巴短，只能小角度擺） |
| pose_rest_eyes_closed.png | 趴著休息、閉眼 | 87,418 – 936,899 | 416,899 | — | 單張 |
| avatar_happy_static.png | 減少動態模式的開心頭像 | 175,50 – 848,989 | 正方形 1024，頭肩置中 | — | 單張 |
| pose_lie_headup.png | high_crit（體力很低、心情滿）：趴著、累但開心，抬頭警覺、耳朵直立、溫柔開心的眼神、舌頭伸出一點 | 88,219 – 935,899 | 196,899（前腳底） | 830,772 | tail（最下）→ body |

- 尾巴層：tail 放在 body 下面，繞「尾巴根部 pivot」旋轉。根部有一個補色圓，轉動時不會露縫。建議 ±12°，超過 ±15° 根部邊緣會看得到缺口。
- pose_lie_headup：layers/pose_lie_headup_body.png ＋ layers/pose_lie_headup_tail.png。尾巴平放在地上、往右後方伸出，可以繞根部 (830,772) 上下輕拍（thump），限制 ±12°。body 保留尾巴根部前段（到 x≈838），tail 從 x≈826 開始，重疊區讓轉動時不露縫。poses_meta.json 另外記了 tail_rotation_limit_deg 和 tail_bbox。
- poses_meta.json 有同樣的數據（機器可讀）。

## 現有 rig／姿勢的重用檢查

- 坐：rig 的 front_idle 就是坐姿（§12 也這樣寫），「安靜坐著」不用新畫。
- 趴著休息、閉眼：現有 pose_sleepy 是半睜的睏眼，不是閉眼。所以還是畫了 pose_rest_eyes_closed。如果 UIUX 覺得睏眼也行，可以不用它。
- 搖尾、小跑、跳、側面繞圈、走路：沿用現有 rig。

## 和媽媽搭配

- 蹭腿（pair/rub_legs_with_mom_preview.png）：小吉 pose_rub_legs 縮放 0.55，左上角放在媽媽 1024 畫布的 (535, 515)。在 1100 寬畫布上，臉頰貼在媽媽右小腿。
- A5 摸頭（pair/mom_pat_head_*）：
  - 媽媽頭：mom_head、mom_eyes_smile、mom_mouth_smile、mom_hair 一起以 (502,248) 為軸，畫面上順時針轉 6°（往小吉那邊歪），SpriteKit zRotation −6°。
  - 右上臂：mom_arm_R_upper 以肩 (636,318) 為軸，逆時針轉 22°（SpriteKit +22°）。
  - 右前臂＋手：mom_arm_R_fore + mom_hand_R_relaxed 以肘 (684,445) 為軸，合計轉 +18°（相對上臂 −4°），再跟著肘點移動。
  - 小吉：pose_beg_stand 縮放 0.55，左上角放在 (495, 517)，手剛好落在頭頂兩耳之間。
  - 圖層：媽媽（不含右前臂和手）→ 小吉 → mom_pat_head_hand_overlay.png（右前臂＋手）。這樣手是蓋在頭上的。
  - mom_pat_head_flat.png 是整個媽媽（含手）壓平的版本，需要單張時用。

## 標記自查（marking_spec）

- 白尾巴 1 條、整片褐色鞍、白胸白腳、大耳朵粉紅內側：每張都有對照。生成圖原本在背上或屁股有白色鋸齒小斑（rub_legs、carry_toy、turn_34front、circle_back、lie_droop、rest_eyes_closed），都已經用周圍的褐色補掉了。放大看還有 1–2 px 的淡點，遊戲尺寸看不出來。
- 額頭白線：每張都有，但長短不一樣。carry_toy 和 turn_34front 比較長（到兩眼之間），rub_legs 和 sit_pant 比較短，接近一個點。
- circle_back：背面看得到褐色耳背、白尾巴、整片鞍。

## pose_lie_headup 自查

- 白尾巴、整片褐色鞍（從肩後到臀部）、白頸白胸白前腳、大耳朵粉紅內側、額頭正中短白紋：都符合。原圖尾巴根部帶一點褐色，已改成白色（保留描邊和陰影）。
- 表情：眼睛睜開、柔和開心，舌頭伸出一點；「累」主要靠趴姿表達，臉上不太看得出累，這是刻意的，避免看起來可憐。
- 尾巴是平放在地上的細尾巴，上下擺幅小，±12° 在遊戲尺寸看得出輕拍，但不明顯。

## 已知問題

- carry_toy：原圖嘴部重畫過，玩具蓋住嘴和下巴。2026-12-16 修正：玩具改成斜放，粉紅色的一端現在是清楚的愛心，和 Y tile 一樣（props/pose_carry_toy_prop_plush.png 同步更新）；脖子左側的淡灰綠色已清掉，body 層和合成圖都是乾淨的白毛。
- beg_stand（坐姿）：狗相對媽媽比較大（0.55），和 rub_legs 一樣的比例。
- rub_sway 是程式做的斜切，不是逐格重畫，擺動幅度只適合 ±6 pt。
- A5 的右臂用現有分件轉出來，肩膀接縫在大角度時比較寬，看起來沒有問題，但不要再加大角度。
- 生成圖的筆觸粗細和 v3 原圖有一點差別（尤其 avatar 線條比較乾淨）。

## v0.9.8a P0 新增劇情姿勢與道具（AR-07、AR-08、AR-09、AR-16）

| AR 編號 | 檔案 | bbox (x0,y0 – x1,y1) | 腳底點 | 尾巴根部 pivot | 圖層／道具 |
|---|---|---|---|---|---|
| AR-07 | `pose_shiver.png` | 88,411 – 936,899 | 452,899 | — | 單張（依規格縮成一團不需分層） |
| AR-08 | `pose_shake_water.png` | 87,148 – 936,899 | 448,899 | 836,610（±12°） | `layers/pose_shake_water_tail.png` → `layers/pose_shake_water_body.png` → `props/pose_shake_water_drops.png`（512×512 淡藍無黑邊水珠，減少動態時隱藏） |
| AR-09 | `pose_head_down.png` | 87,458 – 936,899 | 366,899 | 852,578（±12°） | `layers/pose_head_down_tail.png` → `layers/pose_head_down_body.png`（未畫碗，可搭配 `art/room_items/room_water_bowl.png`） |
| AR-16 | `props/pose_carry_toy_prop_squeaky_ball.png`（512×512）＋`_1024.png`（1024×1024）＋`pose_carry_toy_squeaky_ball.png`（合成圖） | 球中心 (758,492)、直徑 215 px（1024 畫布） | 同 `pose_carry_toy` (661,899) | 同 `pose_carry_toy` (235,566) | **已確認可直接沿用方塊母檔 `B_jiji_squeaky_ball_master.png`**，畫在 `pose_carry_toy_body` 上面，雙眼完全露出、與棋盤方塊外形 100% 一致。 |
