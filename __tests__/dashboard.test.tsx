import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));
import { signSessionToken, verifyCredentials, verifySessionToken } from '@/lib/auth';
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
});
