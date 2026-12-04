// Temporarily aggregate tab components here until GameUI is migrated to SFC
/* eslint-disable no-inline-comments, capitalized-comments, max-len */
import AntimatterDimensionsTab from "./antimatter-dimensions/AntimatterDimensionsTab";
import AutomatorTab from "./automator/AutomatorTab";
import PerksTab from "./perks/PerksTab";

const AlchemyTab = () => import(/* webpackChunkName: "tab-reality" */ "./alchemy/AlchemyTab");
const AlphaTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-alpha/AlphaTab");
const AscensionTab = () => import(/* webpackChunkName: "tab-endgame" */ "./ascension/AscensionTab");
const AutobuyersTab = () => import(/* webpackChunkName: "tab-secondary" */ "./autobuyers/AutobuyersTab");
const BlackHoleTab = () => import(/* webpackChunkName: "tab-reality" */ "./black-hole/BlackHoleTab");
const BreakInfinityTab = () => import(/* webpackChunkName: "tab-early" */ "./break-infinity/BreakInfinityTab");
const BreakEternityTab = () => import(/* webpackChunkName: "tab-endgame" */ "./break-eternity/BreakEternityTab");
const CelestialBreakInfinityTab = () => import(/* webpackChunkName: "tab-cde" */ "./celestial-dimension-expansion/CelestialBreakInfinityTab");
const CelestialDimensionsTab = () => import(/* webpackChunkName: "tab-dims" */ "./celestial-dimensions/CelestialDimensionsTab");
const CelestialEternityPlusUpgradesTab = () => import(/* webpackChunkName: "tab-cde" */ "./celestial-dimension-expansion/CelestialEternityPlusUpgradesTab");
const CelestialEternityUpgradesTab = () => import(/* webpackChunkName: "tab-cde" */ "./celestial-dimension-expansion/CelestialEternityUpgradesTab");
const CelestialInfinityUpgradesTab = () => import(/* webpackChunkName: "tab-cde" */ "./celestial-dimension-expansion/CelestialInfinityUpgradesTab");
const CelestialNavigationTab = () => import(/* webpackChunkName: "tab-celestial-nav" */ "./celestial-navigation/CelestialNavigationTab");
const ChallengeRecordsTab = () => import(/* webpackChunkName: "tab-stats" */ "./challenge-records/ChallengeRecordsTab");
const DivineDimensionsTab = () => import(/* webpackChunkName: "tab-dims" */ "./divine-dimensions/DivineDimensionsTab");
const DivinityMilestonesTab = () => import(/* webpackChunkName: "tab-divinity" */ "./divinity-milestones/DivinityMilestonesTab");
const DivinityUpgradesTab = () => import(/* webpackChunkName: "tab-divinity" */ "./divinity-upgrades/DivinityUpgradesTab");
const DualityUpgradesTab = () => import(/* webpackChunkName: "tab-reality" */ "./duality-upgrades/DualityUpgradesTab");
const EffarigTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-effarig/EffarigTab");
const EndgameTab = () => import(/* webpackChunkName: "tab-endgame" */ "./endgame/EndgameTab");
const EndgameMasteriesTab = () => import(/* webpackChunkName: "tab-endgame" */ "./endgame-masteries/EndgameMasteriesTab");
const EndgameMilestonesTab = () => import(/* webpackChunkName: "tab-endgame" */ "./endgame-milestones/EndgameMilestonesTab");
const EndgameUpgradesTab = () => import(/* webpackChunkName: "tab-endgame" */ "./endgame-upgrades/EndgameUpgradesTab");
const EnslavedTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-enslaved/EnslavedTab");
const EternityChallengesTab = () => import(/* webpackChunkName: "tab-early" */ "./eternity-challenges/EternityChallengesTab");
const EternityMilestonesTab = () => import(/* webpackChunkName: "tab-early" */ "./eternity-milestones/EternityMilestonesTab");
const EternityUpgradesTab = () => import(/* webpackChunkName: "tab-early" */ "./eternity-upgrades/EternityUpgradesTab");
const EtherealTab = () => import(/* webpackChunkName: "tab-endgame" */ "./ethereal/EtherealTab");
const ExpansionPacksTab = () => import(/* webpackChunkName: "tab-endgame" */ "./endgame/ExpansionPacksTab");
const GalacticPowerTab = () => import(/* webpackChunkName: "tab-endgame" */ "./galactic-power/GalacticPowerTab");
const GlyphSetRecordsTab = () => import(/* webpackChunkName: "tab-stats" */ "./glyph-set-records/GlyphSetRecordsTab");
const GlyphsTab = () => import(/* webpackChunkName: "tab-reality" */ "./glyphs/GlyphsTab");
const HypercubesTab = () => import(/* webpackChunkName: "tab-endgame" */ "./hypercubes/HypercubesTab");
const ImaginaryUpgradesTab = () => import(/* webpackChunkName: "tab-reality" */ "./imaginary-upgrades/ImaginaryUpgradesTab");
const InfinityChallengesTab = () => import(/* webpackChunkName: "tab-early" */ "./infinity-challenges/InfinityChallengesTab");
const InfinityDimensionsTab = () => import(/* webpackChunkName: "tab-dims" */ "./infinity-dimensions/InfinityDimensionsTab");
const InfinityUpgradesTab = () => import(/* webpackChunkName: "tab-early" */ "./infinity-upgrades/InfinityUpgradesTab");
const LaitelaTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-laitela/LaitelaTab");
const LargeHadronColliderTab = () => import(/* webpackChunkName: "tab-endgame" */ "./large-hadron-collider/LargeHadronColliderTab");
const MultiplierBreakdownTab = () => import(/* webpackChunkName: "tab-stats" */ "./statistics/MultiplierBreakdownTab");
const NormalAchievementsTab = () => import(/* webpackChunkName: "tab-secondary" */ "./normal-achievements/NormalAchievementsTab");
const NormalChallengesTab = () => import(/* webpackChunkName: "tab-early" */ "./normal-challenges/NormalChallengesTab");
const OptionsGameplayTab = () => import(/* webpackChunkName: "tab-secondary" */ "./options-gameplay/OptionsGameplayTab");
const OptionsSavingTab = () => import(/* webpackChunkName: "tab-secondary" */ "./options-saving/OptionsSavingTab");
const OptionsVisualTab = () => import(/* webpackChunkName: "tab-secondary" */ "./options-visual/OptionsVisualTab");
const PastPrestigeRunsTab = () => import(/* webpackChunkName: "tab-stats" */ "./past-prestige-runs/PastPrestigeRunsTab");
const PelleDestructionTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-pelle/PelleDestructionTab");
const PelleTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-pelle/PelleTab");
const PreviousSpeedrunTab = () => import(/* webpackChunkName: "tab-stats" */ "./speedrun-milestones/PreviousSpeedrunTab");
const RaTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-ra/RaTab");
const RealityUpgradesTab = () => import(/* webpackChunkName: "tab-reality" */ "./reality-upgrades/RealityUpgradesTab");
const ReplicantiTab = () => import(/* webpackChunkName: "tab-early" */ "./replicanti/ReplicantiTab");
const ResurgenceUpgradesTab = () => import(/* webpackChunkName: "tab-divinity" */ "./resurgence-upgrades/ResurgenceUpgradesTab");
const SecretAchievementTab = () => import(/* webpackChunkName: "tab-secondary" */ "./secret-achievements/SecretAchievementTab");
const ShopTab = () => import(/* webpackChunkName: "tab-secondary" */ "./shop/ShopTab");
const SlabdrillTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-slabdrill/SlabdrillTab");
const SpeedrunMilestonesTab = () => import(/* webpackChunkName: "tab-stats" */ "./speedrun-milestones/SpeedrunMilestonesTab");
const StatisticsTab = () => import(/* webpackChunkName: "tab-stats" */ "./statistics/StatisticsTab");
const StoredTimeTab = () => import(/* webpackChunkName: "tab-stats" */ "./statistics/StoredTimeTab");
const TangibleUniverseTab = () => import(/* webpackChunkName: "tab-divinity" */ "./tangible-universe/TangibleUniverseTab");
const TeresaTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-teresa/TeresaTab");
const TimeCompressionTab = () => import(/* webpackChunkName: "tab-endgame" */ "./time-compression/TimeCompressionTab");
const TimeDilationTab = () => import(/* webpackChunkName: "tab-early" */ "./time-dilation/TimeDilationTab");
const TimeDimensionsTab = () => import(/* webpackChunkName: "tab-dims" */ "./time-dimensions/TimeDimensionsTab");
const TimeStudiesTab = () => import(/* webpackChunkName: "tab-early" */ "./time-studies/TimeStudiesTab");
const TransientUniverseTab = () => import(/* webpackChunkName: "tab-divinity" */ "./transient-universe/TransientUniverseTab");
const VTab = () => import(/* webpackChunkName: "tab-celestials" */ "./celestial-v/VTab");

const TabComponents = {
  AntimatterDimensionsTab,
  InfinityDimensionsTab,
  TimeDimensionsTab,
  CelestialDimensionsTab,
  DivineDimensionsTab,
  OptionsSavingTab,
  OptionsVisualTab,
  OptionsGameplayTab,
  StatisticsTab,
  ChallengeRecordsTab,
  PastPrestigeRunsTab,
  GlyphSetRecordsTab,
  SpeedrunMilestonesTab,
  PreviousSpeedrunTab,
  StoredTimeTab,
  NormalAchievementsTab,
  SecretAchievementTab,
  TeresaTab,
  EffarigTab,
  EnslavedTab,
  VTab,
  RaTab,
  LaitelaTab,
  PelleTab,
  AlphaTab,
  SlabdrillTab,
  AutobuyersTab,
  AutomatorTab,
  NormalChallengesTab,
  InfinityChallengesTab,
  EternityChallengesTab,
  InfinityUpgradesTab,
  BreakInfinityTab,
  ReplicantiTab,
  TimeStudiesTab,
  EternityUpgradesTab,
  EternityMilestonesTab,
  TimeDilationTab,
  GlyphsTab,
  RealityUpgradesTab,
  ImaginaryUpgradesTab,
  DualityUpgradesTab,
  PerksTab,
  BlackHoleTab,
  AlchemyTab,
  CelestialNavigationTab,
  EndgameTab,
  BreakEternityTab,
  PelleDestructionTab,
  ExpansionPacksTab,
  EndgameMasteriesTab,
  EndgameMilestonesTab,
  EndgameUpgradesTab,
  GalacticPowerTab,
  EtherealTab,
  HypercubesTab,
  LargeHadronColliderTab,
  AscensionTab,
  TimeCompressionTab,
  CelestialInfinityUpgradesTab,
  CelestialBreakInfinityTab,
  CelestialEternityUpgradesTab,
  CelestialEternityPlusUpgradesTab,
  DivinityMilestonesTab,
  DivinityUpgradesTab,
  ResurgenceUpgradesTab,
  TransientUniverseTab,
  TangibleUniverseTab,
  ShopTab,
  MultiplierBreakdownTab
};

export default TabComponents;

const PRELOAD_CHUNK_LOADERS = [
  InfinityUpgradesTab,
  InfinityDimensionsTab,
  NormalAchievementsTab,
  StatisticsTab,
  GlyphsTab,
  TeresaTab,
  EndgameTab,
  CelestialNavigationTab,
  DivinityMilestonesTab,
  CelestialInfinityUpgradesTab
];

if (typeof window !== "undefined") {
  const scheduleNextChunk = index => {
    if (index >= PRELOAD_CHUNK_LOADERS.length) return;
    const run = () => {
      try {
        PRELOAD_CHUNK_LOADERS[index]().catch(() => undefined);
      } catch {
        // Ignore preload failure; tab navigation retries dynamically.
      }
      setTimeout(() => scheduleNextChunk(index + 1), 250);
    };
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 1000 });
    } else {
      run();
    }
  };
  setTimeout(() => scheduleNextChunk(0), 2500);
}
