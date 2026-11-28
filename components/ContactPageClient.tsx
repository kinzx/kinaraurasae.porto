'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import { PageLoadingOverlay } from '@/components/PageLoadingOverlay';
import { DropleftMenu } from '@/components/DropleftMenu';

export function ContactPageClient() {
  const rootRef = useRef<HTMLElement>(null);
  const heroSlotRef = useRef<HTMLSpanElement>(null);
  const bottomSlotRef = useRef<HTMLDivElement>(null);
  const travellingImgRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const heroSlot = heroSlotRef.current;
    const bottomSlot = bottomSlotRef.current;
    const travellingImg = travellingImgRef.current;
    if (
      !root ||
      !heroSlot ||
      !bottomSlot ||
      !travellingImg ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const syncInitialBounds = () => {
      const rootRect = root.getBoundingClientRect();
      const heroRect = heroSlot.getBoundingClientRect();
      gsap.set(travellingImg, {
        left: heroRect.left - rootRect.left,
        top: heroRect.top - rootRect.top,
        width: heroRect.width,
        height: heroRect.height,
        x: 0,
        y: 0,
      });
    };

    syncInitialBounds();

    const ctx = gsap.context(() => {
      gsap.from('.hero-line', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.to(travellingImg, {
        x: () => bottomSlot.getBoundingClientRect().left - heroSlot.getBoundingClientRect().left,
        y: () => bottomSlot.getBoundingClientRect().top - heroSlot.getBoundingClientRect().top,
        width: () => bottomSlot.getBoundingClientRect().width,
        height: () => bottomSlot.getBoundingClientRect().height,
        ease: 'none',
        scrollTrigger: {
          trigger: '#contact-form',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.5,
          invalidateOnRefresh: true,
          onRefresh: syncInitialBounds,
        },
      });

      gsap.from('.contact-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#contact-form',
          start: 'top 75%',
          once: true,
        },
      });
    }, root);

    window.addEventListener('resize', syncInitialBounds);
    return () => {
      window.removeEventListener('resize', syncInitialBounds);
      ctx.revert();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const subject = encodeURIComponent(`Contact from ${name.trim()}`);
    const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\n`);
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

      {/* Shared statue image that travels from Hero slot down to Contact slot on scroll */}
      <div
        ref={travellingImgRef}
        className="parallax-frame pointer-events-none absolute z-20 overflow-hidden bg-black"
        aria-hidden="true"
      >
        <Image
          src="/asset/contact/patung.png"
          alt=""
          fill
          sizes="(max-width: 1024px) 90vw, 440px"
          className="object-cover"
          priority
        />
      </div>

      {/* Top white editorial header from Contact-r */}
      <section className="bulge-container flex min-h-screen w-full flex-col justify-center bg-white px-6 pt-24 pb-12 text-[#050505] sm:px-10 md:px-14">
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
            <span
              ref={heroSlotRef}
              className="relative inline-block h-[clamp(3.25rem,5.8vw,6rem)] w-[clamp(3.5rem,6.4vw,6.75rem)] shrink-0 opacity-0"
              aria-hidden="true"
            />
          </div>

          <div className="hero-line mt-3 flex flex-wrap items-center justify-between gap-6">
            <h1 className="origin-left scale-y-[1.08] font-sans text-[clamp(3.25rem,10.5vw,8.5rem)] leading-[0.95] font-black tracking-[-0.04em] uppercase">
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

      {/* Bottom dark form + target statue slot */}
      <section
        id="contact-form"
        className="flex min-h-screen w-full items-center overflow-hidden bg-[#050505] px-6 py-20 sm:px-10 md:px-14"
      >
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="fluid-skew bulge-container lg:col-span-7">
            {/* Name & Email inputs + SEND pill button per FigCraft comment reply */}
            <form onSubmit={handleSubmit} className="contact-reveal max-w-lg space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-page-name"
                    className="mb-1.5 block font-mono text-[11px] tracking-wider text-white/70 uppercase"
                  >
                    Name <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    id="contact-page-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 font-sans text-sm text-white transition-colors outline-none placeholder:text-white/40 focus:border-white focus:bg-white/[0.08]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-page-email"
                    className="mb-1.5 block font-mono text-[11px] tracking-wider text-white/70 uppercase"
                  >
                    Email <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    id="contact-page-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-full border border-white/20 bg-white/[0.04] px-5 py-3 font-sans text-sm text-white transition-colors outline-none placeholder:text-white/40 focus:border-white focus:bg-white/[0.08]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-4 rounded-full bg-white px-7 py-3.5 font-sans text-lg font-black tracking-tight text-black uppercase transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] active:scale-95"
                >
                  <span>SEND</span>
                  <Image
                    src="/asset/contact/send-icon.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="h-5 w-5"
                  />
                </button>

                {sent && (
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Email client opened.
                  </p>
                )}
              </div>
            </form>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div
              ref={bottomSlotRef}
              className="relative aspect-[4/3] w-full max-w-[440px] overflow-hidden opacity-0"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
