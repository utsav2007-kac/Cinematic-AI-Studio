'use client';

import React from 'react';
import type { WebsiteConfig } from '@cinematic/shared-types';
import { AnimatedNavigation, CustomCursor, PageTransition, SmoothScroll } from '@cinematic/engine';
import { SectionRenderer } from './SectionRenderer';

export interface WebsiteRendererProps {
  config: WebsiteConfig;
  contained?: boolean;
  interactiveEditMode?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
}

export function WebsiteRenderer({
  config,
  contained = false,
  interactiveEditMode = false,
  selectedSectionId,
  onSelectSection,
}: WebsiteRendererProps) {
  const { theme, navigation, sections } = config;

  const content = (
    <div
      className="relative min-h-screen w-full overflow-x-clip selection:bg-amber-400/30"
      style={{
        backgroundColor: theme.background,
        color: theme.textPrimary,
        fontFamily: theme.fontBody,
      }}
    >
      <CustomCursor styleType={theme.cursorStyle} accentColor={theme.accent} contained={contained} />
      <AnimatedNavigation config={navigation} theme={theme} contained={contained} />

      <main>
        {sections.map((section) => {
          const isSelected = interactiveEditMode && selectedSectionId === section.id;
          return (
            <div
              key={section.id}
              onClick={interactiveEditMode && onSelectSection ? () => onSelectSection(section.id) : undefined}
              className={
                interactiveEditMode
                  ? `relative cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-amber-400 ring-inset' : 'hover:ring-1 hover:ring-white/30 hover:ring-inset'
                    }`
                  : undefined
              }
            >
              {interactiveEditMode && (
                <div className="absolute top-3 right-3 z-40 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white/80 backdrop-blur">
                  {section.name}
                </div>
              )}
              <SectionRenderer
                section={section}
                theme={theme}
                navigation={navigation}
                contained={contained}
              />
            </div>
          );
        })}
      </main>
    </div>
  );

  if (contained) {
    return <PageTransition transitionKey={config.id}>{content}</PageTransition>;
  }

  return (
    <SmoothScroll enabled={theme.smoothScroll}>
      <PageTransition transitionKey={config.id}>{content}</PageTransition>
    </SmoothScroll>
  );
}
