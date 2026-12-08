import { NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  getClientIp,
  isAuthConfigured,
  isSameOriginRequest,
  NO_STORE_HEADERS,
  recordLoginFailure,
  resetLoginRateLimit,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyCredentials,
} from '@/lib/auth';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request rejected' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Admin authentication is not configured on the server' },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const clientIp = getClientIp(request);
  const rate = checkLoginRateLimit(clientIp);
  if (!rate.allowed) {
    const minutes = Math.ceil(rate.retryAfterSeconds / 60);
    return NextResponse.json(
      { error: `Terlalu banyak percobaan login. Coba lagi dalam ${minutes} menit.` },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rate.retryAfterSeconds),
        },
      },
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { username?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON payload' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password || !verifyCredentials(username, password)) {
    recordLoginFailure(clientIp);
    return NextResponse.json(
      { error: 'Invalid username or password' },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  resetLoginRateLimit(clientIp);
  const token = signSessionToken(username);
  const response = NextResponse.json({ ok: true, username }, { headers: NO_STORE_HEADERS });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === 'production',
  });
  return response;
}
