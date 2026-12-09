import { ERAS_BY_ID } from './content/eras';
import {
  calculateFeatureLevelsNetVisitors,
  calculateNextFeatureCost,
  calculateVisitorsPerSecond,
  getActiveUpgradeIds,
  isEraUnlocked,
  isFeatureOnPage,
} from './economy';
import type { EraId, FeatureId, GameState, UpgradeId } from './types';

/**
 * Every level adds weight, so a big feature slows the whole page. Once its card says so, two ways out appear there:
 *
 * - Sunset a level (from 2005, once web analytics shows what nobody uses): it leaves the page, takes its visitors with
 *   it, and pays a trade-in back, the way a feature that goes out of fashion does at a relaunch.
 * - Refactor it (from 2011), three times at most: developer time costs money, twice the last refactor's each time;
 *   every level stays, each weighs half as much, and the bugs a rewrite ships drive some of its users off for good.
 *   Tests and reviews (QA, in the Ops tab) catch most of them.
 *
 * Once you've refactored or sunset a feature, both stay on its card, slow or not: you started on it, so you can finish.
 */

/** Offered from this level: below it there's too little of the feature to bother. */
export const HEAVY_FEATURE_FROM_LEVEL = 5;
/** The first refactor costs as much as this many of the feature's next level; each one after costs double the last. */
const REFACTOR_PRICE_IN_LEVELS = 3;
const REFACTOR_PRICE_GROWTH = 2;
/** A feature takes this many refactors at most: its levels end at an eighth of their first weight. */
export const MAX_REFACTORS = 3;
/** A sunset level pays back this share of what that level costs now. */
export const SUNSET_TRADE_IN_SHARE = 0.5;
/** Refactoring arrives with 2011: test runners and build tools made rewriting part of a site routine. */
export const REFACTOR_FROM_ERA: EraId = 'social-2011';
/** Sunsetting needs to know what nobody uses: web analytics, a 2005 skill. */
export const SUNSET_SKILL: UpgradeId = 'web-analytics';

/** Its next level would cost more visitors in load time than it brings: the card already says so in red. */
function isNextLevelANetLoss(state: GameState, featureId: FeatureId): boolean {
  return calculateFeatureLevelsNetVisitors(state, featureId, 1) < 0;
}

function isSlowingThePage(state: GameState, featureId: FeatureId): boolean {
  return state.featureLevels[featureId] >= HEAVY_FEATURE_FROM_LEVEL && isNextLevelANetLoss(state, featureId);
}

function isWeighedOnPage(state: GameState, featureId: FeatureId): boolean {
  return ERAS_BY_ID[state.eraId].hasPageWeight && isFeatureOnPage(state, featureId);
}

/** Its weight slows the page: the card's red line. Only in eras that weigh pages. */
export function isFeatureTooHeavy(state: GameState, featureId: FeatureId): boolean {
  return isWeighedOnPage(state, featureId) && isSlowingThePage(state, featureId);
}

/** Refactored or sunset already: worked on once, its card keeps both tools. */
export function hasBeenSlimmed(state: GameState, featureId: FeatureId): boolean {
  return state.refactorCounts[featureId] > 0 || state.sunsetCounts[featureId] > 0;
}

function isWorthSlimming(state: GameState, featureId: FeatureId): boolean {
  return state.featureLevels[featureId] >= HEAVY_FEATURE_FROM_LEVEL && (isNextLevelANetLoss(state, featureId) || hasBeenSlimmed(state, featureId));
}

/** The ways out show on a feature that slows the page, and stay on one you've already refactored or sunset. */
export function areWeightToolsShown(state: GameState, featureId: FeatureId): boolean {
  return isWeighedOnPage(state, featureId) && isWorthSlimming(state, featureId);
}

export function countRefactorsLeft(state: GameState, featureId: FeatureId): number {
  return MAX_REFACTORS - state.refactorCounts[featureId];
}

export function isRefactorUnlocked(state: GameState): boolean {
  return isEraUnlocked(state, REFACTOR_FROM_ERA);
}

export function isSunsetUnlocked(state: GameState): boolean {
  return getActiveUpgradeIds(state).includes(SUNSET_SKILL);
}

function hasRefactorsLeft(state: GameState, featureId: FeatureId): boolean {
  return countRefactorsLeft(state, featureId) > 0;
}

export function isRefactorOffered(state: GameState, featureId: FeatureId): boolean {
  return isRefactorUnlocked(state) && areWeightToolsShown(state, featureId) && hasRefactorsLeft(state, featureId);
}

export function isSunsetOffered(state: GameState, featureId: FeatureId): boolean {
  return isSunsetUnlocked(state) && areWeightToolsShown(state, featureId);
}

// ---------- Refactor ----------

export function calculateRefactorCost(state: GameState, featureId: FeatureId): number {
  return calculateNextFeatureCost(state, featureId) * REFACTOR_PRICE_IN_LEVELS * REFACTOR_PRICE_GROWTH ** state.refactorCounts[featureId];
}

export function canRefactorFeature(state: GameState, featureId: FeatureId): boolean {
  return isRefactorOffered(state, featureId) && state.money >= calculateRefactorCost(state, featureId);
}

function withRefactor(state: GameState, featureId: FeatureId): GameState {
  return { ...state, refactorCounts: { ...state.refactorCounts, [featureId]: state.refactorCounts[featureId] + 1 } };
}

export function refactorFeature(state: GameState, featureId: FeatureId): GameState {
  if (!canRefactorFeature(state, featureId)) return state;
  return withRefactor({ ...state, money: state.money - calculateRefactorCost(state, featureId) }, featureId);
}

/** What a refactor does overall: the visitors a lighter page keeps, less the users its bugs drive off. Can be negative. */
export function calculateRefactorNetVisitors(state: GameState, featureId: FeatureId): number {
  return calculateVisitorsPerSecond(withRefactor(state, featureId)) - calculateVisitorsPerSecond(state);
}

// ---------- Sunset a level ----------

function withoutBuiltLevel(state: GameState, featureId: FeatureId): GameState {
  return { ...state, featureLevels: { ...state.featureLevels, [featureId]: state.featureLevels[featureId] - 1 } };
}

/** Does a level it gained by itself go next? */
export function isNextSunsetFree(state: GameState, featureId: FeatureId): boolean {
  return state.freeLevels[featureId] > 0;
}

function withoutFreeLevel(state: GameState, featureId: FeatureId): GameState {
  return { ...withoutBuiltLevel(state, featureId), freeLevels: { ...state.freeLevels, [featureId]: state.freeLevels[featureId] - 1 } };
}

/** A level it gained by itself goes first: it cost you nothing, so the ones you paid for stay. */
function withoutLastLevel(state: GameState, featureId: FeatureId): GameState {
  return isNextSunsetFree(state, featureId) ? withoutFreeLevel(state, featureId) : withoutBuiltLevel(state, featureId);
}

function countSunset(state: GameState, featureId: FeatureId): GameState {
  return { ...state, sunsetCounts: { ...state.sunsetCounts, [featureId]: state.sunsetCounts[featureId] + 1 } };
}

/** What sunsetting a level it gained by itself pays: it never cost you anything. */
const NOTHING_BACK = 0;

/** Half of what the level would cost to build again; nothing for one it gained by itself. */
export function calculateSunsetTradeIn(state: GameState, featureId: FeatureId): number {
  return isNextSunsetFree(state, featureId) ? NOTHING_BACK : calculateNextFeatureCost(withoutBuiltLevel(state, featureId), featureId) * SUNSET_TRADE_IN_SHARE;
}

export function canSunsetLevel(state: GameState, featureId: FeatureId): boolean {
  return isSunsetOffered(state, featureId);
}

export function sunsetLevel(state: GameState, featureId: FeatureId): GameState {
  if (!canSunsetLevel(state, featureId)) return state;
  const tradeIn = calculateSunsetTradeIn(state, featureId);
  return countSunset({ ...withoutLastLevel(state, featureId), money: state.money + tradeIn }, featureId);
}

/** What sunsetting a level does overall: its own visitors gone, and the ones a lighter page keeps. Can be either sign. */
export function calculateSunsetNetVisitors(state: GameState, featureId: FeatureId): number {
  return calculateFeatureLevelsNetVisitors(state, featureId, -1);
}
