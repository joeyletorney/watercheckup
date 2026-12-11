import * as fs from 'fs';
import * as path from 'path';

/** Atomic replace: write temp, then rename over the live file. */
export function writeFileAtomic(filePath: string, contents: string | Buffer): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(filePath)}.${process.pid}.tmp`);
  fs.writeFileSync(tmp, contents);
  fs.renameSync(tmp, filePath);
}

/**
 * Copy the current file aside before a refresh. Returns null if there is no last-good yet.
 * Backups live under gitignored data/.sdwa-cache so they never land in a data PR.
 */
export function snapshotLastGood(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  const dir = path.join(process.cwd(), 'data', '.sdwa-cache');
  fs.mkdirSync(dir, { recursive: true });
  const bak = path.join(dir, `${path.basename(filePath)}.last-good`);
  fs.copyFileSync(filePath, bak);
  return bak;
}

export function restoreLastGood(filePath: string, backupPath: string | null): void {
  if (!backupPath || !fs.existsSync(backupPath)) return;
  fs.copyFileSync(backupPath, filePath);
}

export function removeLastGoodBackup(backupPath: string | null): void {
  if (backupPath && fs.existsSync(backupPath)) fs.rmSync(backupPath, { force: true });
}
