/**
 * Shared ECHO SDWA bulk ZIP download (quarterly national snapshot).
 * Cached under data/.sdwa-cache (gitignored).
 */

import { execFileSync, spawn } from 'child_process';
import { parse } from 'csv-parse';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
import { EPA_USER_AGENT } from './pace';

export const SDWA_ZIP_URL = 'https://echo.epa.gov/files/echodownloads/SDWA_latest_downloads.zip';

export type CsvRow = Record<string, string>;

export function sdwaZipPath(root = process.cwd()): string {
  return path.join(root, 'data', '.sdwa-cache', 'SDWA_latest_downloads.zip');
}

export async function downloadSdwaZip(opts: {
  zipPath?: string;
  refresh?: boolean;
}): Promise<{ zipPath: string; bytes: number; lastModified: string | null }> {
  const zipPath = opts.zipPath ?? sdwaZipPath();
  if (fs.existsSync(zipPath) && !opts.refresh) {
    const stat = fs.statSync(zipPath);
    process.stderr.write(`Using cached SDWA ZIP (${zipPath}, ${(stat.size / (1024 * 1024)).toFixed(0)} MiB)\n`);
    return { zipPath, bytes: stat.size, lastModified: null };
  }
  fs.mkdirSync(path.dirname(zipPath), { recursive: true });
  process.stderr.write(`Downloading ${SDWA_ZIP_URL}\n`);
  const res = await fetch(SDWA_ZIP_URL, {
    headers: { 'User-Agent': EPA_USER_AGENT, Accept: 'application/zip' },
  });
  if (!res.ok) throw new Error(`SDWA ZIP HTTP ${res.status}`);
  const lastModified = res.headers.get('last-modified');
  const len = res.headers.get('content-length');
  const total = len ? parseInt(len, 10) : 0;
  let got = 0;
  const body = res.body;
  if (!body) throw new Error('No response body for SDWA ZIP');
  const tmp = `${zipPath}.partial`;
  const out = fs.createWriteStream(tmp);
  const nodeReadable = Readable.fromWeb(body as import('stream/web').ReadableStream<Uint8Array>);
  for await (const chunk of nodeReadable) {
    const buf = chunk as Buffer;
    got += buf.length;
    if (total && got % (50 * 1024 * 1024) < buf.length) {
      process.stderr.write(`  ${(got / (1024 * 1024)).toFixed(0)} / ${(total / (1024 * 1024)).toFixed(0)} MiB\n`);
    }
    if (!out.write(buf)) await new Promise<void>((resolve) => out.once('drain', resolve));
  }
  out.end();
  await new Promise<void>((resolve, reject) => out.on('finish', resolve).on('error', reject));
  if (got < 10_000_000) {
    fs.rmSync(tmp, { force: true });
    throw new Error(`SDWA ZIP too small (${got} bytes) — not replacing last-good cache`);
  }
  fs.renameSync(tmp, zipPath);
  process.stderr.write(`Saved ${zipPath} (${(got / (1024 * 1024)).toFixed(0)} MiB)\n`);
  return { zipPath, bytes: got, lastModified };
}

export function zipEntryPath(zipPath: string, basename: string): string | null {
  const out = execFileSync('zipinfo', ['-1', zipPath], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  const lines = out.split(/\r?\n/).filter(Boolean);
  return lines.find((line) => line === basename || line.endsWith(`/${basename}`)) ?? null;
}

function unzipCsvSource(zipPath: string, entryPath: string): {
  stream: NodeJS.ReadableStream;
  done: Promise<void>;
} {
  const child = spawn('unzip', ['-p', zipPath, entryPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr?.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  const done = new Promise<void>((resolve, reject) => {
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`unzip -p failed (exit ${code}): ${stderr.trim()}`));
    });
    child.on('error', reject);
  });
  if (!child.stdout) throw new Error('unzip stdout missing');
  return { stream: child.stdout, done };
}

export async function forEachZipCsvRow(
  zipPath: string,
  entryBase: string,
  onRow: (row: CsvRow) => void,
): Promise<number> {
  const entry = zipEntryPath(zipPath, entryBase);
  if (!entry) throw new Error(`Could not find ${entryBase} inside ${zipPath}`);
  const { stream, done } = unzipCsvSource(zipPath, entry);
  const parser = stream.pipe(
    parse({
      columns: true,
      relax_quotes: true,
      trim: true,
      cast: false,
    }),
  );
  let rows = 0;
  for await (const row of parser as AsyncIterable<CsvRow>) {
    rows += 1;
    onRow(row);
  }
  await done;
  return rows;
}
