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
  tiles: { bone_biscuit: 'tile_bone.svg', leaf_cracker: 'tile_leaf.svg', frisbee: 'tile_frisbee.svg', tennis_ball: 'tile_ball.svg', cheese: 'tile_cheese.svg' },
  items: { snack: 'item_snack.svg', feed: 'item_feed.svg', toy: 'item_toy.svg' },
  furniture: { rug: 'furniture_rug.svg' },
  scene: { window: 'scene_window.svg', door: 'scene_door.svg', tree: 'scene_tree.svg', sun: 'scene_sun.svg', moon: 'scene_moon.svg', bed: 'scene_bed.svg' },
  icons: { home: 'icon_home.svg', pause: 'icon_pause.svg', bulb: 'icon_bulb.svg', heart: 'icon_heart.svg', heartEmpty: 'icon_heart_empty.svg',
           bolt: 'icon_bolt.svg', bowl: 'icon_bowl.svg', bag: 'icon_bag.svg', hand: 'icon_hand.svg', flag: 'icon_flag.svg' },
  shop: { coin: 'shop_coin.svg', bento: 'shop_bento.svg', water_bottle: 'shop_water_bottle.svg', energy_bone: 'shop_energy_bone.svg', happy_ball: 'shop_happy_ball.svg', squeaky_toy: 'shop_squeaky_toy.svg', cool_towel: 'shop_cool_towel.svg', lucky_bell: 'shop_lucky_bell.svg', extra_pouch: 'shop_extra_pouch.svg', goal_lamp: 'shop_goal_lamp.svg', sleep_pad: 'shop_sleep_pad.svg', nutrition_bowl: 'shop_nutrition_bowl.svg', bell_ball: 'shop_bell_ball.svg', cushion: 'shop_cushion.svg', lucky_collar: 'shop_lucky_collar.svg' },
  // UIUX v0.9 線稿（tools/gen_art_v09.py 從 uiux/tools/gen.py 的 ART 抽出）：小物 8 張（wf15e）、房間圖示 6 張（wf18）
  art: { bamboo_chair: 'art_bamboo_chair.svg', bell_ball: 'art_bell_ball.svg', bento: 'art_bento.svg', blue_socks: 'art_blue_socks.svg', bow_clip: 'art_bow_clip.svg', clothesline: 'art_clothesline.svg', cushion: 'art_cushion.svg', doghouse: 'art_doghouse.svg', flower_bed: 'art_flower_bed.svg', flower_curtain: 'art_flower_curtain.svg', garden_gate: 'art_garden_gate.svg', hanger: 'art_hanger.svg', knit_hat: 'art_knit_hat.svg', lucky_collar: 'art_lucky_collar.svg', nutrition_bowl: 'art_nutrition_bowl.svg', osmanthus: 'art_osmanthus.svg', pink_bib: 'art_pink_bib.svg', pinwheel: 'art_pinwheel.svg', raincoat: 'art_raincoat.svg', red_bandana: 'art_red_bandana.svg', red_lantern: 'art_red_lantern.svg', round_pond: 'art_round_pond.svg', round_table: 'art_round_table.svg', sleep_pad: 'art_sleep_pad.svg', stone_path: 'art_stone_path.svg', straw_hat: 'art_straw_hat.svg', striped_vest: 'art_striped_vest.svg', tang_jacket: 'art_tang_jacket.svg', twinkle_cape: 'art_twinkle_cape.svg', warm_lamp: 'art_warm_lamp.svg', water_bowl: 'art_water_bowl.svg', window_plant: 'art_window_plant.svg' },   // tools/gen_art_v09.py 自動寫入
  // 方塊底色（格子內極淡色，可省略）；顯示尺寸建議見 README
  tileCellTint: { bone_biscuit: '#FFF7F4', leaf_cracker: '#F5FBF6', frisbee: '#FFFCEF', tennis_ball: '#F4F7FE', cheese: '#FFF6EC' },
};
