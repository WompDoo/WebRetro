import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { advanceEra, createPlaytestState, FEATURE_IDS, MAX_REFACTORS } from '../src/engine';
import type { GameState } from '../src/engine';
import { findCursorLevelOnPage } from '../src/ui/cursors';
import { renderShopBody } from '../src/ui/render-shop';
import { createShopScroll } from '../src/ui/shop-scroll';
import { QUIET_HAZARDS } from './quiet-hazards';

/**
 * A fourth playtest round: a card's weight with ten decimals, shop tabs that shared one scroll position, and a glitter
 * cursor that outlived its feature.
 */

const SEED = 83;
const SECOND_RUN = 2;
const VIEW = { isScrollJackingOn: true, foundSpecializationIds: [] };
const SCROLLED = 1_200;
const ALSO_SCROLLED = 300;
const CURSOR_LEVEL = 60;

describe('a feature card’s weight', () => {
  it('reads like the other numbers, however many refactors halved it', () => {
    const state = createPlaytestState('platform-2018', 'end', SEED, 'react');
    const refactored: GameState = { ...state, refactorCounts: Object.fromEntries(FEATURE_IDS.map((featureId) => [featureId, MAX_REFACTORS])) as GameState['refactorCounts'] };
    const weights = renderShopBody(refactored, 'build', VIEW).match(/\+[\d.]+ KB/g) ?? [];
    assert.ok(weights.length > 0);
    weights.forEach((weight) => assert.match(weight, /^\+\d+(\.\d{1,2})? KB$/, weight));
  });
});

describe('the shop’s tabs', () => {
  it('each keep their own scroll: a new one opens at the top, and a tab you come back to where you left it', () => {
    const scroll = createShopScroll('build');
    assert.equal(scroll.switchTo('build', SCROLLED), null, 'same tab: leave the scroll alone');
    assert.equal(scroll.switchTo('security', SCROLLED), 0, 'Ops opens at the top, not deep among the security items');
    assert.equal(scroll.switchTo('build', ALSO_SCROLLED), SCROLLED, 'back to Build where you left it');
    assert.equal(scroll.switchTo('security', 0), ALSO_SCROLLED);
  });
});

describe('the custom cursor', () => {
  const withCursor = (state: GameState): GameState => ({ ...state, runNumber: SECOND_RUN, hazardCountdownsMs: QUIET_HAZARDS, featureLevels: { ...state.featureLevels, 'custom-cursor': CURSOR_LEVEL } });

  it('shows while its feature is on the page', () => {
    assert.equal(findCursorLevelOnPage(withCursor(createPlaytestState('web2-2005', 'end', SEED, 'react'))), CURSOR_LEVEL);
  });

  it('goes back to the plain pointer once the relaunch into 2011 retires it', () => {
    const retired = advanceEra(withCursor(createPlaytestState('web2-2005', 'end', SEED, 'react')));
    assert.equal(retired.eraId, 'social-2011');
    assert.equal(retired.featureLevels['custom-cursor'], CURSOR_LEVEL, 'the levels stay in the save');
    assert.equal(findCursorLevelOnPage(retired), 0);
  });

  it('goes back to the plain pointer while it is switched off', () => {
    const state = withCursor(createPlaytestState('web2-2005', 'end', SEED, 'react'));
    assert.equal(findCursorLevelOnPage({ ...state, switchedOffFeatureIds: [...state.switchedOffFeatureIds, 'custom-cursor'] }), 0);
  });
});
