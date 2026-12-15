'use client';

import React from 'react';

export interface FullscreenVideoBackgroundProps {
  videoUrl?: string;
  posterUrl?: string;
  accentColor: string;
  backgroundColor: string;
}

export function FullscreenVideoBackground({
  videoUrl,
  posterUrl,
  accentColor,
  backgroundColor,
}: FullscreenVideoBackgroundProps) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {videoUrl ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={posterUrl}
          className="h-full w-full object-cover opacity-55 scale-105"
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      ) : posterUrl ? (
        <img
          src={posterUrl}
          alt=""
          className="h-full w-full object-cover opacity-45 scale-105 animate-[pulse_12s_ease-in-out_infinite]"
        />
      ) : null}

      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 70% 25%, ${accentColor}2A 0%, transparent 55%), linear-gradient(180deg, ${backgroundColor}40 0%, ${backgroundColor}E6 78%, ${backgroundColor} 100%)`,
        }}
      />
    </div>
  );
}
