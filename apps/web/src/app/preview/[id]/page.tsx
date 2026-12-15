'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { WebsiteConfig } from '@cinematic/shared-types';
import { WebsiteRenderer } from '@cinematic/website-renderer';
import { getProjectById } from '@/lib/project-store';

export default function PreviewPage() {
  const params = useParams<{ id: string }>();
  const [config, setConfig] = useState<WebsiteConfig | null>(null);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    getProjectById(params.id).then((rec) => {
      if (rec) {
        setConfig(rec.config);
      } else {
        setNotFoundState(true);
      }
    });
  }, [params?.id]);

  if (notFoundState) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#06070a] text-zinc-300 gap-3 px-6 text-center">
        <h1 className="text-lg font-semibold text-white">Preview not found in this browser</h1>
        <p className="text-xs text-zinc-400 max-w-md">
          This project is stored locally on the creating device unless Supabase cloud sync is configured.
        </p>
        <Link href="/" className="text-xs text-amber-400 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#06070a] text-zinc-300 gap-3">
        <p className="text-sm">Loading cinematic preview...</p>
        <Link href="/" className="text-xs text-amber-400 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-2 rounded-full border border-white/15 bg-black/80 px-4 py-2 text-xs text-white backdrop-blur-xl shadow-2xl">
        <Link href={`/editor/${params.id}`} className="inline-flex items-center gap-1.5 hover:text-amber-300">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Editor
        </Link>
      </div>
      <WebsiteRenderer config={config} />
    </div>
  );
}
