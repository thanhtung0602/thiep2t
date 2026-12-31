import './env.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request } from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SECRET_FILE = path.join(__dirname, '.jwt_secret');

function resolveJwtSecret(): string {
  const envSecret = process.env.JWT_SECRET?.trim();
  const isProduction = process.env.NODE_ENV === 'production';

  if (envSecret && envSecret.length >= 16) {
    if (envSecret.length < 32) {
      console.warn(
        '[Thiep 2T Security] Cảnh báo: JWT_SECRET hiện có độ dài dưới 32 ký tự. Khuyến nghị nâng cấp lên tối thiểu 32 ký tự ngẫu nhiên trên môi trường production.'
      );
    }
    return envSecret;
  }

  if (isProduction) {
    throw new Error(
      '[Thiep 2T Security] FATAL: Biến môi trường JWT_SECRET (>= 16 ký tự) là bắt buộc trên môi trường production.'
    );
  }

  if (envSecret && envSecret.length < 16) {
    console.warn(
      '[Thiep 2T Security] Cảnh báo: JWT_SECRET ngắn hơn 16 ký tự sẽ bị bỏ qua ở môi trường dev; đang dùng khóa tự sinh trong .jwt_secret.'
    );
  }

  try {
    if (fs.existsSync(SECRET_FILE)) {
      const saved = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (saved.length >= 32) return saved;
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(48).toString('hex');
  }
}

const JWT_SECRET = resolveJwtSecret();
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MAX_PASSWORD_LENGTH = 128;

export interface JwtClaims {
  sub: string;
  email: string;
  tv?: number;
  iat: number;
  exp: number;
}

function scryptAsync(password: string, salt: string, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

// Precomputed valid scrypt hash used to equalize login latency when account does not exist
const DUMMY_PASSWORD_HASH =
  '00000000000000000000000000000000:' +
  crypto.scryptSync('thiep2t-dummy-timing-equalizer', '00000000000000000000000000000000', 64).toString('hex');

export async function hashPassword(password: string): Promise<string> {
  if (typeof password !== 'string' || password.length === 0 || password.length > MAX_PASSWORD_LENGTH) {
    throw new Error('Mật khẩu không hợp lệ.');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64)).toString('hex');
  return `${salt}:${derived}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined): Promise<boolean> {
  if (typeof password !== 'string' || password.length === 0 || password.length > MAX_PASSWORD_LENGTH) {
    return false;
  }
  const targetHash = storedHash && storedHash.includes(':') ? storedHash : DUMMY_PASSWORD_HASH;
  const parts = targetHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = await scryptAsync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  const matches = crypto.timingSafeEqual(keyBuf, derivedBuf);
  return Boolean(storedHash) && matches;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signJwt(userId: string, email: string, tokenVersion = 1): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      email,
      tv: Number.isFinite(tokenVersion) && tokenVersion >= 1 ? Math.floor(tokenVersion) : 1,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    } satisfies JwtClaims)
  );
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest()
  );
  return `${header}.${payload}.${signature}`;
}

export function verifyJwt(token: string): JwtClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expected = base64UrlEncode(
      crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const claims = JSON.parse(base64UrlDecode(payload)) as JwtClaims;
    if (
      !claims.sub ||
      typeof claims.sub !== 'string' ||
      typeof claims.exp !== 'number' ||
      !Number.isFinite(claims.exp) ||
      claims.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function signCardUnlockToken(slug: string, passcodeHash: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      scope: 'card-unlock',
      slug: slug.toLowerCase(),
      ph: passcodeHash,
      exp: now + 60 * 60 * 24, // 24 hours
    })
  );
  const sig = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(`unlock.${payload}`).digest()
  );
  return `${payload}.${sig}`;
}

export function verifyCardUnlockToken(
  token: string,
  slug: string,
  passcodeHash: string,
  legacyPasscodeHash?: string
): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;
    const expected = base64UrlEncode(
      crypto.createHmac('sha256', JWT_SECRET).update(`unlock.${payload}`).digest()
    );
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return false;
    }
    const data = JSON.parse(base64UrlDecode(payload)) as {
      scope?: string;
      slug?: string;
      ph?: string;
      exp?: number;
    };
    const matchesHash =
      data.ph === passcodeHash ||
      (Boolean(legacyPasscodeHash) && data.ph === legacyPasscodeHash);
    if (
      data.scope !== 'card-unlock' ||
      data.slug !== slug.toLowerCase() ||
      !matchesHash ||
      typeof data.exp !== 'number' ||
      data.exp < Math.floor(Date.now() / 1000)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function hashCardPasscodeLegacy(passcode: string): string {
  return crypto.createHash('sha256').update(`pin:${passcode.trim()}`).digest('hex').slice(0, 24);
}

export function hashCardPasscode(passcode: string): string {
  const mac = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`pin-v2:${passcode.trim()}`)
    .digest('hex')
    .slice(0, 32);
  return `v2:${mac}`;
}

export function getAuthClaimsFromRequest(req: Request): JwtClaims | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifyJwt(token);
}

export interface GoogleIdTokenClaims {
  sub: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  avatarUrl: string | null;
}

interface GoogleJwk extends crypto.webcrypto.JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

let cachedGoogleJwks: { keys: GoogleJwk[]; expiresAt: number } = {
  keys: [],
  expiresAt: 0,
};
let lastJwksForceRefreshAt = 0;

async function fetchGoogleJwks(forceRefresh = false): Promise<GoogleJwk[]> {
  const now = Date.now();
  if (!forceRefresh && cachedGoogleJwks.keys.length > 0 && cachedGoogleJwks.expiresAt > now) {
    return cachedGoogleJwks.keys;
  }
  if (forceRefresh && cachedGoogleJwks.keys.length > 0 && now - lastJwksForceRefreshAt < 60_000) {
    return cachedGoogleJwks.keys;
  }
  if (forceRefresh) {
    lastJwksForceRefreshAt = now;
  }

  const resp = await fetch('https://www.googleapis.com/oauth2/v3/certs', {
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    throw new Error(`Không thể tải chứng chỉ công khai từ Google (${resp.status}).`);
  }

  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  const data = (await resp.json()) as { keys?: GoogleJwk[] };

  if (!Array.isArray(data.keys) || data.keys.length === 0) {
    throw new Error('Danh sách khóa công khai Google không hợp lệ.');
  }

  cachedGoogleJwks = {
    keys: data.keys,
    expiresAt: now + Math.max(60_000, ttlMs),
  };
  return data.keys;
}

export async function verifyGoogleIdToken(
  credential: string,
  expectedClientId: string
): Promise<GoogleIdTokenClaims> {
  if (!credential || typeof credential !== 'string') {
    throw new Error('Thiếu mã xác thực Google.');
  }

  const parts = credential.split('.');
  if (parts.length !== 3) {
    throw new Error('Định dạng mã xác thực Google không hợp lệ.');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    iss?: string;
    aud?: string;
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
    exp?: number;
    nbf?: number;
  };
  try {
    header = JSON.parse(base64UrlDecode(headerB64)) as { alg?: string; kid?: string };
    payload = JSON.parse(base64UrlDecode(payloadB64)) as typeof payload;
  } catch {
    throw new Error('Dữ liệu mã xác thực Google không hợp lệ.');
  }
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Thuật toán chữ ký Google không hợp lệ.');
  }

  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw new Error('Nguồn cấp token Google không hợp lệ.');
  }
  if (!expectedClientId || payload.aud !== expectedClientId) {
    throw new Error('Google Client ID trên token không khớp với cấu hình hệ thống.');
  }
  if (!payload.sub || !payload.email || !payload.email.includes('@')) {
    throw new Error('Thiếu thông tin định danh tài khoản Google.');
  }
  if (payload.email_verified !== true) {
    throw new Error('Email Google chưa được xác minh.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec - 60) {
    throw new Error('Phiên đăng nhập Google đã hết hạn. Vui lòng thử lại.');
  }
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 60) {
    throw new Error('Token Google chưa có hiệu lực.');
  }

  let keys = await fetchGoogleJwks(false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchGoogleJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Không tìm thấy khóa công khai Google phù hợp.');
  }

  let verified = false;
  try {
    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const padSig =
      sigB64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (sigB64.length % 4)) % 4);
    verified = crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${headerB64}.${payloadB64}`),
      publicKey,
      Buffer.from(padSig, 'base64')
    );
  } catch {
    throw new Error('Không thể kiểm tra chữ ký xác thực Google.');
  }

  if (!verified) {
    throw new Error('Chữ ký xác thực Google không hợp lệ.');
  }

  return {
    sub: payload.sub,
    email: payload.email.trim().toLowerCase(),
    emailVerified: true,
    fullName: (payload.name || payload.email.split('@')[0] || 'Người dùng Google').trim(),
    avatarUrl: typeof payload.picture === 'string' && /^https:\/\//i.test(payload.picture) ? payload.picture : null,
  };
}
