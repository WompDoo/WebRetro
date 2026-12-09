import { EMPTY_ERA_STATS } from './era-stats';
import { EMPTY_RUN_STATS } from './run-stats';
import { SAVE_VERSION } from './constants';
import { DEFAULT_SITE_NAME } from './site-name';
import { NO_PERKS } from './content/perks';
import { SPECIALIZATION_FEATURE_IDS } from './content/specialization-items';
import type { FeatureId, GameState, HazardKind, SpecializationFeatureId } from './types';

const FIRST_ENTITY_ID = 1;

/** The first pop-up and the first virus arrive a little sooner than later ones, so the player meets them early. */
export const INITIAL_HAZARD_COUNTDOWNS_MS: Readonly<Record<HazardKind, number>> = {
  popup: 12_000,
  virus: 35_000,
  spam: 30_000,
  'sql-injection': 90_000,
  'traffic-spike': 150_000,
  // 2011's hazards: the first of each lands a few minutes into the era, after the relaunch has settled.
  'password-leak': 210_000,
  ddos: 150_000,
  // 2018's: these count down only once they apply, after a framework is picked and while ads track visitors.
  'broken-build': 180_000,
  'privacy-fine': 240_000,
  // Counts down only once you serve over HTTPS, and never once renewal is automated. Two or three times an era.
  'certificate-expiry': 900_000,
  // 2024's: AI crawlers come for your busiest page, and the chatbot says something it shouldn't, once it exists.
  'scraper-swarm': 150_000,
  hallucination: 200_000,
};

const EMPTY_FEATURE_LEVELS: Readonly<Record<FeatureId, number>> = {
  'hit-counter': 0,
  'under-construction': 0,
  guestbook: 0,
  'midi-player': 0,
  webring: 0,
  'e-cards': 0,
  'free-email': 0,
  blog: 0,
  comments: 0,
  'tag-cloud': 0,
  forum: 0,
  'flash-intro': 0,
  'photo-gallery': 0,
  'map-mashup': 0,
  'share-buttons': 0,
  'video-player': 0,
  'activity-feed': 0,
  'one-pager': 0,
  'social-login': 0,
  stories: 0,
  'pricing-table': 0,
  'live-chat': 0,
  'language-switcher': 0,
  newsletter: 0,
  'ai-chatbot': 0,
  'ai-articles': 0,
  'ai-search': 0,
  'ai-images': 0,
  'for-you-feed': 0,
  'webcam': 0,
  'custom-cursor': 0,
  'wiki': 0,
  'deal-of-the-day': 0,
  'community-chat': 0,
  'agent-store': 0,
  ...(Object.fromEntries(SPECIALIZATION_FEATURE_IDS.map((featureId) => [featureId, 0])) as Record<SpecializationFeatureId, number>),
};

/** The first sponsor turns up after a few minutes of play, once there are banners to sponsor. */
const FIRST_OPPORTUNITY_MS = 240_000;

export function createInitialGameState(randomSeed: number): GameState {
  return {
    saveVersion: SAVE_VERSION,
    eraId: 'homepage-1997',
    money: 0,
    lifetimeEarnings: 0,
    lifetimeVisitors: 0,
    keystrokes: 0,
    hasPendingBug: false,
    featureLevels: EMPTY_FEATURE_LEVELS,
    // The same shape as the levels: zero for every feature.
    featureEarnings: EMPTY_FEATURE_LEVELS,
    adCount: 0,
    purchasedUpgradeIds: [],
    switchedOffFeatureIds: [],
    refactorCounts: EMPTY_FEATURE_LEVELS,
    sunsetCounts: EMPTY_FEATURE_LEVELS,
    freeLevels: EMPTY_FEATURE_LEVELS,
    redirects: { perSecond: 0, remainingMs: 0 },
    ownedDefenseIds: [],
    enabledDefenseIds: [],
    popups: [],
    infections: [],
    hazardCountdownsMs: INITIAL_HAZARD_COUNTDOWNS_MS,
    nextEntityId: FIRST_ENTITY_ID,
    randomSeed,
    playTimeMs: 0,
    hostingTier: 0,
    trafficSpikeRemainingMs: 0,
    buffs: [],
    typingHeat: 0,
    msSinceKeystroke: 0,
    opportunity: null,
    // The first offer comes once you've settled in.
    opportunityCountdownMs: FIRST_OPPORTUNITY_MS,
    consentBanner: 'none',
    isCookieBannerDismissed: false,
    isCertificateExpired: false,
    siteName: DEFAULT_SITE_NAME,
    reachedMilestoneIds: [],
    eraRecords: [],
    isGameFinished: false,
    runNumber: 1,
    legacyPerkLevels: NO_PERKS,
    areBacklinksBanked: false,
    specializationIds: [],
    unlockedSpecializationIds: [],
    eraStats: EMPTY_ERA_STATS,
    runStats: EMPTY_RUN_STATS,
    itemClocksMs: {},
    subscriptionRevenuePerSecond: 0,
    siteColors: null,
  };
}
