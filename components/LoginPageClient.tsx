'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { TransitionLink } from '@/components/TransitionLink';
import { DropleftMenu } from '@/components/DropleftMenu';
import { SiteMicroFooter } from '@/components/SiteMicroFooter';

export function LoginPageClient() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Login gagal. Periksa username atau password.');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Terjadi kesalahan jaringan saat login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      className="relative flex min-h-screen w-full flex-col justify-between bg-[#0A0A0A] px-6 py-8 text-white sm:px-12"
    >
      <DropleftMenu />

      <header className="flex items-center justify-between">
        <TransitionLink
          href="/"
          transitionLabel="HOME"
          aria-label="Back to home"
          className="inline-flex items-center transition-transform hover:scale-105"
        >
          <Image
            src="/asset/about/logo-r.png"
            alt="Kinar logo"
            width={44}
            height={44}
            className="h-10 w-10 object-contain"
            priority
          />
        </TransitionLink>

        <span className="text-[11px] font-bold tracking-[0.18em] text-white/45 uppercase">
          ADMIN ACCESS {'//'} DASHBOARD
        </span>
      </header>

      <section className="mx-auto my-auto w-full max-w-md border border-white/15 bg-[#111111] p-8 sm:p-10">
        <div className="mb-8 border-b border-white/15 pb-5">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#D9381E] uppercase">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PORTFOLIO STUDIO</span>
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white uppercase">
            SIGN IN.
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Masuk untuk mengelola post project di halaman /projects.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="login-username"
              className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
            >
              USERNAME
            </label>
            <input
              id="login-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="kinar"
              className="mt-2 w-full rounded-none border-0 border-b border-white/25 bg-transparent px-0 py-2.5 text-base text-white transition-colors outline-none placeholder:text-white/25 focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase"
            >
              PASSWORD
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full rounded-none border-0 border-b border-white/25 bg-transparent px-0 py-2.5 text-base text-white transition-colors outline-none placeholder:text-white/25 focus:border-white"
            />
          </div>

          {error && (
            <p role="alert" className="border-l-2 border-[#D9381E] pl-3 text-xs text-[#D9381E]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-white px-6 py-3.5 text-xs font-bold tracking-[0.16em] text-black uppercase transition-colors hover:bg-[#D9381E] hover:text-white disabled:opacity-50"
          >
            <span>{loading ? 'SIGNING IN...' : 'SIGN IN'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      <footer className="border-t border-white/10 pt-5 pr-24 sm:pr-28">
        <SiteMicroFooter variant="dark" />
      </footer>
    </main>
  );
}
