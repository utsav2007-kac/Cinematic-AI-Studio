'use client';

import React, { useEffect, useRef } from 'react';
import type { ThemeTokens } from '@cinematic/shared-types';

export interface CustomCursorProps {
  styleType: ThemeTokens['cursorStyle'];
  accentColor: string;
  contained?: boolean;
}

export function CustomCursor({ styleType, accentColor, contained = false }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contained || styleType === 'minimal' || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const el = cursorRef.current;
    if (!el) return;

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      el.style.opacity = '1';
    };

    const onLeave = () => {
      el.style.opacity = '0';
    };

    const render = () => {
      currentX += (mouseX - currentX) * 0.18;
      currentY += (mouseY - currentY) * 0.18;
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [styleType, contained]);

  if (contained || styleType === 'minimal') return null;

  const sizeClass =
    styleType === 'spotlight'
      ? 'w-56 h-56 blur-3xl opacity-20'
      : styleType === 'ring'
      ? 'w-9 h-9 border border-current rounded-full'
      : styleType === 'crosshair'
      ? 'w-7 h-7 border border-current rotate-45'
      : 'w-3.5 h-3.5 rounded-full';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[90] opacity-0 transition-opacity duration-300 mix-blend-difference ${sizeClass}`}
      style={{
        color: accentColor,
        backgroundColor: styleType === 'spotlight' || styleType === 'dot-trail' ? accentColor : 'transparent',
      }}
    />
  );
}
