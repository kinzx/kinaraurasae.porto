'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, CheckCircle2 } from 'lucide-react';
import { PageLoadingOverlay } from '@/components/PageLoadingOverlay';
import { DropleftMenu } from '@/components/DropleftMenu';
import { BulgeContainer } from '@/components/BulgeContainer';
import { TransitionLink } from '@/components/TransitionLink';
import { scrambleElementText } from '@/lib/scrambleText';

const TOPICS = ['WEB ENGINEERING', 'SECURITY / AUDIT', 'CREATIVE DEV', 'GENERAL'] as const;

export function ContactPageClient() {
  const rootRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>('WEB ENGINEERING');
  const [brief, setBrief] = useState('');
  const [sent, setSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const root = rootRef.current;

    if (
      !root ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from('.hero-line', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from('.contact-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#contact-form',
          start: 'top 78%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('kinaraurasae@gmail.com');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = 'mailto:kinaraurasae@gmail.com';
    }
  };

  const handleBackToTop = () => {
    if (lenis) {
      lenis.scrollTo(0);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const subject = encodeURIComponent(`[${topic}] Contact from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${brief.trim()}`,
    );
    window.location.href = `mailto:kinaraurasae@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <main
      ref={rootRef}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050505] text-white"
    >
      <PageLoadingOverlay
        wordmarkSrc="/asset/contact/contact-wordmark.svg"
        wordmarkAlt="CONTACT"
        japaneseLabel="お問い合わせ"
        ariaLabel="Loading Contact page"
      />
      <DropleftMenu />

      {/* Fixed Logo-r mark */}
      <TransitionLink
        href="/"
        transitionLabel="HOME"
        aria-label="Back to home"
        className="fixed top-5 left-[5.5vw] z-40 overflow-hidden shadow-lg transition-transform hover:scale-105"
      >
        <Image
          src="/asset/about/logo-r.png"
          alt="Kinar logo"
          width={52}
          height={52}
          className="h-10 w-10 object-contain sm:h-12 sm:w-12"
          priority
        />
      </TransitionLink>

      {/* Top white editorial header from Contact-r */}
      <section className="bulge-container flex min-h-screen w-full flex-col justify-center bg-white px-6 pt-24 pb-16 text-[#050505] sm:px-10 md:px-14">
        <div className="mx-auto w-full max-w-[1320px]">
          <p className="hero-line font-sans text-[clamp(2rem,5.4vw,5rem)] leading-[1.08] font-bold tracking-tight">
            <span className="text-[#FFD700]">(</span>IF
            <sup className="text-[0.65em] font-bold text-[#FF0000]">*</sup>).{' '}
            <span className="font-black">Y</span>
            <span className="font-serif font-normal italic">OU</span>{' '}
            <span className="font-normal">/. ARE</span>
          </p>

          <div className="hero-line mt-1 flex flex-wrap items-center gap-4">
            <p className="font-sans text-[clamp(2.4rem,6vw,5.8rem)] leading-[1.05] text-black">
              <span className="mr-2 font-light">|</span>
              <span className="font-serif italic">I</span>
              <span className="font-normal">NTERES</span>
              <span className="font-black">T</span>
              <span className="font-normal">ED</span>
            </p>
            <span className="relative inline-block h-[clamp(3.25rem,5.8vw,6rem)] w-[clamp(3.5rem,6.4vw,6.75rem)] shrink-0 overflow-hidden bg-black">
              <Image
                src="/asset/contact/patung.png"
                alt="Classical angel statue"
                fill
                sizes="120px"
                className="object-cover"
                priority
              />
            </span>
          </div>

          <div className="hero-line mt-3 flex flex-wrap items-center justify-between gap-6">
            <h1
              onMouseEnter={(e) => scrambleElementText(e.currentTarget, 'CONTACT ME.')}
              className="origin-left scale-y-[1.08] cursor-default font-sans text-[clamp(3.25rem,10.5vw,8.5rem)] leading-[0.95] font-black tracking-[-0.04em] uppercase"
            >
              CONTACT ME.
            </h1>
            <a
              href="#contact-form"
              aria-label="Scroll to contact form"
              className="inline-flex shrink-0 transition-transform hover:translate-y-1.5"
            >
              <Image
                src="/asset/contact/arrow-down-red.svg"
                alt=""
                width={108}
                height={108}
                className="h-16 w-16 sm:h-24 sm:w-24"
              />
            </a>
          </div>
        </div>
      </section>

      {/* Bottom dark architectural editorial workspace (60% form / 40% statue) */}
      <section
        id="contact-form"
        className="w-full overflow-hidden bg-[#050505] px-6 pt-20 pb-12 sm:px-10 md:px-14 lg:pt-28"
      >
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left 60% (7 of 12 cols): Stark Architectural Form */}
          <div className="fluid-skew lg:col-span-7">
            <div className="contact-reveal flex items-center justify-between border-b border-white/15 pb-4">
              <span className="font-sans text-xs font-semibold tracking-wide text-white">
                Gmail <span className="text-[#EF4444]">*</span>
              </span>
              <span className="font-mono text-[11px] tracking-[0.16em] text-white/45 uppercase">
                kinaraurasae@gmail.com
              </span>
            </div>

            {/* Typographic Topic Index */}
            <div className="contact-reveal mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-white/10 pb-5">
              {TOPICS.map((item, idx) => {
                const active = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    className={`font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                      active
                        ? 'font-bold text-white underline underline-offset-8'
                        : 'text-white/45 hover:text-white/85'
                    }`}
                  >
                    <span className="mr-1.5 text-[#EF4444]">0{idx + 1}</span>
                    {item}
                  </button>
                );
              })}
            </div>

            {/* Architectural Underline Form */}
            <form onSubmit={handleSubmit} className="contact-reveal mt-10 space-y-8">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-page-name"
                    className="block font-mono text-[11px] tracking-[0.16em] text-white/55 uppercase"
                  >
                    NAME <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    id="contact-page-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full rounded-none border-0 border-b border-white/22 bg-transparent px-0 py-3 font-sans text-base text-white transition-colors outline-none placeholder:text-white/25 focus:border-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-page-email"
                    className="block font-mono text-[11px] tracking-[0.16em] text-white/55 uppercase"
                  >
                    EMAIL <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    id="contact-page-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-none border-0 border-b border-white/22 bg-transparent px-0 py-3 font-sans text-base text-white transition-colors outline-none placeholder:text-white/25 focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-page-brief"
                  className="block font-mono text-[11px] tracking-[0.16em] text-white/55 uppercase"
                >
                  PROJECT BRIEF
                </label>
                <textarea
                  id="contact-page-brief"
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Scope, timeline, or goals..."
                  className="mt-2 w-full resize-none rounded-none border-0 border-b border-white/22 bg-transparent px-0 py-3 font-sans text-base text-white transition-colors outline-none placeholder:text-white/25 focus:border-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="submit"
                  className="group inline-flex items-center gap-4 rounded-full bg-white px-7 py-3.5 font-sans text-lg font-black tracking-tight text-black uppercase transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] active:scale-95"
                >
                  <span>SEND</span>
                  <Image
                    src="/asset/contact/send-icon.svg"
                    alt=""
                    width={22}
                    height={22}
                    className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>

                {sent && (
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-white/80">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                    Email client opened.
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Right 40% (5 of 12 cols): Full 4:5 statue inside BulgeContainer */}
          <div className="contact-reveal lg:col-span-5">
            <BulgeContainer className="w-full">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-black">
                <Image
                  src="/asset/contact/patung.png"
                  alt="Classical winged angel statue"
                  fill
                  sizes="(max-width: 1024px) 92vw, 520px"
                  className="object-cover"
                />
              </div>
            </BulgeContainer>
            <div className="mt-4 flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-white/45 uppercase">
              <span>FIG. 04 &mdash; ARCHIVAL ARTIFACT</span>
              <span>YOGYAKARTA</span>
            </div>
          </div>
        </div>

        {/* Architectural Utility Footer */}
        <footer className="mx-auto mt-24 flex max-w-[1320px] flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-8 font-mono text-xs tracking-[0.14em] uppercase">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2 text-white/75 transition-colors hover:text-white"
          >
            {copiedEmail && <Check className="h-3.5 w-3.5 text-white" />}
            <span>{copiedEmail ? 'COPIED: KINARAURASAE@GMAIL.COM' : 'KINARAURASAE@GMAIL.COM'}</span>
          </button>

          <div className="flex items-center gap-6 text-white/65">
            <a
              href="https://github.com/kinzx"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-white"
            >
              <span>GITHUB</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-1 transition-colors hover:text-white"
            >
              <span>BACK TO TOP &uarr;</span>
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
