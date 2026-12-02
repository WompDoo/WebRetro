import type { ShopTab } from './render-shop';

/**
 * Each shop tab keeps its own scroll position. The shop's body is one element for every tab, so the browser kept one
 * position for all of them: scrolling down to the oldest features on Build and then opening Ops landed halfway down
 * Ops, among the security items. Now a tab opens where you left it, or at the top the first time.
 */
export interface ShopScroll {
  /**
   * Called before the body is redrawn: remembers where the tab on screen was scrolled to, and returns where the tab
   * about to show should be, or null when it's the same tab and the scroll stays put.
   */
  readonly switchTo: (tab: ShopTab, scrollTopNow: number) => number | null;
}

const TOP = 0;

export function createShopScroll(firstTab: ShopTab): ShopScroll {
  const positions = new Map<ShopTab, number>();
  let shownTab = firstTab;
  return {
    switchTo: (tab, scrollTopNow) => {
      if (tab === shownTab) return null;
      positions.set(shownTab, scrollTopNow);
      shownTab = tab;
      return positions.get(tab) ?? TOP;
    },
  };
}
