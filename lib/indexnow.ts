import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_ORIGIN } from './site-url';

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const INDEXNOW_MAX_URLS = 10_000;
export const INDEXNOW_KEY_FILENAME_RE = /^[a-f0-9]{32}\.txt$/;

const KEY_FILE_RE = INDEXNOW_KEY_FILENAME_RE;

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export function publicDir(root = process.cwd()): string {
  return join(root, 'public');
}

/** Read the IndexNow key from `public/<32-hex>.txt` (filename and body must match). */
export function readIndexNowKey(root = process.cwd()): string {
  const dir = publicDir(root);
  const files = readdirSync(dir).filter((name) => KEY_FILE_RE.test(name));
  if (files.length !== 1) {
    throw new Error(`Expected exactly one IndexNow key file (32-hex .txt) in public/, found ${files.length}`);
  }
  const filename = files[0]!;
  const key = filename.slice(0, -4);
  const body = readFileSync(join(dir, filename), 'utf8').replace(/^\uFEFF/, '').trim();
  if (body !== key) {
    throw new Error('IndexNow key file contents must match the filename (without .txt)');
  }
  return key;
}

export function indexNowKeyLocation(key: string, origin = SITE_ORIGIN): string {
  return `${origin}/${key}.txt`;
}

export function indexNowHost(origin = SITE_ORIGIN): string {
  return new URL(origin).host;
}

export function takeIndexNowUrls(urls: string[], max = INDEXNOW_MAX_URLS): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of urls) {
    const url = raw.trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
    if (out.length >= max) break;
  }
  return out;
}

export function parseSitemapXml(xml: string): { pages: string[]; sitemaps: string[] } {
  const isIndex = /<sitemapindex[\s>]/i.test(xml);
  const locs: string[] = [];
  const locRe = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match: RegExpExecArray | null;
  while ((match = locRe.exec(xml)) !== null) {
    locs.push(decodeXml(match[1]!.trim()));
  }
  if (isIndex) return { pages: [], sitemaps: locs };
  return { pages: locs, sitemaps: [] };
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export function buildIndexNowPayload(urls: string[], key: string, origin = SITE_ORIGIN): IndexNowPayload {
  return {
    host: indexNowHost(origin),
    key,
    keyLocation: indexNowKeyLocation(key, origin),
    urlList: takeIndexNowUrls(urls),
  };
}

export function proxySkipsStaticTxt(matcher: string): boolean {
  return matcher.includes('txt');
}

export function keyFileExists(key: string, root = process.cwd()): boolean {
  return existsSync(join(publicDir(root), `${key}.txt`));
}
