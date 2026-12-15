'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';

export interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'magnetic';
  accentColor?: string;
  textColor?: string;
  borderRadius?: string;
  className?: string;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = 'magnetic',
  accentColor = '#D4AF37',
  textColor = '#070709',
  borderRadius = '9999px',
  className = '',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
    setPos({ x, y });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const baseStyle: React.CSSProperties =
    variant === 'secondary' || variant === 'ghost'
      ? {
          borderRadius,
          border: `1px solid ${accentColor}`,
          color: accentColor,
          backgroundColor: 'transparent',
        }
      : {
          borderRadius,
          backgroundColor: accentColor,
          color: textColor,
        };

  const inner = (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold tracking-wide transition-shadow duration-300 hover:shadow-lg cursor-pointer select-none ${className}`}
      style={baseStyle}
      onClick={onClick}
    >
      <span className="inline-flex items-center justify-center gap-2">{children as unknown as string}</span>
    </motion.div>
  );

  if (href && !onClick) {
    return (
      <a href={href} className="inline-block">
        {inner}
      </a>
    );
  }

  return inner;
}
