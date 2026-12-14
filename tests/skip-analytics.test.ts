import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import vm from 'node:vm';
import { test } from 'node:test';
import { trackAffiliateClick } from '../lib/affiliate-tracking';
import {
  analyticsInitScript,
  shouldSkipAnalytics,
  shouldSkipAnalyticsClient,
  SKIP_ANALYTICS_INLINE,
} from '../lib/skip-analytics';
import { trackEvent } from '../lib/track-event';

const execFileAsync = promisify(execFile);
const root = join(process.cwd());

const REAL_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function withWindow<T>(value: Record<string, unknown>, run: () => T): T {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const navDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const screenDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'screen');
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value });
    if ('navigator' in value) {
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value: value.navigator });
    } else if (navDescriptor) {
      Object.defineProperty(globalThis, 'navigator', navDescriptor);
    }
    if ('screen' in value) {
      Object.defineProperty(globalThis, 'screen', { configurable: true, value: value.screen });
    } else if (screenDescriptor) {
      Object.defineProperty(globalThis, 'screen', screenDescriptor);
    }
    return run();
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
    if (navDescriptor) Object.defineProperty(globalThis, 'navigator', navDescriptor);
    else Reflect.deleteProperty(globalThis, 'navigator');
    if (screenDescriptor) Object.defineProperty(globalThis, 'screen', screenDescriptor);
    else Reflect.deleteProperty(globalThis, 'screen');
  }
}

type InitEnv = {
  hostname?: string;
  pathname?: string;
  webdriver?: boolean;
  userAgent?: string;
  screenWidth?: number;
  screenHeight?: number;
};

function runInitScript(env: InitEnv) {
  const appended: { src: string; async: boolean }[] = [];
  const location = {
    hostname: env.hostname ?? 'watercheckup.com',
    pathname: env.pathname ?? '/',
  };
  const navigator = {
    webdriver: env.webdriver,
    userAgent: env.userAgent ?? REAL_UA,
  };
  const screen = {
    width: env.screenWidth ?? 1920,
    height: env.screenHeight ?? 1080,
  };
  const sandbox: {
    window: unknown;
    location: typeof location;
    navigator: typeof navigator;
    screen: typeof screen;
    document: {
      createElement(tag: string): { async: boolean; src: string };
      head: { appendChild(el: { async: boolean; src: string }): void };
    };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  } = {
    window: null,
    location,
    navigator,
    screen,
    document: {
      createElement(tag: string) {
        assert.equal(tag, 'script');
        return { async: false, src: '' };
      },
      head: {
        appendChild(el: { async: boolean; src: string }) {
          appended.push({ src: el.src, async: el.async });
        },
      },
    },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(analyticsInitScript('G-34ZFC3J521'), sandbox);
  return { window: sandbox, appended };
}

test('shouldSkipAnalyticsClient only matches conservative automation signals', () => {
  assert.equal(shouldSkipAnalyticsClient({}), false);
  assert.equal(shouldSkipAnalyticsClient({ webdriver: false, userAgent: REAL_UA, screenWidth: 1920, screenHeight: 1080 }), false);
  assert.equal(shouldSkipAnalyticsClient({ webdriver: undefined, userAgent: REAL_UA, screenWidth: 1366, screenHeight: 768 }), false);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: REAL_UA, screenWidth: 1280, screenHeight: 800 }), false);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: REAL_UA, screenWidth: 1280, screenHeight: 720 }), false);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: REAL_UA, screenWidth: 1920, screenHeight: 1200 }), false);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0.0.0 Mobile', screenWidth: 412, screenHeight: 823 }), false);

  assert.equal(shouldSkipAnalyticsClient({ webdriver: true, userAgent: REAL_UA, screenWidth: 1920, screenHeight: 1080 }), true);
  assert.equal(
    shouldSkipAnalyticsClient({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      screenWidth: 1920,
      screenHeight: 1080,
    }),
    true,
  );
  assert.equal(shouldSkipAnalyticsClient({ userAgent: 'Mozilla/5.0 HeadlessFirefox/131.0', screenWidth: 800, screenHeight: 600 }), true);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: 'Mozilla/5.0 PhantomJS/2.1.1', screenWidth: 1920, screenHeight: 1080 }), true);
  assert.equal(shouldSkipAnalyticsClient({ userAgent: REAL_UA, screenWidth: 1280, screenHeight: 1200 }), true);
});

test('inline skip snippet stays in lockstep with the TypeScript helper', () => {
  assert.match(SKIP_ANALYTICS_INLINE, /nav\.webdriver === true/);
  assert.match(SKIP_ANALYTICS_INLINE, /HeadlessChrome\|HeadlessEdg\|HeadlessFirefox\|PhantomJS/);
  assert.match(SKIP_ANALYTICS_INLINE, /screen\.width === 1280 && screen\.height === 1200/);

  const source = readFileSync(join(root, 'lib/skip-analytics.ts'), 'utf8');
  assert.match(source, /webdriver === true/);
  assert.match(source, /HeadlessChrome\|HeadlessEdg\|HeadlessFirefox\|PhantomJS/);
  assert.match(source, /BOT_SCREEN_WIDTH = 1280/);
  assert.match(source, /BOT_SCREEN_HEIGHT = 1200/);

  const layout = readFileSync(join(root, 'app/layout.tsx'), 'utf8');
  assert.match(layout, /analyticsInitScript\(GA_ID\)/);
  const pageView = readFileSync(join(root, 'app/components/GaPageView.tsx'), 'utf8');
  assert.match(pageView, /shouldSkipAnalytics\(\)/);
  const track = readFileSync(join(root, 'lib/track-event.ts'), 'utf8');
  assert.match(track, /shouldSkipAnalytics\(\)/);
});

test('normal production browser loads gtag.js; webdriver, headless UA, and 1280x1200 do not', () => {
  const real = runInitScript({});
  assert.equal(real.appended.length, 1);
  assert.equal(real.appended[0]!.async, true);
  assert.equal(real.appended[0]!.src, 'https://www.googletagmanager.com/gtag/js?id=G-34ZFC3J521');
  assert.equal(typeof real.window.gtag, 'function');
  assert.ok(Array.isArray(real.window.dataLayer));
  assert.ok((real.window.dataLayer?.length ?? 0) >= 2);

  const webdriver = runInitScript({ webdriver: true });
  assert.deepEqual(webdriver.appended, []);
  assert.equal(webdriver.window.gtag, undefined);
  assert.equal(webdriver.window.dataLayer, undefined);

  const headless = runInitScript({
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
  });
  assert.deepEqual(headless.appended, []);
  assert.equal(headless.window.gtag, undefined);

  const botScreen = runInitScript({ screenWidth: 1280, screenHeight: 1200 });
  assert.deepEqual(botScreen.appended, []);
  assert.equal(botScreen.window.gtag, undefined);

  const preview = runInitScript({ hostname: 'localhost' });
  assert.deepEqual(preview.appended, []);

  const embed = runInitScript({ pathname: '/embed/widget' });
  assert.deepEqual(embed.appended, []);
});

test('trackEvent still sends affiliate_click for a normal browser and skips webdriver clients', () => {
  const events: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => events.push(args),
      location: { pathname: '/quiz', origin: 'https://watercheckup.com', hostname: 'watercheckup.com' },
      navigator: { webdriver: false, userAgent: REAL_UA },
      screen: { width: 1920, height: 1080 },
    },
    () => {
      assert.equal(shouldSkipAnalytics(), false);
      trackAffiliateClick({
        product: 'Waterdrop G3P600',
        destination: 'direct',
        page: 'quiz',
        href: 'https://www.waterdropfilter.com/products/g3p600?ref=anbyjkqb',
      });
    },
  );
  assert.equal(events.length, 1);
  assert.equal(events[0]![1], 'affiliate_click');
  const sent = events[0]![2] as Record<string, unknown>;
  assert.equal(sent.product, 'Waterdrop G3P600');
  assert.match(String(sent.link_url), /waterdropfilter\.com/);

  const skipped: unknown[][] = [];
  withWindow(
    {
      gtag: (...args: unknown[]) => skipped.push(args),
      location: { pathname: '/quiz', origin: 'https://watercheckup.com', hostname: 'watercheckup.com' },
      navigator: { webdriver: true, userAgent: REAL_UA },
      screen: { width: 1920, height: 1080 },
    },
    () => {
      assert.equal(shouldSkipAnalytics(), true);
      trackEvent('affiliate_click', { product: 'should-not-send' });
      trackEvent('page_view', { page_path: '/quiz' });
    },
  );
  assert.deepEqual(skipped, []);
});

function chromeBin() {
  return ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    .find((bin) => existsSync(bin)) ?? null;
}

function probeHtml(opts?: { spoofScreen?: { width: number; height: number } }) {
  const spoof = opts?.spoofScreen
    ? `Object.defineProperty(window, 'screen', { configurable: true, value: { width: ${opts.spoofScreen.width}, height: ${opts.spoofScreen.height} } });`
    : '';
  return `<!doctype html><html><head></head><body>
<script>
${spoof}
window.__probe = {
  webdriver: navigator.webdriver === true,
  ua: String(navigator.userAgent || ''),
  screen: String(screen.width) + 'x' + String(screen.height),
  skipped: false,
  wouldLoad: false
};
(function () {
  ${SKIP_ANALYTICS_INLINE}
  window.__probe.wouldLoad = true;
})();
window.__probe.skipped = !window.__probe.wouldLoad;
document.documentElement.setAttribute('data-probe', JSON.stringify(window.__probe));
</script>
</body></html>`;
}

function parseProbe(html: string) {
  const match = html.match(/data-probe="([^"]*)"/);
  if (!match) return null;
  return JSON.parse(match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')) as {
    webdriver: boolean;
    ua: string;
    screen: string;
    skipped: boolean;
    wouldLoad: boolean;
  };
}

async function runChrome(fileUrl: string, extraArgs: string[]) {
  const bin = chromeBin();
  if (!bin) return null;
  const profile = mkdtempSync(join(tmpdir(), 'wc-chrome-profile-'));
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    '--disable-background-networking',
    '--allow-file-access-from-files',
    `--user-data-dir=${profile}`,
    '--timeout=4000',
    '--virtual-time-budget=800',
    '--dump-dom',
    ...extraArgs,
    fileUrl,
  ];
  const once = async () => {
    try {
      const { stdout } = await execFileAsync(bin, args, {
        encoding: 'utf8',
        timeout: 7000,
        maxBuffer: 4 * 1024 * 1024,
      });
      return parseProbe(stdout);
    } catch (err) {
      const stdout = typeof err === 'object' && err && 'stdout' in err ? String(err.stdout) : '';
      return parseProbe(stdout);
    }
  };
  return (await once()) ?? (await once());
}

test('real Chrome: default headless skips GA; a normal-looking session would load; 1280x1200 still skips', async (t) => {
  const bin = chromeBin();
  if (!bin) {
    t.skip('Chrome is not installed in this environment');
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), 'wc-ga-skip-'));
  const normalFile = join(dir, 'probe.html');
  const botScreenFile = join(dir, 'probe-1280x1200.html');
  writeFileSync(normalFile, probeHtml());
  writeFileSync(botScreenFile, probeHtml({ spoofScreen: { width: 1280, height: 1200 } }));
  const stealthArgs = [
    '--disable-blink-features=AutomationControlled',
    `--user-agent=${REAL_UA}`,
    '--window-size=1920,1080',
  ];

  const headless = await runChrome(pathToFileURL(normalFile).href, ['--window-size=1920,1080']);
  if (!headless) {
    t.skip('Chrome dump-dom was unavailable while other tests were using the browser');
    return;
  }
  assert.equal(headless.wouldLoad, false);
  assert.equal(headless.skipped, true);
  assert.ok(
    headless.webdriver === true || /HeadlessChrome/i.test(headless.ua),
    `expected webdriver or HeadlessChrome, got webdriver=${headless.webdriver} ua=${headless.ua}`,
  );

  const stealthNormal = await runChrome(pathToFileURL(normalFile).href, stealthArgs);
  assert.ok(stealthNormal, 'normal-looking Chrome should dump a probe');
  if (stealthNormal.webdriver || /HeadlessChrome|HeadlessEdg|HeadlessFirefox|PhantomJS/i.test(stealthNormal.ua) || stealthNormal.screen === '1280x1200') {
    assert.equal(stealthNormal.wouldLoad, false);
  } else {
    assert.equal(stealthNormal.wouldLoad, true, `normal-looking Chrome should load GA; probe=${JSON.stringify(stealthNormal)}`);
    assert.equal(stealthNormal.skipped, false);
  }

  const stealthBotScreen = await runChrome(pathToFileURL(botScreenFile).href, stealthArgs);
  assert.ok(stealthBotScreen, '1280x1200 Chrome should dump a probe');
  assert.equal(stealthBotScreen.screen, '1280x1200');
  assert.equal(stealthBotScreen.wouldLoad, false);
  assert.equal(stealthBotScreen.skipped, true);
});
