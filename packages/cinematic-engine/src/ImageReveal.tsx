'use client';

import React, { useEffect, useRef } from 'react';
import { ensureGsapRegistered } from './gsap-setup';

export interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  borderRadius?: string;
}

export function ImageReveal({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[16/10]',
  borderRadius = '12px',
}: ImageRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { clipPath: 'inset(12% 0% 12% 0%)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        img,
        { scale: 1.14 },
        {
          scale: 1,
          duration: 1.4,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, wrap);

    return () => ctx.revert();
  }, [src]);

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden bg-black/20 ${aspectClass} ${className}`}
      style={{ borderRadius }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover will-change-transform"
      />
    </div>
  );
}
