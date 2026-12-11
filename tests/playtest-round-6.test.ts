import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buyAllAffordable, createPlaytestState, getRevealedBoostIds, isHire, listBuyAllCandidates, listLeftToYou } from '../src/engine';
import type { GameState, UpgradeId } from '../src/engine';
import { renderShopBody } from '../src/ui/render-shop';
import { QUIET_HAZARDS } from './quiet-hazards';

/**
 * A sixth playtest round, from the tester's doc: Buy all you can afford skipped the junior developer to save Do it
 * yourself, though the little brother hired the era before had already cost the tester that achievement.
 */

const SEED = 97;
const RICH = 1e300;
const VIEW = { isScrollJackingOn: true, foundSpecializationIds: [] };
const JUNIOR_DEVELOPER: UpgradeId = 'hire-junior-developer';
const LITTLE_BROTHER: UpgradeId = 'hire-little-brother';

/** 2005 with money to spare, nobody hired yet. */
function in2005WithoutHires(): GameState {
  const base = createPlaytestState('web2-2005', 'start', SEED, 'react');
  return { ...base, hazardCountdownsMs: QUIET_HAZARDS, money: RICH, purchasedUpgradeIds: base.purchasedUpgradeIds.filter((upgradeId) => !isHire(upgradeId)) };
}

/** The same, with the little brother paid to type back in 1997: Do it yourself is gone already. */
function in2005AfterHiringLittleBrother(): GameState {
  const state = in2005WithoutHires();
  return { ...state, purchasedUpgradeIds: [...state.purchasedUpgradeIds, LITTLE_BROTHER] };
}

describe('Buy all and hires, once Do it yourself is out of reach', () => {
  it('offers the junior developer in 2005', () => {
    assert.ok(getRevealedBoostIds(in2005WithoutHires()).includes(JUNIOR_DEVELOPER));
  });

  it('still leaves the hire to you while Do it yourself can be had', () => {
    const state = in2005WithoutHires();
    assert.ok(listLeftToYou(state, 'boost').includes(JUNIOR_DEVELOPER));
    assert.ok(!listBuyAllCandidates(state, 'boost').includes(JUNIOR_DEVELOPER));
    assert.ok(!buyAllAffordable(state, 'boost').purchasedUpgradeIds.includes(JUNIOR_DEVELOPER));
  });

  it('buys the hire too once an earlier hire has cost you the achievement', () => {
    const state = in2005AfterHiringLittleBrother();
    assert.ok(!listLeftToYou(state, 'boost').includes(JUNIOR_DEVELOPER));
    assert.ok(listBuyAllCandidates(state, 'boost').includes(JUNIOR_DEVELOPER));
    assert.ok(buyAllAffordable(state, 'boost').purchasedUpgradeIds.includes(JUNIOR_DEVELOPER));
  });

  it('stops saying it skips the hire for Do it yourself', () => {
    assert.match(renderShopBody(in2005WithoutHires(), 'upgrades', VIEW), /Skips [^<]*Hire a junior developer[^<]*: a hire costs you the Do it yourself achievement\./);
    assert.ok(!renderShopBody(in2005AfterHiringLittleBrother(), 'upgrades', VIEW).includes('Do it yourself achievement'));
  });
});
