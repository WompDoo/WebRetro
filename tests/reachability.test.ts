import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ACHIEVEMENTS_BY_ID,
  createPlaytestState,
  EMPTY_LEGACY,
  ERAS_BY_ID,
  FEATURES_BY_ID,
  findItemOwner,
  getEraIndex,
  getFeatureFirstRun,
  SPECIALIZATIONS_BY_ID,
  SPECIALIZATIONS_FROM_RUN,
  SPECIALIZED_ERA_IDS,
  TREE_IDS,
  UPGRADES_BY_ID,
} from '../src/engine';
import type { EraId, EraStatId, FeatureId, GameState, SpecializationCondition, SpecializationId, SpecializedEraId } from '../src/engine';
import { renderShopBody } from '../src/ui/render-shop';
import { QUIET_HAZARDS } from './quiet-hazards';

/**
 * A sweep a tester asked for: every specialization can be unlocked, and every achievement earned, by a player who
 * doesn't know the code. Each check here stands for a way one of them was, or could be, out of reach.
 */

const SEED = 61;
const VIEW = { isScrollJackingOn: true, foundSpecializationIds: [] };

const isAtOrBefore = (first: EraId, second: EraId): boolean => getEraIndex(first) <= getEraIndex(second);
const isRetiredBy = (featureId: FeatureId, eraId: EraId): boolean => {
  const { sunsetIn } = FEATURES_BY_ID[featureId];
  return sunsetIn !== null && isAtOrBefore(sunsetIn, eraId);
};

function listFeatureConditions(id: SpecializationId): readonly Extract<SpecializationCondition, { readonly featureId: FeatureId }>[] {
  return SPECIALIZATIONS_BY_ID[id].unlock.flatMap((condition) => ('featureId' in condition ? [condition] : []));
}

/**
 * The trouble each era stat counts, and the eras it comes in: spikes need a server to overload, spam needs comments
 * on the page, DDoS arrives with 2011 and AI scrapers with 2024. Catching fire is up to you, in any era.
 */
const TROUBLE_COMES_IN: Readonly<Record<EraStatId, (eraId: EraId) => boolean>> = {
  'on-fire': () => true,
  'spikes-ridden-out': (eraId) => ERAS_BY_ID[eraId].hasServerLoad,
  'spam-cleaned': (eraId) => isAtOrBefore('web2-2005', eraId) && !isRetiredBy('comments', eraId),
  'ddos-cleaned': (eraId) => isAtOrBefore('social-2011', eraId),
  'scrapers-cleaned': (eraId) => isAtOrBefore('ai-2024', eraId),
};

/** One per era, each grown out of one already on the site, or an open door: every site a second run can build. */
function listReachableStacks(): readonly (readonly SpecializationId[])[] {
  const grows = (stack: readonly SpecializationId[], id: SpecializationId): boolean => {
    const { parents } = SPECIALIZATIONS_BY_ID[id];
    return parents.length === 0 || parents.some((parent) => stack.includes(parent));
  };
  const ofEra = (eraId: SpecializedEraId): readonly SpecializationId[] => TREE_IDS.filter((id) => SPECIALIZATIONS_BY_ID[id].eraId === eraId);
  return SPECIALIZED_ERA_IDS.reduce<readonly (readonly SpecializationId[])[]>(
    (stacks, eraId) => stacks.flatMap((stack) => [stack, ...ofEra(eraId).filter((id) => grows(stack, id)).map((id) => [...stack, id])]),
    [[]],
  );
}

describe('every specialization can be unlocked', () => {
  it('asks only for features its era has, open to every site and not yet gone out of fashion', () => {
    TREE_IDS.forEach((id) => {
      const { eraId } = SPECIALIZATIONS_BY_ID[id];
      listFeatureConditions(id).forEach((condition) => {
        const label = `${id}: ${condition.featureId}`;
        assert.ok(isAtOrBefore(FEATURES_BY_ID[condition.featureId].eraId, eraId), `${label} comes later`);
        assert.ok(getFeatureFirstRun(condition.featureId) <= SPECIALIZATIONS_FROM_RUN, `${label} comes in a later run`);
        assert.equal(findItemOwner(condition.featureId), null, `${label} is another specialization's own`);
        // Given up counts once it has retired: that is more gone than off.
        if (condition.kind !== 'switched-off') assert.ok(!isRetiredBy(condition.featureId, eraId), `${label} has retired`);
      });
    });
  });

  it('asks only for skills any site can learn by then', () => {
    TREE_IDS.forEach((id) => {
      const { eraId, unlock } = SPECIALIZATIONS_BY_ID[id];
      unlock.forEach((condition) => {
        if (condition.kind !== 'skill') return;
        assert.ok(isAtOrBefore(UPGRADES_BY_ID[condition.upgradeId].eraId, eraId), `${id}: ${condition.upgradeId}`);
        assert.equal(findItemOwner(condition.upgradeId), null, `${id}: ${condition.upgradeId}`);
      });
    });
  });

  it('asks for trouble its own era brings', () => {
    TREE_IDS.forEach((id) => {
      const { eraId, unlock } = SPECIALIZATIONS_BY_ID[id];
      unlock.forEach((condition) => {
        if (condition.kind === 'era-stat') assert.ok(TROUBLE_COMES_IN[condition.stat](eraId), `${id}: ${condition.stat}`);
      });
    });
  });

  it('grows only out of earlier eras, so every one has a way in', () => {
    TREE_IDS.forEach((id) => {
      SPECIALIZATIONS_BY_ID[id].parents.forEach((parent) => assert.ok(getEraIndex(SPECIALIZATIONS_BY_ID[parent].eraId) < getEraIndex(SPECIALIZATIONS_BY_ID[id].eraId), `${id} < ${parent}`));
    });
    const reachable = new Set(listReachableStacks().flat());
    TREE_IDS.forEach((id) => assert.ok(reachable.has(id), id));
  });

  it('points at the ones out of view: the features to lean on, without their names', () => {
    const state: GameState = { ...createPlaytestState('web2-2005', 'start', SEED, 'react'), hazardCountdownsMs: QUIET_HAZARDS, runNumber: SPECIALIZATIONS_FROM_RUN };
    const tab = renderShopBody(state, 'specialize', VIEW);
    assert.match(tab, /Nothing in view yet\. \d+ are possible for your site this era, out of view until you’re half way there\. Put more of what you build into [^<]*Blog[^<]* to find out/);
    assert.equal(tab.match(/Nothing in view yet/g)?.length, 1, 'one note, not two');
    assert.doesNotMatch(tab, /Photo sharing|Blog network|Video site/, 'no names before they come into view');
    assert.doesNotMatch(tab, /Wiki/, 'and nothing about the secret ones');
  });
});

describe('a condition that isn’t just building', () => {
  const inEra = (eraId: SpecializedEraId, held: readonly SpecializationId[]): GameState => ({
    ...createPlaytestState(eraId, 'end', SEED, 'react'),
    hazardCountdownsMs: QUIET_HAZARDS,
    runNumber: SPECIALIZATIONS_FROM_RUN,
    specializationIds: held,
  });
  const cardOf = (state: GameState, id: SpecializationId): string => {
    const tab = renderShopBody(state, 'specialize', { ...VIEW, foundSpecializationIds: [id] });
    const start = tab.indexOf(`data-specialization="${id}"`);
    return tab.slice(start, tab.indexOf('</article>', start));
  };

  it('says how, while it is still to do: where the switch is, what makes a phone page lighter', () => {
    assert.match(cardOf(inEra('web2-2005', []), 'photos'), /Flash intro switched off[\s\S]*Switch it off on its Build card/);
    assert.match(cardOf(inEra('platform-2018', ['photos']), 'stories'), /Fewer ads, refactored or sunset features, and old features switched off all make the page lighter/);
  });

  it('drops the how once it is done', () => {
    const state = inEra('web2-2005', []);
    const flashOff = { ...state, switchedOffFeatureIds: [...state.switchedOffFeatureIds, 'flash-intro' as const] };
    assert.doesNotMatch(cardOf(flashOff, 'photos'), /Switch it off on its Build card/);
  });
});

describe('every achievement can be earned', () => {
  const lastEra: GameState = { ...createPlaytestState('ai-2024', 'end', SEED, 'react'), hazardCountdownsMs: QUIET_HAZARDS, runNumber: SPECIALIZATIONS_FROM_RUN };
  const isEarnedBySomeSite = (achievementId: 'pivot-to-video' | 'full-stack' | 'move-fast'): boolean =>
    listReachableStacks().some((stack) => ACHIEVEMENTS_BY_ID[achievementId].isEarned({ ...lastEra, specializationIds: stack, infections: [{ id: 1, kind: 'broken-build', featureId: 'stories', ageMs: 0, minigameId: 'fix-build' }] }, EMPTY_LEGACY));

  it('Pivot to video: a news site can become a video site without Serial founder', () => {
    assert.ok(isEarnedBySomeSite('pivot-to-video'));
  });

  it('Full stack and Move fast: sites a second run can build', () => {
    assert.ok(isEarnedBySomeSite('full-stack'));
    assert.ok(isEarnedBySomeSite('move-fast'));
  });

  it('Link farm: fifty Backlinks, about four runs saved', () => {
    const farm = ACHIEVEMENTS_BY_ID['link-farm'];
    assert.equal(farm.isEarned(lastEra, { ...EMPTY_LEGACY, backlinks: 49 }), false);
    assert.ok(farm.isEarned(lastEra, { ...EMPTY_LEGACY, backlinks: 50 }));
    assert.match(farm.description, /50 Backlinks/);
  });
});
