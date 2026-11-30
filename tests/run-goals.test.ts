import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ACHIEVEMENT_IDS, ACHIEVEMENTS_BY_ID, advanceEra, createPlaytestState, DEFENSES_BY_ID, EMPTY_LEGACY, notePlaytestUsed, recordAchievements, UPGRADES_BY_ID } from '../src/engine';
import type { AchievementId, DefenseId, GameState, LegacyState } from '../src/engine';
import { renderEndingAct } from '../src/ui/ending';
import { renderPlaytestPanel } from '../src/ui/playtest';
import { renderBadgeDetail } from '../src/ui/render-achievements';
import { renderShopBody } from '../src/ui/render-shop';
import { QUIET_HAZARDS } from './quiet-hazards';

/**
 * A tester finished a run with no hires and no security, and expected Do it yourself and Security through obscurity.
 * A clean run earns both, in the engine and in the page; what was missing was any way to see where a run stood.
 * Run-long achievements now say it, the playtest tools say what they cost before they're used, and the ad deals that
 * cut pop-ups sit with the ads instead of counting as security.
 */

const SEED = 71;
const HIRE_PREFIX = 'hire-';
const SECOND_RUN = 2;
const VIEW = { isScrollJackingOn: true, foundSpecializationIds: [] };

/** The end of 2024 with nothing bought that a run-long goal forbids: no hires, no defenses, no framework, no ads. */
function cleanEnd(): GameState {
  const state = createPlaytestState('ai-2024', 'end', SEED, 'react');
  return {
    ...state,
    hazardCountdownsMs: QUIET_HAZARDS,
    runNumber: SECOND_RUN,
    ownedDefenseIds: [],
    enabledDefenseIds: [],
    purchasedUpgradeIds: state.purchasedUpgradeIds.filter((id) => !id.startsWith(HIRE_PREFIX) && !['learn-react', 'nextjs-ssr'].includes(id)),
    runStats: { ...state.runStats, usedPlaytest: false, hasPlacedAd: false },
    adCount: 0,
  };
}

const withDefense = (state: GameState, defenseId: DefenseId): GameState => ({ ...state, ownedDefenseIds: [defenseId], enabledDefenseIds: [defenseId] });
const earnedAtFinish = (state: GameState, legacy: LegacyState = EMPTY_LEGACY): readonly AchievementId[] => recordAchievements(legacy, advanceEra(state)).achievementIds;
const detail = (state: GameState, id: AchievementId): string => renderBadgeDetail(state, EMPTY_LEGACY, id);

describe('finishing a run that kept its goals', () => {
  it('earns Do it yourself and Security through obscurity together', () => {
    const earned = earnedAtFinish(cleanEnd());
    assert.ok(earned.includes('do-it-yourself'));
    assert.ok(earned.includes('security-through-obscurity'));
  });

  it('counts security only: a pop-up-free ad deal is an ad, and still earns it', () => {
    const adDeals = Object.values(DEFENSES_BY_ID).filter((defense) => !defense.isSecurity).map((defense) => defense.id);
    assert.deepEqual([...adDeals].sort(), ['no-popups', 'premium-ad-network']);
    adDeals.forEach((defenseId) => assert.ok(earnedAtFinish(withDefense(cleanEnd(), defenseId)).includes('security-through-obscurity'), defenseId));
    assert.equal(earnedAtFinish(withDefense(cleanEnd(), 'antivirus')).includes('security-through-obscurity'), false);
  });
});

describe('where a run stands on its run-long goals', () => {
  it('says it is on track, while it is', () => {
    assert.match(detail(cleanEnd(), 'do-it-yourself'), /On track this run: finish it to earn this\./);
    assert.match(detail(cleanEnd(), 'security-through-obscurity'), /On track this run/);
  });

  it('says what missed it, by name', () => {
    const hired = { ...cleanEnd(), purchasedUpgradeIds: [...cleanEnd().purchasedUpgradeIds, 'hire-little-brother' as const] };
    assert.match(detail(hired, 'do-it-yourself'), new RegExp(`Missed this run: you hired help \\(${UPGRADES_BY_ID['hire-little-brother'].name}\\)\\. Your next run can still earn it\\.`));
    assert.match(detail(withDefense(cleanEnd(), 'captcha'), 'security-through-obscurity'), /Missed this run: you bought CAPTCHA/);
    const framed = { ...cleanEnd(), purchasedUpgradeIds: createPlaytestState('ai-2024', 'end', SEED, 'vue').purchasedUpgradeIds };
    assert.match(detail(framed, 'jquery-forever'), /Missed this run: you picked Vue/);
    assert.match(detail(framed, 'react-developer'), /Missed this run: you picked Vue/);
    assert.match(detail(framed, 'vue-developer'), /On track this run/);
    assert.match(detail({ ...cleanEnd(), runStats: { ...cleanEnd().runStats, hasPlacedAd: true } }, 'ad-free-web'), /Missed this run: you put up an ad/);
    assert.match(detail({ ...cleanEnd(), specializationIds: ['shop'] }, 'just-a-homepage'), /Missed this run: your site became an online shop/);
  });

  it('says when the playtest tools took a run out of the running', () => {
    assert.match(detail(notePlaytestUsed(cleanEnd()), 'do-it-yourself'), /Not this run: it used the playtest tools/);
  });

  it('keeps quiet on tiles that don’t show what they ask yet, and on achievements that aren’t run-long', () => {
    const early = { ...createPlaytestState('homepage-1997', 'start', SEED, 'react'), runNumber: 1 };
    assert.match(detail(early, 'react-developer'), /<i>Not yet<\/i>/, 'blurred until 2018');
    assert.match(detail(cleanEnd(), 'bobby-tables'), /<i>Not yet<\/i>/);
  });

  it('has a reason for every goal that a finish earns, and only for those', () => {
    const runLong = ACHIEVEMENT_IDS.filter((id) => ACHIEVEMENTS_BY_ID[id].findMiss !== null);
    assert.deepEqual([...runLong].sort(), ['ad-free-web', 'angular-developer', 'do-it-yourself', 'jquery-forever', 'just-a-homepage', 'react-developer', 'security-through-obscurity', 'vue-developer']);
  });
});

describe('the playtest tools', () => {
  const view = { speed: 1, hasBackup: false } as const;

  it('say what they cost before the first one is used, game speed included', () => {
    assert.match(renderPlaytestPanel(cleanEnd(), view), /Any tool below, game speed too, stops this run earning achievements/);
    assert.match(renderPlaytestPanel(notePlaytestUsed(cleanEnd()), view), /This run has used the tools, so it earns no achievements now/);
  });

  it('are named at the ending of a run they touched, and only then', () => {
    const touched = advanceEra(notePlaytestUsed(cleanEnd()));
    assert.match(renderEndingAct(touched, 'credits', null, EMPTY_LEGACY), /This run used the playtest tools, so it earned no achievements/);
    assert.doesNotMatch(renderEndingAct(advanceEra(cleanEnd()), 'credits', null, EMPTY_LEGACY), /playtest tools/);
  });
});

describe('the Ops tab', () => {
  it('sells the pop-up-free ad deals with the ads, and security under Security', () => {
    const tab = renderShopBody({ ...createPlaytestState('web2-2005', 'end', SEED, 'react'), ownedDefenseIds: [] }, 'security', VIEW);
    const security = tab.indexOf('>Security</h3>');
    const hosting = tab.indexOf('>Hosting</h3>');
    assert.ok(tab.indexOf('data-id="premium-ad-network"') < hosting, 'the ad network with Monetization');
    assert.ok(tab.indexOf('data-id="antivirus"') > security, 'antivirus under Security');
    assert.ok(tab.indexOf('data-id="captcha"') > security, 'CAPTCHA under Security');
  });
});
