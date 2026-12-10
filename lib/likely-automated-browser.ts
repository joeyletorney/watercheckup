/**
 * Conservative client-side signals that a visitor is an automated browser.
 *
 * Used only to skip loading/sending Google Analytics. The page itself is unchanged.
 * Fail open: missing APIs or thrown errors must not hide a real visitor from GA4.
 */

export type AnalyticsWindow = {
  navigator?: {
    webdriver?: boolean;
    userAgent?: string;
  };
  screen?: {
    width?: number;
    height?: number;
  };
};

/** Headless product tokens — not a generic "Headless" substring. */
const HEADLESS_UA = /HeadlessChrome|HeadlessEdg|Chrome-Headless-Shell|PhantomJS/i;

/** Exact CSS screen size of the Dec 2026 unengaged Direct sessions on this property. */
const BOT_SCREEN_WIDTH = 1280;
const BOT_SCREEN_HEIGHT = 1200;

/**
 * Body of the beforeInteractive GA loader IIFE. `return` exits that loader so gtag.js
 * is never requested. Keep in lockstep with `isLikelyAutomatedBrowser`.
 */
export const SKIP_AUTOMATED_ANALYTICS_INLINE = [
  'try {',
  '  if (navigator.webdriver === true) return;',
  "  var ua = navigator.userAgent || '';",
  '  if (/HeadlessChrome|HeadlessEdg|Chrome-Headless-Shell|PhantomJS/i.test(ua)) return;',
  `  if (screen && screen.width === ${BOT_SCREEN_WIDTH} && screen.height === ${BOT_SCREEN_HEIGHT}) return;`,
  '} catch (e) {}',
].join('\n');

export function isLikelyAutomatedBrowser(win?: AnalyticsWindow | null): boolean {
  try {
    const target = win ?? (typeof window === 'undefined' ? undefined : window);
    if (!target) return false;
    const nav = target.navigator;
    if (nav && nav.webdriver === true) return true;
    const ua = nav?.userAgent;
    if (typeof ua === 'string' && HEADLESS_UA.test(ua)) return true;
    const screen = target.screen;
    if (screen && Number(screen.width) === BOT_SCREEN_WIDTH && Number(screen.height) === BOT_SCREEN_HEIGHT) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
