'use client';

import React from 'react';
import { motion } from 'motion/react';

export interface PageTransitionProps {
  children: React.ReactNode;
  transitionKey?: string;
}

export function PageTransition({ children, transitionKey }: PageTransitionProps) {
  return (
    <motion.div
      key={transitionKey}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div>{children as unknown as string}</div>
    </motion.div>
  );
}
