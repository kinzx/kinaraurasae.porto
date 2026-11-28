'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MagnifyingGlass, List, X } from '@phosphor-icons/react';

const navLinks = [
  { label: 'intro', href: '#intro' },
  { label: 'about', href: '/about' },
  { label: 'profile', href: '#profile' },
  { label: 'projects', href: '#work' },
  { label: 'contact', href: '/contact' },
];

export function Navbar() {
  const pathname = usePathname() ?? '/';
  const [activeLink, setActiveLink] = useState('intro');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/about' || pathname === '/contact') return;

    const handleHashChange = () => {
      const hash = window.location.hash || '#intro';
      const link = navLinks.find((l) => l.href === hash);
      if (link) setActiveLink(link.label);
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [pathname]);

  const currentActiveLink = pathname === '/contact' ? 'contact' : activeLink;

  if (pathname === '/about') {
    return null;
  }

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('open-search-palette'));
  };

  const resolveHref = (href: string) => {
    if (href.startsWith('#') && pathname !== '/') {
      return `/${href}`;
    }
    return href;
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, label: string) => {
    setIsMobileMenuOpen(false);
    setActiveLink(label);

    if (href.startsWith('#') && pathname === '/') {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-6 right-0 left-0 z-50 flex justify-between px-4 sm:px-6"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex h-14 items-center gap-2 rounded-full border border-black/5 bg-white/95 px-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-2">
          {/* Logo mark: pill circle dengan ikon custom */}
          <Link
            href={resolveHref('#intro')}
            onClick={(e) => handleLinkClick(e, '#intro', 'intro')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E2C275] text-black"
            aria-label="Kinar Aurasae, Home"
          >
            <span className="font-serif text-xl font-black">K</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden min-w-0 items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <motion.div key={link.href} whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href={resolveHref(link.href)}
                  onClick={(e) => handleLinkClick(e, link.href, link.label)}
                  className={`relative block rounded-full px-3 py-2 font-sans text-sm font-medium transition-colors hover:text-black lg:px-4 ${
                    currentActiveLink === link.label ? 'text-black' : 'text-black/70'
                  }`}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Search stays in separate cluster at far right */}
      <div className="flex h-14 items-center gap-1 rounded-full border border-black/5 bg-white/95 px-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
        <motion.button
          onClick={openSearch}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex h-9 items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 text-black/65 transition-colors hover:bg-white hover:text-black"
          aria-label="Search portfolio (Command K)"
        >
          <MagnifyingGlass weight="bold" className="h-4 w-4" />
          <span className="hidden font-mono text-xs sm:inline">Search...</span>
          <kbd className="hidden rounded border border-black/10 bg-black/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-black/55 sm:inline">
            Ctrl K
          </kbd>
        </motion.button>

        <motion.button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          whileTap={{ scale: 0.95 }}
          className="flex h-9 w-9 items-center justify-center rounded-full text-black/60 transition-colors hover:bg-black/5 hover:text-black md:hidden"
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMobileMenuOpen ? (
            <X weight="bold" className="h-4 w-4" />
          ) : (
            <List weight="bold" className="h-4 w-4" />
          )}
        </motion.button>
      </div>

      {/* Mobile menu (di luar pill wrapper, muncul di bawahnya) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-20 right-4 left-4 mx-auto max-w-3xl overflow-hidden rounded-2xl border border-black/5 bg-white/95 p-2 shadow-xl backdrop-blur-xl md:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={resolveHref(link.href)}
                onClick={(e) => handleLinkClick(e, link.href, link.label)}
                className={`block rounded-xl px-4 py-3 font-sans text-sm font-medium transition-colors ${
                  currentActiveLink === link.label
                    ? 'bg-black/5 text-black'
                    : 'text-black/70 hover:bg-black/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
