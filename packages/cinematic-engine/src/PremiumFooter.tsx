'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { NavigationConfig, SectionContent, ThemeTokens } from '@cinematic/shared-types';

export interface PremiumFooterProps {
  content: SectionContent;
  navigation: NavigationConfig;
  theme: ThemeTokens;
}

export function PremiumFooter({ content, navigation, theme }: PremiumFooterProps) {
  return (
    <footer
      className="pt-20 pb-12 px-6 sm:px-10 lg:px-16 border-t"
      style={{
        backgroundColor: theme.background,
        color: theme.textPrimary,
        borderColor: theme.border,
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b" style={{ borderColor: theme.border }}>
          <div className="md:col-span-6">
            <p className="text-xs uppercase tracking-[0.22em] mb-3" style={{ color: theme.accent }}>
              {content.eyebrow ?? navigation.brandName}
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight" style={{ fontFamily: theme.fontDisplay }}>
              {content.headline}
            </h2>
            {content.subheadline && (
              <p className="mt-4 max-w-md text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
                {content.subheadline}
              </p>
            )}
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.textSecondary }}>
              Navigation
            </span>
            {navigation.links.map((link) => (
              <a
                key={link.href + link.label}
                href={link.href}
                className="inline-flex items-center gap-1.5 text-sm hover:opacity-100 opacity-80 transition-opacity"
              >
                {link.label}
                <ArrowUpRight className="w-3.5 h-3.5" style={{ color: theme.accent }} />
              </a>
            ))}
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.2em]" style={{ color: theme.textSecondary }}>
              Highlights
            </span>
            {(content.items ?? []).slice(0, 4).map((item) => (
              <div key={item.id} className="text-sm" style={{ color: theme.textSecondary }}>
                <span style={{ color: theme.textPrimary }}>{item.title}</span>
                {item.metric ? ` · ${item.metric}` : ''}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs" style={{ color: theme.textSecondary }}>
          <span>© {new Date().getFullYear()} {navigation.brandName}. Crafted with Cinematic AI Studio.</span>
          <span className="font-mono uppercase tracking-widest" style={{ color: theme.accent }}>
            All Rights Reserved
          </span>
        </div>
      </div>
    </footer>
  );
}
