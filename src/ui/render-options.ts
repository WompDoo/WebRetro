import { areBacklinksKnown, calculateBacklinksEarned } from '../engine';
import type { GameState, LegacyState } from '../engine';
import { pluralizeBacklinks } from './ending';
import { renderSupportLink } from './support-link';
import type { ScreenAwakeSetting } from './wake-lock';

/**
 * The options window: the game's settings in one place. Start over (a new site, the legacy kept), the playtest tools
 * when they're on, and the one that can't be undone, deleting everything this game keeps in this browser, behind a
 * second step that says exactly what goes.
 */

/** The window as shown, or with the delete step open. */
export type OptionsView = 'menu' | 'confirm-delete';

export interface OptionsContext {
  readonly state: GameState;
  readonly legacy: LegacyState;
  readonly isPlaytestEnabled: boolean;
  readonly screenAwake: ScreenAwakeSetting;
}

function renderRow(title: string, text: string, action: string): string {
  return `<section class="options-row"><div class="options-text"><h3>${title}</h3><p>${text}</p></div>${action}</section>`;
}

/** Backlinks and perks are named only once the player has met them, at the second run's ending. */
function describeWhatStays(context: OptionsContext): string {
  const legacy = areBacklinksKnown(context.state, context.legacy) ? 'Your Backlinks, perks and achievements stay.' : 'Your achievements stay.';
  return `A new site, back in 1997. ${legacy}`;
}

function renderPlaytestRow(context: OptionsContext): string {
  if (!context.isPlaytestEnabled) return '';
  return renderRow(
    'Playtest tools',
    'On: the 🧪 button jumps eras and hands out money. A run they change earns no achievements; the next one does.',
    '<button type="button" class="ghost-button" data-action="options-playtest-off">Turn off</button>',
  );
}

const SCREEN_AWAKE_TITLE = 'Keep the screen awake';

function renderScreenAwakeSwitch(label: string): string {
  return `<button type="button" class="ghost-button" data-action="toggle-screen-awake">${label}</button>`;
}

/** For a game left running in front of you. Not offered where the browser can't do it. */
const SCREEN_AWAKE_ROWS: Readonly<Record<ScreenAwakeSetting, string>> = {
  on: renderRow(SCREEN_AWAKE_TITLE, 'On: while this page is open and in view, your screen won’t dim or lock. It costs battery.', renderScreenAwakeSwitch('Turn off')),
  off: renderRow(SCREEN_AWAKE_TITLE, 'Off: your screen dims and locks as usual. Time away still counts when you’re back.', renderScreenAwakeSwitch('Turn on')),
  refused: renderRow(SCREEN_AWAKE_TITLE, 'Your browser said no, so it’s off. Browsers can, to a page shown inside another site or to save battery.', renderScreenAwakeSwitch('Try again')),
  unsupported: '',
};

function pluralizeAchievements(count: number): string {
  return count === 1 ? '1 achievement' : `${count} achievements`;
}

function describeBacklinksThatGo(context: OptionsContext): string {
  const backlinks = context.legacy.backlinks + calculateBacklinksEarned(context.state);
  return areBacklinksKnown(context.state, context.legacy) ? `${pluralizeBacklinks(backlinks)}, every perk, ` : '';
}

/** What deleting takes with it, in this player's own numbers. */
function describeWhatGoes(context: OptionsContext): string {
  return `Your site, ${describeBacklinksThatGo(context)}${pluralizeAchievements(context.legacy.achievementIds.length)} and your settings: everything this game keeps in this browser.`;
}

function renderDeleteRow(context: OptionsContext): string {
  return renderRow(
    'Delete all my data',
    `${describeWhatGoes(context)} You start from nothing, as on the first visit.`,
    '<button type="button" class="danger-button" data-action="ask-delete-data">Delete all my data…</button>',
  );
}

function renderDeleteConfirm(context: OptionsContext): string {
  return `<section class="options-row is-confirm" role="alert"><div class="options-text"><h3>Delete everything?</h3><p>${describeWhatGoes(context)} It can’t be undone.</p></div>
    <div class="options-confirm-actions"><button type="button" class="ghost-button" data-action="cancel-delete-data">Keep my data</button><button type="button" class="danger-button" data-action="confirm-delete-data">Delete everything</button></div></section>`;
}

const DELETE_ROWS: Readonly<Record<OptionsView, (context: OptionsContext) => string>> = {
  menu: renderDeleteRow,
  'confirm-delete': renderDeleteConfirm,
};

const SUPPORT_TEXT = 'Under Construction is free, with no real ads. If you’re enjoying it, you can buy its developer a coffee.';

export function renderOptions(context: OptionsContext, view: OptionsView): string {
  const startOver = renderRow('Start over', describeWhatStays(context), '<button type="button" class="ghost-button" data-action="open-reset">Start over…</button>');
  const support = renderRow('Support the game', SUPPORT_TEXT, renderSupportLink('☕ Ko-fi', 'ghost-button support-link'));
  return `<header class="options-head"><h2 id="options-heading">Options</h2><button type="button" class="ghost-button" data-action="close-options">Close</button></header>
    ${startOver}${SCREEN_AWAKE_ROWS[context.screenAwake]}${support}${renderPlaytestRow(context)}${DELETE_ROWS[view](context)}`;
}
