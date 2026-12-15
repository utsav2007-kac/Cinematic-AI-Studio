'use client';

import React, { useEffect, useRef } from 'react';
import type { SectionContent, ThemeTokens } from '@cinematic/shared-types';
import { ensureGsapRegistered } from './gsap-setup';
import { SplitTextAnimation } from './SplitTextAnimation';

export interface HorizontalScrollProps {
  content: SectionContent;
  theme: ThemeTokens;
  contained?: boolean;
}

export function HorizontalScroll({ content, theme, contained = false }: HorizontalScrollProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contained || typeof window === 'undefined') return;
    if (window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const trigger = triggerRef.current;
    const track = trackRef.current;
    if (!trigger || !track) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const distance = Math.max(0, track.scrollWidth - trigger.clientWidth);
      if (distance <= 40) return;

      gsap.to(track, {
        x: -distance,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: 'top 14%',
          end: () => `+=${distance}`,
          scrub: 0.8,
          pin: true,
          anticipatePin: 1,
        },
      });
    }, trigger);

    return () => ctx.revert();
  }, [contained, (content.items ?? []).length]);

  return (
    <section
      ref={triggerRef}
      className="py-24 overflow-hidden"
      style={{ backgroundColor: theme.background, color: theme.textPrimary }}
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16 mb-12">
        {content.eyebrow && (
          <p className="text-xs uppercase tracking-[0.22em] mb-3" style={{ color: theme.accent }}>
            {content.eyebrow}
          </p>
        )}
        <SplitTextAnimation
          as="h2"
          text={content.headline}
          className="text-3xl sm:text-5xl font-semibold tracking-tight"
          style={{ fontFamily: theme.fontDisplay }}
        />
      </div>

      <div
        ref={trackRef}
        className="flex gap-6 px-6 sm:px-10 lg:px-16 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-4"
      >
        {(content.items ?? []).map((item, idx) => (
          <article
            key={item.id}
            className="snap-start shrink-0 w-[82vw] sm:w-[420px] lg:w-[460px] overflow-hidden flex flex-col"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.border}`,
              borderRadius: theme.borderRadius,
            }}
          >
            {item.imageUrl && (
              <div className="aspect-[16/10] overflow-hidden bg-black/30">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            )}
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono" style={{ color: theme.accent }}>
                  {item.eyebrow ?? `0${idx + 1}`}
                </span>
                <h3 className="mt-2 text-xl font-semibold" style={{ fontFamily: theme.fontDisplay }}>
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
                  {item.description}
                </p>
              </div>
              {item.metric && (
                <div className="mt-5 pt-4 border-t text-xs font-mono uppercase tracking-wider" style={{ borderColor: theme.border, color: theme.accentSecondary }}>
                  {item.metric}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
