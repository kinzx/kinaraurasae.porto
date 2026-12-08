import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'kinar_admin_session';
export const NO_STORE_HEADERS = { 'Cache-Control': 'no-store, max-age=0' } as const;

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 5;

interface RateLimitEntry {
  failures: number;
  resetAt: number;
}

// ponytail: single-instance in-memory rate limit; swap to Redis if scaled horizontally.
const loginAttempts = new Map<string, RateLimitEntry>();

function isProd(): boolean {
  return process.env.NODE_ENV === 'production';
}

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (isProd()) return null;
  return 'dev-local-portfolio-secret-change-me';
}

function timingSafeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  // Expected format: scrypt:<saltHex>:<hashHex>
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex) return false;

  try {
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const derived = crypto.scryptSync(password, saltHex, expectedBuf.length);
    return derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function isAuthConfigured(): boolean {
  if (!getAuthSecret()) return false;
  if (!isProd()) return true;
  return Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.ADMIN_USERNAME || (isProd() ? '' : 'kinar');
  if (!expectedUsername || !timingSafeEqualString(username, expectedUsername)) {
    return false;
  }

  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (passwordHash) {
    return verifyScryptHash(password, passwordHash);
  }

  const expectedPassword = process.env.ADMIN_PASSWORD || (isProd() ? '' : 'kinar2026');
  if (!expectedPassword) return false;
  return timingSafeEqualString(password, expectedPassword);
}

export function signSessionToken(username: string, now = Date.now()): string {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error('AUTH_SECRET is required in production');
  }
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: now + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): string | null {
  const secret = getAuthSecret();
  if (!secret || !token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!timingSafeEqualString(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.u !== 'string' || typeof parsed.exp !== 'number') return null;
    if (parsed.exp <= now) return null;
    return parsed.u;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

export function checkLoginRateLimit(
  key: string,
  now = Date.now(),
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    if (entry) loginAttempts.delete(key);
    return { allowed: true, remaining: MAX_LOGIN_ATTEMPTS, retryAfterSeconds: 0 };
  }
  const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - entry.failures);
  const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return {
    allowed: entry.failures < MAX_LOGIN_ATTEMPTS,
    remaining,
    retryAfterSeconds,
  };
}

export function recordLoginFailure(key: string, now = Date.now()): void {
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { failures: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return;
  }
  entry.failures += 1;
}

export function resetLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export function isSameOriginRequest(request: Request): boolean {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (!origin && !referer) return true;
  if (!host) return false;

  const candidate = origin || referer!;
  try {
    return new URL(candidate).host === host;
  } catch {
    return false;
  }
}
