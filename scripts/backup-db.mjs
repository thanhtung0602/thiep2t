import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import '../server/env.ts';

const ROOT = process.cwd();
const BACKUP_DIR = path.resolve(process.env.BACKUP_DIR || path.join(ROOT, 'backups'));
const RETENTION_DAYS = Number(process.env.BACKUP_RETENTION_DAYS || 14);
const DATABASE_URL = (process.env.DATABASE_URL || '').trim();
const SQLITE_PATH = path.resolve(
  process.env.SQLITE_DB_PATH || path.join(ROOT, 'server', 'cuoi_online.db')
);

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

async function runBackup() {
  if (DATABASE_URL) {
    const outFile = path.join(BACKUP_DIR, `pg_thiep2t_${stamp}.dump`);
    execFileSync('pg_dump', ['--format=custom', `--file=${outFile}`, DATABASE_URL], {
      stdio: 'inherit',
    });
    console.log(`[Backup] PostgreSQL dump created: ${outFile}`);
  } else if (fs.existsSync(SQLITE_PATH)) {
    const outFile = path.join(BACKUP_DIR, `sqlite_thiep2t_${stamp}.db`);
    const db = new DatabaseSync(SQLITE_PATH, { readOnly: true });
    db.exec(`VACUUM INTO '${outFile.replace(/'/g, "''")}'`);
    db.close();
    console.log(`[Backup] SQLite snapshot created: ${outFile}`);
  } else {
    console.log('[Backup] No database found to back up.');
  }

  // Prune old backups past retention window
  const cutoffMs = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  for (const name of fs.readdirSync(BACKUP_DIR)) {
    const full = path.join(BACKUP_DIR, name);
    try {
      const stat = fs.statSync(full);
      if (stat.isFile() && stat.mtimeMs < cutoffMs) {
        fs.unlinkSync(full);
      }
    } catch {
      // Ignore individual unlink failures
    }
  }
}

runBackup().catch((err) => {
  console.error('[Backup] Failed:', err);
  process.exit(1);
});
