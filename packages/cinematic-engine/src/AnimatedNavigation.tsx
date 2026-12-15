'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import type { NavigationConfig, ThemeTokens } from '@cinematic/shared-types';

export interface AnimatedNavigationProps {
  config: NavigationConfig;
  theme: ThemeTokens;
  contained?: boolean;
}

export function AnimatedNavigation({ config, theme, contained = false }: AnimatedNavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (contained) return;
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [contained]);

  const wrapperPosition = contained ? 'sticky top-0' : 'fixed top-0 left-0 right-0';
  const isPill = config.style === 'pill-island';
  const isEditorial = config.style === 'editorial-split';

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`${wrapperPosition} z-50 px-4 sm:px-8 transition-all duration-300 ${
        isPill ? 'pt-4' : 'pt-3'
      }`}
    >
      <nav
        className={`mx-auto flex items-center justify-between px-5 py-3 transition-all duration-300 ${
          isPill ? 'max-w-4xl rounded-full' : 'max-w-7xl'
        }`}
        style={{
          backgroundColor: scrolled || isPill ? `${theme.surface}CC` : `${theme.background}66`,
          backdropFilter: 'blur(16px)',
          border: `1px solid ${theme.border}`,
          borderRadius: isPill ? '9999px' : theme.borderRadius,
          color: theme.textPrimary,
        }}
      >
        <a href="#top" className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: theme.accent }}
          />
          <span
            className="text-base sm:text-lg font-semibold tracking-tight"
            style={{ fontFamily: theme.fontDisplay }}
          >
            {config.brandName}
          </span>
          {isEditorial && config.brandTagline && (
            <span
              className="hidden lg:inline-block text-xs uppercase tracking-[0.2em] ml-3 pl-3 border-l"
              style={{ color: theme.textSecondary, borderColor: theme.border }}
            >
              {config.brandTagline}
            </span>
          )}
        </a>

        <div className="hidden md:flex items-center gap-7">
          {config.links.map((link) => (
            <a
              key={link.href + link.label}
              href={link.href}
              className="text-xs uppercase tracking-[0.16em] transition-opacity hover:opacity-100 opacity-80"
              style={{ color: theme.textSecondary }}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <a
            href="#cta"
            className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-transform hover:scale-[1.03]"
            style={{
              backgroundColor: theme.accent,
              color: theme.background,
              borderRadius: isPill ? '9999px' : theme.borderRadius,
            }}
          >
            {config.ctaLabel}
          </a>
        </div>

        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-1.5"
          style={{ color: theme.textPrimary }}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div
          className="md:hidden mt-2 mx-auto max-w-7xl p-5 flex flex-col gap-4"
          style={{
            backgroundColor: theme.surface,
            border: `1px solid ${theme.border}`,
            borderRadius: theme.borderRadius,
          }}
        >
          {config.links.map((link) => (
            <a
              key={link.href + link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium"
              style={{ color: theme.textPrimary }}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#cta"
            onClick={() => setMobileOpen(false)}
            className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-widest"
            style={{
              backgroundColor: theme.accent,
              color: theme.background,
              borderRadius: theme.borderRadius,
            }}
          >
            {config.ctaLabel}
          </a>
        </div>
      )}
    </motion.header>
  );
}
