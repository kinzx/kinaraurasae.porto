import crypto from 'node:crypto';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));
import {
  checkLoginRateLimit,
  isSameOriginRequest,
  recordLoginFailure,
  resetLoginRateLimit,
  signSessionToken,
  verifyCredentials,
  verifyScryptHash,
  verifySessionToken,
} from '@/lib/auth';
import { INITIAL_PROJECTS } from '@/lib/projectsData';
import { LoginPageClient } from '@/components/LoginPageClient';
import { DashboardPageClient } from '@/components/DashboardPageClient';

describe('Dashboard Auth & Project CMS', () => {
  it('signs and verifies session tokens and rejects tampered or expired tokens', () => {
    const now = 1_700_000_000_000;
    const token = signSessionToken('kinar', now);

    expect(verifySessionToken(token, now + 1000)).toBe('kinar');
    expect(verifySessionToken(`${token}tampered`, now + 1000)).toBeNull();
    expect(verifySessionToken(token, now + 1000 * 60 * 60 * 24 * 8)).toBeNull();
    expect(verifyCredentials('kinar', 'kinar2026')).toBe(true);
    expect(verifyCredentials('kinar', 'wrong-pass')).toBe(false);
  });

  it('renders /login page with Username, Password, and Sign In button', () => {
    render(<LoginPageClient />);

    expect(screen.getByRole('heading', { level: 1, name: /sign in\./i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('renders /dashboard with project creation form and existing projects list', () => {
    render(<DashboardPageClient initialProjects={INITIAL_PROJECTS} username="kinar" />);

    expect(
      screen.getByRole('heading', { level: 1, name: /dashboard post project/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/judul project/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /publish ke \/projects/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    expect(screen.getByText("DON'T BLINK.")).toBeInTheDocument();
  });

  it('enforces login rate limiting, scrypt verification, and same-origin checks', () => {
    const key = '203.0.113.10';
    const now = 1_700_000_000_000;
    resetLoginRateLimit(key);

    for (let i = 0; i < 5; i += 1) {
      expect(checkLoginRateLimit(key, now).allowed).toBe(true);
      recordLoginFailure(key, now);
    }
    const blocked = checkLoginRateLimit(key, now + 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    resetLoginRateLimit(key);
    expect(checkLoginRateLimit(key, now + 2000).allowed).toBe(true);

    const salt = 'a1b2c3d4e5f6';
    const derived = crypto.scryptSync('super-secret', salt, 32).toString('hex');
    const stored = `scrypt:${salt}:${derived}`;
    expect(verifyScryptHash('super-secret', stored)).toBe(true);
    expect(verifyScryptHash('wrong-secret', stored)).toBe(false);

    const sameOriginReq = new Request('https://kinar.dev/api/auth/login', {
      method: 'POST',
      headers: { host: 'kinar.dev', origin: 'https://kinar.dev' },
    });
    const crossOriginReq = new Request('https://kinar.dev/api/auth/login', {
      method: 'POST',
      headers: { host: 'kinar.dev', origin: 'https://evil.example' },
    });
    expect(isSameOriginRequest(sameOriginReq)).toBe(true);
    expect(isSameOriginRequest(crossOriginReq)).toBe(false);
  });
});
