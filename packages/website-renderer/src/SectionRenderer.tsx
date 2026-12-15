'use client';

import React from 'react';
import { ArrowUpRight, Quote, Sparkles } from 'lucide-react';
import type { NavigationConfig, ThemeTokens, WebsiteSection } from '@cinematic/shared-types';
import {
  CinematicHero,
  HorizontalScroll,
  ImageReveal,
  MagneticButton,
  ParallaxSection,
  PremiumFooter,
  Product3DShowcase,
  ScrollStorytelling,
  SplitTextAnimation,
  TextReveal,
} from '@cinematic/engine';

export interface SectionRendererProps {
  section: WebsiteSection;
  theme: ThemeTokens;
  navigation: NavigationConfig;
  contained?: boolean;
}

export function SectionRenderer({ section, theme, navigation, contained = false }: SectionRendererProps) {
  if (!section.visible) return null;

  const effectiveTheme: ThemeTokens = {
    ...theme,
    background: section.backgroundOverride || theme.background,
    textPrimary: section.textColorOverride || theme.textPrimary,
  };

  const { content, animation } = section;

  switch (section.type) {
    case 'hero-cinematic':
      return <CinematicHero mode="cinematic" content={content} theme={effectiveTheme} animation={animation} />;

    case 'hero-3d':
      return <CinematicHero mode="3d" content={content} theme={effectiveTheme} animation={animation} />;

    case 'hero-video':
      return <CinematicHero mode="video" content={content} theme={effectiveTheme} animation={animation} />;

    case 'scroll-storytelling':
      return <ScrollStorytelling content={content} theme={effectiveTheme} animation={animation} />;

    case 'horizontal-showcase':
      return <HorizontalScroll content={content} theme={effectiveTheme} contained={contained} />;

    case 'product-3d-showcase':
      return (
        <section
          className="py-24 px-6 sm:px-10 lg:px-16"
          style={{ backgroundColor: effectiveTheme.surface, color: effectiveTheme.textPrimary }}
        >
          <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 h-[380px] sm:h-[480px] rounded-2xl overflow-hidden border" style={{ borderColor: effectiveTheme.border, backgroundColor: effectiveTheme.background }}>
              <Product3DShowcase
                preset={content.threeDModelPreset ?? 'crystal-prism'}
                accentColor={effectiveTheme.accent}
                secondaryColor={effectiveTheme.accentSecondary}
              />
            </div>
            <div className="lg:col-span-6">
              {content.eyebrow && (
                <p className="text-xs uppercase tracking-[0.22em] mb-4" style={{ color: effectiveTheme.accent }}>
                  {content.eyebrow}
                </p>
              )}
              <SplitTextAnimation
                as="h2"
                text={content.headline}
                animation={animation}
                className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]"
                style={{ fontFamily: effectiveTheme.fontDisplay }}
              />
              {content.subheadline && (
                <TextReveal delay={0.12}>
                  <p className="mt-5 text-base leading-relaxed" style={{ color: effectiveTheme.textSecondary }}>
                    {content.subheadline}
                  </p>
                </TextReveal>
              )}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(content.items ?? []).slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 border"
                    style={{
                      borderColor: effectiveTheme.border,
                      backgroundColor: effectiveTheme.surfaceElevated,
                      borderRadius: effectiveTheme.borderRadius,
                    }}
                  >
                    <div className="text-xs font-mono" style={{ color: effectiveTheme.accent }}>
                      {item.metric ?? item.eyebrow ?? 'SPEC'}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{item.title}</div>
                    <div className="mt-1 text-xs" style={{ color: effectiveTheme.textSecondary }}>
                      {item.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      );

    case 'parallax-editorial':
      return (
        <section
          className="py-24 px-6 sm:px-10 lg:px-16 overflow-hidden"
          style={{ backgroundColor: effectiveTheme.background, color: effectiveTheme.textPrimary }}
        >
          <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              {content.eyebrow && (
                <p className="text-xs uppercase tracking-[0.22em] mb-4" style={{ color: effectiveTheme.accent }}>
                  {content.eyebrow}
                </p>
              )}
              <SplitTextAnimation
                as="h2"
                text={content.headline}
                animation={animation}
                className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]"
                style={{ fontFamily: effectiveTheme.fontDisplay }}
              />
              {content.body && (
                <TextReveal delay={0.15}>
                  <p className="mt-5 text-base leading-relaxed" style={{ color: effectiveTheme.textSecondary }}>
                    {content.body}
                  </p>
                </TextReveal>
              )}
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {((content.media ?? []).length > 0 ? (content.media ?? []).slice(0, 2) : (content.items ?? []).slice(0, 2).map((it, idx) => ({
                id: it.id,
                url: it.imageUrl ?? '',
                alt: it.title,
                caption: it.title,
                idx,
              }))).map((m, idx) => (
                <ParallaxSection key={m.id} speed={idx === 0 ? 24 : -24}>
                  {m.url ? (
                    <ImageReveal
                      src={m.url}
                      alt={m.alt}
                      aspectClass="aspect-[4/5]"
                      borderRadius={effectiveTheme.borderRadius}
                    />
                  ) : null}
                  {m.caption && (
                    <p className="mt-3 text-xs uppercase tracking-widest" style={{ color: effectiveTheme.textSecondary }}>
                      {m.caption}
                    </p>
                  )}
                </ParallaxSection>
              ))}
            </div>
          </div>
        </section>
      );

    case 'bento-features':
      return (
        <section
          className="py-24 px-6 sm:px-10 lg:px-16"
          style={{ backgroundColor: effectiveTheme.surface, color: effectiveTheme.textPrimary }}
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl mb-14">
              {content.eyebrow && (
                <p className="text-xs uppercase tracking-[0.22em] mb-3" style={{ color: effectiveTheme.accent }}>
                  {content.eyebrow}
                </p>
              )}
              <SplitTextAnimation
                as="h2"
                text={content.headline}
                animation={animation}
                className="text-3xl sm:text-5xl font-semibold tracking-tight"
                style={{ fontFamily: effectiveTheme.fontDisplay }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(content.items ?? []).map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-7 border transition-transform duration-300 hover:-translate-y-1 ${
                    idx === 0 ? 'md:col-span-2' : ''
                  }`}
                  style={{
                    backgroundColor: effectiveTheme.surfaceElevated,
                    borderColor: effectiveTheme.border,
                    borderRadius: effectiveTheme.borderRadius,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <Sparkles className="w-5 h-5" style={{ color: effectiveTheme.accent }} />
                    {item.metric && (
                      <span className="text-xs font-mono" style={{ color: effectiveTheme.accentSecondary }}>
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: effectiveTheme.fontDisplay }}>
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: effectiveTheme.textSecondary }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'metrics-marquee':
      return (
        <section
          className="py-16 px-6 sm:px-10 lg:px-16 border-y"
          style={{
            backgroundColor: effectiveTheme.background,
            color: effectiveTheme.textPrimary,
            borderColor: effectiveTheme.border,
          }}
        >
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-8">
            {(content.items ?? []).slice(0, 4).map((item) => (
              <div key={item.id} className="text-center sm:text-left">
                <div
                  className="text-3xl sm:text-5xl font-semibold tracking-tight"
                  style={{ fontFamily: effectiveTheme.fontDisplay, color: effectiveTheme.accent }}
                >
                  {item.metric ?? '99.9%'}
                </div>
                <div className="mt-2 text-sm font-medium">{item.title}</div>
                <div className="mt-1 text-xs" style={{ color: effectiveTheme.textSecondary }}>
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </section>
      );

    case 'testimonials-cinematic':
      return (
        <section
          className="py-24 px-6 sm:px-10 lg:px-16"
          style={{ backgroundColor: effectiveTheme.background, color: effectiveTheme.textPrimary }}
        >
          <div className="mx-auto max-w-7xl">
            <SplitTextAnimation
              as="h2"
              text={content.headline}
              animation={animation}
              className="text-3xl sm:text-5xl font-semibold tracking-tight mb-12"
              style={{ fontFamily: effectiveTheme.fontDisplay }}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(content.items ?? []).slice(0, 3).map((item) => (
                <blockquote
                  key={item.id}
                  className="p-7 border flex flex-col justify-between"
                  style={{
                    backgroundColor: effectiveTheme.surface,
                    borderColor: effectiveTheme.border,
                    borderRadius: effectiveTheme.borderRadius,
                  }}
                >
                  <div>
                    <Quote className="w-6 h-6 mb-4 opacity-70" style={{ color: effectiveTheme.accent }} />
                    <p className="text-sm sm:text-base leading-relaxed" style={{ color: effectiveTheme.textPrimary }}>
                      &ldquo;{item.description}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 pt-4 border-t text-xs" style={{ borderColor: effectiveTheme.border }}>
                    <div className="font-semibold">{item.title}</div>
                    {item.eyebrow && <div style={{ color: effectiveTheme.textSecondary }}>{item.eyebrow}</div>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cta-magnetic':
      return (
        <section
          id="cta"
          className="py-28 px-6 sm:px-10 lg:px-16 text-center relative overflow-hidden"
          style={{ backgroundColor: effectiveTheme.surface, color: effectiveTheme.textPrimary }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at center, ${effectiveTheme.accent}22 0%, transparent 65%)`,
            }}
          />
          <div className="relative z-10 mx-auto max-w-3xl">
            {content.eyebrow && (
              <p className="text-xs uppercase tracking-[0.24em] mb-4" style={{ color: effectiveTheme.accent }}>
                {content.eyebrow}
              </p>
            )}
            <SplitTextAnimation
              as="h2"
              text={content.headline}
              animation={animation}
              className="text-3xl sm:text-6xl font-semibold tracking-tight"
              style={{ fontFamily: effectiveTheme.fontDisplay }}
            />
            {content.subheadline && (
              <p className="mt-5 text-base sm:text-lg" style={{ color: effectiveTheme.textSecondary }}>
                {content.subheadline}
              </p>
            )}
            <div className="mt-9 flex justify-center">
              <MagneticButton
                href={content.primaryCta?.href ?? '#top'}
                accentColor={effectiveTheme.accent}
                textColor={effectiveTheme.background}
                borderRadius={effectiveTheme.borderRadius}
              >
                {content.primaryCta?.label ?? 'Start Your Experience'}
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </div>
        </section>
      );

    case 'footer-luxury':
      return <PremiumFooter content={content} navigation={navigation} theme={effectiveTheme} />;

    default:
      return null;
  }
}
