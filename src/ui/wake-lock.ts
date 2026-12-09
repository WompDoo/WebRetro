/**
 * Keep the screen awake: the player's choice in Options, for a game left running in front of them. It uses the
 * browser's Screen Wake Lock, which the browser lets go whenever the page is hidden, so it's asked for again each
 * time the page comes back into view. A browser without one isn't offered the option. A browser that says no (to a page
 * shown inside another site, or to save battery) gets the switch turned back off, and the player is told why.
 */

/** What the game needs of a held lock: the browser's WakeLockSentinel, or a test's stand-in. */
export interface HeldWakeLock {
  readonly released: boolean;
  readonly release: () => Promise<void>;
}

/** What the game needs of navigator.wakeLock: an interface, so tests can stand in for the browser. */
export interface WakeLockRequester {
  readonly request: (type: 'screen') => Promise<HeldWakeLock>;
}

export interface ScreenWakeLock {
  /** On: ask for the lock now if the page is in view. Off: let go of it. */
  readonly setWanted: (isWanted: boolean) => void;
  /** The page is in view again: ask again, if it's wanted, for the lock the browser let go when the page hid. */
  readonly renew: () => void;
}

/** The player's switch: refused is off, after the browser said no to on. */
export type ScreenAwakeChoice = 'on' | 'off' | 'refused';

/** The Options row to show: the switch, or none where the browser has no wake lock. */
export type ScreenAwakeSetting = ScreenAwakeChoice | 'unsupported';

export interface WakeLockEnvironment {
  readonly requester: WakeLockRequester | null;
  readonly isPageVisible: () => boolean;
  /** The browser said no: the switch goes back off, and the player hears why. */
  readonly onRefused: () => void;
}

/** The browser's own, where it has one. */
export function findWakeLockRequester(): WakeLockRequester | null {
  return 'wakeLock' in navigator ? navigator.wakeLock : null;
}

export function describeScreenAwakeSetting(isSupported: boolean, choice: ScreenAwakeChoice): ScreenAwakeSetting {
  return isSupported ? choice : 'unsupported';
}

/** Off and refused both turn it on; on turns it off. */
export function flipScreenAwake(choice: ScreenAwakeChoice): ScreenAwakeChoice {
  return choice === 'on' ? 'off' : 'on';
}

const DOES_NOTHING: ScreenWakeLock = { setWanted: () => undefined, renew: () => undefined };

function createHeldScreenWakeLock(requester: WakeLockRequester, environment: WakeLockEnvironment): ScreenWakeLock {
  let isWanted = false;
  let held: HeldWakeLock | null = null;
  const letGo = (lock: HeldWakeLock | null): void => {
    held = null;
    if (lock !== null) void lock.release();
  };
  // Turned off while the browser was still answering: the lock it hands over goes straight back.
  const keepIfWanted = (lock: HeldWakeLock): void => {
    held = lock;
    if (!isWanted) letGo(lock);
  };
  const refuse = (): void => {
    isWanted = false;
    held = null;
    environment.onRefused();
  };
  // A hidden page can't hold one: asking would only be refused. It's asked for once the page is back in view.
  const acquire = (): void => {
    if (environment.isPageVisible()) requester.request('screen').then(keepIfWanted, refuse);
  };
  const isHeld = (): boolean => held !== null && !held.released;
  return {
    setWanted: (wanted) => {
      isWanted = wanted;
      if (wanted) acquire();
      else letGo(held);
    },
    renew: () => {
      if (isWanted && !isHeld()) acquire();
    },
  };
}

export function createScreenWakeLock(environment: WakeLockEnvironment): ScreenWakeLock {
  return environment.requester === null ? DOES_NOTHING : createHeldScreenWakeLock(environment.requester, environment);
}
