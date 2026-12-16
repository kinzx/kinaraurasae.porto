'use client';

import { TransitionLink } from '@/components/TransitionLink';

interface SiteMicroFooterProps {
  variant?: 'navy' | 'paper' | 'dark';
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<SiteMicroFooterProps['variant']>, string> = {
  navy: 'text-[#1E3A8A]',
  paper: 'text-[#111111]/75',
  dark: 'text-white/70',
};

export function SiteMicroFooter({ variant = 'dark', className = '' }: SiteMicroFooterProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 font-sans text-[11px] font-semibold tracking-wider uppercase ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span>&copy; 2026</span>
        <span>-</span>
        <span>KINAR AURASAE</span>
        <span>|</span>
        <TransitionLink href="/about" transitionLabel="ABOUT" className="hover:underline">
          ABOUT
        </TransitionLink>
        <span>|</span>
        <TransitionLink href="/projects" transitionLabel="PROJECT" className="hover:underline">
          PROJECTS
        </TransitionLink>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <a
          href="https://www.linkedin.com/in/kinar-aurasae-a851b62aa/"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          LINKEDIN
        </a>
        <span>|</span>
        <a
          href="https://www.instagram.com/ka.sae_/"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          INSTAGRAM
        </a>
        <span>|</span>
        <a
          href="https://github.com/kinzx"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          GITHUB
        </a>
      </div>
    </div>
  );
}
