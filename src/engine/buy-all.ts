import { isFrameworkSkill } from './content/frameworks';
import { isHire } from './content/upgrades';
import { buyUpgrade } from './actions';
import { findHiredHelp } from './achievements';
import { calculateUpgradeCost, getAvailableSkillIds, getRevealedBoostIds } from './economy';
import type { GameState, UpgradeId } from './types';

/**
 * Buy all you can afford: the Learn tab's skills or the Upgrades tab's boosts, cheapest first, as far as the money
 * goes. Two things stay your call: a framework, a choice for the whole run, and a hire, which costs you Do it yourself.
 * Once a hire earlier in the run has cost you that already, another one costs nothing more, so the button buys it too.
 */

/** The Learn tab's skills or the Upgrades tab's boosts. */
export type BuyAllKind = 'skill' | 'boost';

export const BUY_ALL_KINDS: readonly BuyAllKind[] = ['skill', 'boost'];

const LISTED: Readonly<Record<BuyAllKind, (state: GameState) => readonly UpgradeId[]>> = {
  skill: getAvailableSkillIds,
  boost: getRevealedBoostIds,
};

/** Do it yourself is still on the table: nobody has typed for you yet this run. */
function isDoItYourselfStillOpen(state: GameState): boolean {
  return findHiredHelp(state) === null;
}

function isHireThatCostsDoItYourself(state: GameState, upgradeId: UpgradeId): boolean {
  return isHire(upgradeId) && isDoItYourselfStillOpen(state);
}

function isLeftToYou(state: GameState, upgradeId: UpgradeId): boolean {
  return isFrameworkSkill(upgradeId) || isHireThatCostsDoItYourself(state, upgradeId);
}

/** What the button would buy, money allowing: what the tab lists now, less what stays your call. */
export function listBuyAllCandidates(state: GameState, kind: BuyAllKind): readonly UpgradeId[] {
  return LISTED[kind](state).filter((upgradeId) => !isLeftToYou(state, upgradeId));
}

/** Listed in the tab, but the button leaves it to you: a framework, or a hire while Do it yourself is still open. */
export function listLeftToYou(state: GameState, kind: BuyAllKind): readonly UpgradeId[] {
  return LISTED[kind](state).filter((upgradeId) => isLeftToYou(state, upgradeId));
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
