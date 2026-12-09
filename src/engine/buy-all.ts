import { isFrameworkSkill } from './content/frameworks';
import { isHire } from './content/upgrades';
import { buyUpgrade } from './actions';
import { calculateUpgradeCost, getAvailableSkillIds, getRevealedBoostIds } from './economy';
import type { GameState, UpgradeId } from './types';

/**
 * Buy all you can afford: the Learn tab's skills or the Upgrades tab's boosts, cheapest first, as far as the money
 * goes. Two things stay your call: a framework, a choice for the whole run, and a hire, which costs you Do it yourself.
 */

/** The Learn tab's skills or the Upgrades tab's boosts. */
export type BuyAllKind = 'skill' | 'boost';

export const BUY_ALL_KINDS: readonly BuyAllKind[] = ['skill', 'boost'];

const LISTED: Readonly<Record<BuyAllKind, (state: GameState) => readonly UpgradeId[]>> = {
  skill: getAvailableSkillIds,
  boost: getRevealedBoostIds,
};

function isLeftToYou(upgradeId: UpgradeId): boolean {
  return isFrameworkSkill(upgradeId) || isHire(upgradeId);
}

/** What the button would buy, money allowing: what the tab lists now, less what stays your call. */
export function listBuyAllCandidates(state: GameState, kind: BuyAllKind): readonly UpgradeId[] {
  return LISTED[kind](state).filter((upgradeId) => !isLeftToYou(upgradeId));
}

/** Listed in the tab, but the button leaves it to you: a framework or a hire. */
export function listLeftToYou(state: GameState, kind: BuyAllKind): readonly UpgradeId[] {
  return LISTED[kind](state).filter(isLeftToYou);
}

function sortCheapestFirst(state: GameState, upgradeIds: readonly UpgradeId[]): readonly UpgradeId[] {
  return [...upgradeIds].sort((first, second) => calculateUpgradeCost(state, first) - calculateUpgradeCost(state, second));
}

/**
 * Cheapest first, each bought only if the money is still there. Only what was listed when you pressed it: a skill
 * that reveals another doesn't buy that one too.
 */
export function buyAllAffordable(state: GameState, kind: BuyAllKind): GameState {
  return sortCheapestFirst(state, listBuyAllCandidates(state, kind)).reduce((current, upgradeId) => buyUpgrade(current, upgradeId), state);
}
