/* 線稿皮膚（自動產生：tools/gen_skin_lineart.py）。換皮膚：複製此資料夾、換圖、改這份對照表，
 * 再把 config.js 的 CONFIG.skin 改成新資料夾名（或網址加 ?skin=資料夾名）。PNG 也可以。 */
window.SKINS = window.SKINS || {};
window.SKINS.lineart = {
  name: '線稿（佔位美術）',
  base: 'skins/lineart/',
  characters: {
    pet: { happy: 'pet_happy.svg', excited: 'pet_excited.svg', shy: 'pet_shy.svg', sleepy: 'pet_sleepy.svg', sleep: 'pet_sleep.svg', eat: 'pet_eat.svg' },
    player: { idle: 'player_idle.svg', cheer: 'player_cheer.svg' },
  },
  tiles: { mini_puffs: 'tile_mini_puffs.png', feed_leaf: 'tile_feed_leaf.png', bone_heart_plush: 'tile_bone_heart_plush.png', squeaky_ball: 'tile_squeaky_ball.png', towel: 'tile_towel.png' },   // v0.7.15 小吉的方塊（240×240 透明 PNG）
  items: { snack: 'item_snack.png', feed: 'item_feed.png', toy: 'item_toy.png' },   // v0.9.6 新圖（240×240；補給彈窗 110 pt、連鎖 72 pt）
  overlays: { mapleLeaf: 'overlay_maple_leaf.png' },   // L14 楓葉蓋子（疊在方塊上、角標下）
  furniture: { rug: 'furniture_rug.svg' },
  scene: { window: 'scene_window.svg', door: 'scene_door.svg', tree: 'scene_tree.svg', sun: 'scene_sun.svg', moon: 'scene_moon.svg', bed: 'scene_bed.svg' },
  icons: { home: 'icon_home.svg', pause: 'icon_pause.svg', bulb: 'icon_bulb.svg', heart: 'icon_heart.svg', heartEmpty: 'icon_heart_empty.svg',
           bolt: 'icon_bolt.svg', bowl: 'icon_bowl.svg', bag: 'icon_bag.svg', hand: 'icon_hand.svg', flag: 'icon_flag.svg' },
  shop: { coin: 'shop_coin.svg', bento: 'shop_bento@2x.png', water_bottle: 'shop_water_bottle@2x.png', energy_bone: 'shop_energy_bone_uiux.png', happy_ball: 'shop_happy_ball.svg', squeaky_toy: 'shop_squeaky_toy.svg', cool_towel: 'shop_cool_towel@2x.png', lucky_bell: 'shop_lucky_bell.svg', extra_pouch: 'shop_extra_pouch.svg', goal_lamp: 'shop_goal_lamp.svg', sleep_pad: 'shop_sleep_pad.svg', nutrition_bowl: 'shop_nutrition_bowl.svg', bell_ball: 'shop_bell_ball.svg', cushion: 'shop_cushion.svg', lucky_collar: 'shop_lucky_collar.svg' },
  shopPng: { bento: { 120: 'shop_bento.png', 240: 'shop_bento@2x.png', 360: 'shop_bento@3x.png' }, water_bottle: { 120: 'shop_water_bottle.png', 240: 'shop_water_bottle@2x.png', 360: 'shop_water_bottle@3x.png' }, cool_towel: { 120: 'shop_cool_towel.png', 240: 'shop_cool_towel@2x.png', 360: 'shop_cool_towel@3x.png' }, energy_bone: { 240: 'shop_energy_bone_uiux.png' } },   // v0.9.9：便當（AR-18）、小水壺（AR-19）、涼涼毛巾（AR-64，已自帶 #523523 外框）＝art/shop_items 的 @1x/@2x/@3x；能量骨維持 v0.9.8 uiux 版
  // UIUX v0.9 線稿（tools/gen_art_v09.py 從 uiux/tools/gen.py 的 ART 抽出）：小物 8 張（wf15e）、房間圖示 6 張（wf18）
  art: { bamboo_chair: 'art_bamboo_chair.svg', bell_ball: 'art_bell_ball.svg', bento: 'art_bento.svg', blue_socks: 'art_blue_socks.svg', bow_clip: 'art_bow_clip.svg', clothesline: 'art_clothesline.svg', cushion: 'art_cushion.svg', doghouse: 'art_doghouse.svg', flower_bed: 'art_flower_bed.svg', flower_curtain: 'art_flower_curtain.svg', garden_gate: 'art_garden_gate.svg', hanger: 'art_hanger.svg', knit_hat: 'art_knit_hat.svg', lucky_collar: 'art_lucky_collar.svg', nutrition_bowl: 'art_nutrition_bowl.svg', osmanthus: 'art_osmanthus.svg', pink_bib: 'art_pink_bib.svg', pinwheel: 'art_pinwheel.svg', raincoat: 'art_raincoat.svg', red_bandana: 'art_red_bandana.svg', red_lantern: 'art_red_lantern.svg', round_pond: 'art_round_pond.svg', round_table: 'art_round_table.svg', sleep_pad: 'art_sleep_pad.svg', stone_path: 'art_stone_path.svg', straw_hat: 'art_straw_hat.svg', striped_vest: 'art_striped_vest.svg', tang_jacket: 'art_tang_jacket.svg', twinkle_cape: 'art_twinkle_cape.svg', warm_lamp: 'art_warm_lamp.svg', water_bowl: 'art_water_bowl.svg', window_plant: 'art_window_plant.svg' },   // tools/gen_art_v09.py 自動寫入
  // 方塊底色（格子內極淡色，可省略）；顯示尺寸建議見 README
  assetVersion: 'tiles-v1',
  versionedAssets: ['tile_mini_puffs.png', 'tile_feed_leaf.png', 'tile_bone_heart_plush.png', 'tile_squeaky_ball.png', 'tile_towel.png', 'item_feed.png', 'item_toy.png'],
  tileCellTint: { mini_puffs: '#FFF7F4', feed_leaf: '#F3F8FC', bone_heart_plush: '#FFFCEF', squeaky_ball: '#F2F8EA', towel: '#F7F3FC' },
  // v0.7.17（美術 art/shop_items）：涼涼毛巾／能量骨改水彩 PNG；原型依顯示尺寸挑最接近 2 倍的那張（game.js shopSrc）
  // v0.9.10（handoff §18.4）：bgLiving 改指向 AR-68 客廳背景 v2；bgLivingV1 保留舊 AR-01。AR-69 桃粉狗窩、AR-70 木桌邊緣為常駐獨立層。
  // v0.9.9（UIUX §14P／handoff §17）：雪月交付的 P0 真圖＋AR-64，從 art/ 原檔複製到 skins/lineart/v099/（原型資料夾內，GitHub Pages 只打包 prototype/ 也不會 404）
  v099: { bgLiving: 'v099/bg_living_room_v2.webp', bgLivingV1: 'v099/bg_living_room.png', pinkDogHouse: 'v099/room_pink_dog_house.webp', tableEdge: 'v099/room_table_edge.webp', windowDay: 'v099/window_day.png', skyNight: 'v099/sky_night_window.png', moon: 'v099/sky_night_moon.png',
          skyDawn: 'v099/sky_dawn_f3a.png', skySunrise: 'v099/sky_sunrise_f3b.png', sun: 'v099/sky_sunrise_sun.png',
          rug: 'v099/room_rug.png', waterBowl: 'v099/room_water_bowl.png', windowPlant: 'v099/room_window_plant.png', toyBasket: 'v099/room_wood_toy_basket.png' },
  // 木耳核准的小吉正式逐格精靈表：單格 512×512，錨點 (256, 456)。原檔逐位元複製。
  // scaleK：正面待機高度對齊原本正面坐姿（800 px）；trot stridePx＝美術示範 148 px/s（340/512）換回原格。
  petSprites: {
    cell: 512, anchor: [256, 456], scaleK: 800 / 385,
    animations: {
      idle_front_calm: { src: 'xiaoji_sprites/xiaoji_idle_front_calm_sheet.webp', columns: 6, rows: 6, frames: 36, fps: 12, loop: true,
        bbox: [[136,71,361,456],[134,71,361,456],[132,71,360,456],[131,71,360,456],[130,70,360,456],[130,70,360,456],[130,70,359,456],[130,70,359,456],[130,69,359,456],[131,69,359,456],[133,68,359,456],[135,68,358,456],[137,68,358,456],[139,67,358,456],[140,67,358,456],[140,67,359,456],[139,67,359,456],[138,67,359,456],[136,67,359,456],[134,67,359,456],[132,67,360,456],[131,67,360,456],[130,67,360,456],[130,67,361,456],[130,68,361,456],[130,68,361,456],[130,68,361,456],[131,69,362,456],[133,69,362,456],[135,70,362,456],[137,70,362,456],[139,70,362,456],[140,71,362,456],[140,71,362,456],[139,71,361,456],[138,71,361,456]] },
      happy_hop: { src: 'xiaoji_sprites/xiaoji_happy_hop_sheet.webp', columns: 4, rows: 2, frames: 8, fps: 8, loop: true,
        bbox: [[150,156,373,457],[145,188,377,457],[171,87,370,425],[167,62,382,382],[145,155,379,408],[148,174,385,456],[146,177,377,457],[167,127,392,456]] },
      trot: { src: 'xiaoji_sprites/xiaoji_trot_sheet.webp', columns: 4, rows: 2, frames: 8, fps: 8, loop: true, stridePx: 148 * 512 / 340,
        bbox: [[60,161,375,457],[62,154,379,457],[77,141,381,453],[35,136,401,443],[43,147,393,457],[77,135,378,457],[44,137,375,453],[43,145,393,443]] },
      eat_treat: { src: 'xiaoji_sprites/xiaoji_eat_treat_sheet.webp', columns: 4, rows: 2, frames: 8, fps: 8, loop: false,
        bbox: [[86,154,446,457],[31,257,409,457],[23,253,397,457],[91,128,418,456],[89,116,415,457],[86,114,409,457],[92,111,405,456],[88,93,400,457]] },
      pet_happy: { src: 'xiaoji_sprites/xiaoji_pet_happy_sheet.webp', columns: 6, rows: 4, frames: 24, fps: 12, loop: true,
        bbox: [[150,68,371,456],[149,68,370,456],[149,68,369,456],[149,68,368,456],[149,68,368,456],[149,67,368,456],[149,67,369,456],[150,66,369,456],[150,65,371,456],[150,64,373,456],[151,63,373,456],[151,63,372,456],[152,62,371,456],[152,62,371,456],[152,62,372,456],[152,62,373,456],[152,62,373,456],[152,63,374,456],[152,63,374,456],[152,64,374,456],[151,65,374,456],[151,66,373,456],[150,67,373,456],[150,67,372,456]] },
      tired_rest: { src: 'xiaoji_sprites/xiaoji_tired_rest_sheet.webp', columns: 6, rows: 4, frames: 24, fps: 12, loop: true,
        bbox: [[44,235,468,456],[44,235,468,456],[44,235,468,456],[44,234,468,456],[44,234,468,456],[44,234,468,456],[43,234,468,456],[43,234,468,456],[43,234,468,456],[43,233,468,456],[43,233,468,456],[43,233,468,456],[44,233,468,456],[44,233,468,456],[44,233,468,456],[44,233,468,456],[44,233,468,456],[44,233,468,456],[44,233,468,456],[44,234,468,456],[44,234,468,456],[44,234,468,456],[44,234,468,456],[44,234,468,456]] },
    },
  },
};
