/**
 * Download EPA's UCMR5 occurrence zip and rebuild lib/ucmr5.json.
 * Keeps the previous packaged file if the download is empty or fails sanity.
 */

import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
import { pathToFileURL } from 'url';
import {
  checkCount,
  EPA_REFRESH_FLOORS,
  formatSanityFailure,
} from '../lib/epa-refresh-sanity';
import { restoreLastGood, snapshotLastGood, writeFileAtomic } from './epa-refresh/last-good-write';
import { EPA_USER_AGENT } from './epa-refresh/pace';
import { zipEntryPath } from './epa-refresh/sdwa-zip';

export const UCMR5_ZIP_URL =
  'https://www.epa.gov/system/files/other-files/2023-08/ucmr5-occurrence-data.zip';

const OUT = path.join(process.cwd(), 'lib', 'ucmr5.json');
const CACHE_DIR = path.join(process.cwd(), 'data', '.sdwa-cache');
const ZIP_PATH = path.join(CACHE_DIR, 'ucmr5-occurrence-data.zip');

function argvFlag(name: string): boolean {
  return process.argv.includes(name);
}

function monthLabelFromIso(iso: string): string | null {
  const [year, month] = iso.split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return null;
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${names[month - 1]} ${year}`;
}

function httpDateToIsoDay(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

async function downloadUcmrZip(refresh: boolean): Promise<{ lastModified: string | null; bytes: number }> {
  if (fs.existsSync(ZIP_PATH) && !refresh) {
    const stat = fs.statSync(ZIP_PATH);
    process.stderr.write(`Using cached UCMR5 ZIP (${ZIP_PATH})\n`);
    return { lastModified: null, bytes: stat.size };
  }
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  process.stderr.write(`Downloading ${UCMR5_ZIP_URL}\n`);
  const res = await fetch(UCMR5_ZIP_URL, {
    headers: { 'User-Agent': EPA_USER_AGENT, Accept: 'application/zip' },
  });
  if (!res.ok) throw new Error(`UCMR5 ZIP HTTP ${res.status}`);
  const lastModified = res.headers.get('last-modified');
  const body = res.body;
  if (!body) throw new Error('No UCMR5 ZIP body');
  const tmp = `${ZIP_PATH}.partial`;
  const out = fs.createWriteStream(tmp);
  let got = 0;
  const nodeReadable = Readable.fromWeb(body as import('stream/web').ReadableStream<Uint8Array>);
  for await (const chunk of nodeReadable) {
    const buf = chunk as Buffer;
    got += buf.length;
    if (!out.write(buf)) await new Promise<void>((resolve) => out.once('drain', resolve));
  }
  out.end();
  await new Promise<void>((resolve, reject) => out.on('finish', resolve).on('error', reject));
  if (got < 1_000_000) {
    fs.rmSync(tmp, { force: true });
    throw new Error(`UCMR5 ZIP too small (${got} bytes)`);
  }
  fs.renameSync(tmp, ZIP_PATH);
  process.stderr.write(`Saved ${ZIP_PATH} (${(got / (1024 * 1024)).toFixed(0)} MiB)\n`);
  return { lastModified, bytes: got };
}

function extractUcmrAllTxt(zipPath: string): string {
  const entry =
    zipEntryPath(zipPath, 'UCMR5_All.txt') ||
    zipEntryPath(zipPath, 'ucmr5_all.txt') ||
    zipEntryPath(zipPath, 'UCMR5_ALL.txt');
  if (!entry) throw new Error('UCMR5_All.txt not found in occurrence zip');
  const dest = path.join(CACHE_DIR, 'UCMR5_All.txt');
  const buf = execFileSync('unzip', ['-p', zipPath, entry], { maxBuffer: 512 * 1024 * 1024 });
  if (!buf || buf.length < 100_000) throw new Error(`UCMR5_All.txt too small (${buf?.length ?? 0} bytes)`);
  fs.writeFileSync(dest, buf);
  return dest;
}

function previousCount(): number | undefined {
  try {
    return Object.keys(JSON.parse(fs.readFileSync(OUT, 'utf8')) as Record<string, unknown>).length;
  } catch {
    return undefined;
  }
}

function parseCollection(stdout: string): { start: string | null; end: string | null; sampled: number | null } {
  const coll = /collection=([0-9-]+)\.\.([0-9-]+)/.exec(stdout);
  const sampled = /sampled=(\d+)/.exec(stdout);
  return {
    start: coll?.[1] && coll[1] !== 'None' ? coll[1] : null,
    end: coll?.[2] && coll[2] !== 'None' ? coll[2] : null,
    sampled: sampled ? Number(sampled[1]) : null,
  };
}

export type UcmrRefreshMeta = {
  snapshotLabel: string;
  collectionStart: string | null;
  collectionEnd: string | null;
  recordCount: number;
  asOf: string;
};

async function main(): Promise<void> {
  const refresh = argvFlag('--refresh');
  const { lastModified } = await downloadUcmrZip(refresh);
  const txt = extractUcmrAllTxt(ZIP_PATH);
  const tmpOut = path.join(CACHE_DIR, 'ucmr5.next.json');
  const stdout = execFileSync('python3', ['scripts/build-ucmr5.py', '--input', txt, '--output', tmpOut], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  process.stderr.write(stdout);
  const packaged = JSON.parse(fs.readFileSync(tmpOut, 'utf8')) as Record<string, unknown>;
  const count = Object.keys(packaged).length;
  const parsed = parseCollection(stdout);
  const issues = checkCount('ucmr5', count, EPA_REFRESH_FLOORS.ucmr5, previousCount());
  if (parsed.sampled != null && parsed.sampled !== count) {
    issues.push({ dataset: 'ucmr5', message: `sampled ${parsed.sampled} != packaged keys ${count}` });
  }
  if (issues.length) {
    process.stderr.write(`${formatSanityFailure(issues)}\nKeeping last-good ${OUT}\n`);
    fs.rmSync(tmpOut, { force: true });
    process.exit(0);
  }
  const backup = snapshotLastGood(OUT);
  try {
    writeFileAtomic(OUT, fs.readFileSync(tmpOut));
  } catch (err) {
    restoreLastGood(OUT, backup);
    throw err;
  }
  const asOf = httpDateToIsoDay(lastModified) || parsed.end || new Date().toISOString().slice(0, 10);
  const snapshotLabel = monthLabelFromIso(asOf) || 'August 2026';
  const meta: UcmrRefreshMeta = {
    snapshotLabel,
    collectionStart: parsed.start,
    collectionEnd: parsed.end,
    recordCount: count,
    asOf,
  };
  fs.writeFileSync(path.join(CACHE_DIR, 'ucmr5-refresh-meta.json'), JSON.stringify(meta, null, 2));
  process.stderr.write(`Wrote ${count} UCMR5 systems → ${OUT} (${snapshotLabel})\n`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
