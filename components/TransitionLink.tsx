'use client';

import Link, { type LinkProps } from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { usePageTransition } from '@/components/PageTransitionProvider';

type TransitionLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: ReactNode;
    transitionLabel?: string;
  };

/** Drop-in Next.js Link that triggers the cinematic curtain transition when inside PageTransitionProvider. */
export function TransitionLink({
  href,
  transitionLabel,
  onClick,
  children,
  ...rest
}: TransitionLinkProps) {
  const ctx = usePageTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      !ctx ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }

    const hrefStr = typeof href === 'string' ? href : href.pathname ?? '/';
    if (!hrefStr.startsWith('/')) return;

    e.preventDefault();
    ctx.navigate(hrefStr, transitionLabel);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
