'use client';

import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered } from './gsap-setup';
import type { SectionAnimation } from '@cinematic/shared-types';

export interface SplitTextAnimationProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  animation?: Partial<SectionAnimation>;
  immediate?: boolean;
}

export function SplitTextAnimation({
  text,
  className = '',
  style,
  as: Tag = 'h1',
  animation,
  immediate = false,
}: SplitTextAnimationProps) {
  const containerRef = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gsap = ensureGsapRegistered();
    const wordEls = el.querySelectorAll('[data-split-word]');
    if (!wordEls.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordEls,
        { yPercent: 110, opacity: 0, rotateX: 18 },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          duration: animation?.duration ?? 0.95,
          stagger: animation?.stagger ?? 0.06,
          ease: animation?.ease ?? 'power4.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, animation?.duration, animation?.stagger, animation?.ease, immediate]);

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className} style={style}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-top pb-[0.06em]">
            <span data-split-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

export interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  immediate?: boolean;
}

export function TextReveal({ children, className = '', style, delay = 0, immediate = false }: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay,
          ease: 'power3.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
