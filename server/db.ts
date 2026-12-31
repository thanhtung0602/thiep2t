import './env.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.resolve(process.env.SQLITE_DB_PATH || path.join(__dirname, 'cuoi_online.db'));
export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, 'uploads'));
export const DATABASE_URL = (process.env.DATABASE_URL || '').trim();
export const DB_DRIVER: 'postgres' | 'sqlite' = DATABASE_URL ? 'postgres' : 'sqlite';

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

type SqlParam = string | number | null;

export interface DbExecutor {
  get<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T[]>;
  run(sql: string, ...params: SqlParam[]): Promise<void>;
}

function toPgSql(sql: string): string {
  let out = '';
  let paramIndex = 1;
  let inSingleQuote = false;
  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "''";
        i += 1;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      out += ch;
      continue;
    }
    if (ch === '?' && !inSingleQuote) {
      out += `$${paramIndex}`;
      paramIndex += 1;
    } else {
      out += ch;
    }
  }
  return out;
}

let pgPool: pg.Pool | null = null;
let sqliteDb: DatabaseSync | null = null;
let sqliteTxChain: Promise<unknown> = Promise.resolve();

if (DB_DRIVER === 'postgres') {
  const requiresSsl =
    process.env.DATABASE_SSL === 'true' ||
    (process.env.DATABASE_SSL !== 'false' &&
      /sslmode=(require|verify-ca|verify-full)|neon\.tech|supabase\.co/i.test(DATABASE_URL));

  pgPool = new pg.Pool({
    connectionString: DATABASE_URL,
    max: Number(process.env.PG_POOL_MAX || 20),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: requiresSsl
      ? { rejectUnauthorized: process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false' }
      : undefined,
  });
  pgPool.on('error', (err) => {
    console.error('[Thiep 2T PG Pool] Idle client error (recovered automatically):', err.message);
  });
} else {
  sqliteDb = new DatabaseSync(DB_PATH);
  sqliteDb.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
  `);
}

function makePgExecutor(client: pg.Pool | pg.PoolClient): DbExecutor {
  return {
    async get<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T | undefined> {
      const res = await client.query(toPgSql(sql), params);
      return (res.rows[0] as T | undefined) ?? undefined;
    },
    async all<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T[]> {
      const res = await client.query(toPgSql(sql), params);
      return res.rows as T[];
    },
    async run(sql: string, ...params: SqlParam[]): Promise<void> {
      await client.query(toPgSql(sql), params);
    },
  };
}

function makeSqliteExecutor(db: DatabaseSync): DbExecutor {
  return {
    async get<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T | undefined> {
      const row = db.prepare(sql).get(...params) as T | undefined;
      return row ?? undefined;
    },
    async all<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T[]> {
      return db.prepare(sql).all(...params) as T[];
    },
    async run(sql: string, ...params: SqlParam[]): Promise<void> {
      db.prepare(sql).run(...params);
    },
  };
}

function enqueueSqlite<T>(op: () => Promise<T> | T): Promise<T> {
  const next = sqliteTxChain.then(op, op);
  sqliteTxChain = next.catch(() => undefined);
  return next;
}

function makeSerializedSqliteExecutor(db: DatabaseSync): DbExecutor {
  return {
    get<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T | undefined> {
      return enqueueSqlite(() => {
        const row = db.prepare(sql).get(...params) as T | undefined;
        return row ?? undefined;
      });
    },
    all<T = Record<string, unknown>>(sql: string, ...params: SqlParam[]): Promise<T[]> {
      return enqueueSqlite(() => db.prepare(sql).all(...params) as T[]);
    },
    run(sql: string, ...params: SqlParam[]): Promise<void> {
      return enqueueSqlite(() => {
        db.prepare(sql).run(...params);
      });
    },
  };
}

const defaultExecutor: DbExecutor =
  DB_DRIVER === 'postgres' ? makePgExecutor(pgPool!) : makeSerializedSqliteExecutor(sqliteDb!);

export function dbGet<T = Record<string, unknown>>(
  sql: string,
  ...params: SqlParam[]
): Promise<T | undefined> {
  return defaultExecutor.get<T>(sql, ...params);
}

export function dbAll<T = Record<string, unknown>>(
  sql: string,
  ...params: SqlParam[]
): Promise<T[]> {
  return defaultExecutor.all<T>(sql, ...params);
}

export function dbRun(sql: string, ...params: SqlParam[]): Promise<void> {
  return defaultExecutor.run(sql, ...params);
}

export async function withTransaction<T>(fn: (tx: DbExecutor) => Promise<T>): Promise<T> {
  if (DB_DRIVER === 'postgres') {
    const client = await pgPool!.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(makePgExecutor(client));
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }

  const runSerialized = async () => {
    const db = sqliteDb!;
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = await fn(makeSqliteExecutor(db));
      db.exec('COMMIT');
      return result;
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      throw err;
    }
  };

  return enqueueSqlite(runSerialized);
}

const CORE_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT,
    auth_provider TEXT NOT NULL DEFAULT 'email',
    google_sub TEXT,
    avatar_url TEXT,
    plan_tier TEXT NOT NULL DEFAULT 'free',
    vip_activated_at TEXT,
    token_version INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS wedding_cards (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL,
    theme_id TEXT NOT NULL DEFAULT 'modern-ivory',
    template_name TEXT NOT NULL,
    is_vip INTEGER NOT NULL DEFAULT 0,
    hide_branding INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    edit_secret TEXT,

    groom_full_name TEXT NOT NULL,
    groom_short_name TEXT NOT NULL,
    groom_role_title TEXT NOT NULL,
    groom_father_name TEXT NOT NULL,
    groom_mother_name TEXT NOT NULL,
    groom_family_address TEXT NOT NULL,
    groom_avatar_url TEXT NOT NULL,

    bride_full_name TEXT NOT NULL,
    bride_short_name TEXT NOT NULL,
    bride_role_title TEXT NOT NULL,
    bride_father_name TEXT NOT NULL,
    bride_mother_name TEXT NOT NULL,
    bride_family_address TEXT NOT NULL,
    bride_avatar_url TEXT NOT NULL,

    hero_photo_url TEXT NOT NULL,
    wedding_date_display TEXT NOT NULL,
    wedding_time_display TEXT NOT NULL,
    lunar_date_display TEXT NOT NULL,
    target_iso_date TEXT NOT NULL,
    love_story_title TEXT NOT NULL,
    love_story_text TEXT NOT NULL,

    music_enabled INTEGER NOT NULL DEFAULT 1,
    music_track_id TEXT NOT NULL DEFAULT 'canon-ivory',
    music_track_title TEXT NOT NULL,
    custom_audio_url TEXT,
    custom_file_name TEXT,
    music_config_json TEXT,
    custom_design_json TEXT,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS wedding_events (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    event_time TEXT NOT NULL,
    event_date_display TEXT NOT NULL,
    lunar_date_display TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    address TEXT NOT NULL,
    map_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS wedding_timeline_items (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    time_label TEXT NOT NULL,
    title TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'none',
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS wedding_photos (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS wedding_bank_accounts (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    side TEXT NOT NULL,
    bank_id TEXT NOT NULL,
    bank_name TEXT NOT NULL,
    account_number TEXT NOT NULL,
    account_holder TEXT NOT NULL,
    custom_qr_image_url TEXT,
    UNIQUE(card_id, side)
  )`,
  `CREATE TABLE IF NOT EXISTS rsvp_submissions (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    guest_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    status TEXT NOT NULL,
    guest_count INTEGER NOT NULL DEFAULT 1,
    side TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS guestbook_wishes (
    id TEXT PRIMARY KEY,
    card_id TEXT NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    author_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    message TEXT NOT NULL,
    is_approved INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS vip_orders (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    card_id TEXT REFERENCES wedding_cards(id) ON DELETE SET NULL,
    order_kind TEXT NOT NULL DEFAULT 'vip',
    template_id TEXT,
    amount_vnd INTEGER NOT NULL DEFAULT 99000,
    transfer_content TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    paid_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_template_purchases (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_id TEXT NOT NULL,
    order_id TEXT REFERENCES vip_orders(id) ON DELETE SET NULL,
    amount_vnd INTEGER NOT NULL DEFAULT 349000,
    purchased_at TEXT NOT NULL,
    UNIQUE(user_id, template_id)
  )`,
  `CREATE TABLE IF NOT EXISTS media_uploads (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    ip_address TEXT,
    email_sent INTEGER NOT NULL DEFAULT 0,
    email_provider TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS consumed_bank_transactions (
    provider TEXT NOT NULL,
    external_tx_id TEXT NOT NULL,
    order_id TEXT NOT NULL,
    amount_vnd INTEGER NOT NULL,
    consumed_at TEXT NOT NULL,
    PRIMARY KEY (provider, external_tx_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_cards_user_updated ON wedding_cards(user_id, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_cards_lower_slug ON wedding_cards(lower(slug))`,
  `CREATE INDEX IF NOT EXISTS idx_users_lower_email ON users(lower(email))`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_slug_created ON rsvp_submissions(slug, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_card_created ON rsvp_submissions(card_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_wishes_slug_created ON guestbook_wishes(slug, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_wishes_card_created ON guestbook_wishes(card_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_events_card ON wedding_events(card_id)`,
  `CREATE INDEX IF NOT EXISTS idx_events_card_sort ON wedding_events(card_id, sort_order)`,
  `CREATE INDEX IF NOT EXISTS idx_timeline_card ON wedding_timeline_items(card_id)`,
  `CREATE INDEX IF NOT EXISTS idx_timeline_card_sort ON wedding_timeline_items(card_id, sort_order)`,
  `CREATE INDEX IF NOT EXISTS idx_photos_card ON wedding_photos(card_id)`,
  `CREATE INDEX IF NOT EXISTS idx_photos_card_sort ON wedding_photos(card_id, sort_order)`,
  `CREATE INDEX IF NOT EXISTS idx_vip_orders_user_created ON vip_orders(user_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_vip_orders_upper_transfer ON vip_orders(upper(transfer_content))`,
  `CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_media_uploads_user ON media_uploads(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_user_template_purchases_user ON user_template_purchases(user_id)`,
];

const MIGRATION_ALTERS = [
  'ALTER TABLE wedding_cards ADD COLUMN custom_design_json TEXT',
  'ALTER TABLE wedding_cards ADD COLUMN edit_secret TEXT',
  'ALTER TABLE wedding_cards ADD COLUMN music_config_json TEXT',
  'ALTER TABLE users ADD COLUMN google_sub TEXT',
  'ALTER TABLE users ADD COLUMN avatar_url TEXT',
  'ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 1',
  'ALTER TABLE wedding_bank_accounts ADD COLUMN custom_qr_image_url TEXT',
  "ALTER TABLE vip_orders ADD COLUMN order_kind TEXT NOT NULL DEFAULT 'vip'",
  'ALTER TABLE vip_orders ADD COLUMN template_id TEXT',
];

export interface CardRecordPayload {
  slug: string;
  themeId: string;
  templateName: string;
  isVip?: boolean;
  hideBranding?: boolean;
  groom: {
    fullName: string;
    shortName: string;
    roleTitle: string;
    fatherName: string;
    motherName: string;
    familyAddress: string;
    avatarUrl: string;
  };
  bride: {
    fullName: string;
    shortName: string;
    roleTitle: string;
    fatherName: string;
    motherName: string;
    familyAddress: string;
    avatarUrl: string;
  };
  heroPhotoUrl: string;
  weddingDateDisplay: string;
  weddingTimeDisplay: string;
  lunarDateDisplay: string;
  targetIsoDate: string;
  loveStoryTitle: string;
  loveStoryText: string;
  events: Array<{
    id: string;
    title: string;
    time: string;
    date: string;
    lunarDate: string;
    venueName: string;
    address: string;
    mapUrl: string;
  }>;
  timeline?: Array<{
    id: string;
    time: string;
    title: string;
    icon?: string;
  }>;
  gallery: string[];
  music: {
    enabled: boolean;
    trackId: string;
    trackTitle: string;
    source?: 'youtube' | 'spotify' | 'builtin' | 'custom';
    youtubeVideoId?: string;
    spotifyTrackId?: string;
    embedUrl?: string;
    startSeconds?: number;
    endSeconds?: number;
    customAudioUrl?: string;
    customFileName?: string;
  };
  bankGroom: {
    bankId: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    customQrImageUrl?: string;
  };
  bankBride: {
    bankId: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    customQrImageUrl?: string;
  };
  customDesign?: Record<string, unknown>;
  isPublished: boolean;
  updatedAt: string;
}

export async function getFullCardBySlug(slug: string): Promise<CardRecordPayload | null> {
  const row = await dbGet<Record<string, unknown>>(
    'SELECT * FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
    slug
  );
  if (!row) return null;
  return hydrateCardRow(row);
}

function assembleHydratedCard(
  row: Record<string, unknown>,
  events: Record<string, unknown>[],
  timeline: Record<string, unknown>[],
  photos: { image_url: string }[],
  banks: Record<string, unknown>[]
): CardRecordPayload {
  const groomBank = banks.find((b) => b.side === 'groom');
  const brideBank = banks.find((b) => b.side === 'bride');

  return {
    slug: String(row.slug),
    themeId: String(row.theme_id),
    templateName: String(row.template_name),
    isVip: Boolean(row.is_vip),
    hideBranding: Boolean(row.hide_branding),
    groom: {
      fullName: String(row.groom_full_name),
      shortName: String(row.groom_short_name),
      roleTitle: String(row.groom_role_title),
      fatherName: String(row.groom_father_name),
      motherName: String(row.groom_mother_name),
      familyAddress: String(row.groom_family_address),
      avatarUrl: String(row.groom_avatar_url),
    },
    bride: {
      fullName: String(row.bride_full_name),
      shortName: String(row.bride_short_name),
      roleTitle: String(row.bride_role_title),
      fatherName: String(row.bride_father_name),
      motherName: String(row.bride_mother_name),
      familyAddress: String(row.bride_family_address),
      avatarUrl: String(row.bride_avatar_url),
    },
    heroPhotoUrl: String(row.hero_photo_url),
    weddingDateDisplay: String(row.wedding_date_display),
    weddingTimeDisplay: String(row.wedding_time_display),
    lunarDateDisplay: String(row.lunar_date_display),
    targetIsoDate: String(row.target_iso_date),
    loveStoryTitle: String(row.love_story_title),
    loveStoryText: String(row.love_story_text),
    events: events.map((ev) => ({
      id: String(ev.id),
      title: String(ev.title),
      time: String(ev.event_time),
      date: String(ev.event_date_display),
      lunarDate: String(ev.lunar_date_display),
      venueName: String(ev.venue_name),
      address: String(ev.address),
      mapUrl: String(ev.map_url),
    })),
    timeline: timeline.map((tl) => ({
      id: String(tl.id),
      time: String(tl.time_label),
      title: String(tl.title),
      icon: String(tl.icon),
    })),
    gallery: photos.map((p) => p.image_url),
    music: (() => {
      let extra: Partial<CardRecordPayload['music']> = {};
      if (row.music_config_json && typeof row.music_config_json === 'string') {
        try {
          const parsed = JSON.parse(row.music_config_json) as Partial<CardRecordPayload['music']>;
          if (parsed && typeof parsed === 'object') {
            extra = parsed;
          }
        } catch {
          // Ignore malformed legacy music_config_json
        }
      }
      return {
        enabled: Boolean(row.music_enabled),
        trackId: String(row.music_track_id),
        trackTitle: String(row.music_track_title),
        ...(extra.source ? { source: extra.source } : {}),
        ...(extra.youtubeVideoId ? { youtubeVideoId: extra.youtubeVideoId } : {}),
        ...(extra.spotifyTrackId ? { spotifyTrackId: extra.spotifyTrackId } : {}),
        ...(extra.embedUrl ? { embedUrl: extra.embedUrl } : {}),
        ...(typeof extra.startSeconds === 'number' ? { startSeconds: extra.startSeconds } : {}),
        ...(typeof extra.endSeconds === 'number' ? { endSeconds: extra.endSeconds } : {}),
        customAudioUrl: row.custom_audio_url ? String(row.custom_audio_url) : undefined,
        customFileName: row.custom_file_name ? String(row.custom_file_name) : undefined,
      };
    })(),
    bankGroom: {
      bankId: groomBank ? String(groomBank.bank_id) : 'VCB',
      bankName: groomBank ? String(groomBank.bank_name) : 'Vietcombank',
      accountNumber: groomBank ? String(groomBank.account_number) : '',
      accountHolder: groomBank ? String(groomBank.account_holder) : '',
      customQrImageUrl: groomBank?.custom_qr_image_url
        ? String(groomBank.custom_qr_image_url)
        : undefined,
    },
    bankBride: {
      bankId: brideBank ? String(brideBank.bank_id) : 'TCB',
      bankName: brideBank ? String(brideBank.bank_name) : 'Techcombank',
      accountNumber: brideBank ? String(brideBank.account_number) : '',
      accountHolder: brideBank ? String(brideBank.account_holder) : '',
      customQrImageUrl: brideBank?.custom_qr_image_url
        ? String(brideBank.custom_qr_image_url)
        : undefined,
    },
    customDesign: (() => {
      if (!row.custom_design_json || typeof row.custom_design_json !== 'string') return undefined;
      try {
        return JSON.parse(row.custom_design_json) as Record<string, unknown>;
      } catch {
        return undefined;
      }
    })(),
    isPublished: Boolean(row.is_published),
    updatedAt: String(row.updated_at),
  };
}

export async function hydrateCardRow(row: Record<string, unknown>): Promise<CardRecordPayload> {
  const cardId = String(row.id);

  const [events, timeline, photos, banks] = await Promise.all([
    dbAll<Record<string, unknown>>(
      'SELECT * FROM wedding_events WHERE card_id = ? ORDER BY sort_order ASC',
      cardId
    ),
    dbAll<Record<string, unknown>>(
      'SELECT * FROM wedding_timeline_items WHERE card_id = ? ORDER BY sort_order ASC',
      cardId
    ),
    dbAll<{ image_url: string }>(
      'SELECT image_url FROM wedding_photos WHERE card_id = ? ORDER BY sort_order ASC',
      cardId
    ),
    dbAll<Record<string, unknown>>(
      'SELECT * FROM wedding_bank_accounts WHERE card_id = ?',
      cardId
    ),
  ]);

  return assembleHydratedCard(row, events, timeline, photos, banks);
}

/**
 * Batched hydration for `/api/v1/cards/mine`: executes exactly 4 child queries total
 * instead of `4 * N` N+1 queries (prevents PG connection pool exhaustion on large accounts).
 */
export async function hydrateCardRowsBatch(
  rows: Record<string, unknown>[]
): Promise<CardRecordPayload[]> {
  if (rows.length === 0) return [];
  if (rows.length === 1) return [await hydrateCardRow(rows[0])];

  const cardIds = rows.map((r) => String(r.id));
  const placeholders = cardIds.map(() => '?').join(', ');

  const [allEvents, allTimeline, allPhotos, allBanks] = await Promise.all([
    dbAll<Record<string, unknown>>(
      `SELECT * FROM wedding_events WHERE card_id IN (${placeholders}) ORDER BY sort_order ASC`,
      ...cardIds
    ),
    dbAll<Record<string, unknown>>(
      `SELECT * FROM wedding_timeline_items WHERE card_id IN (${placeholders}) ORDER BY sort_order ASC`,
      ...cardIds
    ),
    dbAll<{ card_id: string; image_url: string }>(
      `SELECT card_id, image_url FROM wedding_photos WHERE card_id IN (${placeholders}) ORDER BY sort_order ASC`,
      ...cardIds
    ),
    dbAll<Record<string, unknown>>(
      `SELECT * FROM wedding_bank_accounts WHERE card_id IN (${placeholders})`,
      ...cardIds
    ),
  ]);

  const eventsByCard = new Map<string, Record<string, unknown>[]>();
  for (const ev of allEvents) {
    const cid = String(ev.card_id);
    const list = eventsByCard.get(cid);
    if (list) list.push(ev);
    else eventsByCard.set(cid, [ev]);
  }

  const timelineByCard = new Map<string, Record<string, unknown>[]>();
  for (const tl of allTimeline) {
    const cid = String(tl.card_id);
    const list = timelineByCard.get(cid);
    if (list) list.push(tl);
    else timelineByCard.set(cid, [tl]);
  }

  const photosByCard = new Map<string, { image_url: string }[]>();
  for (const ph of allPhotos) {
    const cid = String(ph.card_id);
    const list = photosByCard.get(cid);
    if (list) list.push(ph);
    else photosByCard.set(cid, [ph]);
  }

  const banksByCard = new Map<string, Record<string, unknown>[]>();
  for (const bk of allBanks) {
    const cid = String(bk.card_id);
    const list = banksByCard.get(cid);
    if (list) list.push(bk);
    else banksByCard.set(cid, [bk]);
  }

  return rows.map((row) => {
    const cid = String(row.id);
    return assembleHydratedCard(
      row,
      eventsByCard.get(cid) || [],
      timelineByCard.get(cid) || [],
      photosByCard.get(cid) || [],
      banksByCard.get(cid) || []
    );
  });
}

export class CardUpsertError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'CardUpsertError';
    this.status = status;
  }
}

export interface UpsertFullCardOptions {
  providedEditToken?: string;
  maxCardsForUser?: number;
  isSystemSeed?: boolean;
}

export interface UpsertFullCardResult {
  card: CardRecordPayload;
  editSecret?: string;
}

function tokensEqualConstantTimeDb(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isUniqueConstraintError(err: unknown): boolean {
  const pgCode = (err as { code?: string } | null)?.code;
  if (pgCode === '23505') return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /unique|duplicate|constraint/i.test(msg);
}

export async function upsertFullCard(
  card: CardRecordPayload,
  userId: string | null,
  enforceVip: boolean,
  options: UpsertFullCardOptions = {}
): Promise<UpsertFullCardResult> {
  const s = (val: unknown, fallback = ''): string =>
    typeof val === 'string' ? val : val == null ? fallback : String(val);

  const now = new Date().toISOString();
  const safeSlug = s(card.slug).trim();
  const effectiveIsVip = Boolean(enforceVip);
  const effectiveHideBranding = effectiveIsVip ? Boolean(card.hideBranding) : false;
  const effectiveGallery = (effectiveIsVip ? (card.gallery || []) : (card.gallery || []).slice(0, 6))
    .filter((u): u is string => typeof u === 'string' && u.length > 0);
  const music = card.music ?? {
    enabled: false,
    trackId: 'canon-ivory',
    trackTitle: 'Khúc Nhạc Hôn Lễ (Canon in D Piano)',
  };

  const customDesignJson = card.customDesign ? JSON.stringify(card.customDesign) : null;
  const musicMetaPayload: Partial<CardRecordPayload['music']> = {};
  if (music.source) musicMetaPayload.source = music.source;
  if (music.youtubeVideoId) musicMetaPayload.youtubeVideoId = music.youtubeVideoId;
  if (music.spotifyTrackId) musicMetaPayload.spotifyTrackId = music.spotifyTrackId;
  if (music.embedUrl) musicMetaPayload.embedUrl = music.embedUrl;
  if (typeof music.startSeconds === 'number') musicMetaPayload.startSeconds = music.startSeconds;
  if (typeof music.endSeconds === 'number') musicMetaPayload.endSeconds = music.endSeconds;
  const musicConfigJson =
    Object.keys(musicMetaPayload).length > 0 ? JSON.stringify(musicMetaPayload) : null;

  let issuedEditSecret: string | undefined;

  await withTransaction(async (tx) => {
    const selectExistingSql =
      DB_DRIVER === 'postgres'
        ? 'SELECT id, user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1 FOR UPDATE'
        : 'SELECT id, user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1';
    const existing = await tx.get<{
      id: string;
      user_id: string | null;
      edit_secret: string | null;
    }>(selectExistingSql, safeSlug);

    if (existing && !options.isSystemSeed) {
      if (existing.user_id) {
        if (!userId || existing.user_id !== userId) {
          throw new CardUpsertError(
            409,
            'Đường dẫn thiệp này đã được tài khoản khác sử dụng. Vui lòng chọn tên đường dẫn khác.'
          );
        }
      } else if (existing.edit_secret) {
        const providedToken = (options.providedEditToken || '').trim();
        if (!providedToken || !tokensEqualConstantTimeDb(providedToken, existing.edit_secret)) {
          throw new CardUpsertError(
            409,
            'Đường dẫn thiệp này đã có người sử dụng. Vui lòng chọn tên đường dẫn khác.'
          );
        }
      } else {
        // Seeded/system card with neither user_id nor edit_secret cannot be overwritten
        throw new CardUpsertError(
          409,
          'Đường dẫn thiệp mẫu hệ thống không thể bị ghi đè. Vui lòng chọn đường dẫn riêng.'
        );
      }
    }

    // Enforce per-user card quota atomically inside the same transaction
    if (
      userId &&
      !options.isSystemSeed &&
      typeof options.maxCardsForUser === 'number' &&
      (!existing || !existing.user_id)
    ) {
      if (DB_DRIVER === 'postgres') {
        await tx.get('SELECT id FROM users WHERE id = ? FOR UPDATE', userId);
      }
      const countRow = await tx.get<{ cnt: number | string }>(
        'SELECT COUNT(*) AS cnt FROM wedding_cards WHERE user_id = ?',
        userId
      );
      if (Number(countRow?.cnt || 0) >= options.maxCardsForUser) {
        throw new CardUpsertError(
          403,
          `Tài khoản đã đạt giới hạn tối đa ${options.maxCardsForUser} thiệp cưới.`
        );
      }
    }

    const cardId = existing?.id || crypto.randomUUID();
    const effectiveUserId = existing?.user_id || userId || null;
    const nextEditSecret = options.isSystemSeed
      ? null
      : effectiveUserId
        ? null
        : existing?.edit_secret || crypto.randomBytes(24).toString('hex');
    issuedEditSecret = nextEditSecret || undefined;

    if (existing) {
      let whereClause = 'WHERE id = ?';
      const whereParams: SqlParam[] = [cardId];
      if (!options.isSystemSeed) {
        if (existing.user_id) {
          whereClause = 'WHERE id = ? AND user_id = ?';
          whereParams.push(userId);
        } else {
          whereClause = 'WHERE id = ? AND user_id IS NULL AND edit_secret = ?';
          whereParams.push(existing.edit_secret);
        }
      }

      const updatedRow = await tx.get<{ id: string }>(
        `UPDATE wedding_cards SET
          user_id = ?, edit_secret = ?,
          theme_id = ?, template_name = ?, is_vip = ?, hide_branding = ?, is_published = ?,
          published_at = COALESCE(published_at, ?),
          groom_full_name = ?, groom_short_name = ?, groom_role_title = ?,
          groom_father_name = ?, groom_mother_name = ?, groom_family_address = ?, groom_avatar_url = ?,
          bride_full_name = ?, bride_short_name = ?, bride_role_title = ?,
          bride_father_name = ?, bride_mother_name = ?, bride_family_address = ?, bride_avatar_url = ?,
          hero_photo_url = ?, wedding_date_display = ?, wedding_time_display = ?,
          lunar_date_display = ?, target_iso_date = ?, love_story_title = ?, love_story_text = ?,
          music_enabled = ?, music_track_id = ?, music_track_title = ?,
          custom_audio_url = ?, custom_file_name = ?, music_config_json = ?, custom_design_json = ?, updated_at = ?
        ${whereClause}
        RETURNING id`,
        effectiveUserId,
        nextEditSecret,
        s(card.themeId, 'modern-ivory'),
        s(card.templateName, 'Hoa Rum Trắng - Kem Ngà'),
        effectiveIsVip ? 1 : 0,
        effectiveHideBranding ? 1 : 0,
        card.isPublished ? 1 : 0,
        card.isPublished ? now : null,
        s(card.groom?.fullName, 'Chú Rể'),
        s(card.groom?.shortName, 'Chú Rể'),
        s(card.groom?.roleTitle, 'Trưởng Nam'),
        s(card.groom?.fatherName),
        s(card.groom?.motherName),
        s(card.groom?.familyAddress),
        s(card.groom?.avatarUrl),
        s(card.bride?.fullName, 'Cô Dâu'),
        s(card.bride?.shortName, 'Cô Dâu'),
        s(card.bride?.roleTitle, 'Út Nữ'),
        s(card.bride?.fatherName),
        s(card.bride?.motherName),
        s(card.bride?.familyAddress),
        s(card.bride?.avatarUrl),
        s(card.heroPhotoUrl),
        s(card.weddingDateDisplay),
        s(card.weddingTimeDisplay, '11:00'),
        s(card.lunarDateDisplay),
        s(card.targetIsoDate, '2027-02-14T11:00:00+07:00'),
        s(card.loveStoryTitle, 'Chuyện Tình Của Chúng Mình'),
        s(card.loveStoryText),
        music.enabled ? 1 : 0,
        s(music.trackId, 'canon-ivory'),
        s(music.trackTitle, 'Khúc Nhạc Hôn Lễ (Canon in D Piano)'),
        music.customAudioUrl ?? null,
        music.customFileName ?? null,
        musicConfigJson,
        customDesignJson,
        now,
        ...whereParams
      );

      if (!updatedRow) {
        throw new CardUpsertError(
          409,
          'Đường dẫn thiệp này đã có người sử dụng hoặc quyền chỉnh sửa đã thay đổi. Vui lòng thử lại.'
        );
      }
    } else {
      try {
        await tx.run(
          `INSERT INTO wedding_cards (
            id, user_id, edit_secret, slug, theme_id, template_name, is_vip, hide_branding, is_published, published_at,
            groom_full_name, groom_short_name, groom_role_title, groom_father_name, groom_mother_name, groom_family_address, groom_avatar_url,
            bride_full_name, bride_short_name, bride_role_title, bride_father_name, bride_mother_name, bride_family_address, bride_avatar_url,
            hero_photo_url, wedding_date_display, wedding_time_display, lunar_date_display, target_iso_date,
            love_story_title, love_story_text, music_enabled, music_track_id, music_track_title,
            custom_audio_url, custom_file_name, music_config_json, custom_design_json, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          cardId,
          effectiveUserId,
          nextEditSecret,
          safeSlug,
          s(card.themeId, 'modern-ivory'),
          s(card.templateName, 'Hoa Rum Trắng - Kem Ngà'),
          effectiveIsVip ? 1 : 0,
          effectiveHideBranding ? 1 : 0,
          card.isPublished ? 1 : 0,
          card.isPublished ? now : null,
          s(card.groom?.fullName, 'Chú Rể'),
          s(card.groom?.shortName, 'Chú Rể'),
          s(card.groom?.roleTitle, 'Trưởng Nam'),
          s(card.groom?.fatherName),
          s(card.groom?.motherName),
          s(card.groom?.familyAddress),
          s(card.groom?.avatarUrl),
          s(card.bride?.fullName, 'Cô Dâu'),
          s(card.bride?.shortName, 'Cô Dâu'),
          s(card.bride?.roleTitle, 'Út Nữ'),
          s(card.bride?.fatherName),
          s(card.bride?.motherName),
          s(card.bride?.familyAddress),
          s(card.bride?.avatarUrl),
          s(card.heroPhotoUrl),
          s(card.weddingDateDisplay),
          s(card.weddingTimeDisplay, '11:00'),
          s(card.lunarDateDisplay),
          s(card.targetIsoDate, '2027-02-14T11:00:00+07:00'),
          s(card.loveStoryTitle, 'Chuyện Tình Của Chúng Mình'),
          s(card.loveStoryText),
          music.enabled ? 1 : 0,
          s(music.trackId, 'canon-ivory'),
          s(music.trackTitle, 'Khúc Nhạc Hôn Lễ (Canon in D Piano)'),
          music.customAudioUrl ?? null,
          music.customFileName ?? null,
          musicConfigJson,
          customDesignJson,
          now,
          now
        );
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          throw new CardUpsertError(
            409,
            'Đường dẫn thiệp này đã có người sử dụng. Vui lòng chọn tên đường dẫn khác.'
          );
        }
        throw err;
      }
    }

    await tx.run('DELETE FROM wedding_events WHERE card_id = ?', cardId);
    for (let idx = 0; idx < (card.events || []).length; idx += 1) {
      const ev = card.events[idx];
      await tx.run(
        `INSERT INTO wedding_events (id, card_id, title, event_time, event_date_display, lunar_date_display, venue_name, address, map_url, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        cardId,
        s(ev.title, 'Lễ Cưới'),
        s(ev.time, '11:00'),
        s(ev.date),
        s(ev.lunarDate),
        s(ev.venueName),
        s(ev.address),
        s(ev.mapUrl),
        idx
      );
    }

    await tx.run('DELETE FROM wedding_timeline_items WHERE card_id = ?', cardId);
    for (let idx = 0; idx < (card.timeline || []).length; idx += 1) {
      const tl = card.timeline![idx];
      await tx.run(
        `INSERT INTO wedding_timeline_items (id, card_id, time_label, title, icon, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        cardId,
        s(tl.time),
        s(tl.title),
        s(tl.icon, 'none'),
        idx
      );
    }

    await tx.run('DELETE FROM wedding_photos WHERE card_id = ?', cardId);
    for (let idx = 0; idx < effectiveGallery.length; idx += 1) {
      await tx.run(
        `INSERT INTO wedding_photos (id, card_id, image_url, sort_order)
         VALUES (?, ?, ?, ?)`,
        crypto.randomUUID(),
        cardId,
        effectiveGallery[idx],
        idx
      );
    }

    await tx.run('DELETE FROM wedding_bank_accounts WHERE card_id = ?', cardId);
    if (card.bankGroom) {
      await tx.run(
        `INSERT INTO wedding_bank_accounts (id, card_id, side, bank_id, bank_name, account_number, account_holder, custom_qr_image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        cardId,
        'groom',
        s(card.bankGroom.bankId, 'VCB'),
        s(card.bankGroom.bankName, 'Vietcombank'),
        s(card.bankGroom.accountNumber),
        s(card.bankGroom.accountHolder),
        card.bankGroom.customQrImageUrl ? s(card.bankGroom.customQrImageUrl) : null
      );
    }
    if (card.bankBride) {
      await tx.run(
        `INSERT INTO wedding_bank_accounts (id, card_id, side, bank_id, bank_name, account_number, account_holder, custom_qr_image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        cardId,
        'bride',
        s(card.bankBride.bankId, 'TCB'),
        s(card.bankBride.bankName, 'Techcombank'),
        s(card.bankBride.accountNumber),
        s(card.bankBride.accountHolder),
        card.bankBride.customQrImageUrl ? s(card.bankBride.customQrImageUrl) : null
      );
    }
  });

  const saved = await getFullCardBySlug(safeSlug);
  return {
    card: saved!,
    editSecret: issuedEditSecret,
  };
}

export async function seedInitialDatabase(): Promise<void> {
  const countRow = await dbGet<{ cnt: number | string }>('SELECT COUNT(*) AS cnt FROM wedding_cards');
  if (Number(countRow?.cnt || 0) > 0) return;

  const defaultCard: CardRecordPayload = {
    slug: 'hoang-nam-minh-anh',
    themeId: 'modern-ivory',
    templateName: 'Hoa Rum Trắng - Kem Ngà',
    isVip: false,
    hideBranding: false,
    groom: {
      fullName: 'Nguyễn Hoàng Nam',
      shortName: 'Hoàng Nam',
      roleTitle: 'Trưởng Nam',
      fatherName: 'Ông Nguyễn Văn Hùng',
      motherName: 'Bà Trần Thị Lan Hương',
      familyAddress: 'Số 28 Phố Phan Đình Phùng, Ba Đình, Hà Nội',
      avatarUrl:
        '/images/vn-wedding/groom-vest-classic.webp',
    },
    bride: {
      fullName: 'Phạm Minh Anh',
      shortName: 'Minh Anh',
      roleTitle: 'Thứ Nữ',
      fatherName: 'Ông Phạm Quốc Tuấn',
      motherName: 'Bà Lê Thu Hà',
      familyAddress: 'Số 14 Phố Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
      avatarUrl:
        '/images/vn-wedding/bride-gown-garden.webp',
    },
    heroPhotoUrl:
      '/images/vn-wedding/couple-studio-ivory.webp',
    weddingDateDisplay: 'Chủ Nhật, 14 Tháng 02, 2027',
    weddingTimeDisplay: '11:00',
    lunarDateDisplay: 'Tức ngày 09 Tháng Giêng năm Đinh Mùi',
    targetIsoDate: '2027-02-14T11:00:00+07:00',
    loveStoryTitle: 'Từ Một Chiều Thu Hà Nội',
    loveStoryText:
      'Gặp nhau giữa một buổi chiều tháng Mười đầy nắng bên hồ Tây, một lời chào tình cờ đã mở ra hành trình bốn năm đồng hành, sẻ chia từng niềm vui giản dị.',
    events: [
      {
        id: 'vu-quy',
        title: 'Lễ Vu Quy',
        time: '08:30',
        date: 'Chủ Nhật, 14/02/2027',
        lunarDate: '09/01 Âm lịch',
        venueName: 'Tư gia Nhà Gái',
        address: 'Số 14 Phố Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        mapUrl: 'https://maps.google.com/?q=14+Ly+Thuong+Kiet+Hoan+Kiem+Ha+Noi',
      },
      {
        id: 'thanh-hon',
        title: 'Lễ Thành Hôn',
        time: '10:00',
        date: 'Chủ Nhật, 14/02/2027',
        lunarDate: '09/01 Âm lịch',
        venueName: 'Tư gia Nhà Trai',
        address: 'Số 28 Phố Phan Đình Phùng, Ba Đình, Hà Nội',
        mapUrl: 'https://maps.google.com/?q=28+Phan+Dinh+Phung+Ba+Dinh+Ha+Noi',
      },
      {
        id: 'tiec-cuoi',
        title: 'Tiệc Cưới Chung Vui',
        time: '11:30',
        date: 'Chủ Nhật, 14/02/2027',
        lunarDate: '09/01 Âm lịch',
        venueName: 'Khách sạn Sofitel Legend Metropole Hà Nội',
        address: 'Số 15 Phố Ngô Quyền, Hoàn Kiếm, Hà Nội',
        mapUrl: 'https://maps.google.com/?q=Sofitel+Legend+Metropole+Hanoi',
      },
    ],
    timeline: [
      { id: 'tl-1', time: '08:00', title: 'Lễ gia tiên tại nhà gái', icon: 'home' },
      { id: 'tl-2', time: '09:30', title: 'Đón dâu', icon: 'car' },
      { id: 'tl-3', time: '10:15', title: 'Lễ gia tiên tại nhà trai', icon: 'home' },
      { id: 'tl-4', time: '11:00', title: 'Đón khách & chụp ảnh lưu niệm', icon: 'camera' },
      { id: 'tl-5', time: '11:30', title: 'Nghi thức thành hôn', icon: 'rings' },
      { id: 'tl-6', time: '11:45', title: 'Rót rượu giao bôi và cắt bánh', icon: 'wine' },
      { id: 'tl-7', time: '12:00', title: 'Khai tiệc', icon: 'utensils' },
      { id: 'tl-8', time: '12:45', title: 'Cô dâu chú rể chúc mừng từng bàn', icon: 'heart' },
      { id: 'tl-9', time: '14:00', title: 'Kết thúc tiệc', icon: 'music' },
    ],
    gallery: [
      '/images/vn-wedding/couple-studio-ivory.webp',
      '/images/vn-wedding/couple-garden-sunlight.webp',
      '/images/vn-wedding/couple-dalat-pine.webp',
      '/images/vn-wedding/couple-aodai-red.webp',
      '/images/vn-wedding/couple-studio-ivory.webp',
      '/images/vn-wedding/couple-dalat-pine.webp',
    ],
    music: {
      enabled: true,
      trackId: 'canon-ivory',
      trackTitle: 'Khúc Nhạc Hôn Lễ (Canon in D Piano)',
    },
    bankGroom: {
      bankId: 'VCB',
      bankName: 'Vietcombank',
      accountNumber: '1029384756',
      accountHolder: 'NGUYEN HOANG NAM',
    },
    bankBride: {
      bankId: 'TCB',
      bankName: 'Techcombank',
      accountNumber: '19034567891234',
      accountHolder: 'PHAM MINH ANH',
    },
    isPublished: true,
    updatedAt: new Date().toISOString(),
  };

  await upsertFullCard(defaultCard, null, false, { isSystemSeed: true });
}

export async function initDatabase(): Promise<void> {
  for (const stmt of CORE_SCHEMA_STATEMENTS) {
    await dbRun(stmt);
  }
  for (const alter of MIGRATION_ALTERS) {
    try {
      await dbRun(alter);
    } catch (err) {
      const code = typeof (err as { code?: unknown })?.code === 'string' ? (err as { code: string }).code : '';
      const msg = err instanceof Error ? err.message : String(err);
      if (code === '42701' || /duplicate column|already exists/i.test(msg)) {
        // Column already exists — safe to skip
      } else {
        console.error(`[Thiep 2T DB] Migration ALTER failed (${alter}):`, err);
      }
    }
  }
  try {
    await dbRun(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL'
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!/already exists/i.test(msg)) {
      console.warn('[Thiep 2T DB] Không thể tạo idx_users_google_sub:', err);
    }
  }

  // Check case-insensitive duplicate emails before creating unique index on lower(email)
  try {
    const dupEmails = await dbAll<{ lower_email: string; cnt: number | string }>(
      `SELECT lower(email) AS lower_email, COUNT(*) AS cnt
       FROM users
       WHERE email IS NOT NULL AND trim(email) != ''
       GROUP BY lower(email)
       HAVING COUNT(*) > 1
       LIMIT 5`
    );
    if (dupEmails.length > 0) {
      console.warn(
        `[Thiep 2T DB] Phát hiện email trùng (case-insensitive) trong bảng users (${dupEmails
          .map((r) => r.lower_email)
          .join(', ')}). Tạm bỏ qua idx_users_lower_email_unique.`
      );
    } else {
      await dbRun(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_lower_email_unique ON users(lower(email)) WHERE email IS NOT NULL AND trim(email) != ''"
      );
    }
  } catch (err) {
    console.warn('[Thiep 2T DB] Không thể tạo idx_users_lower_email_unique:', err);
  }

  // Check duplicate phones before creating partial unique index (skip NULL / empty strings)
  try {
    const dupPhones = await dbAll<{ phone_key: string; cnt: number | string }>(
      `SELECT lower(replace(replace(replace(replace(replace(trim(phone), ' ', ''), '-', ''), '.', ''), '(', ''), ')', '')) AS phone_key, COUNT(*) AS cnt
       FROM users
       WHERE phone IS NOT NULL AND trim(phone) != ''
       GROUP BY lower(replace(replace(replace(replace(replace(trim(phone), ' ', ''), '-', ''), '.', ''), '(', ''), ')', ''))
       HAVING COUNT(*) > 1
       LIMIT 5`
    );
    if (dupPhones.length > 0) {
      console.warn(
        `[Thiep 2T DB] Phát hiện SĐT trùng trong bảng users (${dupPhones
          .map((r) => r.phone_key)
          .join(', ')}). Tạm bỏ qua idx_users_phone_unique — cần làm sạch dữ liệu trùng trước.`
      );
    } else {
      await dbRun(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique ON users(phone) WHERE phone IS NOT NULL AND trim(phone) != ''"
      );
    }
  } catch (err) {
    console.warn('[Thiep 2T DB] Không thể tạo idx_users_phone_unique:', err);
  }

  // Check case-insensitive duplicate slugs before creating unique index on lower(slug)
  try {
    const dupSlugs = await dbAll<{ lower_slug: string; cnt: number | string }>(
      `SELECT lower(slug) AS lower_slug, COUNT(*) AS cnt
       FROM wedding_cards
       GROUP BY lower(slug)
       HAVING COUNT(*) > 1
       LIMIT 5`
    );
    if (dupSlugs.length > 0) {
      console.warn(
        `[Thiep 2T DB] Phát hiện slug trùng (case-insensitive) trong wedding_cards (${dupSlugs
          .map((r) => r.lower_slug)
          .join(', ')}). Tạm bỏ qua idx_cards_lower_slug_unique.`
      );
    } else {
      await dbRun(
        'CREATE UNIQUE INDEX IF NOT EXISTS idx_cards_lower_slug_unique ON wedding_cards(lower(slug))'
      );
    }
  } catch (err) {
    console.warn('[Thiep 2T DB] Không thể tạo idx_cards_lower_slug_unique:', err);
  }

  await seedInitialDatabase();

  // Purge legacy demo/sample RSVP & wish rows so only real guest submissions are shown
  await dbRun(
    `DELETE FROM rsvp_submissions
     WHERE slug = 'hoang-nam-minh-anh'
       AND guest_name = 'Trần Ngọc Huyền'
       AND phone = '0912345678'
       AND created_at = '2026-11-28T14:32:00+07:00'`
  );
  await dbRun(
    `DELETE FROM guestbook_wishes
     WHERE slug = 'hoang-nam-minh-anh'
       AND author_name = 'Ngọc Huyền & Minh Đức'
       AND created_at = '2026-11-28T14:30:00+07:00'`
  );
}
