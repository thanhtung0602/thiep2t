import './env.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import {
  getAuthClaimsFromRequest,
  hashCardPasscode,
  hashCardPasscodeLegacy,
  hashPassword,
  signCardUnlockToken,
  signJwt,
  verifyCardUnlockToken,
  verifyGoogleIdToken,
  verifyPassword,
} from './auth.ts';
import {
  CardUpsertError,
  DB_DRIVER,
  dbAll,
  dbGet,
  dbRun,
  getFullCardBySlug,
  hydrateCardRowsBatch,
  initDatabase,
  UPLOADS_DIR,
  upsertFullCard,
  withTransaction,
} from './db.ts';
import type { CardRecordPayload } from './db.ts';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from './cloudinaryStorage.ts';
import { sendContactNotificationEmail } from './contactMailer.ts';
import { isR2Configured, uploadBufferToR2 } from './r2Storage.ts';
import {
  getNonRetailVipTemplateConflict,
  getPayloadVipRestriction,
  RESERVED_DEMO_SLUGS,
  RETAIL_TEMPLATE_CATALOG,
  resolvePayloadRetailTemplates,
} from './vipRules.ts';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const TRUST_PROXY_RAW = (process.env.TRUST_PROXY || '1').trim();
const TRUST_PROXY_VALUE: number | string | boolean =
  TRUST_PROXY_RAW === 'true'
    ? true
    : TRUST_PROXY_RAW === 'false'
      ? false
      : /^\d+$/.test(TRUST_PROXY_RAW)
        ? Number(TRUST_PROXY_RAW)
        : TRUST_PROXY_RAW;
const TRUST_CLOUDFLARE_IP = process.env.CLOUDFLARE_PROXY === 'true';
const PUBLIC_SITE_ORIGIN = (process.env.PUBLIC_SITE_ORIGIN || 'https://thiep2t.id.vn')
  .trim()
  .replace(/\/+$/, '');
const ALLOWED_PUBLIC_HOSTS = new Set<string>(['thiep2t.id.vn', 'www.thiep2t.id.vn']);
try {
  const parsedOrigin = new URL(PUBLIC_SITE_ORIGIN);
  if (parsedOrigin.host) {
    ALLOWED_PUBLIC_HOSTS.add(parsedOrigin.host.toLowerCase());
  }
} catch {
  // Keep default allowlist if PUBLIC_SITE_ORIGIN is malformed
}

if (IS_PRODUCTION && TRUST_CLOUDFLARE_IP) {
  console.warn(
    '[Thiep 2T Security] CLOUDFLARE_PROXY=true đang bật (tin cậy CF-Connecting-IP). Đảm bảo origin Render không bị truy cập trực tiếp bỏ qua Cloudflare.'
  );
}

app.disable('x-powered-by');
app.set('trust proxy', TRUST_PROXY_VALUE);

function getClientIp(req: express.Request): string {
  if (TRUST_CLOUDFLARE_IP) {
    const cfHeader = req.headers['cf-connecting-ip'];
    const cfIp = Array.isArray(cfHeader) ? cfHeader[0] : cfHeader;
    if (typeof cfIp === 'string') {
      const trimmed = cfIp.trim();
      if (trimmed.length > 0 && trimmed.length <= 64 && /^[0-9a-fA-F:.]+$/.test(trimmed)) {
        return trimmed;
      }
    }
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self' https://accounts.google.com/gsi/client https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' https://accounts.google.com/gsi/ https://img.vietqr.io https://api.web3forms.com",
  "frame-src 'self' https://accounts.google.com/gsi/ https://www.youtube-nocookie.com https://www.youtube.com https://open.spotify.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'",
].join('; ');

// Security headers (including CSP, Permissions-Policy & conditional HSTS over HTTPS)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Content-Security-Policy', APP_CSP);
  if (IS_PRODUCTION && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

const rawCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const isLocalhostOrigin = (origin: string) =>
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin);

const allowedOrigins = IS_PRODUCTION
  ? rawCorsOrigins.filter((origin) => !isLocalhostOrigin(origin))
  : rawCorsOrigins;

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : !IS_PRODUCTION,
    exposedHeaders: ['X-Card-Edit-Token'],
  })
);
type RequestWithRawBody = express.Request & { rawBody?: string };

const defaultJsonParser = express.json({
  limit: '2mb',
  verify: (req, _res, buf) => {
    (req as RequestWithRawBody).rawBody = buf.toString('utf8');
  },
});
const uploadJsonParser = express.json({ limit: '15mb' });
app.use((req, res, next) => {
  if (req.path === '/api/v1/media/upload') {
    uploadJsonParser(req, res, next);
    return;
  }
  defaultJsonParser(req, res, next);
});
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '365d',
    immutable: true,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; style-src 'none'; script-src 'none'"
      );
    },
  })
);

class BoundedTtlCache<T> {
  private readonly store = new Map<string, { value: T; expiresAt: number }>();
  private readonly ttlMs: number;
  private readonly maxEntries: number;

  constructor(ttlMs: number, maxEntries = 500) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
  }

  get(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    const now = Date.now();
    if (this.store.size >= this.maxEntries) {
      for (const [k, v] of this.store.entries()) {
        if (v.expiresAt <= now) this.store.delete(k);
      }
      if (this.store.size >= this.maxEntries) {
        const oldestKey = this.store.keys().next().value;
        if (oldestKey !== undefined) this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAt: now + this.ttlMs });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

const publicCardCache = new BoundedTtlCache<Awaited<ReturnType<typeof getFullCardBySlug>>>(
  30_000,
  180
);
const missingPublicSlugCache = new BoundedTtlCache<boolean>(15_000, 1000);
const publicWishesCache = new BoundedTtlCache<
  {
    id: string;
    slug: string;
    authorName: string;
    relationship: string;
    message: string;
    createdAt: string;
  }[]
>(15_000, 300);

function createRateLimiter(options: {
  windowMs: number;
  max: number;
  message: string;
  keyFn?: (req: express.Request) => string;
  maxKeys?: number;
}) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  const maxKeys = options.maxKeys ?? 5000;

  const pruneAndEvict = (now: number) => {
    if (hits.size < maxKeys) return;
    // Always sweep expired entries first so stale keys never force eviction of active limits
    for (const [k, v] of hits.entries()) {
      if (v.resetAt <= now) hits.delete(k);
    }
    if (hits.size < maxKeys) return;
    // Prefer evicting non-blocked keys so flooding random keys cannot clear active lockouts
    for (const [k, v] of hits.entries()) {
      if (v.count < options.max) {
        hits.delete(k);
        if (hits.size < maxKeys) return;
      }
    }
    // Extreme fallback: if all entries are actively blocked, evict the soonest-expiring key
    while (hits.size >= maxKeys) {
      let soonestKey: string | undefined;
      let soonestReset = Infinity;
      for (const [k, v] of hits.entries()) {
        if (v.resetAt < soonestReset) {
          soonestReset = v.resetAt;
          soonestKey = k;
        }
      }
      if (soonestKey === undefined) break;
      hits.delete(soonestKey);
    }
  };

  const isBlocked = (key: string): boolean => {
    const now = Date.now();
    const current = hits.get(key);
    if (!current) return false;
    if (current.resetAt <= now) {
      hits.delete(key);
      return false;
    }
    return current.count >= options.max;
  };

  const recordHit = (key: string): boolean => {
    const now = Date.now();
    const current = hits.get(key);
    if (!current || current.resetAt <= now) {
      hits.delete(key);
      pruneAndEvict(now);
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      return 1 < options.max;
    }
    current.count += 1;
    return current.count < options.max;
  };

  const resetKey = (key: string): void => {
    hits.delete(key);
  };

  const checkKey = (key: string): boolean => {
    const now = Date.now();
    const current = hits.get(key);
    if (!current || current.resetAt <= now) {
      hits.delete(key);
      pruneAndEvict(now);
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      return true;
    }

    if (current.count >= options.max) {
      return false;
    }

    current.count += 1;
    return true;
  };

  const middleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = options.keyFn ? options.keyFn(req) : getClientIp(req);
    if (!checkKey(key)) {
      res.status(429).json({ error: options.message });
      return;
    }
    next();
  };

  return Object.assign(middleware, { checkKey, isBlocked, recordHit, resetKey });
}

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Bạn thao tác đăng nhập/đăng ký quá nhanh. Vui lòng thử lại sau ít phút.',
});
const loginAccountIpLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Bạn đã nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 15 phút.',
});
const loginAccountLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Tài khoản này nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau 15 phút.',
});
const publicSubmitLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: 'Bạn gửi quá nhiều yêu cầu liên tiếp. Vui lòng thử lại sau ít phút.',
});
const rsvpSlugLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 4,
  message: 'Bạn đã gửi xác nhận tham dự nhiều lần cho thiệp này. Vui lòng thử lại sau.',
});
const wishSlugLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 6,
  message: 'Bạn đã gửi quá nhiều lời chúc liên tiếp cho thiệp này. Vui lòng đợi ít phút rồi thử lại.',
});
const pinUnlockLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Bạn đã nhập sai mã PIN quá nhiều lần. Vui lòng thử lại sau 15 phút.',
});
const pinUnlockSlugGlobalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Thiệp này đang bị thử mã PIN quá nhiều lần. Vui lòng thử lại sau 15 phút.',
});
const pinBackoffBySlug = new Map<
  string,
  { consecutiveFails: number; nextAllowedAt: number; updatedAt: number }
>();
const contactSubmitLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: 'Bạn vừa gửi quá nhiều tin nhắn liên hệ. Vui lòng thử lại sau ít phút.',
});
const uploadIpLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: 'Bạn tải lên quá nhiều tệp trong thời gian ngắn. Vui lòng thử lại sau.',
});
const uploadAccountLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: 'Tài khoản của bạn tải lên quá nhiều tệp liên tiếp. Vui lòng thử lại sau ít phút.',
});
const billingLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 40,
  message: 'Bạn thao tác thanh toán quá nhanh. Vui lòng chờ giây lát rồi thử lại.',
});
const billingStatusLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 150,
  message: 'Hệ thống đang kiểm tra giao dịch. Vui lòng đợi vài giây.',
});
const cardWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: 'Bạn lưu/xuất bản thiệp quá nhanh. Vui lòng thử lại sau ít phút.',
});
const anonCardCreateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Bạn đã tạo quá nhiều thiệp không đăng nhập trong 1 giờ. Vui lòng đăng nhập tài khoản để tiếp tục.',
});
const webhookLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 120,
  message: 'Quá nhiều yêu cầu webhook liên tiếp.',
});

const MAX_INLINE_DATA_URL_CHARS = 180 * 1024; // Cap inline fallback data URLs to prevent DB/RAM exhaustion

const INLINE_IMAGE_MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const INLINE_AUDIO_MIME_EXT: Record<string, string> = {
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/m4a': '.m4a',
  'audio/aac': '.m4a',
  'audio/ogg': '.ogg',
};

function sanitizeCardUrl(
  raw: unknown,
  inlineMode: 'image' | 'audio' | boolean = 'image'
): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed.slice(0, 600);
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 1000);
  if (inlineMode === false || trimmed.length > MAX_INLINE_DATA_URL_CHARS) {
    return '';
  }
  const effectiveMode = inlineMode === true ? 'image' : inlineMode;
  const match = trimmed.match(/^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return '';
  const mime = match[1].toLowerCase();
  const ext =
    effectiveMode === 'audio' ? INLINE_AUDIO_MIME_EXT[mime] : INLINE_IMAGE_MIME_EXT[mime];
  if (!ext) return '';
  // Decode leading bytes and verify actual magic bytes so polyglot/text payloads cannot hide under data:image/*
  const headBase64 = match[2].slice(0, 44);
  if (headBase64.length < 8) return '';
  const headBuf = Buffer.from(headBase64, 'base64');
  if (!matchesMediaMagicBytes(headBuf, ext)) return '';
  return trimmed;
}

function clampStr(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  return raw.trim().slice(0, maxLen);
}

function sanitizeCssHexColor(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : undefined;
}

const ALLOWED_FONT_IDS = new Set([
  'playfair',
  'cormorant',
  'prata',
  'bodoni-moda',
  'fraunces',
  'lora',
  'cinzel',
  'libre-baskerville',
  'dm-serif',
  'dancing-script',
  'great-vibes',
  'alex-brush',
  'allura',
  'windsong',
  'pacifico',
  'sacramento',
  'parisienne',
  'pinyon-script',
  'italianno',
  'corinthia',
  'ms-madi',
  'be-vietnam',
  'plus-jakarta',
  'montserrat',
  'lexend',
  'space-grotesk',
  'quicksand',
  'josefin-sans',
  'manrope',
  'viaoda-libre',
  'yeseva-one',
  'philosopher',
  'eb-garamond',
  'patrick-hand',
  'comfortaa',
  'amatic-sc',
]);
const ALLOWED_SECTION_KEYS = new Set([
  'countdown',
  'couple',
  'story',
  'events',
  'gallery',
  'rsvp',
  'gift',
]);
const ALLOWED_VIP_EFFECTS = new Set([
  'auto',
  'petals',
  'gold-sparkle',
  'hearts',
  'snow',
  'confetti',
]);
const ALLOWED_ANIMATION_PRESETS = new Set([
  'auto',
  'cinematic-blur',
  'royal-curtain',
  'romantic-float',
  'playful-pop',
  'editorial-slide',
  'gentle-minimal',
]);
const ALLOWED_CANVAS_MODES = new Set([
  'auto',
  'photo-backdrop-full',
  'unified-card-sheet',
  'photo-magazine-overlay',
  'illustrated-stationery',
]);
const ALLOWED_ENVELOPE_STYLES = new Set([
  'auto',
  'classic-envelope',
  'royal-doors',
  'book-folio',
  'gift-box',
  'ticket-sleeve',
  'holo-flip',
  'trifold-gate',
  'imperial-scroll',
  'vinyl-turntable',
  'crystal-prism',
  'velvet-curtain',
  'fan-accordion',
  'butterfly-wings',
  'camera-shutter',
  'slider-matchbox',
  'origami-diamond',
  'wax-ribbon-untie',
  'lotus-bloom-3d',
  'vintage-locket',
  'sliding-glass-shoji',
  'polaroid-fan-deal',
  'glass-bell-jar',
  'hourglass-flip',
  'zipper-pouch-peel',
  'fullscreen-silk-veil',
  'fullscreen-horizon-split',
  'fullscreen-atelier-gates',
  'fullscreen-mist-bloom',
  'perfume-bottle-cap',
  'jewelry-clamshell',
  'origami-crane-unfold',
  'champagne-cork-pop',
  'pocket-watch-lid',
  'music-box-crank',
  'stained-glass-arch',
  'ribbon-corset-lace',
  'bamboo-blind-roll',
  'magnetic-book-clasp',
  'postage-airmail-tear',
  'mirror-compact-open',
  'cover-velvet-blossom',
  'cover-champagne-arch',
  'cover-emerald-garden',
  'cover-crimson-songhy',
  'cover-midnight-starlight',
  'cover-photo-polaroid',
  'cover-sakura-waterfall',
  'cover-butterfly-flora',
  'cover-sunburst-gold',
  'cover-spiral-ribbon',
  'cinema-velvet-doors',
  'cinema-botanical-iris',
  'cinema-silk-ribbon-unveil',
  'cinema-wax-folio-letter',
  'cinema-editorial-magazine',
  'cinema-paper-envelope',
  'cinema-film-cassette',
  'cinema-boarding-sleeve',
  'cinema-vinyl-sleeve',
  'cinema-acrylic-locket',
  'cinema-atelier-window',
  'cinema-fan-unfold',
  'cinema-starlight-seal',
  'cinema-cottage-door',
  'cinema-swan-mirror',
  'cinema-rose-velvet-clasp',
  'cinema-bamboo-butterfly-scroll',
  'cinema-watercolor-stitched-pocket',
  'cinema-tuscan-arch-shutters',
  'cinema-sky-garden-arbor',
  'cinema-silk-chiffon-wax',
  'cinema-flatlay-pearl-envelope',
]);
const FORBIDDEN_OBJ_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeImageFocalPoint(raw: unknown): { x: number; y: number } | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const x = Number(obj.x);
  const y = Number(obj.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  return {
    x: Math.round(Math.max(0, Math.min(100, x))),
    y: Math.round(Math.max(0, Math.min(100, y))),
  };
}

function clampFinite(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

function sanitizeBlockTransform(raw: unknown): { scale: number; offsetX: number; offsetY: number } | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  return {
    scale: Math.round(clampFinite(obj.scale, 0.5, 1.5, 1) * 100) / 100,
    offsetX: Math.round(clampFinite(obj.offsetX, -200, 200, 0)),
    offsetY: Math.round(clampFinite(obj.offsetY, -200, 200, 0)),
  };
}

function sanitizeCardPayloadUrls(payload: CardRecordPayload): CardRecordPayload {
  const rawCustom = payload.customDesign as Record<string, unknown> | undefined;
  let cleanCustomDesign: Record<string, unknown> | undefined = undefined;
  if (rawCustom && typeof rawCustom === 'object' && !Array.isArray(rawCustom)) {
    const out: Record<string, unknown> = {};

    if (rawCustom.cardType === 'wedding' || rawCustom.cardType === 'birthday') {
      out.cardType = rawCustom.cardType;
    }
    if (
      typeof rawCustom.coverLayout === 'string' &&
      /^[a-z0-9-]{2,64}$/.test(rawCustom.coverLayout.trim())
    ) {
      out.coverLayout = rawCustom.coverLayout.trim();
    }
    if (
      typeof rawCustom.canvasMode === 'string' &&
      ALLOWED_CANVAS_MODES.has(rawCustom.canvasMode)
    ) {
      out.canvasMode = rawCustom.canvasMode;
    }
    const cleanHeroFocal = sanitizeImageFocalPoint(rawCustom.heroImageFocalPoint);
    if (cleanHeroFocal) {
      out.heroImageFocalPoint = cleanHeroFocal;
    }
    if (
      rawCustom.galleryImageFocalPoints &&
      typeof rawCustom.galleryImageFocalPoints === 'object' &&
      !Array.isArray(rawCustom.galleryImageFocalPoints)
    ) {
      const cleanGalleryFocals: Record<string, { x: number; y: number }> = {};
      const focalEntries = Object.entries(
        rawCustom.galleryImageFocalPoints as Record<string, unknown>
      ).slice(0, 35);
      for (const [fk, fv] of focalEntries) {
        if (!fk || fk.length > 300 || FORBIDDEN_OBJ_KEYS.has(fk)) continue;
        const cleanPt = sanitizeImageFocalPoint(fv);
        if (cleanPt) cleanGalleryFocals[fk] = cleanPt;
      }
      if (Object.keys(cleanGalleryFocals).length > 0) {
        out.galleryImageFocalPoints = cleanGalleryFocals;
      }
    }
    if (typeof rawCustom.birthdayAge === 'string' && rawCustom.birthdayAge.trim()) {
      out.birthdayAge = rawCustom.birthdayAge.trim().slice(0, 40);
    }
    if (
      rawCustom.fontStyle === 'serif' ||
      rawCustom.fontStyle === 'sans' ||
      rawCustom.fontStyle === 'handwriting'
    ) {
      out.fontStyle = rawCustom.fontStyle;
    }
    if (typeof rawCustom.fontFamily === 'string' && ALLOWED_FONT_IDS.has(rawCustom.fontFamily)) {
      out.fontFamily = rawCustom.fontFamily;
    }
    if (
      typeof rawCustom.scriptFontFamily === 'string' &&
      ALLOWED_FONT_IDS.has(rawCustom.scriptFontFamily)
    ) {
      out.scriptFontFamily = rawCustom.scriptFontFamily;
    }
    if (
      typeof rawCustom.bodyFontFamily === 'string' &&
      ALLOWED_FONT_IDS.has(rawCustom.bodyFontFamily)
    ) {
      out.bodyFontFamily = rawCustom.bodyFontFamily;
    }
    if (
      rawCustom.autoScrollSpeed === 'slow' ||
      rawCustom.autoScrollSpeed === 'gentle' ||
      rawCustom.autoScrollSpeed === 'fast' ||
      rawCustom.autoScrollSpeed === 'off'
    ) {
      out.autoScrollSpeed = rawCustom.autoScrollSpeed;
    }
    if (rawCustom.fontScope === 'headings' || rawCustom.fontScope === 'all') {
      out.fontScope = rawCustom.fontScope;
    }
    if (rawCustom.fontSizeScale !== undefined) {
      out.fontSizeScale = Math.round(clampFinite(rawCustom.fontSizeScale, 0.75, 1.35, 1) * 100) / 100;
    }
    if (
      rawCustom.cardRadius === 'default' ||
      rawCustom.cardRadius === 'sharp' ||
      rawCustom.cardRadius === 'soft' ||
      rawCustom.cardRadius === 'playful'
    ) {
      out.cardRadius = rawCustom.cardRadius;
    }

    out.customBgColor = sanitizeCssHexColor(rawCustom.customBgColor) ?? '';
    out.customAccentColor = sanitizeCssHexColor(rawCustom.customAccentColor) ?? '';

    if (Array.isArray(rawCustom.sectionOrder)) {
      out.sectionOrder = rawCustom.sectionOrder
        .filter((k): k is string => typeof k === 'string' && ALLOWED_SECTION_KEYS.has(k))
        .slice(0, 10);
    }
    if (Array.isArray(rawCustom.hiddenSections)) {
      out.hiddenSections = rawCustom.hiddenSections
        .filter((k): k is string => typeof k === 'string' && ALLOWED_SECTION_KEYS.has(k))
        .slice(0, 10);
    }

    const cleanHeroTransform = sanitizeBlockTransform(rawCustom.heroTransform);
    if (cleanHeroTransform) {
      out.heroTransform = cleanHeroTransform;
    }

    if (rawCustom.sectionTransforms && typeof rawCustom.sectionTransforms === 'object') {
      const cleanSecTransforms: Record<string, { scale: number; offsetX: number; offsetY: number }> = {};
      for (const [k, v] of Object.entries(rawCustom.sectionTransforms as Record<string, unknown>)) {
        if (ALLOWED_SECTION_KEYS.has(k)) {
          const t = sanitizeBlockTransform(v);
          if (t) cleanSecTransforms[k] = t;
        }
      }
      if (Object.keys(cleanSecTransforms).length > 0) {
        out.sectionTransforms = cleanSecTransforms;
      }
    }

    if (Array.isArray(rawCustom.canvasElements)) {
      out.canvasElements = (rawCustom.canvasElements as Array<Record<string, unknown>>)
        .slice(0, 30)
        .map((el) => {
          if (!el || typeof el !== 'object') return null;
          const kind = el.kind === 'image' || el.kind === 'sticker' ? el.kind : 'text';
          const rawContent = typeof el.content === 'string' ? el.content : '';
          const content =
            kind === 'image' ? sanitizeCardUrl(rawContent) : rawContent.slice(0, 160);
          if (!content) return null;
          const id =
            typeof el.id === 'string' && el.id.trim()
              ? el.id.trim().slice(0, 64)
              : `el-${crypto.randomBytes(4).toString('hex')}`;
          return {
            id,
            kind,
            content,
            scope: el.scope === 'card' ? 'card' : 'hero',
            x: clampFinite(el.x, 0, 100, 50),
            y: clampFinite(el.y, 0, 100, 30),
            scale: clampFinite(el.scale, 0.4, 3, 1),
            rotation: clampFinite(el.rotation, -180, 180, 0),
            zIndex:
              el.zIndex !== undefined ? Math.round(clampFinite(el.zIndex, -30, 95, 10)) : undefined,
            color: sanitizeCssHexColor(el.color),
            bgColor: sanitizeCssHexColor(el.bgColor),
            transparentBg: Boolean(el.transparentBg),
            fontStyle:
              el.fontStyle === 'serif' || el.fontStyle === 'sans' || el.fontStyle === 'handwriting'
                ? el.fontStyle
                : undefined,
            fontFamily:
              typeof el.fontFamily === 'string' && ALLOWED_FONT_IDS.has(el.fontFamily)
                ? el.fontFamily
                : undefined,
            fontWeight: el.fontWeight === 'bold' || el.fontWeight === 'normal' ? el.fontWeight : undefined,
            italic: Boolean(el.italic),
            opacity:
              el.opacity !== undefined
                ? Math.round(clampFinite(el.opacity, 0.2, 1, 1) * 100) / 100
                : undefined,
            flipX: Boolean(el.flipX),
            locked: Boolean(el.locked),
          };
        })
        .filter(Boolean);
    }

    // Strictly sanitize direct-edit `subElementOverrides` (prevent CSS injection, prototype pollution & bloat)
    if (
      rawCustom.subElementOverrides &&
      typeof rawCustom.subElementOverrides === 'object' &&
      !Array.isArray(rawCustom.subElementOverrides)
    ) {
      const cleanOverrides: Record<string, Record<string, unknown>> = {};
      const entries = Object.entries(rawCustom.subElementOverrides as Record<string, unknown>).slice(
        0,
        80
      );
      for (const [rawKey, rawVal] of entries) {
        if (
          !rawKey ||
          rawKey.length > 80 ||
          FORBIDDEN_OBJ_KEYS.has(rawKey) ||
          !/^[a-zA-Z0-9:_-]+$/.test(rawKey) ||
          !rawVal ||
          typeof rawVal !== 'object' ||
          Array.isArray(rawVal)
        ) {
          continue;
        }
        const ov = rawVal as Record<string, unknown>;
        const cleanOv: Record<string, unknown> = {};
        if (typeof ov.text === 'string') {
          cleanOv.text = ov.text.slice(0, 400);
        }
        if (ov.offsetX !== undefined) {
          cleanOv.offsetX = Math.round(clampFinite(ov.offsetX, -360, 360, 0));
        }
        if (ov.offsetY !== undefined) {
          cleanOv.offsetY = Math.round(clampFinite(ov.offsetY, -900, 900, 0));
        }
        if (ov.scale !== undefined) {
          cleanOv.scale = Math.round(clampFinite(ov.scale, 0.45, 2.4, 1) * 100) / 100;
        }
        if (ov.rotation !== undefined) {
          cleanOv.rotation = Math.round(clampFinite(ov.rotation, -180, 180, 0));
        }
        if (ov.zIndex !== undefined) {
          cleanOv.zIndex = Math.round(clampFinite(ov.zIndex, -30, 95, 20));
        }
        if (ov.imageFit === 'cover' || ov.imageFit === 'contain') {
          cleanOv.imageFit = ov.imageFit;
        }
        if (ov.imagePosX !== undefined) {
          cleanOv.imagePosX = Math.round(clampFinite(ov.imagePosX, 0, 100, 50));
        }
        if (ov.imagePosY !== undefined) {
          cleanOv.imagePosY = Math.round(clampFinite(ov.imagePosY, 0, 100, 24));
        }
        if (ov.imageZoom !== undefined) {
          cleanOv.imageZoom = Math.round(clampFinite(ov.imageZoom, 1, 2.4, 1) * 100) / 100;
        }
        const safeColor = sanitizeCssHexColor(ov.color);
        if (safeColor) cleanOv.color = safeColor;
        const safeBg = sanitizeCssHexColor(ov.bgColor);
        if (safeBg) cleanOv.bgColor = safeBg;
        if (typeof ov.fontFamily === 'string' && ALLOWED_FONT_IDS.has(ov.fontFamily)) {
          cleanOv.fontFamily = ov.fontFamily;
        }
        if (ov.fontWeight === 'bold' || ov.fontWeight === 'normal') {
          cleanOv.fontWeight = ov.fontWeight;
        }
        if (ov.italic === true) cleanOv.italic = true;
        if (ov.underline === true) cleanOv.underline = true;
        if (ov.textAlign === 'left' || ov.textAlign === 'center' || ov.textAlign === 'right') {
          cleanOv.textAlign = ov.textAlign;
        }
        if (ov.singleLine === true) {
          cleanOv.singleLine = true;
        }
        if (ov.widthPx !== undefined) {
          cleanOv.widthPx = Math.round(clampFinite(ov.widthPx, 80, 460, 240));
        }
        if (ov.letterSpacing !== undefined) {
          cleanOv.letterSpacing =
            Math.round(clampFinite(ov.letterSpacing, -0.05, 0.35, 0) * 1000) / 1000;
        }
        if (ov.opacity !== undefined) {
          cleanOv.opacity = Math.round(clampFinite(ov.opacity, 0.15, 1, 1) * 100) / 100;
        }
        if (ov.hidden === true) cleanOv.hidden = true;
        if (Object.keys(cleanOv).length > 0) {
          cleanOverrides[rawKey] = cleanOv;
        }
      }
      if (Object.keys(cleanOverrides).length > 0) {
        out.subElementOverrides = cleanOverrides;
      }
    }

    if (
      typeof rawCustom.animationPreset === 'string' &&
      ALLOWED_ANIMATION_PRESETS.has(rawCustom.animationPreset)
    ) {
      out.animationPreset = rawCustom.animationPreset;
    }

    if (
      typeof rawCustom.envelopeStyle === 'string' &&
      ALLOWED_ENVELOPE_STYLES.has(rawCustom.envelopeStyle)
    ) {
      out.envelopeStyle = rawCustom.envelopeStyle;
    }

    if (
      typeof rawCustom.galleryStyle === 'string' &&
      /^[a-z0-9-]{2,48}$/.test(rawCustom.galleryStyle)
    ) {
      out.galleryStyle = rawCustom.galleryStyle;
    }
    if (
      typeof rawCustom.galleryPhotoShape === 'string' &&
      /^[a-z0-9-]{2,40}$/.test(rawCustom.galleryPhotoShape)
    ) {
      out.galleryPhotoShape = rawCustom.galleryPhotoShape;
    }
    if (
      typeof rawCustom.galleryTransition === 'string' &&
      /^[a-z0-9-]{2,40}$/.test(rawCustom.galleryTransition)
    ) {
      out.galleryTransition = rawCustom.galleryTransition;
    }

    // VIP Exclusive Configs (only allow YouTube / Vimeo embed hosts)
    if (typeof rawCustom.vipVideoUrl === 'string' && rawCustom.vipVideoUrl.trim()) {
      const safeVid = sanitizeCardUrl(rawCustom.vipVideoUrl, false);
      if (safeVid && /^https?:\/\//i.test(safeVid)) {
        try {
          const parsedVid = new URL(safeVid);
          const host = parsedVid.hostname.toLowerCase();
          const isAllowedVideoHost =
            host === 'youtu.be' ||
            host === 'youtube.com' ||
            host.endsWith('.youtube.com') ||
            host === 'youtube-nocookie.com' ||
            host.endsWith('.youtube-nocookie.com') ||
            host === 'vimeo.com' ||
            host.endsWith('.vimeo.com');
          if (isAllowedVideoHost) {
            out.vipVideoUrl = safeVid.slice(0, 300);
          }
        } catch {
          // Ignore malformed video URL
        }
      }
    }
    if (typeof rawCustom.vipEffect === 'string' && ALLOWED_VIP_EFFECTS.has(rawCustom.vipEffect)) {
      out.vipEffect = rawCustom.vipEffect;
    }
    if (rawCustom.vipDressCode && typeof rawCustom.vipDressCode === 'object') {
      const dc = rawCustom.vipDressCode as Record<string, unknown>;
      const colors = Array.isArray(dc.colors)
        ? dc.colors.map(sanitizeCssHexColor).filter((c): c is string => Boolean(c)).slice(0, 6)
        : [];
      if (colors.length > 0) {
        out.vipDressCode = {
          title: typeof dc.title === 'string' ? dc.title.trim().slice(0, 80) : undefined,
          note: typeof dc.note === 'string' ? dc.note.trim().slice(0, 240) : undefined,
          colors,
        };
      }
    }
    if (typeof rawCustom.vipPasscode === 'string' && rawCustom.vipPasscode.trim()) {
      const cleanPin = rawCustom.vipPasscode.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
      if (cleanPin) out.vipPasscode = cleanPin;
    }
    if (typeof rawCustom.vipGuestPreviewName === 'string' && rawCustom.vipGuestPreviewName.trim()) {
      out.vipGuestPreviewName = rawCustom.vipGuestPreviewName.trim().slice(0, 64);
    }
    if (typeof rawCustom.sharePreviewTitle === 'string' && rawCustom.sharePreviewTitle.trim()) {
      out.sharePreviewTitle = rawCustom.sharePreviewTitle.trim().slice(0, 110);
    }
    if (
      typeof rawCustom.sharePreviewDescription === 'string' &&
      rawCustom.sharePreviewDescription.trim()
    ) {
      out.sharePreviewDescription = rawCustom.sharePreviewDescription.trim().slice(0, 220);
    }

    // Standalone Bespoke Retail Template Config (e.g. T2T-019 flatlay-pearl-couture)
    if (
      typeof rawCustom.bespokeTemplateId === 'string' &&
      rawCustom.bespokeTemplateId in RETAIL_TEMPLATE_CATALOG
    ) {
      out.bespokeTemplateId = rawCustom.bespokeTemplateId;
    }
    if (rawCustom.bespokeData && typeof rawCustom.bespokeData === 'object') {
      const bd = rawCustom.bespokeData as Record<string, unknown>;
      const cleanBd: Record<string, unknown> = {};
      const strFields = [
        'envelopeIntroText',
        'envelopeOpenLabel',
        'envelopeCreditText',
        'connectorWord',
        'heroEyebrow',
        'heroDateLine',
        'heroTimeLine',
        'heroVenueLines',
        'topOvalLine1',
        'topOvalScript',
        'topOvalLine2',
        'bottomOvalLine1',
        'bottomOvalScript',
        'bottomOvalLine2',
        'storyPrefix',
        'storyScript',
        'storySuffix',
        'rsvpScriptHeading',
        'rsvpButtonLabel',
        'rsvpSubLine1',
        'rsvpSubScript',
        'rsvpSubLine2',
        'countdownEyebrow',
        'countdownScript',
        'timelineEyebrow',
        'timelineScript',
        'venueTagTitle',
        'venueTagAddress',
        'venueDirectionsLabel',
        'giftsScriptHeading',
        'giftsNoteText',
        'backToEnvelopeLabel',
      ];
      for (const k of strFields) {
        if (typeof bd[k] === 'string') {
          cleanBd[k] = bd[k].slice(0, 400);
        }
      }
      if (typeof bd.showVintageCarTransition === 'boolean') {
        cleanBd.showVintageCarTransition = bd.showVintageCarTransition;
      }
      const urlFields = [
        'envelopePolaroidUrl',
        'polaroidTopUrl',
        'polaroidBottomUrl',
        'venueMapUrl',
      ];
      for (const k of urlFields) {
        if (typeof bd[k] === 'string' && bd[k].trim()) {
          const safeUrl = sanitizeCardUrl(bd[k], k !== 'venueMapUrl');
          if (safeUrl) cleanBd[k] = safeUrl;
        }
      }
      if (Array.isArray(bd.circleInfoBlocks)) {
        cleanBd.circleInfoBlocks = bd.circleInfoBlocks
          .slice(0, 6)
          .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
          .map((b, idx) => ({
            id: typeof b.id === 'string' && b.id.trim() ? b.id.trim().slice(0, 40) : `info-${idx + 1}`,
            heading: typeof b.heading === 'string' ? b.heading.slice(0, 120) : '',
            body: typeof b.body === 'string' ? b.body.slice(0, 400) : '',
          }));
      }
      if (Object.keys(cleanBd).length > 0) {
        out.bespokeData = cleanBd;
      }
    }
    if (rawCustom.oliveVinylData && typeof rawCustom.oliveVinylData === 'object') {
      const ov = rawCustom.oliveVinylData as Record<string, unknown>;
      const cleanOv: Record<string, unknown> = {};
      const ovStrFields = [
        'envelopeHintText',
        'saveTheDateLabel',
        'pillTitleText',
        'announcementEyebrow',
        'ceremonySectionLabel',
        'ceremonyTimeLine',
        'receptionSectionLabel',
        'receptionDateLine',
        'receptionLunarLine',
        'receptionTimeLine',
        'receptionVenueName',
        'receptionAddress',
        'mapButtonLabel',
        'storyQuoteText',
        'guestbookTitle',
        'guestbookSubtitle',
        'giftSectionTitle',
        'giftSectionSubtitle',
        'countdownLabel',
        'closingNoteText',
        'thankYouScript',
      ];
      for (const k of ovStrFields) {
        if (typeof ov[k] === 'string') {
          cleanOv[k] = ov[k].slice(0, 500);
        }
      }
      if (typeof ov.receptionMapUrl === 'string' && ov.receptionMapUrl.trim()) {
        const safeMap = sanitizeCardUrl(ov.receptionMapUrl, false);
        if (safeMap) cleanOv.receptionMapUrl = safeMap;
      }
      if (Object.keys(cleanOv).length > 0) {
        out.oliveVinylData = cleanOv;
      }
    }
    if (rawCustom.velvetConfig && typeof rawCustom.velvetConfig === 'object') {
      const vc = rawCustom.velvetConfig as Record<string, unknown>;
      const cleanVc: Record<string, unknown> = {};
      if (
        typeof vc.velvetAccent === 'string' &&
        (vc.velvetAccent === 'burgundy' ||
          vc.velvetAccent === 'emerald' ||
          vc.velvetAccent === 'navy')
      ) {
        cleanVc.velvetAccent = vc.velvetAccent;
      }
      if (typeof vc.thankYouMessage === 'string' && vc.thankYouMessage.trim()) {
        cleanVc.thankYouMessage = vc.thankYouMessage.slice(0, 500);
      }
      for (const k of ['ringImageUrl', 'floralCornerUrl'] as const) {
        if (typeof vc[k] === 'string' && vc[k].trim()) {
          const safeUrl = sanitizeCardUrl(vc[k]);
          if (safeUrl) cleanVc[k] = safeUrl;
        }
      }
      if (Object.keys(cleanVc).length > 0) {
        out.velvetConfig = cleanVc;
      }
    }

    cleanCustomDesign = out;
  }

  return {
    ...payload,
    templateName: clampStr(payload.templateName, 140, 'Hoa Rum Trắng - Kem Ngà'),
    themeId: clampStr(payload.themeId, 60, 'modern-ivory').toLowerCase(),
    heroPhotoUrl: sanitizeCardUrl(payload.heroPhotoUrl),
    weddingDateDisplay: clampStr(payload.weddingDateDisplay, 100),
    weddingTimeDisplay: clampStr(payload.weddingTimeDisplay, 40, '11:00'),
    lunarDateDisplay: clampStr(payload.lunarDateDisplay, 120),
    targetIsoDate: clampStr(payload.targetIsoDate, 60, '2027-02-14T11:00:00+07:00'),
    loveStoryTitle: clampStr(payload.loveStoryTitle, 160, 'Chuyện Tình Của Chúng Mình'),
    loveStoryText: clampStr(payload.loveStoryText, 4000),
    groom: {
      fullName: clampStr(payload.groom?.fullName, 120, 'Chú Rể'),
      shortName: clampStr(payload.groom?.shortName, 60, 'Chú Rể'),
      roleTitle: clampStr(payload.groom?.roleTitle, 60, 'Trưởng Nam'),
      fatherName: clampStr(payload.groom?.fatherName, 120),
      motherName: clampStr(payload.groom?.motherName, 120),
      familyAddress: clampStr(payload.groom?.familyAddress, 300),
      avatarUrl: sanitizeCardUrl(payload.groom?.avatarUrl),
    },
    bride: {
      fullName: clampStr(payload.bride?.fullName, 120, 'Cô Dâu'),
      shortName: clampStr(payload.bride?.shortName, 60, 'Cô Dâu'),
      roleTitle: clampStr(payload.bride?.roleTitle, 60, 'Út Nữ'),
      fatherName: clampStr(payload.bride?.fatherName, 120),
      motherName: clampStr(payload.bride?.motherName, 120),
      familyAddress: clampStr(payload.bride?.familyAddress, 300),
      avatarUrl: sanitizeCardUrl(payload.bride?.avatarUrl),
    },
    gallery: Array.isArray(payload.gallery)
      ? payload.gallery.map((u) => sanitizeCardUrl(u)).filter(Boolean)
      : [],
    events: Array.isArray(payload.events)
      ? payload.events.slice(0, 10).map((ev, idx) => ({
          id: clampStr(ev?.id, 60, `evt-${idx + 1}`),
          title: clampStr(ev?.title, 120, 'Lễ Cưới'),
          time: clampStr(ev?.time, 40, '11:00'),
          date: clampStr(ev?.date, 100),
          lunarDate: clampStr(ev?.lunarDate, 120),
          venueName: clampStr(ev?.venueName, 200),
          address: clampStr(ev?.address, 360),
          mapUrl: (() => {
            const candidate = sanitizeCardUrl(ev?.mapUrl, false);
            return candidate && /^https?:\/\//i.test(candidate) ? candidate : '';
          })(),
        }))
      : [],
    timeline: Array.isArray(payload.timeline)
      ? payload.timeline.slice(0, 30).map((tl, idx) => ({
          id: clampStr(tl?.id, 60, `tl-${idx + 1}`),
          time: clampStr(tl?.time, 40),
          title: clampStr(tl?.title, 160),
          icon: clampStr(tl?.icon, 40, 'heart'),
        }))
      : [],
    music: payload.music
      ? (() => {
          const trackId =
            typeof payload.music.trackId === 'string' && payload.music.trackId.trim()
              ? payload.music.trackId.trim().slice(0, 80)
              : 'yt-em-dong-y-i-do';
          const rawSource =
            payload.music.source === 'youtube' ||
            payload.music.source === 'spotify' ||
            payload.music.source === 'builtin' ||
            payload.music.source === 'custom'
              ? payload.music.source
              : undefined;
          const validYtId =
            typeof payload.music.youtubeVideoId === 'string' &&
            /^[A-Za-z0-9_-]{11}$/.test(payload.music.youtubeVideoId.trim())
              ? payload.music.youtubeVideoId.trim()
              : undefined;
          const validSpId =
            typeof payload.music.spotifyTrackId === 'string' &&
            /^[A-Za-z0-9]{22}$/.test(payload.music.spotifyTrackId.trim())
              ? payload.music.spotifyTrackId.trim()
              : undefined;
          const validEmbedUrl =
            typeof payload.music.embedUrl === 'string' &&
            /^https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be|open\.spotify\.com|play\.spotify\.com)\//i.test(
              payload.music.embedUrl.trim()
            )
              ? payload.music.embedUrl.trim().slice(0, 260)
              : undefined;
          const validCustomUrl = payload.music.customAudioUrl
            ? sanitizeCardUrl(payload.music.customAudioUrl, 'audio') || undefined
            : undefined;
          const validStart =
            payload.music.startSeconds !== undefined
              ? Math.floor(clampFinite(payload.music.startSeconds, 0, 1800, 0))
              : undefined;
          const validEnd =
            payload.music.endSeconds !== undefined &&
            Number(payload.music.endSeconds) >= (validStart ?? 0) + 5
              ? Math.floor(clampFinite(payload.music.endSeconds, 5, 1800, 0))
              : undefined;

          // Enforce mutually exclusive source fields so stale YouTube/Spotify/custom IDs never bleed across track switches
          const isBuiltin =
            rawSource === 'builtin' &&
            !trackId.startsWith('yt-') &&
            !trackId.startsWith('sp-') &&
            trackId !== 'custom';
          const isSpotify = rawSource === 'spotify' || (!rawSource && Boolean(validSpId));
          const isCustom =
            (rawSource === 'custom' || trackId === 'custom') && Boolean(validCustomUrl);

          return {
            enabled: Boolean(payload.music.enabled),
            trackId,
            trackTitle:
              typeof payload.music.trackTitle === 'string'
                ? payload.music.trackTitle.slice(0, 140)
                : '',
            source: isBuiltin
              ? 'builtin'
              : isSpotify
                ? 'spotify'
                : isCustom
                  ? 'custom'
                  : rawSource || (validYtId || trackId.startsWith('yt-') ? 'youtube' : undefined),
            youtubeVideoId: !isBuiltin && !isSpotify && !isCustom ? validYtId : undefined,
            spotifyTrackId: isSpotify ? validSpId : undefined,
            embedUrl: !isBuiltin && !isCustom ? validEmbedUrl : undefined,
            startSeconds: !isSpotify ? validStart : undefined,
            endSeconds: !isSpotify ? validEnd : undefined,
            customAudioUrl: isCustom ? validCustomUrl : undefined,
            customFileName:
              isCustom && typeof payload.music.customFileName === 'string'
                ? payload.music.customFileName.slice(0, 140)
                : undefined,
          };
        })()
      : payload.music,
    bankGroom: payload.bankGroom
      ? {
          bankId: clampStr(payload.bankGroom.bankId, 20, 'VCB'),
          bankName: clampStr(payload.bankGroom.bankName, 80, 'Vietcombank'),
          accountNumber: clampStr(payload.bankGroom.accountNumber, 40),
          accountHolder: clampStr(payload.bankGroom.accountHolder, 120),
          customQrImageUrl: payload.bankGroom.customQrImageUrl
            ? sanitizeCardUrl(payload.bankGroom.customQrImageUrl) || undefined
            : undefined,
        }
      : payload.bankGroom,
    bankBride: payload.bankBride
      ? {
          bankId: clampStr(payload.bankBride.bankId, 20, 'TCB'),
          bankName: clampStr(payload.bankBride.bankName, 80, 'Techcombank'),
          accountNumber: clampStr(payload.bankBride.accountNumber, 40),
          accountHolder: clampStr(payload.bankBride.accountHolder, 120),
          customQrImageUrl: payload.bankBride.customQrImageUrl
            ? sanitizeCardUrl(payload.bankBride.customQrImageUrl) || undefined
            : undefined,
        }
      : payload.bankBride,
    customDesign: cleanCustomDesign,
  };
}

function tokensEqualConstantTime(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface DbUserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  password_hash: string | null;
  auth_provider: 'email' | 'google' | 'zalo';
  google_sub?: string | null;
  avatar_url?: string | null;
  plan_tier: 'free' | 'vip';
  vip_activated_at: string | null;
  token_version?: number | null;
  created_at: string;
  updated_at: string;
}

function normalizePhoneKey(rawPhone: string): string {
  const compact = rawPhone.replace(/[\s().-]+/g, '').trim();
  if (/^\+84\d{8,10}$/.test(compact)) {
    return `0${compact.slice(3)}`;
  }
  if (/^84\d{8,10}$/.test(compact)) {
    return `0${compact.slice(2)}`;
  }
  return compact.toLowerCase();
}

function isValidPhoneInput(rawPhone: string): boolean {
  const trimmed = rawPhone.trim();
  if (!trimmed || trimmed.includes('@')) return false;
  const compact = trimmed.replace(/[\s().-]+/g, '');
  return /^(\+?84|0)\d{8,10}$/.test(compact) || /^\+\d{9,15}$/.test(compact);
}

function buildPhoneLookupCandidates(rawPhone: string): string[] {
  const normalized = normalizePhoneKey(rawPhone);
  const candidates = new Set<string>();
  if (normalized) {
    candidates.add(normalized);
    if (/^0\d{8,10}$/.test(normalized)) {
      candidates.add(`84${normalized.slice(1)}`);
      candidates.add(`+84${normalized.slice(1)}`);
    }
  }
  const compact = rawPhone.replace(/[\s().-]+/g, '').trim().toLowerCase();
  if (compact) {
    candidates.add(compact);
  }
  return Array.from(candidates);
}

const SQL_NORMALIZED_PHONE_EXPR =
  "lower(replace(replace(replace(replace(replace(coalesce(phone, ''), ' ', ''), '-', ''), '.', ''), '(', ''), ')', ''))";

function getGoogleClientId(): string {
  return (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
}

const VIP_MERCHANT_BANK = {
  bankId: 'MB',
  bankName: 'MB Bank (Ngân hàng Quân Đội)',
  accountNumber: '0969856119',
  accountHolder: 'LE THANH TUNG',
  amountVnd: 99000,
};

const VIP_ORDER_TTL_MS = 15 * 60 * 1000;

function buildMerchantVietQrUrl(
  transferContent: string,
  amountVnd = VIP_MERCHANT_BANK.amountVnd
): string {
  const params = new URLSearchParams({
    amount: String(amountVnd),
    addInfo: transferContent,
    accountName: VIP_MERCHANT_BANK.accountHolder,
  });
  return `https://img.vietqr.io/image/${VIP_MERCHANT_BANK.bankId}-${VIP_MERCHANT_BANK.accountNumber}-compact2.png?${params.toString()}`;
}

interface DbVipOrderRow {
  id: string;
  user_id: string;
  card_id: string | null;
  order_kind?: 'vip' | 'retail-template' | string | null;
  template_id?: string | null;
  amount_vnd: number;
  transfer_content: string;
  status: 'pending' | 'paid' | 'expired' | 'refunded';
  paid_at: string | null;
  created_at: string;
}

function serializeVipOrder(row: DbVipOrderRow) {
  const createdMs = new Date(row.created_at).getTime();
  const expiresAt = new Date(
    (Number.isFinite(createdMs) ? createdMs : Date.now()) + VIP_ORDER_TTL_MS
  ).toISOString();
  const hasBankApi = Boolean(process.env.SEPAY_API_TOKEN || process.env.CASSO_API_KEY);
  const allowDemoConfirm = !IS_PRODUCTION && process.env.ALLOW_DEMO_BILLING_CONFIRM === 'true';
  const orderKind = row.order_kind === 'retail-template' ? ('retail-template' as const) : ('vip' as const);
  return {
    id: row.id,
    userId: row.user_id,
    cardId: row.card_id || undefined,
    orderKind,
    templateId: row.template_id || undefined,
    amountVnd: row.amount_vnd,
    transferContent: row.transfer_content,
    status: row.status,
    bankId: VIP_MERCHANT_BANK.bankId,
    bankName: VIP_MERCHANT_BANK.bankName,
    accountNumber: VIP_MERCHANT_BANK.accountNumber,
    accountHolder: VIP_MERCHANT_BANK.accountHolder,
    qrImageUrl: buildMerchantVietQrUrl(row.transfer_content, row.amount_vnd),
    autoVerifyMode: IS_PRODUCTION || hasBankApi || !allowDemoConfirm ? ('bank-api' as const) : ('instant' as const),
    expiresAt,
    createdAt: row.created_at,
    paidAt: row.paid_at || undefined,
  };
}

async function getUserPurchasedTemplates(userId: string): Promise<string[]> {
  const rows = await dbAll<{ template_id: string }>(
    'SELECT template_id FROM user_template_purchases WHERE user_id = ? ORDER BY purchased_at DESC',
    userId
  );
  return rows.map((r) => r.template_id);
}

async function userOwnsRetailTemplate(userId: string, templateId: string): Promise<boolean> {
  const row = await dbGet<{ id: string }>(
    'SELECT id FROM user_template_purchases WHERE user_id = ? AND template_id = ? LIMIT 1',
    userId,
    templateId
  );
  return Boolean(row);
}

function toPublicUser(row: DbUserRow, purchasedTemplates: string[] = []) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || 'Chưa cập nhật',
    provider: row.auth_provider,
    avatarUrl: row.avatar_url || null,
    planTier: row.plan_tier,
    vipActivatedAt: row.vip_activated_at || null,
    purchasedTemplates,
    createdAt: row.created_at,
  };
}

async function toPublicUserWithPurchases(row: DbUserRow) {
  const purchasedTemplates = await getUserPurchasedTemplates(row.id);
  return toPublicUser(row, purchasedTemplates);
}

function parseBankAmountVnd(raw: unknown): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  }
  if (typeof raw !== 'string') return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('-')) return 0;
  // Normalize Vietnamese thousand separators ("99.000", "349,000") vs decimal ".00"
  const normalized = /^\d{1,3}(?:[.,]\d{3})+$/.test(trimmed)
    ? trimmed.replace(/[.,]/g, '')
    : trimmed.replace(/,/g, '');
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

function extractDistinctOrderCodes(text: string): string[] {
  const upper = text.toUpperCase();
  const matches = upper.matchAll(/(?<![A-Z0-9])(VIP|RTL)[\s-]?([A-Z0-9]{6})(?![A-Z0-9])/g);
  const found = new Set<string>();
  for (const m of matches) {
    found.add(`${m[1]}${m[2]}`);
  }
  return Array.from(found);
}

const ORDER_NOT_TRANSITIONABLE_ERR = 'ORDER_NOT_TRANSITIONABLE';

async function unlockRetailTemplateForUser(
  userId: string,
  templateId: string,
  orderId: string | null,
  amountVnd: number,
  bankTx?: { provider: string; externalTxId: string; amountVnd: number }
): Promise<boolean> {
  const now = new Date().toISOString();
  try {
    await withTransaction(async (tx) => {
      if (bankTx) {
        await tx.run(
          `INSERT INTO consumed_bank_transactions (provider, external_tx_id, order_id, amount_vnd, consumed_at)
           VALUES (?, ?, ?, ?, ?)`,
          bankTx.provider,
          bankTx.externalTxId,
          orderId || `admin-${templateId}`,
          bankTx.amountVnd,
          now
        );
      }
      if (orderId) {
        const transitioned = await tx.get<{ id: string }>(
          "UPDATE vip_orders SET status = 'paid', paid_at = COALESCE(paid_at, ?) WHERE id = ? AND user_id = ? AND status IN ('pending', 'expired') RETURNING id",
          now,
          orderId,
          userId
        );
        if (!transitioned) {
          throw new Error(ORDER_NOT_TRANSITIONABLE_ERR);
        }
      }
      await tx.run(
        `INSERT INTO user_template_purchases (id, user_id, template_id, order_id, amount_vnd, purchased_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (user_id, template_id) DO NOTHING`,
        crypto.randomUUID(),
        userId,
        templateId,
        orderId,
        amountVnd,
        now
      );
    });
    publicCardCache.clear();
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === ORDER_NOT_TRANSITIONABLE_ERR) {
      return false;
    }
    if (/unique|duplicate|constraint/i.test(msg) && bankTx) {
      // Bank transaction already consumed by another order — prevent replay/reuse
      return false;
    }
    throw err;
  }
}

async function unlockOrderForUser(
  order: DbVipOrderRow,
  cardSlug?: string,
  bankTx?: { provider: string; externalTxId: string; amountVnd: number }
): Promise<boolean> {
  if (order.order_kind === 'retail-template' && order.template_id) {
    return unlockRetailTemplateForUser(
      order.user_id,
      order.template_id,
      order.id,
      order.amount_vnd,
      bankTx
    );
  }
  return unlockVipForUser(order.user_id, order.id, cardSlug, bankTx);
}

async function unlockVipForUser(
  userId: string,
  orderId: string,
  cardSlug?: string,
  bankTx?: { provider: string; externalTxId: string; amountVnd: number }
): Promise<boolean> {
  const now = new Date().toISOString();
  try {
    await withTransaction(async (tx) => {
      if (bankTx) {
        await tx.run(
          `INSERT INTO consumed_bank_transactions (provider, external_tx_id, order_id, amount_vnd, consumed_at)
           VALUES (?, ?, ?, ?, ?)`,
          bankTx.provider,
          bankTx.externalTxId,
          orderId,
          bankTx.amountVnd,
          now
        );
      }
      const transitioned = await tx.get<{ id: string }>(
        "UPDATE vip_orders SET status = 'paid', paid_at = COALESCE(paid_at, ?) WHERE id = ? AND user_id = ? AND status IN ('pending', 'expired') RETURNING id",
        now,
        orderId,
        userId
      );
      if (!transitioned) {
        throw new Error(ORDER_NOT_TRANSITIONABLE_ERR);
      }
      await tx.run(
        "UPDATE users SET plan_tier = 'vip', vip_activated_at = COALESCE(vip_activated_at, ?), updated_at = ? WHERE id = ?",
        now,
        now,
        userId
      );
      await tx.run('UPDATE wedding_cards SET is_vip = 1, hide_branding = 1 WHERE user_id = ?', userId);
      if (cardSlug) {
        await tx.run(
          'UPDATE wedding_cards SET is_vip = 1, hide_branding = 1 WHERE lower(slug) = lower(?) AND user_id = ?',
          cardSlug,
          userId
        );
      }
    });
    publicCardCache.clear();
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === ORDER_NOT_TRANSITIONABLE_ERR) {
      return false;
    }
    if (/unique|duplicate|constraint/i.test(msg) && bankTx) {
      return false;
    }
    throw err;
  }
}

const lastBankFeedPollByOrder = new Map<string, number>();

async function tryAutoVerifyOrderFromBankFeed(
  order: DbVipOrderRow,
  cardSlug?: string,
  options?: { allowExpiredGrace?: boolean }
): Promise<boolean> {
  if (order.status === 'paid') return true;
  if (order.status === 'refunded') return false;
  if (order.status !== 'pending') {
    const orderAgeMs = Date.now() - new Date(order.created_at).getTime();
    const withinGrace =
      options?.allowExpiredGrace &&
      order.status === 'expired' &&
      Number.isFinite(orderAgeMs) &&
      orderAgeMs < 7 * 24 * 60 * 60 * 1000;
    if (!withinGrace) return false;
  }

  const now = Date.now();
  const lastPoll = lastBankFeedPollByOrder.get(order.id) || 0;
  if (now - lastPoll < 3000) {
    return false;
  }
  if (lastBankFeedPollByOrder.size > 2000) {
    lastBankFeedPollByOrder.clear();
  }
  lastBankFeedPollByOrder.set(order.id, now);

  const sepayToken = process.env.SEPAY_API_TOKEN;
  if (sepayToken) {
    try {
      const url = `https://my.sepay.vn/userapi/transactions/list?account_number=${encodeURIComponent(
        VIP_MERCHANT_BANK.accountNumber
      )}&limit=20`;
      const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${sepayToken}` },
        signal: AbortSignal.timeout(8000),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          transactions?: Array<{
            id?: string | number;
            reference_number?: string;
            transaction_date?: string;
            amount_in?: string | number;
            transaction_content?: string;
            content?: string;
          }>;
        };
        const targetCode = order.transfer_content.toUpperCase();
        for (const tx of data.transactions || []) {
          const amountIn = parseBankAmountVnd(tx.amount_in);
          if (amountIn < order.amount_vnd) continue;
          const content = String(tx.transaction_content || tx.content || '').toUpperCase();
          const distinctCodes = extractDistinctOrderCodes(content);
          // Reject multi-code memos so one transfer cannot unlock multiple orders
          if (distinctCodes.length !== 1 || distinctCodes[0] !== targetCode) continue;
          const externalTxId = tx.id
            ? `id:${String(tx.id)}`
            : tx.reference_number
              ? `ref:${String(tx.reference_number)}`
              : `hash:${crypto
                  .createHash('sha256')
                  .update(`${tx.transaction_date || ''}|${amountIn}|${content}`)
                  .digest('hex')
                  .slice(0, 32)}`;
          const unlocked = await unlockOrderForUser(order, cardSlug, {
            provider: 'sepay',
            externalTxId,
            amountVnd: amountIn,
          });
          if (unlocked) return true;
        }
      } else if (resp.status === 401 || resp.status === 403) {
        console.warn(`[Thiep 2T Billing] SePay API auth error (${resp.status}). Kiểm tra lại SEPAY_API_TOKEN.`);
      }
    } catch (err) {
      console.warn(
        '[Thiep 2T Billing] SePay bank feed polling error:',
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  const cassoKey = process.env.CASSO_API_KEY;
  if (cassoKey) {
    try {
      const resp = await fetch(
        'https://oauth.casso.vn/v2/transactions?page=1&pageSize=20&sort=DESC',
        {
          headers: { Authorization: `Apikey ${cassoKey}` },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          data?: {
            records?: Array<{
              id?: string | number;
              tid?: string;
              when?: string;
              amount?: number | string;
              description?: string;
              bank_sub_acc_id?: string | number;
              bankSubAccId?: string | number;
              subAccId?: string | number;
              account_number?: string;
              accountNumber?: string;
            }>;
          };
        };
        const targetCode = order.transfer_content.toUpperCase();
        const merchantAcc = VIP_MERCHANT_BANK.accountNumber.replace(/\D+/g, '');
        for (const tx of data.data?.records || []) {
          const rawSubAcc = String(
            tx.bank_sub_acc_id ??
              tx.bankSubAccId ??
              tx.subAccId ??
              tx.account_number ??
              tx.accountNumber ??
              ''
          ).replace(/\D+/g, '');
          if (!rawSubAcc || (rawSubAcc !== merchantAcc && !rawSubAcc.endsWith(merchantAcc))) {
            continue;
          }
          const amount = parseBankAmountVnd(tx.amount);
          if (amount < order.amount_vnd) continue;
          const desc = String(tx.description || '').toUpperCase();
          const distinctCodes = extractDistinctOrderCodes(desc);
          if (distinctCodes.length !== 1 || distinctCodes[0] !== targetCode) continue;
          const externalTxId = tx.id
            ? `id:${String(tx.id)}`
            : tx.tid
              ? `ref:${String(tx.tid)}`
              : `hash:${crypto
                  .createHash('sha256')
                  .update(`${tx.when || ''}|${amount}|${desc}`)
                  .digest('hex')
                  .slice(0, 32)}`;
          const unlocked = await unlockOrderForUser(order, cardSlug, {
            provider: 'casso',
            externalTxId,
            amountVnd: amount,
          });
          if (unlocked) return true;
        }
      } else if (resp.status === 401 || resp.status === 403) {
        console.warn(`[Thiep 2T Billing] Casso API auth error (${resp.status}). Kiểm tra lại CASSO_API_KEY.`);
      }
    } catch (err) {
      console.warn(
        '[Thiep 2T Billing] Casso bank feed polling error:',
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  return false;
}

async function getAuthenticatedUser(req: express.Request): Promise<DbUserRow | null> {
  const claims = getAuthClaimsFromRequest(req);
  if (!claims) return null;
  const row = await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', claims.sub);
  if (!row) return null;
  const currentTokenVersion = Number(row.token_version ?? 1);
  const claimTokenVersion = Number(claims.tv ?? 1);
  if (claimTokenVersion !== currentTokenVersion) {
    return null;
  }
  return row;
}

// ----------------------------------------------------------------------------
// HEALTH CHECK
// ----------------------------------------------------------------------------
app.get('/api/v1/health', async (_req, res) => {
  await dbGet('SELECT 1 AS ok');
  if (IS_PRODUCTION) {
    res.json({
      ok: true,
      service: 'thiep-2t-api',
      timestamp: new Date().toISOString(),
    });
    return;
  }
  const storageMode = isCloudinaryConfigured()
    ? 'cloudinary'
    : isR2Configured()
      ? 'cloudflare-r2'
      : 'local-disk';
  res.json({
    ok: true,
    service: 'thiep-2t-api',
    db: DB_DRIVER,
    storage: storageMode,
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------------------------------
app.post('/api/v1/auth/register', authLimiter, async (req, res) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const fullName = typeof body.fullName === 'string' ? body.fullName : '';
  const email = typeof body.email === 'string' ? body.email : '';
  const phone = typeof body.phone === 'string' ? body.phone : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const cleanName = fullName.trim().slice(0, 100);
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  const cleanPhone = phone.trim().slice(0, 30);

  if (!cleanName) {
    res.status(400).json({ error: 'Vui lòng nhập họ và tên của bạn.' });
    return;
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Địa chỉ Email chưa hợp lệ.' });
    return;
  }
  if (cleanPhone && !isValidPhoneInput(cleanPhone)) {
    res.status(400).json({
      error: 'Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam hoặc quốc tế hợp lệ.',
    });
    return;
  }
  const normalizedPhone = cleanPhone ? normalizePhoneKey(cleanPhone) : '';
  if (!password || password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Mật khẩu cần từ 6 đến 128 ký tự.' });
    return;
  }

  let existing = await dbGet<{ id: string }>(
    'SELECT id FROM users WHERE lower(email) = ? LIMIT 1',
    cleanEmail
  );
  if (!existing && normalizedPhone) {
    const phoneCandidates = buildPhoneLookupCandidates(cleanPhone);
    const placeholders = phoneCandidates.map(() => '?').join(', ');
    existing = await dbGet<{ id: string }>(
      `SELECT id FROM users WHERE ${SQL_NORMALIZED_PHONE_EXPR} IN (${placeholders}) LIMIT 1`,
      ...phoneCandidates
    );
  }

  if (existing) {
    res.status(409).json({ error: 'Email hoặc Số điện thoại này đã được đăng ký trước đó.' });
    return;
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  try {
    await dbRun(
      `INSERT INTO users (id, full_name, email, phone, password_hash, auth_provider, plan_tier, token_version, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'email', 'free', 1, ?, ?)`,
      id,
      cleanName,
      cleanEmail,
      normalizedPhone || null,
      passwordHash,
      now,
      now
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/unique|duplicate|constraint/i.test(msg)) {
      res.status(409).json({ error: 'Email hoặc Số điện thoại này đã được đăng ký trước đó.' });
      return;
    }
    throw err;
  }

  const created = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ?', id))!;
  const token = signJwt(created.id, created.email, created.token_version ?? 1);
  res.status(201).json({ user: await toPublicUserWithPurchases(created), token });
});

app.post('/api/v1/auth/login', authLimiter, async (req, res) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const identifier = typeof body.identifier === 'string' ? body.identifier : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const normalized = identifier.trim().toLowerCase().slice(0, 160);
  const isEmailLogin = normalized.includes('@');
  const normalizedPhone = isEmailLogin ? '' : normalizePhoneKey(normalized);
  const rateLimitKey = isEmailLogin ? normalized : normalizedPhone;
  const ipAccountKey = `login:${rateLimitKey}:${getClientIp(req)}`;
  const globalAccountKey = `login:${rateLimitKey}`;

  if (!normalized || !password) {
    res.status(400).json({ error: 'Vui lòng nhập đầy đủ Email/Số điện thoại và mật khẩu.' });
    return;
  }
  if (password.length > 128) {
    res.status(401).json({ error: 'Email/Số điện thoại hoặc mật khẩu không chính xác.' });
    return;
  }

  if (loginAccountIpLimiter.isBlocked(ipAccountKey) || loginAccountLimiter.isBlocked(globalAccountKey)) {
    res.status(429).json({
      error: 'Tài khoản này thử đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.',
    });
    return;
  }

  let row: DbUserRow | undefined;
  if (isEmailLogin) {
    row = await dbGet<DbUserRow>('SELECT * FROM users WHERE lower(email) = ? LIMIT 1', normalized);
  } else if (isValidPhoneInput(normalized)) {
    const phoneCandidates = buildPhoneLookupCandidates(normalized);
    const placeholders = phoneCandidates.map(() => '?').join(', ');
    row = await dbGet<DbUserRow>(
      `SELECT * FROM users WHERE ${SQL_NORMALIZED_PHONE_EXPR} IN (${placeholders}) LIMIT 1`,
      ...phoneCandidates
    );
  }

  const validPassword = await verifyPassword(password, row?.password_hash);
  if (!row || !row.password_hash || !validPassword) {
    loginAccountIpLimiter.recordHit(ipAccountKey);
    loginAccountLimiter.recordHit(globalAccountKey);
    // Unified error message and equalized scrypt timing prevent email/phone account enumeration
    res.status(401).json({ error: 'Email/Số điện thoại hoặc mật khẩu không chính xác.' });
    return;
  }

  loginAccountIpLimiter.resetKey(ipAccountKey);
  const token = signJwt(row.id, row.email, row.token_version ?? 1);
  res.json({ user: await toPublicUserWithPurchases(row), token });
});

app.get('/api/v1/auth/providers', (_req, res) => {
  const googleClientId = getGoogleClientId();
  res.json({
    google: {
      enabled: Boolean(googleClientId),
      clientId: googleClientId || null,
    },
  });
});

app.post('/api/v1/auth/google', authLimiter, async (req, res) => {
  const googleClientId = getGoogleClientId();
  if (!googleClientId) {
    res.status(503).json({
      error:
        'Đăng nhập Google chưa được cấu hình GOOGLE_CLIENT_ID trên máy chủ. Vui lòng dùng Email/Mật khẩu hoặc cấu hình Google OAuth Client ID.',
    });
    return;
  }

  const { credential } = (req.body || {}) as { credential?: string };
  if (!credential || typeof credential !== 'string') {
    res.status(400).json({ error: 'Thiếu mã xác thực Google (credential).' });
    return;
  }

  let claims;
  try {
    claims = await verifyGoogleIdToken(credential, googleClientId);
  } catch (err) {
    res.status(401).json({
      error:
        err instanceof Error
          ? err.message
          : 'Xác thực tài khoản Google không thành công. Vui lòng thử lại.',
    });
    return;
  }

  const now = new Date().toISOString();
  // Deterministic lookup: prefer exact google_sub match before falling back to verified email
  let row = await dbGet<DbUserRow>('SELECT * FROM users WHERE google_sub = ? LIMIT 1', claims.sub);
  if (!row) {
    row = await dbGet<DbUserRow>('SELECT * FROM users WHERE lower(email) = ? LIMIT 1', claims.email);
  }

  if (row) {
    // Prevent Pre-Account Takeover: when linking a verified Google identity to a previously
    // unverified email-registered account (google_sub was NULL), clear the legacy password_hash
    // AND increment token_version so any pre-issued 30-day JWT is immediately revoked.
    const shouldClearLegacyPassword = !row.google_sub;
    await dbRun(
      `UPDATE users
       SET google_sub = COALESCE(google_sub, ?),
           password_hash = CASE WHEN ? = 1 THEN NULL ELSE password_hash END,
           auth_provider = CASE WHEN ? = 1 THEN 'google' ELSE auth_provider END,
           token_version = CASE WHEN ? = 1 THEN COALESCE(token_version, 1) + 1 ELSE COALESCE(token_version, 1) END,
           avatar_url = COALESCE(?, avatar_url),
           full_name = CASE WHEN trim(full_name) = '' THEN ? ELSE full_name END,
           updated_at = ?
       WHERE id = ?`,
      claims.sub,
      shouldClearLegacyPassword ? 1 : 0,
      shouldClearLegacyPassword ? 1 : 0,
      shouldClearLegacyPassword ? 1 : 0,
      claims.avatarUrl,
      claims.fullName,
      now,
      row.id
    );
    row = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', row.id))!;
  } else {
    const id = crypto.randomUUID();
    await dbRun(
      `INSERT INTO users (id, full_name, email, phone, password_hash, auth_provider, google_sub, avatar_url, plan_tier, token_version, created_at, updated_at)
       VALUES (?, ?, ?, NULL, NULL, 'google', ?, ?, 'free', 1, ?, ?)`,
      id,
      claims.fullName,
      claims.email,
      claims.sub,
      claims.avatarUrl,
      now,
      now
    );
    row = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', id))!;
  }

  const token = signJwt(row.id, row.email, row.token_version ?? 1);
  res.json({ user: await toPublicUserWithPurchases(row), token });
});

app.post('/api/v1/auth/oauth', authLimiter, async (req, res) => {
  if (IS_PRODUCTION || process.env.ENABLE_MOCK_OAUTH !== 'true') {
    res.status(501).json({
      error:
        'Đăng nhập nhanh qua Google/Zalo chưa được kích hoạt OAuth2 chính thức. Vui lòng sử dụng Email và Mật khẩu để đảm bảo an toàn tài khoản.',
    });
    return;
  }

  const { provider } = (req.body || {}) as { provider?: 'google' | 'zalo' };
  if (provider !== 'google' && provider !== 'zalo') {
    res.status(400).json({ error: 'Nhà cung cấp đăng nhập không hợp lệ.' });
    return;
  }

  const email =
    provider === 'google' ? 'minhanh.wedding@gmail.com' : 'hoangnam.zalo@thiep2t.vn';
  const fullName = provider === 'google' ? 'Phạm Minh Anh' : 'Nguyễn Hoàng Nam';
  const phone = provider === 'google' ? '0988123456' : '0912345678';

  let row = await dbGet<DbUserRow>('SELECT * FROM users WHERE lower(email) = ? LIMIT 1', email);

  if (!row) {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    await dbRun(
      `INSERT INTO users (id, full_name, email, phone, auth_provider, plan_tier, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'free', ?, ?)`,
      id,
      fullName,
      email,
      phone,
      provider,
      now,
      now
    );
    row = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ?', id))!;
  }

  const token = signJwt(row.id, row.email, row.token_version ?? 1);
  res.json({ user: await toPublicUserWithPurchases(row), token });
});

app.get('/api/v1/auth/me', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên đã hết hạn.' });
    return;
  }
  res.json({ user: await toPublicUserWithPurchases(user) });
});

app.post('/api/v1/auth/logout-all', authLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên đã hết hạn.' });
    return;
  }
  const nextVersion = Math.max(1, Math.floor(Number(user.token_version) || 1)) + 1;
  const now = new Date().toISOString();
  await dbRun(
    'UPDATE users SET token_version = ?, updated_at = ? WHERE id = ?',
    nextVersion,
    now,
    user.id
  );
  res.json({ ok: true, revoked: true });
});

app.patch('/api/v1/auth/me', authLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Chưa đăng nhập.' });
    return;
  }
  const body = (req.body || {}) as Record<string, unknown>;
  const rawName = typeof body.fullName === 'string' ? body.fullName : user.full_name;
  const rawPhone = typeof body.phone === 'string' ? body.phone : user.phone || '';
  const nextName = rawName.trim().slice(0, 100) || user.full_name;
  const nextPhone = rawPhone.trim().slice(0, 30);

  if (nextPhone && !isValidPhoneInput(nextPhone)) {
    res.status(400).json({
      error: 'Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam hoặc quốc tế hợp lệ.',
    });
    return;
  }

  const normalizedPhone = nextPhone ? normalizePhoneKey(nextPhone) : '';
  if (normalizedPhone) {
    const phoneCandidates = buildPhoneLookupCandidates(nextPhone);
    const placeholders = phoneCandidates.map(() => '?').join(', ');
    const conflict = await dbGet<{ id: string }>(
      `SELECT id FROM users WHERE ${SQL_NORMALIZED_PHONE_EXPR} IN (${placeholders}) AND id != ? LIMIT 1`,
      ...phoneCandidates,
      user.id
    );
    if (conflict) {
      res.status(409).json({ error: 'Số điện thoại này đã được sử dụng bởi tài khoản khác.' });
      return;
    }
  }

  const now = new Date().toISOString();

  try {
    await dbRun(
      'UPDATE users SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?',
      nextName,
      normalizedPhone || null,
      now,
      user.id
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/unique|duplicate|constraint/i.test(msg)) {
      res.status(409).json({ error: 'Số điện thoại này đã được sử dụng bởi tài khoản khác.' });
      return;
    }
    throw err;
  }
  const updated = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ?', user.id))!;
  res.json({ user: await toPublicUserWithPurchases(updated) });
});

// ----------------------------------------------------------------------------
// WEDDING CARDS ROUTES
// ----------------------------------------------------------------------------
function stripPasscodeForPublicView(card: CardRecordPayload): CardRecordPayload {
  if (!card.customDesign || !('vipPasscode' in card.customDesign)) {
    return card;
  }
  const { vipPasscode: _hidden, ...restDesign } = card.customDesign as Record<string, unknown>;
  return {
    ...card,
    customDesign: restDesign,
  };
}

function buildLockedPublicStub(card: CardRecordPayload) {
  const cd = (card.customDesign || {}) as Record<string, unknown>;
  return {
    slug: card.slug,
    themeId: card.themeId,
    templateName: card.templateName,
    isVip: card.isVip,
    hideBranding: card.hideBranding,
    groom: {
      fullName: card.groom.shortName || 'Chú Rể',
      shortName: card.groom.shortName || 'Chú Rể',
      roleTitle: '',
      fatherName: '',
      motherName: '',
      familyAddress: '',
      avatarUrl: '',
    },
    bride: {
      fullName: card.bride.shortName || 'Cô Dâu',
      shortName: card.bride.shortName || 'Cô Dâu',
      roleTitle: '',
      fatherName: '',
      motherName: '',
      familyAddress: '',
      avatarUrl: '',
    },
    heroPhotoUrl: card.heroPhotoUrl,
    weddingDateDisplay: card.weddingDateDisplay,
    weddingTimeDisplay: '',
    lunarDateDisplay: '',
    targetIsoDate: card.targetIsoDate,
    loveStoryTitle: '',
    loveStoryText: '',
    events: [],
    timeline: [],
    gallery: [],
    music: {
      enabled: false,
      trackId: card.music?.trackId || 'canon-ivory',
      trackTitle: '',
    },
    bankGroom: { bankId: 'VCB', bankName: '', accountNumber: '', accountHolder: '' },
    bankBride: { bankId: 'TCB', bankName: '', accountNumber: '', accountHolder: '' },
    customDesign: {
      coverLayout: cd.coverLayout,
      envelopeStyle: cd.envelopeStyle,
      bespokeTemplateId: cd.bespokeTemplateId,
      cardType: cd.cardType,
      requiresPasscode: true,
    },
    isPublished: true,
    updatedAt: card.updatedAt,
    locked: true,
    hasPasscode: true,
  };
}

function getCardPasscode(card: CardRecordPayload | null | undefined): string {
  const raw = (card?.customDesign as Record<string, unknown> | undefined)?.vipPasscode;
  return typeof raw === 'string' ? raw.trim() : '';
}

app.get('/api/v1/cards/public/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const cacheKey = slug.toLowerCase();
  if (missingPublicSlugCache.get(cacheKey)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới này.' });
    return;
  }
  const cached = publicCardCache.get(cacheKey);
  const card = cached && cached.isPublished ? cached : await getFullCardBySlug(slug);

  if (!card) {
    missingPublicSlugCache.set(cacheKey, true);
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới này.' });
    return;
  }

  const passcode = getCardPasscode(card);

  if (!card.isPublished) {
    const user = await getAuthenticatedUser(req);
    const ownerRow = await dbGet<{ user_id: string | null; edit_secret: string | null }>(
      'SELECT user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
      slug
    );
    const headerToken = String(req.headers['x-card-edit-token'] || '');
    const isUserOwner = Boolean(user && ownerRow?.user_id && ownerRow.user_id === user.id);
    const isGuestOwner = Boolean(
      !ownerRow?.user_id &&
        ownerRow?.edit_secret &&
        headerToken &&
        tokensEqualConstantTime(headerToken, ownerRow.edit_secret)
    );
    if (!isUserOwner && !isGuestOwner) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ error: 'Thiệp cưới này chưa được xuất bản công khai.' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.json(card);
    return;
  }

  // Only cache compact cards (< 250 KB) to prevent RAM exhaustion
  if (!cached) {
    const approxSize = Buffer.byteLength(JSON.stringify(card), 'utf8');
    if (approxSize <= 250 * 1024) {
      publicCardCache.set(cacheKey, card);
    }
  }

  // Server-side VIP Passcode gate: NEVER leak plaintext vipPasscode or private card details before PIN unlock
  if (passcode) {
    const user = await getAuthenticatedUser(req);
    const ownerRow = user
      ? await dbGet<{ user_id: string | null }>(
          'SELECT user_id FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
          slug
        )
      : undefined;
    const isUserOwner = Boolean(user && ownerRow?.user_id && ownerRow.user_id === user.id);
    const unlockToken = String(req.headers['x-card-unlock-token'] || '').trim();
    const isUnlocked =
      isUserOwner ||
      (Boolean(unlockToken) &&
        verifyCardUnlockToken(
          unlockToken,
          slug,
          hashCardPasscode(passcode),
          hashCardPasscodeLegacy(passcode)
        ));

    res.setHeader('Cache-Control', 'private, no-store');
    if (!isUnlocked) {
      res.json(buildLockedPublicStub(card));
      return;
    }
    res.json(isUserOwner ? card : stripPasscodeForPublicView(card));
    return;
  }

  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.json(stripPasscodeForPublicView(card));
});

app.post('/api/v1/cards/public/:slug/unlock', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const slugKey = slug.toLowerCase();
  const limitKey = `${getClientIp(req)}:${slugKey}`;
  const nowMs = Date.now();

  if (pinUnlockLimiter.isBlocked(limitKey)) {
    res.status(429).json({
      error: 'Bạn đã nhập sai mã PIN quá nhiều lần. Vui lòng thử lại sau 15 phút.',
    });
    return;
  }

  if (pinUnlockSlugGlobalLimiter.isBlocked(`slug:${slugKey}`)) {
    res.status(429).json({
      error: 'Thiệp này đang bị thử mã PIN quá nhiều lần. Vui lòng thử lại sau 15 phút.',
    });
    return;
  }

  const backoffEntry = pinBackoffBySlug.get(slugKey);
  if (backoffEntry && backoffEntry.nextAllowedAt > nowMs) {
    const waitSec = Math.max(1, Math.ceil((backoffEntry.nextAllowedAt - nowMs) / 1000));
    res.setHeader('Retry-After', String(waitSec));
    res.status(429).json({
      error: `Nhập sai mã PIN liên tiếp. Vui lòng chờ ${waitSec} giây rồi thử lại.`,
    });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const pin = typeof body.passcode === 'string' ? body.passcode.trim() : '';
  if (!pin || pin.length > 16) {
    res.status(400).json({ error: 'Vui lòng nhập mã PIN mở thiệp.' });
    return;
  }

  const card = await getFullCardBySlug(slug);
  if (!card || !card.isPublished) {
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới này.' });
    return;
  }

  const expectedPin = getCardPasscode(card);
  if (!expectedPin) {
    res.json({ unlocked: true, unlockToken: '', card: stripPasscodeForPublicView(card) });
    return;
  }

  if (!tokensEqualConstantTime(pin.toLowerCase(), expectedPin.toLowerCase())) {
    pinUnlockLimiter.recordHit(limitKey);
    pinUnlockSlugGlobalLimiter.recordHit(`slug:${slugKey}`);
    if (pinBackoffBySlug.size > 2000) {
      for (const [k, v] of pinBackoffBySlug.entries()) {
        if (nowMs - v.updatedAt > 30 * 60 * 1000) pinBackoffBySlug.delete(k);
      }
    }
    const prevFails =
      backoffEntry && nowMs - backoffEntry.updatedAt < 15 * 60 * 1000
        ? backoffEntry.consecutiveFails
        : 0;
    const consecutiveFails = prevFails + 1;
    const delayMs =
      consecutiveFails >= 3
        ? Math.min(5 * 60 * 1000, 2000 * 2 ** (consecutiveFails - 3))
        : 0;
    pinBackoffBySlug.set(slugKey, {
      consecutiveFails,
      nextAllowedAt: nowMs + delayMs,
      updatedAt: nowMs,
    });
    if (delayMs > 0) {
      res.setHeader('Retry-After', String(Math.ceil(delayMs / 1000)));
    }
    res.status(403).json({ error: 'Mã PIN không chính xác. Vui lòng hỏi lại cô dâu chú rể nhé!' });
    return;
  }

  pinBackoffBySlug.delete(slugKey);
  pinUnlockLimiter.resetKey(limitKey);
  const unlockToken = signCardUnlockToken(slug, hashCardPasscode(expectedPin));
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({
    unlocked: true,
    unlockToken,
    card: stripPasscodeForPublicView(card),
  });
});

app.get('/api/v1/cards/mine', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để xem danh sách thiệp của bạn.' });
    return;
  }

  const rows = await dbAll<Record<string, unknown>>(
    'SELECT * FROM wedding_cards WHERE user_id = ? ORDER BY updated_at DESC',
    user.id
  );

  const hydrated = await hydrateCardRowsBatch(rows);
  res.json(hydrated);
});

app.put('/api/v1/cards/:slug', cardWriteLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  const rawPayload = req.body as CardRecordPayload;
  if (!rawPayload || !rawPayload.groom || !rawPayload.bride) {
    res.status(400).json({ error: 'Thiếu dữ liệu thiệp cưới.' });
    return;
  }

  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!slug || !/^[a-z0-9-_]{1,80}$/.test(slug)) {
    res.status(400).json({
      error:
        'Đường dẫn thiệp chỉ được dùng chữ cái không dấu, số, dấu gạch ngang (-) hoặc gạch dưới (_).',
    });
    return;
  }

  if (RESERVED_DEMO_SLUGS.has(slug)) {
    res.status(409).json({
      error: 'Đường dẫn mẫu mặc định không thể bị ghi đè. Vui lòng dùng đường dẫn riêng cho thiệp của bạn.',
    });
    return;
  }

  const providedEditToken = String(req.headers['x-card-edit-token'] || '').trim();

  // Fast pre-check for anonymous card creation rate limit (authoritative owner + quota checks happen atomically inside upsertFullCard transaction)
  if (!user) {
    const existingPreCheck = await dbGet<{ id: string }>(
      'SELECT id FROM wedding_cards WHERE lower(slug) = ? LIMIT 1',
      slug
    );
    if (!existingPreCheck && !anonCardCreateLimiter.checkKey(getClientIp(req))) {
      res.status(429).json({
        error:
          'Bạn đã tạo quá nhiều thiệp không đăng nhập trong 1 giờ. Vui lòng đăng nhập tài khoản để tiếp tục.',
      });
      return;
    }
  }

  // 1) STRICT RETAIL-EXCLUSIVE TEMPLATE CHECK (sold separately, e.g. 349k / 139k — NOT included in 99k VIP!)
  const isVipUser = Boolean(user && user.plan_tier === 'vip');
  const retailMatches = resolvePayloadRetailTemplates(rawPayload, slug);
  if (retailMatches.length > 1) {
    res.status(400).json({
      error: 'Không thể kết hợp dữ liệu của nhiều mẫu thiệp bán lẻ khác nhau trong cùng một thiệp.',
    });
    return;
  }

  const retailTpl = retailMatches[0] ?? null;
  let hasRetailEntitlement = false;
  if (retailTpl) {
    if (!user) {
      res.status(401).json({
        error: `Mẫu "${retailTpl.name}" là thiệp bán lẻ độc bản (${retailTpl.amountVnd.toLocaleString('vi-VN')}đ). Vui lòng đăng nhập và thanh toán mua mẫu để xuất bản.`,
      });
      return;
    }
    hasRetailEntitlement = await userOwnsRetailTemplate(user.id, retailTpl.id);
    if (!hasRetailEntitlement) {
      res.status(403).json({
        error: `Tài khoản chưa thanh toán mua lẻ mẫu "${retailTpl.name}" (${retailTpl.amountVnd.toLocaleString('vi-VN')}đ). Mẫu này bán riêng (không thuộc gói VIP 99k), vui lòng thanh toán để mở khóa vĩnh viễn cho tài khoản của bạn.`,
      });
      return;
    }
    const vipConflict = getNonRetailVipTemplateConflict(rawPayload, retailTpl);
    if (vipConflict && !isVipUser) {
      res.status(403).json({
        error: `Mẫu bán lẻ "${retailTpl.name}" không bao gồm quyền xuất bản ${vipConflict}. Vui lòng nâng cấp Gói VIP (99.000đ) hoặc sử dụng đúng mẫu bán lẻ đã mua.`,
      });
      return;
    }
  }

  // 2) Standard VIP check (skipped only for features included with an owned standalone retail template)
  const hasFullCardPrivilege = isVipUser || hasRetailEntitlement;
  if (!hasRetailEntitlement) {
    const vipRestriction = getPayloadVipRestriction(rawPayload);
    if (vipRestriction && !isVipUser) {
      if (!user) {
        res.status(401).json({
          error: `Bạn đang chọn ${vipRestriction} thuộc Gói VIP. Vui lòng đăng nhập và nâng cấp Gói VIP (99.000đ) để xuất bản, hoặc đổi sang mẫu thiệp Miễn phí.`,
        });
        return;
      }
      res.status(403).json({
        error: `Tài khoản Thường không thể xuất bản ${vipRestriction}. Vui lòng nâng cấp Gói VIP (99.000đ) để xuất bản, hoặc đổi sang mẫu thiệp Miễn phí.`,
      });
      return;
    }
  }

  const sanitized = sanitizeCardPayloadUrls(rawPayload);
  // Strictly strip retail payloads that do not match the owned retail template
  if (sanitized.customDesign) {
    if (!hasRetailEntitlement || !retailTpl) {
      delete sanitized.customDesign.bespokeTemplateId;
      delete sanitized.customDesign.bespokeData;
      delete sanitized.customDesign.oliveVinylData;
    } else {
      sanitized.customDesign.bespokeTemplateId = retailTpl.id;
      if (retailTpl.id !== 'flatlay-pearl-couture') {
        delete sanitized.customDesign.bespokeData;
      }
      if (retailTpl.id !== 'olive-vinyl-botanical') {
        delete sanitized.customDesign.oliveVinylData;
      }
    }
  }
  if (sanitized.customDesign) {
    const customSize = Buffer.byteLength(JSON.stringify(sanitized.customDesign), 'utf8');
    if (customSize > 64 * 1024) {
      res.status(400).json({ error: 'Dữ liệu tùy chỉnh bố cục vượt quá giới hạn 64 KB.' });
      return;
    }
  }

  const cleanPayload: CardRecordPayload = {
    ...sanitized,
    events: Array.isArray(sanitized.events) ? sanitized.events.slice(0, 10) : [],
    timeline: Array.isArray(sanitized.timeline) ? sanitized.timeline.slice(0, 30) : [],
    gallery: Array.isArray(sanitized.gallery)
      ? sanitized.gallery.slice(0, hasFullCardPrivilege ? 30 : 6)
      : [],
  };

  let savedResult: Awaited<ReturnType<typeof upsertFullCard>>;
  try {
    savedResult = await upsertFullCard(
      { ...cleanPayload, slug, isPublished: true },
      user?.id || null,
      hasFullCardPrivilege,
      {
        providedEditToken,
        maxCardsForUser: user ? (user.plan_tier === 'vip' ? 100 : 10) : undefined,
        isSystemSeed: false,
      }
    );
  } catch (err) {
    if (err instanceof CardUpsertError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    throw err;
  }

  publicCardCache.delete(slug.toLowerCase());
  missingPublicSlugCache.delete(slug.toLowerCase());

  if (!user && savedResult.editSecret) {
    res.setHeader('X-Card-Edit-Token', savedResult.editSecret);
    res.json({ ...savedResult.card, editToken: savedResult.editSecret });
    return;
  }

  res.json(savedResult.card);
});

// ----------------------------------------------------------------------------
// RSVP & GUESTBOOK ROUTES
// ----------------------------------------------------------------------------
app.get('/api/v1/cards/:slug/rsvps', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
  }>('SELECT id, user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1', slug);

  if (!cardRow) {
    res.json([]);
    return;
  }

  const user = await getAuthenticatedUser(req);
  const headerToken = String(req.headers['x-card-edit-token'] || '');
  // If card is owned by a registered user, require matching JWT ONLY (never allow stale localStorage edit_secret)
  const isOwner = cardRow.user_id
    ? Boolean(user && cardRow.user_id === user.id)
    : Boolean(
        cardRow.edit_secret &&
          headerToken &&
          tokensEqualConstantTime(headerToken, cardRow.edit_secret)
      );

  if (!isOwner) {
    res.status(403).json({ error: 'Bạn không có quyền xem danh sách xác nhận tham dự.' });
    return;
  }

  const rows = await dbAll<Record<string, unknown>>(
    'SELECT * FROM rsvp_submissions WHERE card_id = ? ORDER BY created_at DESC LIMIT 2000',
    cardRow.id
  );

  res.json(
    rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      guestName: String(r.guest_name),
      phone: String(r.phone),
      status: r.status === 'declined' ? 'declined' : 'attending',
      guestCount: Number(r.guest_count),
      side: r.side === 'bride' ? 'bride' : 'groom',
      note: String(r.note),
      createdAt: String(r.created_at),
    }))
  );
});

app.delete('/api/v1/cards/:slug/rsvps/:rsvpId', cardWriteLimiter, async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const rsvpId = String(req.params.rsvpId || '').trim();
  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
  }>('SELECT id, user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1', slug);
  if (!cardRow) {
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới.' });
    return;
  }
  const user = await getAuthenticatedUser(req);
  const headerToken = String(req.headers['x-card-edit-token'] || '');
  const isOwner = cardRow.user_id
    ? Boolean(user && cardRow.user_id === user.id)
    : Boolean(
        cardRow.edit_secret &&
          headerToken &&
          tokensEqualConstantTime(headerToken, cardRow.edit_secret)
      );
  if (!isOwner) {
    res.status(403).json({ error: 'Bạn không có quyền xóa phản hồi RSVP của thiệp này.' });
    return;
  }
  await dbRun('DELETE FROM rsvp_submissions WHERE id = ? AND card_id = ?', rsvpId, cardRow.id);
  res.json({ deleted: true, id: rsvpId });
});

function extractPasscodeFromCustomDesignJson(customDesignJson: unknown): string {
  if (typeof customDesignJson !== 'string' || !customDesignJson.trim()) return '';
  try {
    const parsed = JSON.parse(customDesignJson) as Record<string, unknown>;
    return typeof parsed?.vipPasscode === 'string' ? parsed.vipPasscode.trim() : '';
  } catch {
    return '';
  }
}

async function isRequestAuthorizedForLockedCard(
  req: express.Request,
  slug: string,
  cardRow: { user_id: string | null; edit_secret: string | null; custom_design_json: string | null }
): Promise<{ hasPasscode: boolean; allowed: boolean }> {
  const passcode = extractPasscodeFromCustomDesignJson(cardRow.custom_design_json);
  if (!passcode) return { hasPasscode: false, allowed: true };

  const unlockToken = String(req.headers['x-card-unlock-token'] || '').trim();
  if (
    unlockToken &&
    verifyCardUnlockToken(
      unlockToken,
      slug,
      hashCardPasscode(passcode),
      hashCardPasscodeLegacy(passcode)
    )
  ) {
    return { hasPasscode: true, allowed: true };
  }

  const user = await getAuthenticatedUser(req);
  if (cardRow.user_id && user && cardRow.user_id === user.id) {
    return { hasPasscode: true, allowed: true };
  }
  const editToken = String(req.headers['x-card-edit-token'] || '').trim();
  if (!cardRow.user_id && cardRow.edit_secret && editToken && tokensEqualConstantTime(editToken, cardRow.edit_secret)) {
    return { hasPasscode: true, allowed: true };
  }
  return { hasPasscode: true, allowed: false };
}

app.post('/api/v1/cards/:slug/rsvps', publicSubmitLimiter, async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const body = (req.body || {}) as Record<string, unknown>;

  // Honeypot trap for spam bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(201).json({
      id: crypto.randomUUID(),
      slug,
      guestName: typeof body.guestName === 'string' ? body.guestName.trim().slice(0, 100) : 'Khách mời',
      phone: '',
      status: 'attending',
      guestCount: 1,
      side: 'groom',
      note: '',
      createdAt: new Date().toISOString(),
    });
    return;
  }

  const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const status = body.status === 'declined' ? 'declined' : 'attending';
  const guestCount = body.guestCount;
  const side = body.side === 'bride' ? 'bride' : 'groom';
  const note = typeof body.note === 'string' ? body.note.trim() : '';

  if (!guestName) {
    res.status(400).json({ error: 'Vui lòng nhập họ tên khách mời.' });
    return;
  }

  if (!rsvpSlugLimiter.checkKey(`${getClientIp(req)}:${slug.toLowerCase()}`)) {
    res.status(429).json({
      error: 'Bạn đã gửi xác nhận tham dự nhiều lần cho thiệp này. Vui lòng thử lại sau.',
    });
    return;
  }

  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
    is_vip: number;
    is_published: number;
    custom_design_json: string | null;
  }>(
    'SELECT id, user_id, edit_secret, is_vip, is_published, custom_design_json FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
    slug
  );

  if (!cardRow || Number(cardRow.is_published) === 0) {
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới để gửi xác nhận.' });
    return;
  }

  const pinAccess = await isRequestAuthorizedForLockedCard(req, slug, cardRow);
  if (!pinAccess.allowed) {
    res.status(403).json({
      error: 'Thiệp cưới này được bảo vệ bằng mã PIN. Vui lòng mở khóa thiệp trước khi gửi xác nhận tham dự.',
    });
    return;
  }

  const maxRsvps = Number(cardRow.is_vip) === 0 ? 50 : 5000;
  const rsvpCountRow = await dbGet<{ cnt: number | string }>(
    'SELECT COUNT(*) AS cnt FROM rsvp_submissions WHERE card_id = ?',
    cardRow.id
  );
  if (Number(rsvpCountRow?.cnt || 0) >= maxRsvps) {
    res.status(403).json({
      error:
        Number(cardRow.is_vip) === 0
          ? 'Thiệp Miễn phí đã đạt giới hạn tối đa 50 lượt xác nhận RSVP. Chủ thiệp vui lòng nâng cấp Gói VIP để nhận không giới hạn.'
          : 'Thiệp đã đạt giới hạn lưu trữ xác nhận tham dự.',
    });
    return;
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const cleanName = guestName.slice(0, 100);
  const cleanPhone = (phone || 'Chưa cung cấp').slice(0, 30);
  const cleanNote = note.slice(0, 500);
  const cleanCount =
    status === 'attending'
      ? Math.max(1, Math.min(50, Math.floor(Number(guestCount) || 1)))
      : 0;

  const normalizedSlug = slug.toLowerCase();
  await dbRun(
    `INSERT INTO rsvp_submissions (id, card_id, slug, guest_name, phone, status, guest_count, side, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    cardRow.id,
    normalizedSlug,
    cleanName,
    cleanPhone,
    status,
    cleanCount,
    side,
    cleanNote,
    createdAt
  );

  res.status(201).json({
    id,
    slug: normalizedSlug,
    guestName: cleanName,
    phone: cleanPhone,
    status,
    guestCount: cleanCount,
    side,
    note: cleanNote,
    createdAt,
  });
});

app.get('/api/v1/cards/:slug/wishes', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const cacheKey = slug.toLowerCase();

  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
    is_published: number;
    custom_design_json: string | null;
  }>(
    'SELECT id, user_id, edit_secret, is_published, custom_design_json FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
    slug
  );

  if (!cardRow) {
    res.setHeader('Cache-Control', 'no-store');
    res.json([]);
    return;
  }

  if (Number(cardRow.is_published) === 0) {
    const user = await getAuthenticatedUser(req);
    const editToken = String(req.headers['x-card-edit-token'] || '').trim();
    const isOwner = cardRow.user_id
      ? Boolean(user && cardRow.user_id === user.id)
      : Boolean(cardRow.edit_secret && editToken && tokensEqualConstantTime(editToken, cardRow.edit_secret));
    if (!isOwner) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ error: 'Thiệp cưới này chưa được xuất bản công khai.' });
      return;
    }
  }

  const pinAccess = await isRequestAuthorizedForLockedCard(req, slug, cardRow);
  if (!pinAccess.allowed) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.status(403).json({
      error: 'Thiệp cưới này được khóa bằng mã PIN. Vui lòng nhập mã PIN để xem lời chúc.',
    });
    return;
  }

  const isPrivateCard = pinAccess.hasPasscode || Number(cardRow.is_published) === 0;
  if (!isPrivateCard) {
    const cached = publicWishesCache.get(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=15, stale-while-revalidate=30');
      res.json(cached);
      return;
    }
  }

  const rows = await dbAll<Record<string, unknown>>(
    'SELECT * FROM guestbook_wishes WHERE card_id = ? AND is_approved = 1 ORDER BY created_at DESC LIMIT 500',
    cardRow.id
  );

  const items = rows.map((w) => ({
    id: String(w.id),
    slug: String(w.slug),
    authorName: String(w.author_name),
    relationship: String(w.relationship),
    message: String(w.message),
    createdAt: String(w.created_at),
  }));

  if (isPrivateCard) {
    res.setHeader('Cache-Control', 'private, no-store');
  } else {
    publicWishesCache.set(cacheKey, items);
    res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=15, stale-while-revalidate=30');
  }
  res.json(items);
});

app.delete('/api/v1/cards/:slug/wishes/:wishId', cardWriteLimiter, async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const wishId = String(req.params.wishId || '').trim();
  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
  }>('SELECT id, user_id, edit_secret FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1', slug);
  if (!cardRow) {
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới.' });
    return;
  }
  const user = await getAuthenticatedUser(req);
  const headerToken = String(req.headers['x-card-edit-token'] || '');
  const isOwner = cardRow.user_id
    ? Boolean(user && cardRow.user_id === user.id)
    : Boolean(
        cardRow.edit_secret &&
          headerToken &&
          tokensEqualConstantTime(headerToken, cardRow.edit_secret)
      );
  if (!isOwner) {
    res.status(403).json({ error: 'Bạn không có quyền xóa lời chúc của thiệp này.' });
    return;
  }
  await dbRun('DELETE FROM guestbook_wishes WHERE id = ? AND card_id = ?', wishId, cardRow.id);
  publicWishesCache.delete(slug.toLowerCase());
  res.json({ deleted: true, id: wishId });
});

app.post('/api/v1/cards/:slug/wishes', publicSubmitLimiter, async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const body = (req.body || {}) as Record<string, unknown>;

  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(201).json({
      id: crypto.randomUUID(),
      slug,
      authorName: typeof body.authorName === 'string' ? body.authorName.trim().slice(0, 100) : 'Khách mời',
      relationship: 'Khách mời thân thiết',
      message: typeof body.message === 'string' ? body.message.trim().slice(0, 1000) : '',
      createdAt: new Date().toISOString(),
    });
    return;
  }

  const authorName = typeof body.authorName === 'string' ? body.authorName.trim() : '';
  const relationship = typeof body.relationship === 'string' ? body.relationship.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!authorName || !message) {
    res.status(400).json({ error: 'Vui lòng nhập tên và lời chúc.' });
    return;
  }

  if (!wishSlugLimiter.checkKey(`${getClientIp(req)}:${slug.toLowerCase()}`)) {
    res.status(429).json({
      error: 'Bạn đã gửi quá nhiều lời chúc liên tiếp cho thiệp này. Vui lòng đợi ít phút rồi thử lại.',
    });
    return;
  }

  const cardRow = await dbGet<{
    id: string;
    user_id: string | null;
    edit_secret: string | null;
    is_vip: number;
    is_published: number;
    custom_design_json: string | null;
  }>(
    'SELECT id, user_id, edit_secret, is_vip, is_published, custom_design_json FROM wedding_cards WHERE lower(slug) = lower(?) LIMIT 1',
    slug
  );

  if (!cardRow || Number(cardRow.is_published) === 0) {
    res.status(404).json({ error: 'Không tìm thấy thiệp cưới.' });
    return;
  }

  const pinAccess = await isRequestAuthorizedForLockedCard(req, slug, cardRow);
  if (!pinAccess.allowed) {
    res.status(403).json({
      error: 'Thiệp cưới này được bảo vệ bằng mã PIN. Vui lòng mở khóa thiệp trước khi gửi lời chúc.',
    });
    return;
  }

  const maxWishes = Number(cardRow.is_vip) === 0 ? 200 : 2000;
  const wishCountRow = await dbGet<{ cnt: number | string }>(
    'SELECT COUNT(*) AS cnt FROM guestbook_wishes WHERE card_id = ?',
    cardRow.id
  );
  if (Number(wishCountRow?.cnt || 0) >= maxWishes) {
    res.status(403).json({
      error:
        Number(cardRow.is_vip) === 0
          ? 'Sổ lưu bút bản Miễn phí đã đạt tối đa 200 lời chúc. Chủ thiệp vui lòng nâng cấp VIP để mở rộng.'
          : 'Sổ lưu bút đã đạt giới hạn lưu trữ tối đa.',
    });
    return;
  }

  const cleanAuthor = authorName.slice(0, 100);
  const rel = (relationship || 'Khách mời thân thiết').slice(0, 80);
  const cleanMessage = message.slice(0, 1000);

  // Suppress accidental/spam identical duplicate wishes within 5 minutes
  const recentDup = await dbGet<{ created_at: string }>(
    'SELECT created_at FROM guestbook_wishes WHERE card_id = ? AND lower(author_name) = lower(?) AND message = ? ORDER BY created_at DESC LIMIT 1',
    cardRow.id,
    cleanAuthor,
    cleanMessage
  );
  if (recentDup) {
    const dupAgeMs = Date.now() - new Date(recentDup.created_at).getTime();
    if (Number.isFinite(dupAgeMs) && dupAgeMs < 5 * 60 * 1000) {
      res.status(429).json({
        error: 'Lời chúc này vừa được gửi trước đó. Bạn hãy chờ ít phút nếu muốn gửi thêm lời chúc mới nhé!',
      });
      return;
    }
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const normalizedSlug = slug.toLowerCase();
  await dbRun(
    `INSERT INTO guestbook_wishes (id, card_id, slug, author_name, relationship, message, is_approved, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    id,
    cardRow.id,
    normalizedSlug,
    cleanAuthor,
    rel,
    cleanMessage,
    createdAt
  );
  publicWishesCache.delete(normalizedSlug);

  res.status(201).json({
    id,
    slug: normalizedSlug,
    authorName: cleanAuthor,
    relationship: rel,
    message: cleanMessage,
    createdAt,
  });
});

// ----------------------------------------------------------------------------
// VIP ORDERS, VIETQR (MB BANK 0969856119 - LE THANH TUNG) & BILLING ROUTES
// ----------------------------------------------------------------------------
app.get('/api/v1/billing/status', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để xem thông tin gói tài khoản.' });
    return;
  }

  const rows = await dbAll<DbVipOrderRow>(
    'SELECT * FROM vip_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    user.id
  );
  const purchasedTemplates = await getUserPurchasedTemplates(user.id);

  res.json({
    planTier: user.plan_tier,
    vipActivatedAt: user.vip_activated_at || null,
    purchasedTemplates,
    merchantBank: VIP_MERCHANT_BANK,
    orders: rows.map(serializeVipOrder),
    user: toPublicUser(user, purchasedTemplates),
  });
});

// In-flight mutex per user+kind so concurrent requests never create duplicate pending orders
const orderCreationLocks = new Map<string, Promise<unknown>>();
function runWithOrderLock<T>(lockKey: string, task: () => Promise<T>): Promise<T> {
  const prev = orderCreationLocks.get(lockKey) || Promise.resolve();
  const next = prev.then(task, task);
  const cleanup = next.finally(() => {
    if (orderCreationLocks.get(lockKey) === cleanup) {
      orderCreationLocks.delete(lockKey);
    }
  });
  orderCreationLocks.set(lockKey, cleanup);
  return next;
}

// Create a real VietQR payment order for an individual retail bespoke template (e.g. 349.000đ via MB Bank 0969856119)
app.post('/api/v1/billing/retail-orders', billingLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản trước khi mua mẫu thiệp bán lẻ.' });
    return;
  }

  const { templateId, cardSlug } = (req.body || {}) as { templateId?: string; cardSlug?: string };
  const cleanTemplateId = typeof templateId === 'string' ? templateId.trim() : '';
  const spec = RETAIL_TEMPLATE_CATALOG[cleanTemplateId];
  if (!spec) {
    res.status(400).json({ error: 'Mẫu thiệp bán lẻ không hợp lệ hoặc không tồn tại.' });
    return;
  }

  const result = await runWithOrderLock(`retail:${user.id}:${spec.id}`, async () => {
    const alreadyOwned = await userOwnsRetailTemplate(user.id, spec.id);
    if (alreadyOwned) {
      return {
        status: 409 as const,
        body: {
          error: `Tài khoản của bạn đã sở hữu mẫu "${spec.name}" rồi, bạn có thể xuất bản ngay!`,
        },
      };
    }

    const cardRow =
      typeof cardSlug === 'string' && cardSlug.trim()
        ? await dbGet<{ id: string }>(
            'SELECT id FROM wedding_cards WHERE lower(slug) = lower(?) AND user_id = ? LIMIT 1',
            cardSlug.trim(),
            user.id
          )
        : undefined;

    const existingPending = await dbGet<DbVipOrderRow>(
      "SELECT * FROM vip_orders WHERE user_id = ? AND order_kind = 'retail-template' AND template_id = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1",
      user.id,
      spec.id
    );

    if (existingPending) {
      const ageMs = Date.now() - new Date(existingPending.created_at).getTime();
      if (
        Number.isFinite(ageMs) &&
        ageMs < VIP_ORDER_TTL_MS &&
        existingPending.amount_vnd === spec.amountVnd
      ) {
        return { status: 200 as const, body: serializeVipOrder(existingPending) };
      }
      await dbRun(
        "UPDATE vip_orders SET status = 'expired' WHERE id = ? AND status = 'pending'",
        existingPending.id
      );
    }

    const createdAt = new Date().toISOString();
    let createdOrderId = '';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const id = crypto.randomUUID();
      const code = `RTL${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      try {
        await dbRun(
          `INSERT INTO vip_orders (id, user_id, card_id, order_kind, template_id, amount_vnd, transfer_content, status, created_at)
           VALUES (?, ?, ?, 'retail-template', ?, ?, ?, 'pending', ?)`,
          id,
          user.id,
          cardRow?.id || null,
          spec.id,
          spec.amountVnd,
          code,
          createdAt
        );
        createdOrderId = id;
        break;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!/unique|duplicate|constraint/i.test(msg) || attempt === 2) {
          throw err;
        }
      }
    }

    const created = (await dbGet<DbVipOrderRow>(
      'SELECT * FROM vip_orders WHERE id = ? LIMIT 1',
      createdOrderId
    ))!;
    return { status: 201 as const, body: serializeVipOrder(created) };
  });

  res.status(result.status).json(result.body);
});

// Admin manual retail template unlock endpoint (protected by dedicated ADMIN_API_SECRET, NOT webhook secret)
app.post('/api/v1/billing/admin/grant-retail-template', billingLimiter, async (req, res) => {
  const secret = (process.env.ADMIN_API_SECRET || '').trim();
  const provided = String(req.headers['x-admin-secret'] || '').trim();
  if (!secret || secret.length < 24 || !provided || !tokensEqualConstantTime(provided, secret)) {
    res.status(401).json({ error: 'Không có quyền quản trị (yêu cầu ADMIN_API_SECRET riêng biệt).' });
    return;
  }
  const body = (req.body || {}) as Record<string, unknown>;
  const cleanId = typeof body.identifier === 'string' ? body.identifier.trim().toLowerCase() : '';
  const cleanTemplateId = typeof body.templateId === 'string' ? body.templateId.trim() : '';
  const specsToGrant =
    cleanTemplateId === 'all'
      ? Object.values(RETAIL_TEMPLATE_CATALOG)
      : cleanTemplateId && RETAIL_TEMPLATE_CATALOG[cleanTemplateId]
        ? [RETAIL_TEMPLATE_CATALOG[cleanTemplateId]]
        : [];
  if (!cleanId || specsToGrant.length === 0) {
    res.status(400).json({
      error:
        'Thiếu email/SĐT tài khoản hoặc mã mẫu thiệp hợp lệ (flatlay-pearl-couture, olive-vinyl-botanical, hoặc all).',
    });
    return;
  }
  let targetUser: DbUserRow | undefined;
  if (cleanId.includes('@')) {
    targetUser = await dbGet<DbUserRow>('SELECT * FROM users WHERE lower(email) = ? LIMIT 1', cleanId);
  } else if (isValidPhoneInput(cleanId)) {
    const phoneCandidates = buildPhoneLookupCandidates(cleanId);
    const placeholders = phoneCandidates.map(() => '?').join(', ');
    targetUser = await dbGet<DbUserRow>(
      `SELECT * FROM users WHERE ${SQL_NORMALIZED_PHONE_EXPR} IN (${placeholders}) LIMIT 1`,
      ...phoneCandidates
    );
  }
  if (!targetUser) {
    res.status(404).json({ error: 'Không tìm thấy tài khoản người dùng này.' });
    return;
  }
  for (const spec of specsToGrant) {
    await unlockRetailTemplateForUser(targetUser.id, spec.id, null, spec.amountVnd);
  }
  console.log(
    `[Thiep 2T Admin Audit] Granted [${specsToGrant.map((s) => s.id).join(', ')}] to user ${targetUser.email} (${targetUser.id})`
  );
  res.json({
    success: true,
    user: await toPublicUserWithPurchases(targetUser),
    unlockedTemplates: specsToGrant.map((s) => s.id),
  });
});

app.post('/api/v1/billing/vip-orders', billingLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản trước khi nâng cấp Gói VIP.' });
    return;
  }

  if (user.plan_tier === 'vip') {
    res.status(409).json({
      error: 'Tài khoản của bạn đã kích hoạt Gói VIP Trọn Đời rồi, không cần thanh toán lại.',
    });
    return;
  }

  const { cardSlug } = (req.body || {}) as { cardSlug?: string };
  const result = await runWithOrderLock(`vip:${user.id}`, async () => {
    const cardRow =
      typeof cardSlug === 'string' && cardSlug.trim()
        ? await dbGet<{ id: string }>(
            'SELECT id FROM wedding_cards WHERE lower(slug) = lower(?) AND user_id = ? LIMIT 1',
            cardSlug.trim(),
            user.id
          )
        : undefined;

    const existingPending = await dbGet<DbVipOrderRow>(
      "SELECT * FROM vip_orders WHERE user_id = ? AND coalesce(order_kind, 'vip') = 'vip' AND status = 'pending' ORDER BY created_at DESC LIMIT 1",
      user.id
    );

    if (existingPending) {
      const ageMs = Date.now() - new Date(existingPending.created_at).getTime();
      if (
        Number.isFinite(ageMs) &&
        ageMs < VIP_ORDER_TTL_MS &&
        existingPending.amount_vnd === VIP_MERCHANT_BANK.amountVnd
      ) {
        return { status: 200 as const, body: serializeVipOrder(existingPending) };
      }
      await dbRun(
        "UPDATE vip_orders SET status = 'expired' WHERE id = ? AND status = 'pending'",
        existingPending.id
      );
    }

    const createdAt = new Date().toISOString();
    let createdOrderId = '';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const id = crypto.randomUUID();
      const code = `VIP${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      try {
        await dbRun(
          `INSERT INTO vip_orders (id, user_id, card_id, amount_vnd, transfer_content, status, created_at)
           VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
          id,
          user.id,
          cardRow?.id || null,
          VIP_MERCHANT_BANK.amountVnd,
          code,
          createdAt
        );
        createdOrderId = id;
        break;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!/unique|duplicate|constraint/i.test(msg) || attempt === 2) {
          throw err;
        }
      }
    }

    const created = (await dbGet<DbVipOrderRow>(
      'SELECT * FROM vip_orders WHERE id = ? LIMIT 1',
      createdOrderId
    ))!;
    return { status: 201 as const, body: serializeVipOrder(created) };
  });

  res.status(result.status).json(result.body);
});

app.get('/api/v1/billing/vip-orders/:orderId/status', billingStatusLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản.' });
    return;
  }

  const orderId = String(req.params.orderId || '');
  const order = await dbGet<DbVipOrderRow>(
    'SELECT * FROM vip_orders WHERE id = ? AND user_id = ? LIMIT 1',
    orderId,
    user.id
  );

  if (!order) {
    res.status(404).json({ error: 'Không tìm thấy mã đơn thanh toán VIP.' });
    return;
  }

  const cardSlug = typeof req.query.cardSlug === 'string' ? req.query.cardSlug : undefined;

  if (order.status === 'pending') {
    const ageMs = Date.now() - new Date(order.created_at).getTime();
    if (Number.isFinite(ageMs) && ageMs >= VIP_ORDER_TTL_MS) {
      // Perform one final bank check before expiring so a late-arriving payment isn't lost
      const paidOnFinalCheck = await tryAutoVerifyOrderFromBankFeed(order, cardSlug);
      if (!paidOnFinalCheck) {
        await dbRun(
          "UPDATE vip_orders SET status = 'expired' WHERE id = ? AND status = 'pending'",
          order.id
        );
      }
    } else {
      await tryAutoVerifyOrderFromBankFeed(order, cardSlug);
    }
  } else if (order.status === 'expired') {
    // Allow 7-day grace window bank reconciliation matching webhook behavior (never unlocks refunded orders)
    await tryAutoVerifyOrderFromBankFeed(order, cardSlug, { allowExpiredGrace: true });
  }

  const freshOrder = (await dbGet<DbVipOrderRow>(
    'SELECT * FROM vip_orders WHERE id = ? LIMIT 1',
    order.id
  ))!;
  const freshUser = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', user.id))!;
  const purchasedTemplates = await getUserPurchasedTemplates(freshUser.id);

  res.json({
    ...serializeVipOrder(freshOrder),
    planTier: freshUser.plan_tier,
    vipActivatedAt: freshUser.vip_activated_at || null,
    purchasedTemplates,
    user: toPublicUser(freshUser, purchasedTemplates),
  });
});

// Webhook endpoint for real-time bank transaction auto-confirmation (SePay / Casso / MB)
// Accepts both /webhook/vietqr and /vietqr/webhook aliases so SePay configs work without 404.
app.post(
  ['/api/v1/billing/webhook/vietqr', '/api/v1/billing/vietqr/webhook'],
  webhookLimiter,
  async (req, res) => {
    const webhookSecret = (process.env.VIETQR_WEBHOOK_SECRET || '').trim();
    const allowInsecureDevWebhook =
      !IS_PRODUCTION && process.env.ALLOW_INSECURE_DEV_WEBHOOK === 'true';
    if ((!webhookSecret || (IS_PRODUCTION && webhookSecret.length < 24)) && !allowInsecureDevWebhook) {
      if (IS_PRODUCTION && webhookSecret.length < 24) {
        console.error(
          '[Thiep 2T Billing] VIETQR_WEBHOOK_SECRET thiếu hoặc ngắn hơn 24 ký tự trên môi trường production.'
        );
      }
      res.status(503).json({
        success: false,
        error: 'Webhook thanh toán chưa được cấu hình VIETQR_WEBHOOK_SECRET hợp lệ (tối thiểu 24 ký tự trên production).',
      });
      return;
    }

    if (webhookSecret) {
      const trimmedAuth = String(req.headers.authorization || '').trim();
      const hasAuthScheme = /^(apikey|bearer)\s+/i.test(trimmedAuth);
      const extractedAuthToken = hasAuthScheme
        ? trimmedAuth.replace(/^(apikey|bearer)\s+/i, '').trim()
        : '';
      const customSecret = String(req.headers['x-webhook-secret'] || '').trim();
      const cassoSecureToken = String(req.headers['secure-token'] || '').trim();
      const cassoSignature = String(req.headers['x-casso-signature'] || '').trim();

      let matchesCassoHmac = false;
      if (cassoSignature) {
        const parts = Object.fromEntries(
          cassoSignature
            .split(',')
            .map((segment) => segment.trim().split('='))
            .filter((kv): kv is [string, string] => kv.length === 2)
        );
        const tsRaw = parts.t || '';
        const sigV1 = (parts.v1 || '').toLowerCase();
        const tsNum = Number(tsRaw);
        const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
        const rawBody = (req as RequestWithRawBody).rawBody ?? JSON.stringify(req.body ?? {});
        if (
          tsRaw &&
          sigV1 &&
          Number.isFinite(tsMs) &&
          Math.abs(Date.now() - tsMs) <= 10 * 60 * 1000
        ) {
          const expectedHmac = crypto
            .createHmac('sha512', webhookSecret)
            .update(`${tsRaw}.${rawBody}`)
            .digest('hex');
          matchesCassoHmac = tokensEqualConstantTime(sigV1, expectedHmac);
        }
      }

      const matches =
        matchesCassoHmac ||
        (Boolean(extractedAuthToken) &&
          tokensEqualConstantTime(extractedAuthToken, webhookSecret)) ||
        (Boolean(customSecret) && tokensEqualConstantTime(customSecret, webhookSecret)) ||
        (Boolean(cassoSecureToken) && tokensEqualConstantTime(cassoSecureToken, webhookSecret));
      if (!matches) {
        res.status(401).json({ success: false, error: 'Webhook secret không hợp lệ.' });
        return;
      }
    }

    const body = req.body as Record<string, unknown>;
    const rawRecords = Array.isArray(body?.data)
      ? (body.data as Array<Record<string, unknown>>)
      : [body];

    const matchedOrders: string[] = [];
    // 7-day grace window so manual SePay "Phát lại" (replay) on previously failed webhooks still unlocks VIP
    const GRACE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

    for (const record of rawRecords) {
      if (!record || typeof record !== 'object') continue;
      if (record.transferType && String(record.transferType).toLowerCase() !== 'in') {
        continue;
      }
      const rawAcc = String(
        record.accountNumber ||
          record.account_number ||
          record.bank_sub_acc_id ||
          record.bankSubAccId ||
          record.subAccId ||
          ''
      ).replace(/\D+/g, '');
      const merchantAcc = VIP_MERCHANT_BANK.accountNumber.replace(/\D+/g, '');
      if (!rawAcc || (rawAcc !== merchantAcc && !rawAcc.endsWith(merchantAcc))) {
        continue;
      }
      const content = String(
        record.content || record.transaction_content || record.description || ''
      ).toUpperCase();
      const rawCodeField = String(record.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const rawAmountVal = record.transferAmount ?? record.amount_in ?? record.amount ?? 0;
      const amount = parseBankAmountVnd(rawAmountVal);
      if (amount <= 0) continue;

      const distinctCodes = extractDistinctOrderCodes(content);
      const directCodeMatch = /^(VIP|RTL)[A-Z0-9]{6}$/.test(rawCodeField) ? rawCodeField : null;
      // Reject ambiguous multi-order memos so 1 bank transfer cannot unlock multiple orders
      if (distinctCodes.length > 1) {
        console.warn('[Thiep 2T Billing] Ignored multi-order transfer memo:', distinctCodes);
        continue;
      }
      const transferCode =
        distinctCodes.length === 1 ? distinctCodes[0] : directCodeMatch;
      if (!transferCode) continue;

      const order = await dbGet<DbVipOrderRow>(
        'SELECT * FROM vip_orders WHERE upper(transfer_content) = ? LIMIT 1',
        transferCode
      );

      if (!order || (order.status !== 'pending' && order.status !== 'expired')) continue;
      const orderAge = Date.now() - new Date(order.created_at).getTime();
      if (order.status === 'expired' && (!Number.isFinite(orderAge) || orderAge > GRACE_WINDOW_MS)) {
        continue;
      }
      if (amount >= order.amount_vnd) {
        // Align provider + externalTxId key with SePay/Casso polling for cross-channel deduplication
        const isCassoPayload = Boolean(
          record.tid ||
            record.when ||
            req.headers['secure-token'] ||
            req.headers['x-casso-signature']
        );
        const isSepayPayload = Boolean(
          !isCassoPayload &&
            (record.gateway || record.transferType || record.transferAmount !== undefined)
        );
        const txProvider = isCassoPayload ? 'casso' : isSepayPayload ? 'sepay' : 'webhook';
        const externalTxId = record.id
          ? `id:${String(record.id)}`
          : record.referenceCode || record.reference_number || record.tid
            ? `ref:${String(record.referenceCode || record.reference_number || record.tid)}`
            : `hash:${crypto
                .createHash('sha256')
                .update(
                  `${String(record.transactionDate || record.when || '')}|${amount}|${content}`
                )
                .digest('hex')
                .slice(0, 32)}`;
        const unlocked = await unlockOrderForUser(order, undefined, {
          provider: txProvider,
          externalTxId,
          amountVnd: amount,
        });
        if (unlocked) {
          matchedOrders.push(order.id);
        }
      }
    }

    res.json({ success: true, ok: true, matchedOrders });
  }
);

app.post('/api/v1/billing/vip-orders/:orderId/confirm', billingLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản để kích hoạt Gói VIP.' });
    return;
  }

  const orderId = String(req.params.orderId || '');
  const order = await dbGet<DbVipOrderRow>(
    'SELECT * FROM vip_orders WHERE id = ? AND user_id = ? LIMIT 1',
    orderId,
    user.id
  );

  if (!order) {
    res.status(404).json({ error: 'Không tìm thấy đơn hàng VIP cho tài khoản này.' });
    return;
  }

  if (order.status === 'refunded') {
    res.status(409).json({
      error: 'Đơn hàng thanh toán này đã được hoàn tiền nên không thể kích hoạt lại.',
    });
    return;
  }

  const { cardSlug } = (req.body || {}) as { cardSlug?: string };
  const hasBankApi = Boolean(process.env.SEPAY_API_TOKEN || process.env.CASSO_API_KEY);
  const allowDemoConfirm = !IS_PRODUCTION && process.env.ALLOW_DEMO_BILLING_CONFIRM === 'true';

  if (order.status === 'expired') {
    const recoveredInGrace = hasBankApi
      ? await tryAutoVerifyOrderFromBankFeed(order, cardSlug, { allowExpiredGrace: true })
      : false;
    if (!recoveredInGrace) {
      res.status(410).json({
        error: 'Mã đơn thanh toán VIP đã hết hạn (quá 15 phút). Vui lòng tạo mã VietQR mới.',
      });
      return;
    }
    order.status = 'paid';
  }

  const orderAgeMs = Date.now() - new Date(order.created_at).getTime();
  if (order.status === 'pending' && Number.isFinite(orderAgeMs) && orderAgeMs >= VIP_ORDER_TTL_MS) {
    const paidOnFinalCheck = hasBankApi ? await tryAutoVerifyOrderFromBankFeed(order, cardSlug) : false;
    if (!paidOnFinalCheck) {
      await dbRun(
        "UPDATE vip_orders SET status = 'expired' WHERE id = ? AND status = 'pending'",
        order.id
      );
      res.status(410).json({
        error: 'Mã đơn thanh toán VIP đã hết hạn (quá 15 phút). Vui lòng tạo mã VietQR mới.',
      });
      return;
    }
    order.status = 'paid';
  }

  if (order.status !== 'paid') {
    if (hasBankApi) {
      const found = await tryAutoVerifyOrderFromBankFeed(order, cardSlug);
      if (!found) {
        res.status(202).json({
          id: order.id,
          status: 'pending',
          planTier: user.plan_tier,
          message:
            'Hệ thống chưa nhận được giao dịch chuyển khoản vào MB Bank 0969856119. Vui lòng chờ vài giây hoặc kiểm tra đúng nội dung chuyển khoản.',
        });
        return;
      }
    } else if (allowDemoConfirm) {
      await unlockOrderForUser(order, cardSlug);
    } else {
      res.status(202).json({
        id: order.id,
        status: 'pending',
        planTier: user.plan_tier,
        message:
          'Giao dịch đang chờ webhook ngân hàng MB Bank 0969856119 xác nhận tự động. Vui lòng đợi ít giây sau khi chuyển khoản.',
      });
      return;
    }
  }

  const updatedOrder = (await dbGet<DbVipOrderRow>(
    'SELECT * FROM vip_orders WHERE id = ? LIMIT 1',
    order.id
  ))!;
  const freshUser = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', user.id))!;
  const purchasedTemplates = await getUserPurchasedTemplates(freshUser.id);

  res.json({
    ...serializeVipOrder(updatedOrder),
    planTier: freshUser.plan_tier,
    vipActivatedAt: freshUser.vip_activated_at || null,
    purchasedTemplates,
    user: toPublicUser(freshUser, purchasedTemplates),
  });
});

app.post('/api/v1/billing/downgrade', billingLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập.' });
    return;
  }

  if (IS_PRODUCTION) {
    res.status(403).json({
      error: 'Tài khoản VIP trọn đời trên môi trường chính thức không thể tự hạ cấp.',
    });
    return;
  }

  const { cardSlug } = (req.body || {}) as { cardSlug?: string };
  const now = new Date().toISOString();

  await dbRun("UPDATE users SET plan_tier = 'free', updated_at = ? WHERE id = ?", now, user.id);
  await dbRun('UPDATE wedding_cards SET is_vip = 0, hide_branding = 0 WHERE user_id = ?', user.id);

  if (cardSlug) {
    await dbRun(
      'UPDATE wedding_cards SET is_vip = 0, hide_branding = 0 WHERE lower(slug) = lower(?) AND user_id = ?',
      cardSlug,
      user.id
    );
  }
  publicCardCache.clear();

  const freshUser = (await dbGet<DbUserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', user.id))!;
  res.json({ planTier: 'free', user: await toPublicUserWithPurchases(freshUser) });
});

// ----------------------------------------------------------------------------
// MEDIA UPLOAD ROUTE (Authenticated JWT + Per-Account/IP Rate Limit + Quota)
// ----------------------------------------------------------------------------
const ALLOWED_MEDIA_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/wave': '.wav',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/m4a': '.m4a',
  'audio/aac': '.m4a',
  'audio/ogg': '.ogg',
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per file
const FREE_STORAGE_QUOTA_BYTES = 50 * 1024 * 1024; // 50 MB total per Free account
const VIP_STORAGE_QUOTA_BYTES = 250 * 1024 * 1024; // 250 MB total per VIP account

function matchesMediaMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 4) return false;
  switch (ext) {
    case '.jpg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case '.png':
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    case '.gif':
      return buf.subarray(0, 4).toString('ascii') === 'GIF8';
    case '.webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.mp3':
      return (
        buf.subarray(0, 3).toString('ascii') === 'ID3' ||
        (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
      );
    case '.wav':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WAVE'
      );
    case '.ogg':
      return buf.subarray(0, 4).toString('ascii') === 'OggS';
    case '.m4a': {
      const isAdts = buf[0] === 0xff && (buf[1] & 0xf6) === 0xf0;
      if (isAdts) return true;
      if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
        const majorBrand = buf.subarray(8, 12).toString('ascii');
        return (
          majorBrand === 'M4A ' ||
          majorBrand === 'M4B ' ||
          majorBrand === 'M4P ' ||
          majorBrand === 'mp42' ||
          majorBrand === 'isom' ||
          majorBrand === 'dash'
        );
      }
      return false;
    }
    default:
      return false;
  }
}

const pendingUploadBytesByUser = new Map<string, number>();

app.post('/api/v1/media/upload', uploadIpLimiter, async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({
      error: 'Vui lòng đăng nhập tài khoản để tải ảnh hoặc nhạc lên máy chủ.',
    });
    return;
  }

  if (!uploadAccountLimiter.checkKey(`user:${user.id}`)) {
    res.status(429).json({
      error: 'Tài khoản của bạn tải lên quá nhiều tệp liên tiếp. Vui lòng thử lại sau ít phút.',
    });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const fileName = typeof body.fileName === 'string' ? body.fileName : '';
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
  if (!fileName || !dataUrl || !dataUrl.startsWith('data:')) {
    res.status(400).json({ error: 'Dữ liệu file tải lên không hợp lệ.' });
    return;
  }

  const match = dataUrl.match(/^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=\r\n]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Định dạng base64 không hợp lệ.' });
    return;
  }

  const mimeType = match[1].toLowerCase();
  const safeExt = ALLOWED_MEDIA_MIME_EXT[mimeType];
  if (!safeExt) {
    res.status(400).json({
      error:
        'Định dạng tệp không được hỗ trợ. Chỉ chấp nhận ảnh (JPG, PNG, WEBP, GIF) hoặc nhạc (MP3, WAV, M4A, OGG).',
    });
    return;
  }

  if (mimeType.startsWith('audio/')) {
    const ownedRetail = await getUserPurchasedTemplates(user.id);
    if (user.plan_tier !== 'vip' && ownedRetail.length === 0) {
      res.status(403).json({
        error: 'Tính năng tải nhạc nền MP3 riêng dành cho Tài khoản VIP hoặc tài khoản đã mua mẫu thiệp bán lẻ.',
      });
      return;
    }
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({
      error: 'Dung lượng tệp vượt quá giới hạn tối đa 10 MB.',
    });
    return;
  }

  if (!matchesMediaMagicBytes(buffer, safeExt)) {
    res.status(400).json({
      error: 'Nội dung tệp không khớp với định dạng ảnh hoặc nhạc hợp lệ.',
    });
    return;
  }

  // Reserve storage quota in-flight synchronously AFTER DB read to eliminate concurrent TOCTOU quota bypass
  const usageRow = await dbGet<{ total: number | string }>(
    'SELECT COALESCE(SUM(size_bytes), 0) AS total FROM media_uploads WHERE user_id = ?',
    user.id
  );
  const currentUsage = Number(usageRow?.total || 0);
  const latestPendingBytes = pendingUploadBytesByUser.get(user.id) || 0;
  const quotaBytes =
    user.plan_tier === 'vip' ? VIP_STORAGE_QUOTA_BYTES : FREE_STORAGE_QUOTA_BYTES;
  if (currentUsage + latestPendingBytes + buffer.length > quotaBytes) {
    const quotaMb = Math.round(quotaBytes / (1024 * 1024));
    res.status(413).json({
      error: `Tài khoản đã vượt giới hạn dung lượng lưu trữ (${quotaMb} MB). Vui lòng nâng cấp VIP hoặc chọn ảnh nhẹ hơn.`,
    });
    return;
  }

  pendingUploadBytesByUser.set(user.id, latestPendingBytes + buffer.length);
  try {
    const origExt = path.extname(fileName);
    const safeBase = path
      .basename(fileName, origExt)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    const mediaBaseId = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeBase || 'media'}`;
    const finalName = `${mediaBaseId}${safeExt}`;
    let publicUrl = `/uploads/${finalName}`;
    let storedPath = finalName;

    let localFilePath: string | null = null;
    if (isCloudinaryConfigured()) {
      publicUrl = await uploadBufferToCloudinary({
        publicId: mediaBaseId,
        fileName: finalName,
        body: buffer,
        contentType: mimeType,
      });
      storedPath = publicUrl;
    } else if (isR2Configured()) {
      publicUrl = await uploadBufferToR2({
        key: `uploads/${finalName}`,
        body: buffer,
        contentType: mimeType,
      });
      storedPath = publicUrl;
    } else {
      const outPath = path.join(UPLOADS_DIR, finalName);
      await fs.promises.writeFile(outPath, buffer);
      localFilePath = outPath;
    }

    try {
      await dbRun(
        `INSERT INTO media_uploads (id, user_id, file_path, mime_type, size_bytes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        crypto.randomUUID(),
        user.id,
        storedPath,
        mimeType,
        buffer.length,
        new Date().toISOString()
      );
    } catch (dbErr) {
      if (localFilePath) {
        await fs.promises.unlink(localFilePath).catch(() => undefined);
      }
      throw dbErr;
    }

    res.status(201).json({
      publicUrl,
      fileName,
    });
  } finally {
    const cur = (pendingUploadBytesByUser.get(user.id) || 0) - buffer.length;
    if (cur <= 0) {
      pendingUploadBytesByUser.delete(user.id);
    } else {
      pendingUploadBytesByUser.set(user.id, cur);
    }
  }
});

// Public Contact Form endpoint: saves to DB + emails straight to lienhe@thiep2t.id.vn (no client Mail app needed!)
app.post('/api/v1/contact', contactSubmitLimiter, async (req, res) => {
  const body = (req.body || {}) as Record<string, unknown>;

  // Silent honeypot trap for automated spam bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(201).json({ id: crypto.randomUUID(), saved: true, emailDelivered: true });
    return;
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
  const topic =
    typeof body.topic === 'string' && body.topic.trim().length > 0
      ? body.topic.trim().slice(0, 160)
      : 'Hỗ trợ thiết kế thiệp cưới';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Vui lòng nhập họ tên hợp lệ (từ 2 đến 120 ký tự).' });
    return;
  }
  if (contact.length < 3 || contact.length > 160) {
    res.status(400).json({ error: 'Vui lòng nhập Email hoặc số Zalo liên hệ hợp lệ.' });
    return;
  }
  if (message.length < 5 || message.length > 3000) {
    res.status(400).json({ error: 'Vui lòng nhập nội dung chi tiết (từ 5 đến 3000 ký tự).' });
    return;
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const ipAddress = getClientIp(req);

  await dbRun(
    `INSERT INTO contact_messages (id, name, contact, topic, message, ip_address, email_sent, email_provider, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    name,
    contact,
    topic,
    message,
    ipAddress,
    0,
    null,
    createdAt
  );

  // Dispatch notification email asynchronously after saving to DB so HTTP does not block up to 35s
  void sendContactNotificationEmail({
    id,
    name,
    contact,
    topic,
    message,
    createdAt,
  })
    .then(async (mailResult) => {
      if (mailResult.delivered) {
        await dbRun(
          `UPDATE contact_messages SET email_sent = 1, email_provider = ? WHERE id = ?`,
          mailResult.provider,
          id
        ).catch((err) => {
          console.error('[Thiep2T Contact] Failed to update email_sent status:', err);
        });
      } else {
        console.warn('[Thiep2T Contact] Async email not delivered:', id, mailResult.error || mailResult.provider);
      }
    })
    .catch((err) => {
      console.error('[Thiep2T Contact] Async email dispatch error:', id, err);
    });

  res.status(201).json({
    id,
    saved: true,
    emailQueued: true,
    emailDelivered: false,
    createdAt,
  });
});

// Return clean 404 JSON for any unmatched /api/* route before SPA HTML catch-all
app.all('/api/{*splat}', (_req, res) => {
  res.status(404).json({ error: 'Không tìm thấy endpoint API này.' });
});

function escapeHtmlAttr(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceMetaTag(html: string, attrName: 'name' | 'property', key: string, value: string): string {
  const escaped = escapeHtmlAttr(value);
  const re = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
    'i'
  );
  const replacement = `<meta ${attrName}="${key}" content="${escaped}" />`;
  if (re.test(html)) {
    return html.replace(re, () => replacement);
  }
  return html.replace('</head>', () => `  ${replacement}\n  </head>`);
}

function buildPublicCardOgHtml(
  templateHtml: string,
  card: CardRecordPayload,
  siteOrigin: string,
  guestName?: string
): string {
  const cd = (card.customDesign || {}) as Record<string, unknown>;
  const isBirthday = cd.cardType === 'birthday';
  const hasPasscode = Boolean(getCardPasscode(card));
  const cleanGuest = card.isVip && !hasPasscode ? (guestName || '').trim().slice(0, 64) : '';

  const groomShort = card.groom?.shortName?.trim() || 'Chú Rể';
  const brideShort = card.bride?.shortName?.trim() || 'Cô Dâu';
  const firstEvent = Array.isArray(card.events) ? card.events[0] : undefined;
  const venue = (firstEvent?.venueName || firstEvent?.address || '').trim();
  const timePart = (card.weddingTimeDisplay || '').trim();
  const datePart = (card.weddingDateDisplay || '').trim();
  const when = timePart && datePart ? `${timePart} • ${datePart}` : datePart || timePart;
  const whenVenue = [when, venue ? `tại ${venue}` : ''].filter(Boolean).join(' ');

  const customTitle = typeof cd.sharePreviewTitle === 'string' ? cd.sharePreviewTitle.trim() : '';
  const customDesc =
    typeof cd.sharePreviewDescription === 'string' ? cd.sharePreviewDescription.trim() : '';

  let title: string;
  let description: string;

  if (hasPasscode) {
    title = isBirthday
      ? `🔒 Thiệp Mời Sinh Nhật Riêng Tư — ${groomShort}`
      : `🔒 Thiệp Mời Cưới Riêng Tư — ${groomShort} & ${brideShort}`;
    description =
      'Tấm thiệp này được bảo vệ bằng mã PIN riêng tư. Nhấn mở thiệp và nhập mã PIN để xem chi tiết.';
  } else if (cleanGuest) {
    if (isBirthday) {
      title = `🎂 Kính mời ${cleanGuest} mở thiệp sinh nhật ${groomShort}!`;
      description =
        customDesc ||
        `🎉 Chạm mở thiệp & nghe nhạc chúc mừng! Tiệc sinh nhật${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} đến chung vui 🎈`;
    } else {
      title = `💌 Kính mời ${cleanGuest} mở thiệp cưới ${groomShort} & ${brideShort}`;
      description =
        customDesc ||
        `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Rất mong được đón ${cleanGuest} chung vui cùng hai gia đình 💕`;
    }
  } else if (isBirthday) {
    title = customTitle || `🎂 Thiệp Mời Sinh Nhật ${groomShort} • Chạm Mở Quà Ngay!`;
    description =
      customDesc ||
      `🎉 Chạm mở thiệp & nghe nhạc chúc mừng sinh nhật! Tiệc diễn ra${whenVenue ? ` ${whenVenue}` : ''} — Xem album kỷ niệm & gửi lời chúc nhé 🎈`;
  } else {
    title = customTitle || `💌 Thiệp Mời Cưới ${groomShort} & ${brideShort} • Chạm Mở Phong Bì`;
    description =
      customDesc ||
      `✨ Chạm bóc phong bì 3D & nghe nhạc cưới! Hôn lễ${whenVenue ? ` ${whenVenue}` : ''} — Xem album ảnh, bản đồ & gửi lời chúc phúc nhé 💕`;
  }

  const rawImg = (card.heroPhotoUrl || '').trim();
  const defaultOgImg = `${siteOrigin}/images/vn-wedding/couple-studio-ivory.webp`;
  const ogImage =
    !rawImg || rawImg.startsWith('data:') || rawImg.startsWith('blob:')
      ? defaultOgImg
      : /^https?:\/\//i.test(rawImg)
        ? rawImg
        : rawImg.startsWith('/')
          ? `${siteOrigin}${rawImg}`
          : defaultOgImg;

  const canonicalPath = cleanGuest
    ? `/cuoi/${encodeURIComponent(card.slug)}?khach=${encodeURIComponent(cleanGuest)}`
    : `/cuoi/${encodeURIComponent(card.slug)}`;
  const canonicalUrl = `${siteOrigin}${canonicalPath}`;

  const siteName = card.hideBranding
    ? isBirthday
      ? 'Thiệp Mời Sinh Nhật'
      : 'Thiệp Mời Hôn Lễ'
    : isBirthday
      ? 'Thiệp Sinh Nhật Online • Thiệp 2T'
      : 'Thiệp Cưới Online • Thiệp 2T';

  let out = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtmlAttr(title)}</title>`
  );
  out = replaceMetaTag(out, 'name', 'description', description);
  out = replaceMetaTag(out, 'property', 'og:title', title);
  out = replaceMetaTag(out, 'property', 'og:description', description);
  out = replaceMetaTag(out, 'property', 'og:image', ogImage);
  out = replaceMetaTag(out, 'property', 'og:url', canonicalUrl);
  out = replaceMetaTag(out, 'property', 'og:site_name', siteName);
  out = replaceMetaTag(out, 'name', 'twitter:title', title);
  out = replaceMetaTag(out, 'name', 'twitter:description', description);
  out = replaceMetaTag(out, 'name', 'twitter:image', ogImage);
  if (hasPasscode) {
    out = replaceMetaTag(out, 'name', 'robots', 'noindex, nofollow');
  }
  out = out.replace(
    /<link\s+rel=["']canonical["'][^>]*>/i,
    () => `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  return out;
}

// Serve built frontend in production (plus SSR Open Graph meta tags for /cuoi/:slug)
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const DIST_INDEX_PATH = path.join(DIST_DIR, 'index.html');
let cachedIndexHtml: string | null = null;
function getDistIndexHtml(): string | null {
  if (cachedIndexHtml) return cachedIndexHtml;
  if (!fs.existsSync(DIST_INDEX_PATH)) return null;
  try {
    cachedIndexHtml = fs.readFileSync(DIST_INDEX_PATH, 'utf8');
    return cachedIndexHtml;
  } catch {
    return null;
  }
}

if (fs.existsSync(DIST_DIR)) {
  if (IS_PRODUCTION) {
    app.use(
      express.static(DIST_DIR, {
        maxAge: '365d',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
  }

  // Server-side Open Graph / Zalo / Facebook / Messenger preview meta injection for published invitations
  app.get('/cuoi/:slug', async (req, res) => {
    const templateHtml = getDistIndexHtml();
    if (!templateHtml) {
      res.status(404).send('Not Found');
      return;
    }
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    const slug = String(req.params.slug || '').trim();
    if (!slug) {
      res.send(templateHtml);
      return;
    }

    try {
      const cacheKey = slug.toLowerCase();
      const cached = publicCardCache.get(cacheKey);
      const card = cached && cached.isPublished ? cached : await getFullCardBySlug(slug);
      if (!card || !card.isPublished) {
        res.send(templateHtml);
        return;
      }
      const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
        .split(',')[0]
        .trim()
        .toLowerCase();
      const siteOrigin =
        rawHost && ALLOWED_PUBLIC_HOSTS.has(rawHost)
          ? `https://${rawHost}`
          : PUBLIC_SITE_ORIGIN;
      const rawGuest =
        (typeof req.query.khach === 'string' && req.query.khach) ||
        (typeof req.query.to === 'string' && req.query.to) ||
        (typeof req.query.guest === 'string' && req.query.guest) ||
        '';
      res.send(buildPublicCardOgHtml(templateHtml, card, siteOrigin, rawGuest));
    } catch {
      res.send(templateHtml);
    }
  });

  if (IS_PRODUCTION) {
    app.get('/{*splat}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(DIST_INDEX_PATH);
    });
  }
}

// Global error fallback (placed after all routes) — returns proper 400/413 for parser errors without leaking stacks
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    const httpErr = err as { status?: number; statusCode?: number; type?: string } | null;
    if (httpErr?.type === 'entity.parse.failed') {
      if (!res.headersSent) {
        res.status(400).json({ error: 'Dữ liệu JSON gửi lên không hợp lệ.' });
      }
      return;
    }
    if (httpErr?.type === 'entity.too.large') {
      if (!res.headersSent) {
        res.status(413).json({ error: 'Dung lượng dữ liệu gửi lên vượt quá giới hạn cho phép.' });
      }
      return;
    }
    console.error('[Thiep2T API Error]', err);
    if (!res.headersSent) {
      const status =
        typeof httpErr?.status === 'number' && httpErr.status >= 400 && httpErr.status < 500
          ? httpErr.status
          : 500;
      res.status(status).json({
        error:
          status === 500
            ? 'Đã xảy ra lỗi hệ thống nội bộ. Vui lòng thử lại sau.'
            : 'Yêu cầu không hợp lệ.',
      });
    }
  }
);

async function bootstrap() {
  await initDatabase();
  app.listen(PORT, HOST, () => {
    console.log(`[Thiep 2T API] (${DB_DRIVER}) running at http://${HOST}:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Thiep 2T API] Fatal startup error:', err);
  process.exit(1);
});
