/* eslint-disable max-depth */

const INFINITY_UPGRADE_BITS = [
  "timeMult",
  "18Mult",
  "27Mult",
  "36Mult",
  "45Mult",
  "resetBoost",
  "dimMult",
  "galaxyBoost",
  "timeMult2",
  "unspentBonus",
  "resetMult",
  "passiveGen",
  "skipReset1",
  "skipReset2",
  "skipReset3",
  "skipResetGalaxy",
  "ipOffline",
];

const BREAK_INFINITY_UPGRADE_BITS = [
  "totalMult",
  "currentMult",
  "postGalaxy",
  "infinitiedMult",
  "achievementMult",
  "challengeMult",
  "infinitiedGeneration",
  "autobuyMaxDimboosts",
  "autoBuyerUpgrade",
];

const RA_CHARGED_BITS = INFINITY_UPGRADE_BITS.slice(0, 12);
const DILATION_UPGRADE_IDS = [4, 5, 6, 7, 8, 9, 10, 14, 15];
const PELLE_REBUYABLE_KEYS = [
  "antimatterDimensionMult",
  "timeSpeedMult",
  "glyphLevels",
  "infConversion",
  "galaxyPower",
  "galaxyGeneratorAdditive",
  "galaxyGeneratorMultiplicative",
  "galaxyGeneratorAntimatterMult",
  "galaxyGeneratorIPMult",
  "galaxyGeneratorEPMult",
];

function isMantissaExponentObject(value) {
  return Boolean(
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.mantissa === "number" &&
    typeof value.exponent === "number" &&
    Object.keys(value).every(k => k === "mantissa" || k === "exponent")
  );
}

function mantissaExponentToString(value) {
  const { mantissa, exponent } = value;
  if (!Number.isFinite(mantissa) || !Number.isFinite(exponent)) {
    if (mantissa === Infinity || exponent === Infinity) return "Infinity";
    return "0";
  }
  if (mantissa === 0) return "0";
  if (exponent === 0) return String(mantissa);
  return `${mantissa}e${exponent}`;
}

function normalizeAndroidDecimals(value) {
  if (value === null || typeof value !== "object") return value;
  if (isMantissaExponentObject(value)) return mantissaExponentToString(value);
  if (Array.isArray(value)) return value.map(normalizeAndroidDecimals);
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = normalizeAndroidDecimals(value[key]);
  }
  return out;
}

function unwrapRemakeValues(value) {
  if (value === null || typeof value !== "object") return value;
  if ("__d" in value && Object.keys(value).length === 1) return String(value.__d);
  if ("__s" in value && Object.keys(value).length === 1 && Array.isArray(value.__s)) {
    return value.__s.map(unwrapRemakeValues);
  }
  if (Array.isArray(value)) return value.map(unwrapRemakeValues);
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = unwrapRemakeValues(value[key]);
  }
  return out;
}

function decodeBitmaskIds(bits, idList, oneBased = false) {
  if (typeof bits !== "number" || !Number.isFinite(bits) || bits <= 0) return [];
  const result = [];
  if (oneBased) {
    for (const id of idList) {
      if ((bits & (1 << id)) !== 0) result.push(id);
    }
    return result;
  }
  for (let i = 0; i < idList.length; i++) {
    if ((bits & (1 << i)) !== 0) result.push(idList[i]);
  }
  return result;
}

function padNumberArray(arr, targetLength, fill = 0) {
  const out = Array.isArray(arr) ? arr.slice(0, targetLength) : [];
  while (out.length < targetLength) out.push(fill);
  return out;
}

function convertGlyphItem(glyph) {
  if (!glyph || typeof glyph !== "object") return glyph;
  const converted = { ...glyph };
  if (converted.strength === undefined && typeof converted.rarity === "number") {
    converted.strength = converted.rarity * 2.5 / 100 + 1;
  }
  delete converted.rarity;
  if (converted.level !== undefined) {
    converted.level = String(converted.level);
  }
  return converted;
}

function convertGlyphArray(list) {
  return Array.isArray(list) ? list.map(convertGlyphItem) : [];
}

function convertRecentRecord(entry, type) {
  if (Array.isArray(entry)) return entry;
  if (!entry || typeof entry !== "object") return entry;
  const time = entry.time ?? Number.MAX_VALUE;
  const realTime = entry.realTime ?? Number.MAX_VALUE;
  const currencyGain = entry.currencyGain ?? "1";
  const prestigeCountGain = entry.prestigeCountGain ?? "1";
  const challenge = entry.challenge ?? "";
  if (type === "infinity") {
    return [time, realTime, currencyGain, prestigeCountGain, challenge];
  }
  if (type === "eternity") {
    return [time, realTime, currencyGain, prestigeCountGain, challenge, entry.gainedTP ?? "0"];
  }
  return [
    time,
    realTime,
    currencyGain,
    prestigeCountGain,
    challenge,
    entry.glyphLevel ?? 0,
    entry.shards ?? 0,
    0,
  ];
}

function computeReplicantiCosts(rep) {
  const chanceUpgrades = Number(rep.chanceUpgrades ?? 0);
  const intervalUpgrades = Number(rep.intervalUpgrades ?? 0);
  const maxGalaxiesUpgrades = Number(rep.maxGalaxiesUpgrades ?? 0);

  rep.chance = new Decimal(1 + chanceUpgrades).div(100).toString();
  rep.chanceCost = DC.E150.times(Decimal.pow(1e15, chanceUpgrades)).toString();
  rep.interval = Decimal.max(DC.E3.times(Decimal.pow(0.9, intervalUpgrades)), 1).toString();
  rep.intervalCost = DC.E140.times(Decimal.pow(1e10, intervalUpgrades)).toString();
  rep.boughtGalaxyCap = String(maxGalaxiesUpgrades);

  let galCost = DC.E170;
  for (let i = 0; i < Math.min(maxGalaxiesUpgrades, 2000); i++) {
    galCost = galCost.times(DC.E5.pow(i).times(DC.E25));
  }
  rep.galCost = galCost.toString();

  delete rep.chanceUpgrades;
  delete rep.intervalUpgrades;
  delete rep.maxGalaxiesUpgrades;
  delete rep.galaxybuyer;
}

function convertAutoSection(out) {
  if (!out.auto || typeof out.auto !== "object") out.auto = {};
  const auto = out.auto;

  if (out.options && typeof out.options.autobuyersOn === "boolean") {
    auto.autobuyersOn = out.options.autobuyersOn;
    delete out.options.autobuyersOn;
  }

  if (Array.isArray(auto.dimensions)) {
    auto.antimatterDims = {
      all: auto.dimensions.map(dim => ({
        isUnlocked: Boolean(dim.isUnlocked),
        isBought: Boolean(dim.readyToUnlock ?? dim.isUnlocked),
        cost: dim.cost ?? 1,
        interval: dim.interval ?? 500,
        bulk: dim.bulk ?? 1,
        mode: dim.mode ?? AUTOBUYER_MODE.BUY_10,
        isActive: dim.isActive ?? true,
        lastTick: dim.lastTick ?? 0,
      })),
      isActive: true,
    };
    delete auto.dimensions;
  }

  if (auto.tickspeed && typeof auto.tickspeed === "object") {
    auto.tickspeed = {
      ...auto.tickspeed,
      isBought: Boolean(auto.tickspeed.isBought ?? auto.tickspeed.readyToUnlock ?? auto.tickspeed.isUnlocked),
    };
    delete auto.tickspeed.readyToUnlock;
  }

  for (const key of [
    "infinityDims",
    "timeDims",
    "replicantiUpgrades",
    "dilationUpgrades",
    "blackHolePower",
    "realityUpgrades",
    "imaginaryUpgrades",
  ]) {
    if (Array.isArray(auto[key])) {
      auto[key] = { all: auto[key], isActive: true };
    }
  }

  if (out.replicanti && typeof out.replicanti.galaxybuyer === "boolean") {
    auto.replicantiGalaxies = { isActive: out.replicanti.galaxybuyer };
  }
  if (typeof auto.ipMult === "boolean") {
    auto.ipMultBuyer = { isActive: auto.ipMult };
    delete auto.ipMult;
  }
  if (typeof auto.epMult === "boolean") {
    auto.epMultBuyer = { isActive: auto.epMult };
    delete auto.epMult;
  }
}

function convertRealityAndCelestials(out) {
  if (out.reality && typeof out.reality === "object") {
    const real = out.reality;
    if (real.upgradeRequirementBits !== undefined) {
      real.upgReqs = real.upgradeRequirementBits;
      delete real.upgradeRequirementBits;
    }
    if (real.imaginaryRequirementBits !== undefined) {
      real.imaginaryUpgReqs = real.imaginaryRequirementBits;
      delete real.imaginaryRequirementBits;
    }
    if (real.partSimulated !== undefined) {
      out.partSimulatedReality = real.partSimulated;
      delete real.partSimulated;
    }
    if (out.auto) {
      if (typeof out.auto.ec === "boolean") { real.autoEC = out.auto.ec; delete out.auto.ec; }
      if (typeof out.auto.ecTimer === "number") { real.lastAutoEC = out.auto.ecTimer; delete out.auto.ecTimer; }
      if (typeof out.auto.achievements === "boolean") { real.autoAchieve = out.auto.achievements; delete out.auto.achievements; }
      if (out.auto.achTimer !== undefined) { real.achTimer = String(out.auto.achTimer); delete out.auto.achTimer; }
      if (typeof out.auto.glyphAutoClean === "boolean") { real.autoAutoClean = out.auto.glyphAutoClean; delete out.auto.glyphAutoClean; }
      if (typeof out.auto.glyphCollapse === "boolean") { real.autoCollapse = out.auto.glyphCollapse; delete out.auto.glyphCollapse; }
      if (typeof out.auto.glyphSort === "number") { real.autoSort = out.auto.glyphSort; delete out.auto.glyphSort; }
    }
    if (real.glyphs && typeof real.glyphs === "object") {
      real.glyphs.active = convertGlyphArray(real.glyphs.active);
      real.glyphs.inventory = convertGlyphArray(real.glyphs.inventory);
      if (Array.isArray(real.glyphs.sets)) {
        real.glyphs.sets = real.glyphs.sets.map(setObj => ({
          name: setObj?.name ?? "",
          glyphs: convertGlyphArray(setObj?.glyphs),
        }));
        while (real.glyphs.sets.length < 70) {
          real.glyphs.sets.push({ name: "", glyphs: [] });
        }
      }
      if (!real.glyphs.cosmetics) {
        real.glyphs.cosmetics = {
          active: false,
          glowNotification: false,
          unlockedFromNG: [],
          symbolMap: {},
          colorMap: {},
        };
      }
    }
    if (real.automator && Array.isArray(real.automator.scripts)) {
      const scriptMap = {};
      for (const script of real.automator.scripts) {
        if (script && script.id !== undefined) {
          scriptMap[script.id] = script;
        }
      }
      real.automator.scripts = scriptMap;
    }
  }

  if (out.celestials && typeof out.celestials === "object") {
    const cel = out.celestials;
    if (cel.teresa && Array.isArray(cel.teresa.bestAMSet)) {
      cel.teresa.bestAMSet = convertGlyphArray(cel.teresa.bestAMSet);
    }
    if (cel.v && Array.isArray(cel.v.runGlyphs)) {
      cel.v.runGlyphs = cel.v.runGlyphs.map(set => convertGlyphArray(set));
    }
    if (cel.ra) {
      if (typeof cel.ra.chargedBits === "number") {
        cel.ra.charged = decodeBitmaskIds(cel.ra.chargedBits, RA_CHARGED_BITS);
        delete cel.ra.chargedBits;
      }
      if (typeof cel.ra.discharge === "boolean") {
        cel.ra.disCharge = cel.ra.discharge;
        delete cel.ra.discharge;
      }
    }
    if (cel.laitela && Array.isArray(cel.laitela.dimensions)) {
      cel.laitela.dimensions = cel.laitela.dimensions.map(dim => {
        const next = { ...dim };
        if (next.ascensions !== undefined && next.ascensionCount === undefined) {
          next.ascensionCount = String(next.ascensions);
          delete next.ascensions;
        }
        return next;
      });
    }
    if (cel.pelle) {
      if (Array.isArray(cel.pelle.rebuyables)) {
        const rebuyObj = {};
        for (let i = 0; i < PELLE_REBUYABLE_KEYS.length; i++) {
          rebuyObj[PELLE_REBUYABLE_KEYS[i]] = cel.pelle.rebuyables[i] ?? 0;
        }
        cel.pelle.rebuyables = rebuyObj;
      }
      if (cel.pelle.records && typeof cel.pelle.records.totalAntimatter === "string") {
        cel.pelle.records.totalEndgameAntimatter = cel.pelle.records.totalAntimatter;
      }
    }
  }
}

function convertRecordsAndOptions(out) {
  if (out.records && typeof out.records === "object") {
    const rec = out.records;
    if (Array.isArray(rec.pastTenInfinities)) {
      rec.recentInfinities = rec.pastTenInfinities.map(e => convertRecentRecord(e, "infinity"));
      delete rec.pastTenInfinities;
    }
    if (Array.isArray(rec.pastTenEternities)) {
      rec.recentEternities = rec.pastTenEternities.map(e => convertRecentRecord(e, "eternity"));
      delete rec.pastTenEternities;
    }
    if (Array.isArray(rec.pastTenRealities)) {
      rec.recentRealities = rec.pastTenRealities.map(e => convertRecentRecord(e, "reality"));
      delete rec.pastTenRealities;
    }
    if (rec.thisEternity && rec.thisEternity.bestIPminWithoutMaxAll !== undefined) {
      rec.thisEternity.bestIPMsWithoutMaxAll = new Decimal(rec.thisEternity.bestIPminWithoutMaxAll).div(60000).toString();
      delete rec.thisEternity.bestIPminWithoutMaxAll;
    }
    if (rec.bestReality) {
      const br = rec.bestReality;
      if (br.bestRM !== undefined) { br.RM = br.bestRM; delete br.bestRM; }
      if (br.bestRMmin !== undefined) { br.RMmin = br.bestRMmin; delete br.bestRMmin; }
      if (br.bestRMSet !== undefined) { br.RMSet = convertGlyphArray(br.bestRMSet); delete br.bestRMSet; }
      if (br.bestRMminSet !== undefined) { br.RMminSet = convertGlyphArray(br.bestRMminSet); delete br.bestRMminSet; }
      for (const setKey of ["glyphLevelSet", "bestEPSet", "speedSet", "iMCapSet", "laitelaSet"]) {
        if (Array.isArray(br[setKey])) br[setKey] = convertGlyphArray(br[setKey]);
      }
      if (typeof br.glyphRarity === "number") {
        br.glyphStrength = br.glyphRarity * 2.5 / 100 + 1;
        delete br.glyphRarity;
      }
    }
  }

  if (out.shownRuns && typeof out.shownRuns === "object") {
    if ("infinity" in out.shownRuns) { out.shownRuns.Infinity = out.shownRuns.infinity; delete out.shownRuns.infinity; }
    if ("eternity" in out.shownRuns) { out.shownRuns.Eternity = out.shownRuns.eternity; delete out.shownRuns.eternity; }
    if ("reality" in out.shownRuns) { out.shownRuns.Reality = out.shownRuns.reality; delete out.shownRuns.reality; }
  }

  if (out.news && typeof out.news === "object") {
    const special = {
      uselessNewsClicks: out.news.uselessNewsClicks ?? 0,
      paperclips: out.news.paperclips ?? 0,
      newsQueuePosition: out.news.newsQueuePosition ?? 1000,
      eiffelTowerChapter: out.news.eiffelTowerChapter ?? 0,
    };
    out.news = {
      seen: out.news.seen ?? {},
      specialTickerData: { ...(out.news.specialTickerData ?? {}), ...special },
      totalSeen: out.news.totalSeen ?? 0,
    };
  }

  if (out.speedrun && Array.isArray(out.speedrun.previousRuns)) {
    out.speedrun.previousRuns = {};
  }

  if (out.options && typeof out.options === "object") {
    if (typeof out.options.offlineProgress === "string") {
      out.options.offlineProgress = out.options.offlineProgress.toUpperCase() !== "DISABLED";
    }
    if (out.options.confirmations && typeof out.options.confirmations === "object") {
      const conf = out.options.confirmations;
      if (conf.challenges === undefined && conf.challengeStart !== undefined) {
        conf.challenges = Boolean(conf.challengeStart);
      }
      if (conf.resetReality === undefined && conf.realityReset !== undefined) {
        conf.resetReality = Boolean(conf.realityReset);
      }
      if (conf.autoClean === undefined && conf.harshAutoClean !== undefined) {
        conf.autoClean = Boolean(conf.harshAutoClean);
      }
    }
  }
}

export function isAdMobileRemakeSave(save) {
  if (!save || typeof save !== "object" || Array.isArray(save)) return false;
  if ("current" in save && "saves" in save) return false;
  if (save.antimatter && typeof save.antimatter === "object" && "__d" in save.antimatter) return true;
  return Boolean(
    save.achievements &&
    !Array.isArray(save.achievements) &&
    Array.isArray(save.achievements.normal) &&
    save.infinity &&
    "points" in save.infinity
  );
}

export function isMobileNativeSave(save, sourcePlatform) {
  if (!save || typeof save !== "object" || Array.isArray(save)) return false;
  if ("current" in save && "saves" in save) return false;
  if (sourcePlatform === "android" || sourcePlatform === "apple") return true;
  return (
    Array.isArray(save.achievements) ||
    typeof save.brake === "boolean" ||
    typeof save.infinityUpgradeBits === "number" ||
    typeof save.eternityUpgradeBits === "number" ||
    isMantissaExponentObject(save.antimatter)
  );
}

export function convertAndroidNativeSave(rawSave) {
  const out = normalizeAndroidDecimals(rawSave);

  if (Array.isArray(out.achievements)) {
    out.achievementBits = padNumberArray(out.achievements, 29, 0);
    delete out.achievements;
  }
  if (Array.isArray(out.secretAchievements)) {
    out.secretAchievementBits = padNumberArray(out.secretAchievements, 4, 0);
    delete out.secretAchievements;
  }
  if (typeof out.brake === "boolean") {
    out.break = out.brake;
    delete out.brake;
  }
  if (out.bankedInfinities !== undefined) {
    out.infinitiesBanked = out.bankedInfinities;
    delete out.bankedInfinities;
  }
  if (out.ipMultUpgrades !== undefined) {
    out.IPMultPurchases = out.ipMultUpgrades;
    delete out.ipMultUpgrades;
  }
  if (out.epMultUpgrades !== undefined) {
    out.epmultUpgrades = out.epMultUpgrades;
    delete out.epMultUpgrades;
  }
  if (Array.isArray(out.breakInfinityRebuyables)) {
    out.infinityRebuyables = out.breakInfinityRebuyables;
    delete out.breakInfinityRebuyables;
  }

  const infIds = new Set([
    ...decodeBitmaskIds(out.infinityUpgradeBits, INFINITY_UPGRADE_BITS),
    ...decodeBitmaskIds(out.breakInfinityUpgradeBits, BREAK_INFINITY_UPGRADE_BITS),
  ]);
  if (out.infinityUpgradeBits !== undefined || out.breakInfinityUpgradeBits !== undefined) {
    out.infinityUpgrades = Array.from(infIds);
    delete out.infinityUpgradeBits;
    delete out.breakInfinityUpgradeBits;
  }

  if (typeof out.eternityUpgradeBits === "number") {
    out.eternityUpgrades = decodeBitmaskIds(out.eternityUpgradeBits, [1, 2, 3, 4, 5, 6], true);
    delete out.eternityUpgradeBits;
  }

  if (out.dilation && typeof out.dilation === "object") {
    const dil = out.dilation;
    if (typeof dil.upgradeBits === "number") {
      dil.upgrades = decodeBitmaskIds(dil.upgradeBits, DILATION_UPGRADE_IDS, true);
      delete dil.upgradeBits;
    }
    if (dil.baseFreeGalaxies !== undefined) {
      dil.baseTachyonGalaxies = dil.baseFreeGalaxies;
      delete dil.baseFreeGalaxies;
    }
    if (dil.freeGalaxies !== undefined) {
      dil.totalTachyonGalaxies = dil.freeGalaxies;
      delete dil.freeGalaxies;
    }
    if (Array.isArray(dil.rebuyables)) {
      dil.rebuyables = {
        1: dil.rebuyables[0] ?? 0,
        2: dil.rebuyables[1] ?? 0,
        3: dil.rebuyables[2] ?? 0,
        11: dil.rebuyables[3] ?? 0,
        12: dil.rebuyables[4] ?? 0,
        13: dil.rebuyables[5] ?? 0,
      };
    }
  }

  if (out.challenge && typeof out.challenge === "object") {
    const ch = out.challenge;
    if (ch.normal) {
      if (ch.normal.c2Pow !== undefined) { out.chall2Pow = Number(ch.normal.c2Pow); delete ch.normal.c2Pow; }
      if (ch.normal.c3Pow !== undefined) { out.chall3Pow = ch.normal.c3Pow; delete ch.normal.c3Pow; }
      if (ch.normal.c8TotalSacrifice !== undefined) { out.chall8TotalSacrifice = ch.normal.c8TotalSacrifice; delete ch.normal.c8TotalSacrifice; }
      if (ch.normal.c9TickspeedCostBumps !== undefined) { out.chall9TickspeedCostBumps = ch.normal.c9TickspeedCostBumps; delete ch.normal.c9TickspeedCostBumps; }
    }
    if (ch.infinity) {
      if (ch.infinity.ic2Count !== undefined) { out.ic2Count = ch.infinity.ic2Count; delete ch.infinity.ic2Count; }
      if (ch.infinity.ic4Tier !== undefined) { out.postC4Tier = ch.infinity.ic4Tier; delete ch.infinity.ic4Tier; }
    }
    if (ch.eternity) {
      if (Array.isArray(ch.eternity.completions)) {
        const ecs = {};
        for (let i = 0; i < ch.eternity.completions.length; i++) {
          if (ch.eternity.completions[i] > 0) ecs[`ec${i + 1}`] = ch.eternity.completions[i];
        }
        out.eternityChalls = ecs;
        delete ch.eternity.completions;
      }
      if (ch.eternity.ec8InfinityDimensionPurchasesLeft !== undefined) {
        out.eterc8ids = ch.eternity.ec8InfinityDimensionPurchasesLeft;
        delete ch.eternity.ec8InfinityDimensionPurchasesLeft;
      }
      if (ch.eternity.ec8ReplicantiPurchasesLeft !== undefined) {
        out.eterc8repl = ch.eternity.ec8ReplicantiPurchasesLeft;
        delete ch.eternity.ec8ReplicantiPurchasesLeft;
      }
    }
  }

  convertAutoSection(out);
  if (out.replicanti && "chanceUpgrades" in out.replicanti) {
    computeReplicantiCosts(out.replicanti);
  }
  convertRealityAndCelestials(out);
  convertRecordsAndOptions(out);

  if (out.hasSeenIntro === undefined) out.hasSeenIntro = true;
  out.version = 25;
  return out;
}

export function convertAdMobileRemakeSave(rawSave) {
  const src = unwrapRemakeValues(rawSave);
  const out = {
    antimatter: src.antimatter ?? "10",
    dimensions: {
      antimatter: src.dimensions?.antimatter ?? [],
    },
    dimensionBoosts: src.dimensionBoosts ?? "0",
    galaxies: src.galaxies ?? "0",
    sacrificed: src.sacrificed ?? "0",
    break: Boolean(src.break),
    lastUpdate: src.lastUpdate ?? Date.now(),
    hasSeenIntro: true,
    version: 25,
  };

  if (src.tickspeed) {
    out.totalTickBought = src.tickspeed.bought ?? "0";
    out.totalTickGained = src.tickspeed.gained ?? "0";
  }
  if (src.achievements) {
    out.achievementBits = padNumberArray(src.achievements.normal, 29, 0);
    out.secretAchievementBits = padNumberArray(src.achievements.secret, 4, 0);
  }
  if (src.infinity) {
    out.infinityPoints = src.infinity.points ?? "0";
    out.partInfinityPoint = src.infinity.partPoints ?? "0";
    out.infinities = src.infinity.infinities ?? "0";
    out.infinitiesBanked = src.infinity.bankedInfinities ?? "0";
    out.infinityPower = src.infinity.power ?? "1";
    out.infinityUpgrades = [
      ...(Array.isArray(src.infinity.upgrades) ? src.infinity.upgrades : []),
      ...(Array.isArray(src.infinity.breakUpgrades) ? src.infinity.breakUpgrades : []),
    ];
    if (Array.isArray(src.infinity.rebuyables)) out.infinityRebuyables = src.infinity.rebuyables;
    out.IPMultPurchases = src.infinity.ipMultPurchases ?? "0";
  }
  if (src.challenge?.normal) {
    const nc = src.challenge.normal;
    out.challenge = {
      normal: {
        current: nc.current ?? 0,
        completedBits: nc.completedBits ?? 0,
        bestTimes: nc.bestTimes ?? [],
      },
    };
    if (nc.c2Pow !== undefined) out.chall2Pow = Number(nc.c2Pow);
    if (nc.c3Pow !== undefined) out.chall3Pow = nc.c3Pow;
    if (nc.c8Sacrifice !== undefined) out.chall8TotalSacrifice = nc.c8Sacrifice;
    if (nc.c9TickspeedCostBumps !== undefined) out.chall9TickspeedCostBumps = nc.c9TickspeedCostBumps;
  }
  if (src.auto) {
    out.auto = {
      autobuyersOn: src.auto.autobuyersOn ?? true,
      bigCrunch: src.auto.bigCrunch,
      dimBoost: src.auto.dimBoost,
      galaxy: src.auto.galaxy,
    };
    if (Array.isArray(src.auto.antimatterDims)) {
      out.auto.antimatterDims = {
        all: src.auto.antimatterDims.map(dim => ({
          ...dim,
          isUnlocked: Boolean(dim.isBought),
          mode: dim.mode === "single" ? AUTOBUYER_MODE.BUY_SINGLE : AUTOBUYER_MODE.BUY_10,
        })),
        isActive: true,
      };
    }
    if (src.auto.tickspeed) {
      out.auto.tickspeed = {
        ...src.auto.tickspeed,
        isUnlocked: Boolean(src.auto.tickspeed.isBought),
        mode: src.auto.tickspeed.mode === "max" ? AUTOBUYER_MODE.BUY_MAX : AUTOBUYER_MODE.BUY_SINGLE,
      };
    }
  }
  if (src.records) {
    out.records = {
      gameCreatedTime: src.records.gameCreatedTime ?? Date.now(),
      totalAntimatter: src.records.totalAntimatter ?? "10",
      totalTimePlayed: src.records.totalTimePlayed ?? "0",
      realTimePlayed: src.records.realTimePlayed ?? 0,
      thisInfinity: src.records.thisInfinity ?? {},
      bestInfinity: {
        time: src.records.bestInfinity?.time ?? Number.MAX_VALUE,
        realTime: src.records.bestInfinity?.realTime ?? Number.MAX_VALUE,
      },
    };
  }
  if (src.options) {
    out.options = {
      updateRate: src.options.updateRate ?? 50,
      offlineTicks: src.options.offlineTicks ?? 5000,
      offlineProgress: typeof src.options.offlineProgress === "string"
        ? src.options.offlineProgress !== "disable"
        : Boolean(src.options.offlineProgress ?? true),
      retryChallenge: Boolean(src.options.retryChallenge),
    };
  }

  return out;
}

export function convertMobileSaveIfNeeded(parsed, sourcePlatform) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return parsed;
  if ("current" in parsed && "saves" in parsed) return parsed;
  if (isAdMobileRemakeSave(parsed)) return convertAdMobileRemakeSave(parsed);
  if (isMobileNativeSave(parsed, sourcePlatform)) return convertAndroidNativeSave(parsed);
  return parsed;
}
