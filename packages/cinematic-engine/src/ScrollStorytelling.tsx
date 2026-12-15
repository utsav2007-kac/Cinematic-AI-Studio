'use client';

import React from 'react';
import type { SectionContent, ThemeTokens, SectionAnimation } from '@cinematic/shared-types';
import { SplitTextAnimation, TextReveal } from './SplitTextAnimation';
import { ImageReveal } from './ImageReveal';

export interface ScrollStorytellingProps {
  content: SectionContent;
  theme: ThemeTokens;
  animation?: SectionAnimation;
}

export function ScrollStorytelling({ content, theme, animation }: ScrollStorytellingProps) {
  return (
    <section
      className="py-24 px-6 sm:px-10 lg:px-16"
      style={{ backgroundColor: theme.surface, color: theme.textPrimary }}
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          {content.eyebrow && (
            <p className="text-xs uppercase tracking-[0.22em] mb-4" style={{ color: theme.accent }}>
              {content.eyebrow}
            </p>
          )}
          <SplitTextAnimation
            as="h2"
            text={content.headline}
            animation={animation}
            className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]"
            style={{ fontFamily: theme.fontDisplay }}
          />
          {content.subheadline && (
            <TextReveal delay={0.15}>
              <p className="mt-5 text-base leading-relaxed" style={{ color: theme.textSecondary }}>
                {content.subheadline}
              </p>
            </TextReveal>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col gap-10">
          {(content.items ?? []).map((item, index) => (
            <div
              key={item.id}
              className="p-6 sm:p-8 transition-colors"
              style={{
                backgroundColor: theme.surfaceElevated,
                border: `1px solid ${theme.border}`,
                borderRadius: theme.borderRadius,
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono tracking-widest" style={{ color: theme.accent }}>
                  0{index + 1} {item.eyebrow ? `— ${item.eyebrow}` : ''}
                </span>
                {item.metric && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}>
                    {item.metric}
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-semibold mb-3" style={{ fontFamily: theme.fontDisplay }}>
                {item.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed mb-5" style={{ color: theme.textSecondary }}>
                {item.description}
              </p>
              {item.imageUrl && (
                <ImageReveal
                  src={item.imageUrl}
                  alt={item.title}
                  aspectClass="aspect-[16/9]"
                  borderRadius={theme.borderRadius}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
