/**
 * Conservative client checks used to skip GA4 for likely-automated browsers.
 *
 * A false positive drops a real person from reports (the page still works), so
 * only signals that almost never appear on a normal visit are used:
 * - `navigator.webdriver === true` (Selenium / Playwright / Puppeteer)
 * - HeadlessChrome / HeadlessEdg / HeadlessFirefox / PhantomJS in the UA
 * - Exact screen 1280x1200 (GA: 168 sessions in 2026, 0 engaged; the Dec 7
 *   session spike is this resolution)
 *
 * Geo, datacenter IP, landing-page "(not set)", and engagement are not used.
 */

export type AnalyticsClientSnapshot = {
  webdriver?: boolean;
  userAgent?: string;
  screenWidth?: number;
  screenHeight?: number;
};

const HEADLESS_UA = /HeadlessChrome|HeadlessEdg|HeadlessFirefox|PhantomJS/i;

/** Exact bot-farm viewport seen in GA4; do not broaden to nearby sizes. */
export const BOT_SCREEN_WIDTH = 1280;
export const BOT_SCREEN_HEIGHT = 1200;

export function shouldSkipAnalyticsClient(snapshot: AnalyticsClientSnapshot): boolean {
  if (snapshot.webdriver === true) return true;
  if (HEADLESS_UA.test(snapshot.userAgent || '')) return true;
  if (snapshot.screenWidth === BOT_SCREEN_WIDTH && snapshot.screenHeight === BOT_SCREEN_HEIGHT) return true;
  return false;
}

export function shouldSkipAnalytics(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    const screenObj = typeof screen !== 'undefined' ? screen : window.screen;
    return shouldSkipAnalyticsClient({
      webdriver: nav?.webdriver === true,
      userAgent: nav?.userAgent,
      screenWidth: screenObj?.width,
      screenHeight: screenObj?.height,
    });
  } catch {
    return false;
  }
}

/**
 * Statements for the beforeInteractive IIFE. A `return` skips loading gtag.js.
 * Keep in lockstep with `shouldSkipAnalyticsClient`.
 */
export const SKIP_ANALYTICS_INLINE = `try {
                var nav = navigator || {};
                if (nav.webdriver === true) return;
                var ua = String(nav.userAgent || '');
                if (/HeadlessChrome|HeadlessEdg|HeadlessFirefox|PhantomJS/i.test(ua)) return;
                if (screen && screen.width === 1280 && screen.height === 1200) return;
              } catch (e) {}`;

export function analyticsInitScript(measurementId: string): string {
  const id = /^G-[A-Z0-9]+$/i.test(measurementId) ? measurementId : '';
  if (!id) return '';
  return `
              (function () {
                var host = (location.hostname || '').replace(/:\\d+$/, '').toLowerCase();
                if (host !== 'watercheckup.com') return;
                if ((location.pathname || '').indexOf('/embed/') === 0) return;
                ${SKIP_ANALYTICS_INLINE}
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${id}', { send_page_view: false });
                var s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtag/js?id=${id}';
                document.head.appendChild(s);
              })();
            `;
}
