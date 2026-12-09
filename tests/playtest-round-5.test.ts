import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addFeatureLevels,
  advanceSimulation,
  BUY_ALL_KINDS,
  buyAllAffordable,
  calculateNextFeatureCost,
  calculateSpecializationProgress,
  calculateSunsetTradeIn,
  calculateUpgradeCost,
  countBuiltLevels,
  createPlaytestState,
  EMPTY_LEGACY,
  FEATURES_BY_ID,
  formatCompactNumber,
  formatMoney,
  formatPercent,
  formatPerThousandVisitors,
  getAvailableSkillIds,
  getFeatureDisplayName,
  getRevealedBoostIds,
  isFrameworkSkill,
  isHire,
  isNextSunsetFree,
  listBuyAllCandidates,
  listLeftToYou,
  restoreGameState,
  SAVE_VERSION,
  sunsetLevel,
  SUNSET_SKILL,
  UPGRADES_BY_ID,
} from '../src/engine';
import type { BuyAllKind, EraId, FeatureId, GameState, UpgradeId } from '../src/engine';
import { renderOptions } from '../src/ui/render-options';
import { renderShopBody, SHOP_TABS } from '../src/ui/render-shop';
import { renderSpecializeTab } from '../src/ui/render-specializations';
import { createScreenWakeLock, describeScreenAwakeSetting, flipScreenAwake } from '../src/ui/wake-lock';
import type { HeldWakeLock, ScreenAwakeSetting, ScreenWakeLock, WakeLockRequester } from '../src/ui/wake-lock';
import { QUIET_HAZARDS } from './quiet-hazards';

/**
 * A fifth playtest round, from the tester's doc: numbers with too many decimals (and one with 28 digits of
 * JavaScript), a feature called by its 2005 name in 2011, a photo gallery at level 1,118 priced like it, a button to
 * buy everything at once, and a screen that sleeps while the game runs.
 */

const SEED = 97;
const VIEW = { isScrollJackingOn: true, foundSpecializationIds: [] };
const RICH = 1e300;
const GALLERY: FeatureId = 'photo-gallery';
const BUILT = 20;
const GIFTED = 600;
const UPLOAD_EVERY_MS = 30_000;
const UPLOADS = 10;
const TWO_DECIMALS_AT_MOST = /\d\.\d{3,}/;

const quiet = (eraId: EraId, money = RICH): GameState => ({
  ...createPlaytestState(eraId, 'end', SEED, 'react'),
  runNumber: 2,
  hazardCountdownsMs: QUIET_HAZARDS,
  infections: [],
  popups: [],
  buffs: [],
  money,
});

const withLevel = (state: GameState, featureId: FeatureId, level: number): GameState => ({ ...state, featureLevels: { ...state.featureLevels, [featureId]: level } });

/** The page's text without its tags: data-cost and the like carry raw numbers nobody reads. */
const readText = (html: string): string => html.replace(/<[^>]*>/g, ' ');

describe('numbers', () => {
  it('past the named units, read like a calculator: 9.33e28, never 9.330462839736682e+28', () => {
    assert.equal(formatCompactNumber(9.330462839736682e28), '9.33e28');
    assert.equal(formatCompactNumber(1e18), '1e18');
    assert.equal(formatMoney(-4.5e40), '-$4.5e40');
    assert.equal(formatCompactNumber(999e15), '999Q', 'the units go as far as they have names');
  });

  it('show two decimals at most: a share too small to show says so', () => {
    assert.equal(formatPercent(0.0012345), '0.12%');
    assert.equal(formatPercent(0.00001), '<0.01%');
    assert.equal(formatPercent(0.5), '50%');
  });

  it('a visitor’s fraction of a cent is told per thousand visitors, the ad industry’s way', () => {
    assert.equal(formatPerThousandVisitors(0.0123), '$12.30 per 1,000 visitors');
  });

  it('on every shop tab of every era, read with two decimals at most', () => {
    const eras: readonly EraId[] = ['homepage-1997', 'web2-2005', 'social-2011', 'platform-2018', 'ai-2024'];
    eras.forEach((eraId) => {
      SHOP_TABS.forEach((tab) => {
        const text = readText(renderShopBody(quiet(eraId), tab, VIEW));
        assert.doesNotMatch(text, TWO_DECIMALS_AT_MOST, `${eraId} ${tab}: ${text.match(TWO_DECIMALS_AT_MOST)?.[0] ?? ''}`);
      });
    });
  });
});

describe('a feature’s name in the specializations', () => {
  /** A photo site in 2005, so Reviews & local is open to it in 2011. */
  const in2011 = (): GameState => withLevel({ ...quiet('social-2011'), specializationIds: ['photos'] }, 'map-mashup', 3);

  it('is the one the Build tab uses: the map mashup of 2005 is a check-in map by 2011', () => {
    const labels = calculateSpecializationProgress(in2011(), 'reviews').map((progress) => progress.label);
    assert.ok(labels.some((label) => label.includes(getFeatureDisplayName('map-mashup', 'social-2011'))), labels.join(' | '));
    assert.ok(labels.every((label) => !label.includes(FEATURES_BY_ID['map-mashup'].name)), labels.join(' | '));
  });

  it('on the Specialize tab too', () => {
    const tab = renderSpecializeTab(in2011(), ['reviews']);
    assert.ok(tab.includes('Check-in map'));
    assert.ok(!tab.includes('Map mashup'));
  });
});

describe('levels a feature gains by itself', () => {
  /** A photo site in 2011 whose users have uploaded far more than it ever built. */
  const gifted = (): GameState => {
    const built = withLevel({ ...quiet('social-2011'), purchasedUpgradeIds: [...quiet('social-2011').purchasedUpgradeIds, SUNSET_SKILL] }, GALLERY, BUILT);
    return addFeatureLevels(built, GALLERY, GIFTED);
  };

  it('are counted as free, and the price counts only the levels you built', () => {
    const state = gifted();
    assert.equal(state.featureLevels[GALLERY], BUILT + GIFTED);
    assert.equal(state.freeLevels[GALLERY], GIFTED);
    assert.equal(countBuiltLevels(state, GALLERY), BUILT);
    assert.ok(calculateNextFeatureCost(state, GALLERY) < calculateNextFeatureCost({ ...state, freeLevels: { ...state.freeLevels, [GALLERY]: 0 } }, GALLERY));
  });

  it('never leave fewer than none built, whatever level the playtest tools set', () => {
    const lowered = withLevel(gifted(), GALLERY, BUILT);
    assert.equal(countBuiltLevels(lowered, GALLERY), 0);
    assert.equal(calculateNextFeatureCost(lowered, GALLERY), calculateNextFeatureCost(withLevel(quiet('social-2011'), GALLERY, 0), GALLERY));
  });

  it('come every half minute from Users upload without raising the gallery’s price', () => {
    const base = quiet('web2-2005');
    const photos = withLevel({ ...base, specializationIds: ['photos'], purchasedUpgradeIds: [...base.purchasedUpgradeIds, 'learn-exif', 'users-upload'] }, GALLERY, BUILT);
    const later = advanceSimulation(photos, UPLOADS * UPLOAD_EVERY_MS, 'offline').state;
    assert.equal(later.featureLevels[GALLERY], BUILT + UPLOADS);
    assert.equal(later.freeLevels[GALLERY], UPLOADS);
    assert.equal(calculateNextFeatureCost(later, GALLERY), calculateNextFeatureCost(photos, GALLERY));
  });

  it('go first when you sunset, for nothing back: no more money from levels you never paid for', () => {
    const state = gifted();
    assert.ok(isNextSunsetFree(state, GALLERY));
    assert.equal(calculateSunsetTradeIn(state, GALLERY), 0);
    const sunset = sunsetLevel(state, GALLERY);
    assert.equal(sunset.money, state.money);
    assert.equal(sunset.freeLevels[GALLERY], GIFTED - 1);
    assert.equal(countBuiltLevels(sunset, GALLERY), BUILT, 'the levels you paid for stay');
  });

  it('once they’re gone, a sunset pays half a built level back again', () => {
    const state = { ...gifted(), freeLevels: { ...gifted().freeLevels, [GALLERY]: 0 } };
    const onlyBuilt = withLevel(state, GALLERY, BUILT);
    assert.ok(!isNextSunsetFree(onlyBuilt, GALLERY));
    assert.ok(calculateSunsetTradeIn(onlyBuilt, GALLERY) > 0);
    assert.equal(sunsetLevel(onlyBuilt, GALLERY).money, onlyBuilt.money + calculateSunsetTradeIn(onlyBuilt, GALLERY));
  });

  it('are said on the card, and its Sunset button promises no money for them', () => {
    const card = renderShopBody(gifted(), 'build', VIEW);
    assert.ok(card.includes(`${GIFTED} of its levels came by themselves: its price counts only the ${BUILT} you built.`));
    assert.match(card, /data-action="sunset-level" data-id="photo-gallery">Sunset<\/button>/);
    assert.ok(readText(card).includes('pays nothing back'));
  });

  it('stay free across a save, and a save from before has none', () => {
    const state = gifted();
    const saved = JSON.parse(JSON.stringify(state)) as GameState;
    assert.equal(restoreGameState({ ...saved, saveVersion: SAVE_VERSION }, SEED)?.freeLevels[GALLERY], GIFTED);
    const { freeLevels: _dropped, ...older } = saved;
    assert.equal(restoreGameState({ ...older, saveVersion: SAVE_VERSION }, SEED)?.freeLevels[GALLERY], 0);
  });
});

describe('buy all you can afford', () => {
  const learnable = (state: GameState): readonly UpgradeId[] => getAvailableSkillIds(state);
  const at2005 = (money: number): GameState => ({ ...quiet('web2-2005', money), purchasedUpgradeIds: quiet('web2-2005').purchasedUpgradeIds.filter((id) => UPGRADES_BY_ID[id].eraId !== 'web2-2005') });

  it('buys the cheapest first, as far as the money goes', () => {
    const start = at2005(0);
    const costs = [...listBuyAllCandidates(start, 'skill')].map((id) => calculateUpgradeCost(start, id)).sort((first, second) => first - second);
    assert.ok(costs.length >= 3, 'something to buy');
    const [cheapest = 0, second = 0] = costs;
    const state = { ...start, money: cheapest + second };
    const bought = buyAllAffordable(state, 'skill');
    assert.equal(bought.purchasedUpgradeIds.length - state.purchasedUpgradeIds.length, 2);
    assert.equal(bought.money, 0);
    assert.equal(buyAllAffordable({ ...start, money: cheapest - 1 }, 'skill').purchasedUpgradeIds.length, start.purchasedUpgradeIds.length, 'nothing affordable, nothing bought');
  });

  it('buys only what was listed when pressed, not what that reveals', () => {
    const state = at2005(RICH);
    const listed = new Set(listBuyAllCandidates(state, 'skill'));
    const bought = buyAllAffordable(state, 'skill').purchasedUpgradeIds.filter((id) => !state.purchasedUpgradeIds.includes(id));
    assert.ok(bought.every((id) => listed.has(id)));
    assert.equal(bought.length, listed.size);
    assert.ok(learnable(state).length >= listed.size);
  });

  it('leaves a framework and a hire to you', () => {
    const base = createPlaytestState('platform-2018', 'start', SEED, 'react');
    const undecided: GameState = { ...base, hazardCountdownsMs: QUIET_HAZARDS, money: RICH, purchasedUpgradeIds: base.purchasedUpgradeIds.filter((id) => !isFrameworkSkill(id) && !isHire(id)) };
    BUY_ALL_KINDS.forEach((kind: BuyAllKind) => {
      const bought = buyAllAffordable(undecided, kind).purchasedUpgradeIds;
      assert.ok(bought.every((id) => !isFrameworkSkill(id) && !isHire(id)), kind);
    });
    assert.ok(listLeftToYou(undecided, 'skill').some(isFrameworkSkill), 'a framework is on offer, and left alone');
    assert.ok(getRevealedBoostIds(undecided).some(isHire) === listLeftToYou(undecided, 'boost').some(isHire));
  });

  it('shows at the top of the Learn and Upgrades tabs, saying what it skips and why', () => {
    const base = createPlaytestState('platform-2018', 'start', SEED, 'react');
    const undecided: GameState = { ...base, money: 0, purchasedUpgradeIds: base.purchasedUpgradeIds.filter((id) => !isFrameworkSkill(id)) };
    const learn = renderShopBody(undecided, 'learn', VIEW);
    assert.match(learn, /data-action="buy-all" data-id="skill" data-cost="\d+" data-buy-all>Learn all you can afford<\/button>/);
    assert.match(readText(learn), /Skips .*: a framework is a choice for the whole run\./);
    const upgrades = renderShopBody(quiet('web2-2005', 0), 'upgrades', VIEW);
    const boosts = listBuyAllCandidates(quiet('web2-2005', 0), 'boost');
    assert.equal(upgrades.includes('Buy all you can afford'), boosts.length >= 2);
  });

  it('isn’t there with fewer than two things to buy: a card’s own button does the same', () => {
    const state = quiet('web2-2005', 0);
    const one = listBuyAllCandidates(state, 'skill').slice(1);
    const nearlyDone: GameState = { ...state, purchasedUpgradeIds: [...state.purchasedUpgradeIds, ...one] };
    assert.ok(listBuyAllCandidates(nearlyDone, 'skill').length < 2);
    assert.ok(!renderShopBody(nearlyDone, 'learn', VIEW).includes('data-action="buy-all"'));
  });
});

/** A browser's wake lock, played by the test: it can grant one, say no, or take its time answering. */
class FakeLock implements HeldWakeLock {
  released = false;

  release(): Promise<void> {
    this.released = true;
    return Promise.resolve();
  }
}

interface FakeBrowser {
  readonly requester: WakeLockRequester;
  readonly locks: FakeLock[];
  isVisible: boolean;
  refusals: number;
}

function createFakeBrowser(isRefusing = false): FakeBrowser {
  const browser: FakeBrowser = {
    locks: [],
    isVisible: true,
    refusals: 0,
    requester: {
      request: () => {
        if (isRefusing) return Promise.reject(new Error('NotAllowedError'));
        const lock = new FakeLock();
        browser.locks.push(lock);
        return Promise.resolve(lock);
      },
    },
  };
  return browser;
}

function lockFor(browser: FakeBrowser): ScreenWakeLock {
  return createScreenWakeLock({ requester: browser.requester, isPageVisible: () => browser.isVisible, onRefused: () => (browser.refusals += 1) });
}

const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

describe('keep the screen awake', () => {
  it('holds the screen while on, and lets go when turned off', async () => {
    const browser = createFakeBrowser();
    const wakeLock = lockFor(browser);
    wakeLock.setWanted(true);
    await settle();
    assert.equal(browser.locks.length, 1);
    wakeLock.setWanted(false);
    assert.equal(browser.locks[0]?.released, true);
  });

  it('asks again when the page comes back, after the browser let go of it on the way out', async () => {
    const browser = createFakeBrowser();
    const wakeLock = lockFor(browser);
    wakeLock.setWanted(true);
    await settle();
    wakeLock.renew();
    assert.equal(browser.locks.length, 1, 'still held: nothing to ask for');
    browser.locks[0]?.release();
    wakeLock.renew();
    await settle();
    assert.equal(browser.locks.length, 2);
  });

  it('waits for a hidden page to come into view before asking', async () => {
    const browser = createFakeBrowser();
    browser.isVisible = false;
    const wakeLock = lockFor(browser);
    wakeLock.setWanted(true);
    await settle();
    assert.equal(browser.locks.length, 0);
    browser.isVisible = true;
    wakeLock.renew();
    await settle();
    assert.equal(browser.locks.length, 1);
  });

  it('gives a lock straight back if it was turned off while the browser was answering', async () => {
    const browser = createFakeBrowser();
    const wakeLock = lockFor(browser);
    wakeLock.setWanted(true);
    wakeLock.setWanted(false);
    await settle();
    assert.equal(browser.locks[0]?.released, true);
  });

  it('turns itself off when the browser says no, and says so, once', async () => {
    const browser = createFakeBrowser(true);
    const wakeLock = lockFor(browser);
    wakeLock.setWanted(true);
    await settle();
    assert.equal(browser.refusals, 1);
    wakeLock.renew();
    await settle();
    assert.equal(browser.refusals, 1, 'off now: coming back into view asks nothing');
  });

  it('does nothing at all in a browser without one', () => {
    const wakeLock = createScreenWakeLock({ requester: null, isPageVisible: () => true, onRefused: () => assert.fail('nothing to refuse') });
    wakeLock.setWanted(true);
    wakeLock.renew();
  });

  it('is a switch in Options: on, off, or after a no, try again; not offered where it can’t work', () => {
    assert.equal(flipScreenAwake('off'), 'on');
    assert.equal(flipScreenAwake('refused'), 'on');
    assert.equal(flipScreenAwake('on'), 'off');
    assert.equal(describeScreenAwakeSetting(false, 'on'), 'unsupported');
    assert.equal(describeScreenAwakeSetting(true, 'refused'), 'refused');
    const options = (screenAwake: ScreenAwakeSetting): string => renderOptions({ state: quiet('homepage-1997'), legacy: EMPTY_LEGACY, isPlaytestEnabled: false, screenAwake }, 'menu');
    assert.match(options('off'), /Keep the screen awake[\s\S]*data-action="toggle-screen-awake">Turn on</);
    assert.match(options('on'), /data-action="toggle-screen-awake">Turn off</);
    assert.match(options('refused'), /Your browser said no[\s\S]*>Try again</);
    assert.ok(!options('unsupported').includes('Keep the screen awake'));
  });
});
