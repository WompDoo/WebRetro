import {
  BUFF_IDS,
  BUFFS_BY_ID,
  canCertificateExpire,
  CRASH_FIRST_RUN,
  ERA_IDS,
  ERAS_BY_ID,
  formatMoney,
  FRAMEWORK_IDS,
  FRAMEWORKS_BY_ID,
  getEraIndex,
  MINIGAME_IDS,
  OPPORTUNITIES_BY_KIND,
  OPPORTUNITY_KINDS,
  SPECIALIZATION_IDS,
  SPECIALIZATIONS_BY_ID,
  UPGRADES_BY_ID,
  isCrashFolded,
} from '../engine';
import type { EraId, GameState, OpportunityKind } from '../engine';
import { CURSOR_TIERS } from './cursors';
import { escapeHtml } from './dom';
import { MINIGAME_NAMES } from './minigame-names';

/** Game speed for idle testing: one real second runs this many game seconds. */
export type PlaytestSpeed = 1 | 10 | 60;
export const PLAYTEST_SPEEDS: readonly PlaytestSpeed[] = [1, 10, 60];
export const PLAYTEST_INCOME_SECONDS = 600;
export const PLAYTEST_MONEY_FACTOR = 10;


/** The tap gesture: five taps on the money within this long. */
const UNLOCK_TAPS = 5;
const UNLOCK_WINDOW_MS = 2_000;

export interface PlaytestView {
  readonly speed: PlaytestSpeed;
  readonly hasBackup: boolean;
}

/** On when the address asks for it: ?playtest or #playtest. */
export function isPlaytestRequested(location: Location): boolean {
  return new URLSearchParams(location.search).has('playtest') || location.hash === '#playtest';
}

/** Counts quick taps on the money. Returns true on the fifth tap within two seconds. */
export function createTapCounter(now: () => number): () => boolean {
  let taps: readonly number[] = [];
  return () => {
    const at = now();
    taps = [...taps.filter((tap) => at - tap < UNLOCK_WINDOW_MS), at];
    const isUnlocked = taps.length >= UNLOCK_TAPS;
    if (isUnlocked) taps = [];
    return isUnlocked;
  };
}

function button(action: string, id: string, label: string, extra = ''): string {
  return `<button type="button" class="ghost-button" data-action="${action}" data-id="${escapeHtml(id)}"${extra}>${escapeHtml(label)}</button>`;
}

/** An era whose skills include the framework wars: its end comes in one flavour per framework. */
/** From the framework wars on, the site the preset ends with was built in one of them: let the playtester pick. */
function hasFrameworkChoice(eraId: EraId): boolean {
  return FRAMEWORK_IDS.some((frameworkId) => getEraIndex(UPGRADES_BY_ID[FRAMEWORKS_BY_ID[frameworkId].skillId].eraId) <= getEraIndex(eraId));
}

function renderEndJumps(eraId: EraId): string {
  return hasFrameworkChoice(eraId)
    ? FRAMEWORK_IDS.map((frameworkId) => button('playtest-jump', `${eraId}:end:${frameworkId}`, `End: ${FRAMEWORKS_BY_ID[frameworkId].name}`)).join('')
    : button('playtest-jump', `${eraId}:end`, 'End: ready to relaunch');
}

function renderEraJumps(state: GameState): string {
  // The eras the game plays: the crash is content folded into 1997, never a place to jump to.
  const rows = ERA_IDS.filter((eraId) => !isCrashFolded(eraId)).map((eraId) => {
    const era = ERAS_BY_ID[eraId];
    const current = state.eraId === eraId ? ' <span class="playtest-here">you are here</span>' : '';
    return `<li class="playtest-era"><span><b>${era.year}</b> ${escapeHtml(era.name)}${current}</span><span class="playtest-buttons">${button('playtest-jump', `${eraId}:start`, 'Start')}${renderEndJumps(eraId)}</span></li>`;
  }).join('');
  return `<h3 class="playtest-heading">Jump to an era</h3><ul class="playtest-eras">${rows}</ul>`;
}

function renderBackup(view: PlaytestView): string {
  return view.hasBackup
    ? `<p class="playtest-note">Your own game is backed up. ${button('playtest-restore', 'own', 'Back to my own game')}</p>`
    : '<p class="playtest-note">Jumping replaces the game you’re playing; the first jump backs it up so you can come back.</p>';
}

function renderMoney(state: GameState): string {
  return `<h3 class="playtest-heading">Money</h3><p class="playtest-buttons">${button('playtest-income', 'ten-minutes', '+10 minutes of income')}${button('playtest-money', 'times-ten', `Money ×${PLAYTEST_MONEY_FACTOR} (now ${formatMoney(state.money)})`)}</p>`;
}

function renderMinigames(): string {
  const buttons = MINIGAME_IDS.map((minigameId) => button('playtest-minigame', minigameId, MINIGAME_NAMES[minigameId])).join('');
  return `<h3 class="playtest-heading">Play a minigame</h3><p class="playtest-buttons">${buttons}</p>`;
}

function renderHazards(state: GameState): string {
  const noServer = ERAS_BY_ID[state.eraId].hasServerLoad ? '' : ' disabled title="1997 has no server to overload"';
  const noCertificate = canCertificateExpire(state) ? '' : ' disabled title="No certificate renewed by hand: buy an SSL certificate under Ops"';
  return `<h3 class="playtest-heading">Hazards</h3><p class="playtest-buttons">${button('playtest-popup', 'popup', 'Pop-up')}${button('playtest-spike', 'spike', 'Traffic spike', noServer)}${button('playtest-certificate', 'certificate', 'Expire the certificate', noCertificate)}</p>`;
}

/** Why an offer can't come yet: it would boost nothing. */
const OFFER_UNAVAILABLE: Readonly<Record<OpportunityKind, string>> = {
  'sponsor-slot': 'No banners to sponsor yet: run some ads first',
  'launch-day': 'Nothing to launch yet: build something first',
};

function renderOfferButton(state: GameState, kind: OpportunityKind): string {
  const unavailable = OPPORTUNITIES_BY_KIND[kind].isUseful(state) ? '' : ` disabled title="${OFFER_UNAVAILABLE[kind]}"`;
  return button('playtest-offer', kind, `${OPPORTUNITIES_BY_KIND[kind].icon} Offer now: ${OPPORTUNITIES_BY_KIND[kind].offer}`, unavailable);
}

/** Start a buff straight away, or have an offer turn up now and win it the usual way. */
function renderBuffs(state: GameState): string {
  const buffs = BUFF_IDS.map((buffId) => button('playtest-buff', buffId, `${BUFFS_BY_ID[buffId].icon} ${BUFFS_BY_ID[buffId].name}`)).join('');
  const offers = OPPORTUNITY_KINDS.map((kind) => renderOfferButton(state, kind)).join('');
  return `<h3 class="playtest-heading">Buffs</h3><p class="playtest-buttons">${buffs}</p><p class="playtest-buttons">${offers}</p>`;
}

const NO_CURSOR = 0;

function renderCursorButton(level: number, label: string, current: number): string {
  return button('playtest-cursor', String(level), label, ` aria-pressed="${level === current}"`);
}

/** Every cursor tier at its level. The cursor is a run-two feature: on a first run this makes it the second. */
function renderCursors(state: GameState): string {
  const current = state.featureLevels['custom-cursor'];
  const tiers = CURSOR_TIERS.map((tier) => renderCursorButton(tier.level, `${tier.level}: ${tier.name}`, current)).join('');
  return `<h3 class="playtest-heading">Custom cursor</h3><p class="playtest-buttons">${renderCursorButton(NO_CURSOR, 'None', current)}${tiers}</p>`;
}

/** Specializations, in any run: picking one turns the second run on, so a first-run tester can see them too. */
function renderSpecializations(state: GameState): string {
  const routes = SPECIALIZATION_IDS.map((id) => button('playtest-specialization', id, `${SPECIALIZATIONS_BY_ID[id].icon} ${SPECIALIZATIONS_BY_ID[id].name}`, ` aria-pressed="${state.specializationIds.includes(id)}"`)).join('');
  return `<h3 class="playtest-heading">Specializations</h3><p class="playtest-buttons">${button('playtest-unlock-specializations', 'all', 'Unlock every specialization')}</p><p class="playtest-buttons">${routes}</p>`;
}

/** The 2000 crash comes with the third run: after it, a new run opens nothing new. */
const LAST_RUN_WITH_NEW_CONTENT = CRASH_FIRST_RUN;

/**
 * Each run opens new content (the second its legacy buildables, the third the 2000 crash): this turns the game in
 * hand into the next run, perks aside, up to the last run that opens anything.
 */
function renderRuns(state: GameState): string {
  const isLast = state.runNumber >= LAST_RUN_WITH_NEW_CONTENT ? ' disabled title="Every run’s content is open"' : '';
  return `<h3 class="playtest-heading">Runs</h3><p class="playtest-buttons">${button('playtest-next-run', 'next-run', `Make this run ${state.runNumber + 1} (now run ${state.runNumber})`, isLast)}</p>`;
}

function renderSpeed(view: PlaytestView): string {
  const buttons = PLAYTEST_SPEEDS.map((speed) => button('playtest-speed', String(speed), `${speed}×`, speed === view.speed ? ' aria-pressed="true"' : ' aria-pressed="false"')).join('');
  return `<h3 class="playtest-heading">Game speed</h3><p class="playtest-buttons">${buttons}</p>`;
}

const ACHIEVEMENTS_STILL_ON = 'Any tool below, game speed too, stops this run earning achievements. Your next run earns them again.';
const ACHIEVEMENTS_OFF = 'This run has used the tools, so it earns no achievements now. Your next run does.';

/** Said before the first tool is used, not found out at the end of a run. */
function renderAchievementsWarning(state: GameState): string {
  return `<p class="playtest-achievements">🏆 ${state.runStats.usedPlaytest ? ACHIEVEMENTS_OFF : ACHIEVEMENTS_STILL_ON}</p>`;
}

export function renderPlaytestPanel(state: GameState, view: PlaytestView): string {
  return [
    renderAchievementsWarning(state),
    renderEraJumps(state),
    renderBackup(view),
    renderMoney(state),
    renderMinigames(),
    renderHazards(state),
    renderBuffs(state),
    renderCursors(state),
    renderSpecializations(state),
    renderRuns(state),
    renderSpeed(view),
  ].join('');
}
