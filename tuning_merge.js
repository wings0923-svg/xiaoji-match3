/* =========================================================================
 * 關卡數值合併（純函式，無畫面依賴）→ 之後移植成 Swift 的 LevelResolver。
 * 依 tuning_v0.7.json 的 mergeRules.order：
 *   1. tuning 預設 → 2. tuning.perLevel[id] → 3. 關卡 JSON 實際寫出的欄位
 *   4. 永久成長 growth（體力／心情上限、消耗減免；各維度受 growth.caps 限制）
 *   5. 本次帶進關的關前道具 shop.preLevel（不受 caps 限制）
 *   6. difficultyMultiplier
 * 公式（tuning.difficultyMultiplierInfo.formula，v0.7）：
 *   decayAmount   : amount × boardSizeDecayScale × colorCountDecayScale × (1−成長減耗%) × (1−道具減耗%) × M ；不取整（算到 0.1 由執行期處理）；amount==0 → 0
 *   refillOnClear : max(1, round(value ÷ M)) × 道具回補倍率   itemUseHeal : max(1, round(value ÷ M))
 *   spawnBias     : 1 + (base − 1) ÷ M，再受 combinedCap 限制
 *   assist.decayMultiplier : 1 − (1 − base) ÷ M     assist.refillSpawnBoost : base ÷ M
 *   不受影響：起始值、上限、floor、warnAt、failAt、換算、好感度、提示秒數、小背包、目標數量…
 * 狀態條只有兩條（體力、心情）；舊資料裡的 satiety 一律忽略。
 * 輸出：已解析的關卡（欄位完整，執行期不必再查 tuning）。
 * ========================================================================= */
(function (root) {
  'use strict';
  const VITAL_KEYS = ['stamina', 'mood'];                  // 飽足（satiety）已取消
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const round = (x) => Math.round(x);
  const scaleDown = (v, M) => (v === 0 ? 0 : Math.max(1, round(v / M)));
  const GROWTH_KEYS = ['staminaMax', 'moodMax', 'staminaCostCutPct', 'moodCostCutPct'];

  // 永久成長：ownedIds＝存檔裡的家具／衣服／商城已買品項 id；affLevel＝目前感情等級
  function resolveGrowth(tuning, ownedIds, affLevel) {
    const g = tuning.growth, raw = {}, out = {};
    GROWTH_KEYS.forEach((k) => (raw[k] = 0));
    const seen = new Set();
    (ownedIds || []).forEach((id) => {
      if (seen.has(id)) return; seen.add(id);
      const s = g.sources[id]; if (!s) return;
      GROWTH_KEYS.forEach((k) => { if (s[k]) raw[k] += s[k]; });
    });
    for (let lv = 2; lv <= (affLevel || 1); lv++) {
      const e = g.affectionLevels[String(lv)] || {};
      GROWTH_KEYS.forEach((k) => { if (e[k]) raw[k] += e[k]; });
    }
    GROWTH_KEYS.forEach((k) => (out[k] = Math.min(g.caps[k], raw[k])));
    out.raw = raw;
    return out;
  }

  // 關前道具：加總成一份效果（數值加、倍率乘、reviveOnceTo 取大）
  function resolveItems(tuning, ids) {
    const eff = { staminaMaxThisLevel: 0, freeMoves: 0, staminaCostCutPctThisLevel: 0, moodCostCutPctThisLevel: 0,
      staminaRefillMultiplier: 1, moodRefillMultiplier: 1, reviveOnceTo: 0, carryBonus: 0, goalSpawnBias: 1 };
    ((ids) || []).forEach((id) => {
      const it = tuning.shop.preLevel.items[id]; if (!it) return;
      for (const k in it.effect) {
        const v = it.effect[k];
        if (/Multiplier$|^goalSpawnBias$/.test(k)) eff[k] *= v;
        else if (k === 'reviveOnceTo') eff[k] = Math.max(eff[k], v);
        else eff[k] += v;
      }
    });
    return eff;
  }

  function resolveLevel(level, tuning, opts) {
    opts = opts || {};
    const M = opts.difficultyMultiplier != null ? opts.difficultyMultiplier : (tuning.difficultyMultiplier != null ? tuning.difficultyMultiplier : 1);
    const per = (tuning.perLevel && tuning.perLevel[level.id]) || {};
    const tv = tuning.vitals;
    const gr = opts.growth || { staminaMax: 0, moodMax: 0, staminaCostCutPct: 0, moodCostCutPct: 0 };
    const ie = resolveItems(tuning, opts.items || []);
    const out = clone(level);
    const cols = level.board.cols, nColors = level.board.colors.length;
    const boardScale = (tv.boardSizeDecayScale && tv.boardSizeDecayScale[String(cols)]) || 1;
    const colorScale = (tv.colorCountDecayScale && tv.colorCountDecayScale[String(nColors)]) || 1;
    out.resolved = { difficultyMultiplier: M, boardScale, colorScale, tuningId: tuning.id, growth: gr, items: opts.items || [] };

    // ---- 提示秒數（hints.stage → tuning.hints.stages）
    const stageName = (level.hints && level.hints.stage) || per.hintsStage || 'mid';
    const st = tuning.hints.stages[stageName] || tuning.hints.stages.mid;
    out.hints = Object.assign({ stage: stageName, outlineSec: st.outlineSec, fingerSec: st.fingerSec }, level.hints || {});
    if (level.hints && level.hints.outlineSec == null) out.hints.outlineSec = st.outlineSec;
    if (level.hints && level.hints.fingerSec == null) out.hints.fingerSec = st.fingerSec;
    out.hints.priority = tuning.hints.priority;

    // ---- 重玩
    out.retry = Object.assign({ sameSeed: per.sameSeed != null ? per.sameSeed : false, keepRewards: tuning.retry.keepRewards }, level.retry || {});

    // ---- 兩條狀態（體力、心情）
    const lvItems = (level.vitals && level.vitals.items) || null;
    const present = (lvItems ? Object.keys(lvItems) : (per.vitalsPresent || [])).filter((k) => VITAL_KEYS.includes(k));
    if (present.length && !(level.vitals && level.vitals.enabled === false)) {
      const items = {};
      VITAL_KEYS.filter((k) => present.includes(k)).forEach((k) => {
        const li = (lvItems && lvItems[k]) || {};
        let decay;
        if (li.decay !== undefined) decay = li.decay;
        else if (per.decay && k in per.decay) decay = per.decay[k];
        else decay = tv.decayDefaults[k];
        decay = decay == null ? [] : (Array.isArray(decay) ? decay : [decay]);
        const cut = (1 - Math.min(tuning.growth.caps[k + 'CostCutPct'], gr[k + 'CostCutPct'] || 0) / 100) * (1 - (ie[k + 'CostCutPctThisLevel'] || 0) / 100);
        decay = decay.map((d) => {
          const base = d.amount;
          const amount = base === 0 ? 0 : base * boardScale * colorScale * cut * M;        // v0.7：不取整
          const r = { on: d.on || 'move', amount, baseAmount: base };
          if (d.every) r.every = d.every;
          return r;
        });
        const max = tv.max + (gr[k + 'Max'] || 0) + (ie[k + 'MaxThisLevel'] || 0);
        const perFloor = per.floor && typeof per.floor === 'object' ? per.floor[k] : undefined;
        const floor = li.floor !== undefined ? li.floor : perFloor;
        const perStart = per.start && per.start[k] != null ? per.start[k] : undefined;
        const it = {
          start: li.start != null ? li.start : (perStart != null ? perStart : max),         // 開局＝各自上限（L8 心情例外）
          max,
          growthMax: gr[k + 'Max'] || 0,                                                   // v0.7.8：永久上限加成點數 B（條長＝382＋1.2×B）
          cells: 5 + Math.floor(((ie[k + 'MaxThisLevel'] || 0) + 1e-9) / (tv.max / 5)),    // v0.7.8：便當 +20＝真的多一格（6 格）；永久 +5 不到一格，格數維持 5
          bonusMax: ie[k + 'MaxThisLevel'] || 0,                                           // v0.7.17：便當當關 +20＝條右端藍框尾段（b）
          warnAt: li.warnAt != null ? li.warnAt : tv.warnAt,
          failAt: li.failAt != null ? li.failAt : tv.failAt,
          decay,
        };
        if (floor != null) it.floor = floor;
        items[k] = it;
      });
      const refillSrc = (level.vitals && level.vitals.refill) || tv.refillOnClear;
      const refill = refillSrc.map((r) => {
        const eff = {};
        for (const k in r.effects) if (items[k]) eff[k] = scaleDown(r.effects[k], M) * (ie[k + 'RefillMultiplier'] || 1);   // 只作用在本關有的條
        return { on: r.on, filter: clone(r.filter), effects: eff };
      }).filter((r) => Object.keys(r.effects).length);
      out.vitals = {
        enabled: true, max: tv.max, failMode: tv.failMode, roles: clone(tv.roles),
        items, refill, timeDecay: null, lowHintBoost: tv.lowHintBoost,
      };
    } else {
      delete out.vitals;
    }

    // ---- 點心（小背包）＋ 大點心袋
    const sup = level.supplies !== undefined ? level.supplies : (per.useSupplies ? true : undefined);
    if (sup && out.vitals) {
      out.supplies = Object.assign(clone(tuning.supplies), sup === true ? {} : sup);
      const b = ie.carryBonus || 0;
      if (b) {
        out.supplies.maxCarry += b;
        for (const k in out.supplies.minStock) out.supplies.minStock[k] += b;
      }
    } else delete out.supplies;
    // 點心使用效果（itemUseHeal）
    out.itemUse = {};
    for (const k in tuning.items) {
      const eff = {};
      for (const v in tuning.items[k].use) eff[v] = scaleDown(tuning.items[k].use[v], M);
      out.itemUse[k] = eff;
    }

    // ---- 連續停下輔助
    const asg = level.assist !== undefined ? level.assist : (per.useAssist ? true : undefined);
    if (asg && out.vitals) {
      const base = asg === true ? clone(tuning.assist) : Object.assign(clone(tuning.assist), asg);
      base.tiers = base.tiers.map((t) => Object.assign({}, t, {
        decayMultiplier: 1 - (1 - t.decayMultiplier) / M,
        refillSpawnBoost: t.refillSpawnBoost / M,
      }));
      out.assist = base;
    } else delete out.assist;

    // ---- 生成偏好 spawnBias（＋尋寶燈）
    let bias = level.board.spawnBias;
    if (bias === undefined && per.spawnBias) bias = tuning.spawnBias.presets[per.spawnBias];
    out.board.spawnBias = (bias || []).map((b) => {
      const base = b.multiplier != null ? b.multiplier : tuning.spawnBias.defaultMultiplier;
      return { filter: clone(b.filter), multiplier: 1 + (base - 1) / M, baseMultiplier: base };
    });
    if (ie.goalSpawnBias !== 1) out.board.spawnBias.push({ filter: { goalTarget: true }, multiplier: ie.goalSpawnBias, baseMultiplier: ie.goalSpawnBias, fromItem: true });
    out.board.spawnBiasCap = tuning.spawnBias.combinedCap;

    // ---- 補子防連鎖
    out.cascade = clone(tuning.cascade);

    // ---- 關前道具的局內效果
    out.itemEffects = { freeMoves: ie.freeMoves, reviveOnceTo: ie.reviveOnceTo, carryBonus: ie.carryBonus };

    // ---- 獎勵：換算與停下規則
    out.rewards = Object.assign({}, clone(level.rewards) || {});
    out.rewards.conversion = Object.assign(clone(tuning.conversion), (level.rewards && level.rewards.conversion) || {});
    out.rewards.onTired = (level.rewards && level.rewards.onTired) || { mode: tuning.retry.onTiredMode };
    out.playRounds = clone(tuning.playRounds);
    return out;
  }

  // 全域經濟（好感度、摸頭、金幣）—— affection_unlocks 優先，tuning 其次
  function resolveEconomy(tuning, affection) {
    const a = affection && affection.affection;
    return {
      thresholds: a ? a.levels.map((l) => l.threshold) : [0].concat(tuning.affection.thresholds),
      levelUnlocks: a ? a.levels.map((l) => l.unlocks || []) : [],
      // 點數以 tuning 為準（affection_unlocks v0.6 canonicalPaths：items.*.affection、affection.pet）
      giveValue: { snack: tuning.items.snack.affection, feed: tuning.items.feed.affection, toy: tuning.items.toy.affection },
      pat: tuning.affection.pet.perPat,
      patPerDay: tuning.affection.pet.dailyMax,
      catalog: (affection && affection.catalog) || [],
      autoSnackDefault: tuning.supplies.autoUse.default,
      autoSnackBelow: tuning.supplies.autoUse.belowPct,
      coins: tuning.currency.coins,
    };
  }

  // 金幣（v0.7.7）：第一次過關＝所在區段 currency.coins.earn.firstClear[] 的 base + perOrder × order；
  // 重玩已過的關 replayClear；停關不給。舊欄位 firstClearBase／firstClearPerOrder 只在沒有 firstClear[] 時才用（舊資料相容）
  function clearCoins(tuning, order, firstTime) {
    const e = tuning.currency.coins.earn;
    if (!firstTime) return e.replayClear;
    const seg = (e.firstClear || []).find((r) => order >= r.fromLevel && order <= r.toLevel);
    if (seg) return seg.base + seg.perOrder * order;
    return (e.firstClearBase || 0) + (e.firstClearPerOrder || 0) * order;
  }

  const api = { resolveLevel, resolveEconomy, resolveGrowth, resolveItems, clearCoins, VITAL_KEYS };
  if (typeof module !== 'undefined') module.exports = api; else root.TuningMerge = api;
})(typeof window !== 'undefined' ? window : globalThis);
