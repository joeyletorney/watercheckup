import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  isLikelyAutomatedBrowser,
  SKIP_AUTOMATED_ANALYTICS_INLINE,
  type AnalyticsWindow,
} from '../lib/likely-automated-browser';
import { trackAffiliateClick } from '../lib/affiliate-tracking';
import { trackEvent } from '../lib/track-event';

const root = join(process.cwd());
const realChromeUa =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function withWindow<T>(value: Record<string, unknown>, run: () => T): T {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value });
    return run();
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
}

function inlineSkips(navigator: unknown, screen: unknown): boolean {
  const result = new Function(
    'navigator',
    'screen',
    `${SKIP_AUTOMATED_ANALYTICS_INLINE}\nreturn 'load';`,
  )(navigator, screen);
  return result !== 'load';
}

test('real desktop and phone windows are not treated as automated', () => {
  const desktop: AnalyticsWindow = {
    navigator: { webdriver: false, userAgent: realChromeUa },
    screen: { width: 1920, height: 1080 },
  };
  const phone: AnalyticsWindow = {
    navigator: {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    },
    screen: { width: 390, height: 844 },
  };
  const missingApis: AnalyticsWindow = {};

  assert.equal(isLikelyAutomatedBrowser(desktop), false);
  assert.equal(isLikelyAutomatedBrowser(phone), false);
  assert.equal(isLikelyAutomatedBrowser(missingApis), false);
  assert.equal(isLikelyAutomatedBrowser(null), false);
  assert.equal(inlineSkips(desktop.navigator, desktop.screen), false);
  assert.equal(inlineSkips(phone.navigator, phone.screen), false);
  assert.equal(inlineSkips(undefined, undefined), false);
});

test('webdriver, headless product tokens, and the 1280x1200 bot screen skip analytics', () => {
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: { webdriver: true, userAgent: realChromeUa },
      screen: { width: 1920, height: 1080 },
    }),
    true,
  );
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: {
        webdriver: false,
        userAgent:
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      },
      screen: { width: 1920, height: 1080 },
    }),
    true,
  );
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: {
        userAgent:
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome-Headless-Shell/131.0.0.0 Safari/537.36',
      },
      screen: { width: 1440, height: 900 },
    }),
    true,
  );
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1280, height: 1200 },
    }),
    true,
  );

  assert.equal(inlineSkips({ webdriver: true, userAgent: realChromeUa }, { width: 1920, height: 1080 }), true);
  assert.equal(
    inlineSkips(
      {
        webdriver: false,
        userAgent:
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      },
      { width: 1920, height: 1080 },
    ),
    true,
  );
  assert.equal(inlineSkips({ webdriver: false, userAgent: realChromeUa }, { width: 1280, height: 1200 }), true);
});

test('nearby real screen sizes and a generic Headless substring in a page title UA are not skipped', () => {
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1280, height: 720 },
    }),
    false,
  );
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1280, height: 1024 },
    }),
    false,
  );
  assert.equal(
    isLikelyAutomatedBrowser({
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1280, height: 800 },
    }),
    false,
  );
  assert.equal(
    inlineSkips({ webdriver: false, userAgent: realChromeUa }, { width: 1280, height: 720 }),
    false,
  );
});

test('detection errors fail open so a real visitor is still counted', () => {
  const throwingNav = {
    get webdriver(): boolean {
      throw new Error('blocked');
    },
  };
  assert.equal(isLikelyAutomatedBrowser({ navigator: throwingNav }), false);
  assert.equal(inlineSkips(throwingNav, { width: 1920, height: 1080 }), false);
});

test('GA loader inlines the shared skip snippet and events still fire for real browsers', () => {
  const layout = readFileSync(join(root, 'app/layout.tsx'), 'utf8');
  assert.match(layout, /SKIP_AUTOMATED_ANALYTICS_INLINE/);
  assert.match(layout, /googletagmanager\.com\/gtag\/js/);
  assert.doesNotMatch(layout, /strategy="afterInteractive"/);

  const events: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/lead', origin: 'https://watercheckup.com' },
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1440, height: 900 },
    },
    () => {
      trackEvent('quiz_complete', { source: 'city' });
      trackAffiliateClick({
        product: 'Waterdrop G3P600',
        destination: 'direct',
        page: 'lead',
        href: 'https://www.waterdropfilter.com/products/g3p600?ref=anbyjkqb',
      });
    },
  );
  assert.equal(events.length, 2);
  assert.equal(events[0][1], 'quiz_complete');
  assert.equal(events[1][1], 'affiliate_click');
});

test('trackEvent and affiliate_click do not send when the browser looks automated', () => {
  const events: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/lead', origin: 'https://watercheckup.com' },
      navigator: { webdriver: true, userAgent: realChromeUa },
      screen: { width: 1440, height: 900 },
    },
    () => {
      trackEvent('quiz_complete', { source: 'city' });
      trackAffiliateClick({
        product: 'Waterdrop G3P600',
        destination: 'direct',
        page: 'lead',
        href: 'https://www.waterdropfilter.com/products/g3p600?ref=anbyjkqb',
      });
    },
  );
  assert.equal(events.length, 0);

  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/', origin: 'https://watercheckup.com' },
      navigator: { webdriver: false, userAgent: realChromeUa },
      screen: { width: 1280, height: 1200 },
    },
    () => {
      trackEvent('page_view', { page_path: '/' });
    },
  );
  assert.equal(events.length, 0);
});
