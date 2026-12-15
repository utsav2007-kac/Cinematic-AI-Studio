'use client';

import React from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { SectionContent, ThemeTokens, SectionAnimation } from '@cinematic/shared-types';
import { SplitTextAnimation, TextReveal } from './SplitTextAnimation';
import { MagneticButton } from './MagneticButton';
import { Hero3DScene } from './Scene3D';
import { FullscreenVideoBackground } from './FullscreenVideoBackground';

export interface CinematicHeroProps {
  mode: 'cinematic' | '3d' | 'video';
  content: SectionContent;
  theme: ThemeTokens;
  animation?: SectionAnimation;
}

export function CinematicHero({ mode, content, theme, animation }: CinematicHeroProps) {
  const heroImage = content.media?.[0]?.url;

  return (
    <section
      id="top"
      className="relative min-h-[88vh] flex items-center pt-28 pb-20 px-6 sm:px-10 lg:px-16 overflow-hidden"
      style={{ backgroundColor: theme.background, color: theme.textPrimary }}
    >
      {mode === 'video' ? (
        <FullscreenVideoBackground
          videoUrl={content.videoUrl}
          posterUrl={heroImage}
          accentColor={theme.accent}
          backgroundColor={theme.background}
        />
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 75% 30%, ${theme.accent}22 0%, transparent 52%), radial-gradient(circle at 20% 80%, ${theme.accentSecondary}16 0%, transparent 50%)`,
          }}
        />
      )}

      {mode === 'cinematic' && heroImage && (
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <img src={heroImage} alt="" className="h-full w-full object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, ${theme.background} 15%, ${theme.background}CC 55%, ${theme.background}99 100%)`,
            }}
          />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className={mode === '3d' ? 'lg:col-span-7' : 'lg:col-span-9'}>
          {content.eyebrow && (
            <TextReveal immediate>
              <div className="inline-flex items-center gap-2.5 mb-6 px-3.5 py-1.5 text-xs uppercase tracking-[0.22em]"
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: '9999px',
                  color: theme.accent,
                  backgroundColor: `${theme.surface}99`,
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                {content.eyebrow}
              </div>
            </TextReveal>
          )}

          <SplitTextAnimation
            as="h1"
            text={content.headline}
            immediate
            animation={animation}
            className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.03]"
            style={{ fontFamily: theme.fontDisplay }}
          />

          {content.subheadline && (
            <TextReveal delay={0.2} immediate>
              <p
                className="mt-6 max-w-2xl text-base sm:text-xl leading-relaxed"
                style={{ color: theme.textSecondary, fontFamily: theme.fontBody }}
              >
                {content.subheadline}
              </p>
            </TextReveal>
          )}

          <TextReveal delay={0.35} immediate>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              {content.primaryCta && (
                <MagneticButton
                  href={content.primaryCta.href}
                  variant={content.primaryCta.variant}
                  accentColor={theme.accent}
                  textColor={theme.background}
                  borderRadius={theme.borderRadius}
                >
                  {content.primaryCta.label}
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
              )}
              {content.secondaryCta && (
                <MagneticButton
                  href={content.secondaryCta.href}
                  variant="secondary"
                  accentColor={theme.accent}
                  textColor={theme.textPrimary}
                  borderRadius={theme.borderRadius}
                >
                  <Play className="w-3.5 h-3.5" />
                  {content.secondaryCta.label}
                </MagneticButton>
              )}
            </div>
          </TextReveal>
        </div>

        {mode === '3d' && (
          <div className="lg:col-span-5 h-[360px] sm:h-[460px] relative">
            <Hero3DScene
              preset={content.threeDModelPreset ?? 'torus-luxury'}
              accentColor={theme.accent}
              secondaryColor={theme.accentSecondary}
              interactive
            />
          </div>
        )}
      </div>
    </section>
  );
}
