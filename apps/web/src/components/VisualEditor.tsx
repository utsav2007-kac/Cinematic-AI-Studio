'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Save,
  Eye,
  Download,
  Rocket,
  Plus,
  Trash2,
  Send,
  Sparkles,
  Check,
} from 'lucide-react';
import { DESIGN_STYLE_LIST, getDesignStyle } from '@cinematic/design-system';
import type {
  AnimationIntensity,
  DesignStyleId,
  ProjectRecord,
  SectionType,
  WebsiteConfig,
  WebsiteSection,
} from '@cinematic/shared-types';
import { WebsiteRenderer } from '@cinematic/website-renderer';
import { createOrSaveProject, getProjectById, updateProjectDomain } from '@/lib/project-store';
import { exportWebsiteZip } from '@/lib/export-bundle';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

const ADDABLE_SECTIONS: Array<{ type: SectionType; label: string }> = [
  { type: 'scroll-storytelling', label: 'Scroll Storytelling' },
  { type: 'horizontal-showcase', label: 'Horizontal Showcase' },
  { type: 'product-3d-showcase', label: '3D Product Showcase' },
  { type: 'parallax-editorial', label: 'Parallax Editorial' },
  { type: 'bento-features', label: 'Bento Features' },
  { type: 'metrics-marquee', label: 'Metrics Band' },
  { type: 'testimonials-cinematic', label: 'Testimonials' },
  { type: 'cta-magnetic', label: 'Magnetic CTA' },
  { type: 'footer-luxury', label: 'Luxury Footer' },
];

export function VisualEditor({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [config, setConfig] = useState<WebsiteConfig | null>(null);
  const [history, setHistory] = useState<WebsiteConfig[]>([]);
  const [future, setFuture] = useState<WebsiteConfig[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [leftTab, setLeftTab] = useState<'sections' | 'theme'>('sections');
  const [aiCommand, setAiCommand] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLog, setAiLog] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [deployOpen, setDeployOpen] = useState(false);
  const [customDomain, setCustomDomain] = useState('');
  const [deployApproved, setDeployApproved] = useState(false);
  const [deployStatus, setDeployStatus] = useState<string | null>(null);

  useEffect(() => {
    getProjectById(projectId).then((rec) => {
      if (rec) {
        setProject(rec);
        setConfig(rec.config);
        setSelectedSectionId(rec.config.sections[0]?.id ?? null);
        setCustomDomain(rec.customDomain ?? '');
      }
    });
  }, [projectId]);

  const commitChange = (nextConfig: WebsiteConfig) => {
    if (config) {
      setHistory((h) => [...h.slice(-24), config]);
      setFuture([]);
    }
    setConfig({ ...nextConfig, updatedAt: new Date().toISOString() });
  };

  const handleUndo = () => {
    if (!config || history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [config, ...f]);
    setConfig(prev);
  };

  const handleRedo = () => {
    if (!config || future.length === 0) return;
    const next = future[0]!;
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, config]);
    setConfig(next);
  };

  const handleSave = async () => {
    if (!config) return;
    const saved = await createOrSaveProject(config, project?.id);
    setProject(saved);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleExportZip = async () => {
    if (!config) return;
    const blob = await exportWebsiteZip(config);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.slug || 'cinematic-site'}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAICommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config || !aiCommand.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: aiCommand.trim(),
          config,
          selectedSectionId: selectedSectionId ?? undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.config) {
        commitChange(data.config as WebsiteConfig);
        setAiLog((prev) => [`AI: ${data.summary}`, ...prev]);
        setAiCommand('');
      } else {
        setAiLog((prev) => [`Error: ${data.error || res.statusText}`, ...prev]);
      }
    } catch (err) {
      setAiLog((prev) => [`Error: ${err instanceof Error ? err.message : 'Request failed'}`, ...prev]);
    } finally {
      setAiLoading(false);
    }
  };

  if (!config) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#06070a] text-zinc-300 gap-4">
        <p className="text-sm">Loading project...</p>
        <Link href="/" className="text-xs text-amber-400 hover:underline">
          Back to Studio Dashboard
        </Link>
      </div>
    );
  }

  const selectedSection = config.sections.find((s) => s.id === selectedSectionId) ?? config.sections[0];

  const updateSelectedSection = (updater: (sec: WebsiteSection) => WebsiteSection) => {
    if (!selectedSection) return;
    const nextSections = config.sections.map((s) =>
      s.id === selectedSection.id ? { ...updater(s), userEdited: true } : s
    );
    commitChange({ ...config, sections: nextSections });
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.sections.length) return;
    const copy = [...config.sections];
    const [removed] = copy.splice(index, 1);
    if (removed) copy.splice(target, 0, removed);
    commitChange({ ...config, sections: copy });
  };

  const addSection = (type: SectionType) => {
    const style = getDesignStyle(config.styleId);
    const newSec: WebsiteSection = {
      id: `sec-${Date.now()}`,
      type,
      name: ADDABLE_SECTIONS.find((a) => a.type === type)?.label ?? type,
      visible: true,
      userEdited: true,
      animation: { ...style.defaultAnimation },
      content: {
        eyebrow: 'New Section',
        headline: `${config.name} — Crafted Section`,
        subheadline: 'Customize this headline, media, and motion in the right inspector.',
        items: [
          { id: 'i1', title: 'Highlight 01', description: 'Tailored cinematic capability.', metric: '01' },
          { id: 'i2', title: 'Highlight 02', description: 'Responsive & GPU-accelerated.', metric: '02' },
        ],
      },
    };
    commitChange({ ...config, sections: [...config.sections, newSec] });
    setSelectedSectionId(newSec.id);
  };

  const removeSection = (id: string) => {
    if (config.sections.length <= 1) return;
    const next = config.sections.filter((s) => s.id !== id);
    commitChange({ ...config, sections: next });
    if (selectedSectionId === id) setSelectedSectionId(next[0]?.id ?? null);
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="h-screen flex flex-col bg-[#06070a] text-[#f4f4f6] overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 shrink-0 border-b border-white/10 bg-[#0b0d13] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Link>
          <span className="text-sm font-semibold truncate max-w-[180px]">{config.name}</span>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-amber-400">
            {config.styleId}
          </span>
        </div>

        {/* Viewport Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#06070a] p-1">
          <button
            type="button"
            aria-label="Desktop preview"
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-amber-400 text-black' : 'text-zinc-400'}`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Tablet preview"
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-amber-400 text-black' : 'text-zinc-400'}`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Mobile preview"
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-amber-400 text-black' : 'text-zinc-400'}`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Undo"
            className="p-2 rounded-lg border border-white/10 text-zinc-300 disabled:opacity-35 hover:bg-white/5"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            aria-label="Redo"
            className="p-2 rounded-lg border border-white/10 text-zinc-300 disabled:opacity-35 hover:bg-white/5"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15 cursor-pointer"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? 'Saved' : 'Save'}
          </button>
          <Link
            href={`/preview/${project?.id ?? projectId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-amber-400/50"
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </Link>
          <button
            type="button"
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-amber-400/50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={() => setDeployOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-300 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" /> Deploy
          </button>
        </div>
      </header>

      {/* 3-Column Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Sections & Theme */}
        <aside className="w-64 shrink-0 border-r border-white/10 bg-[#0b0d13] flex flex-col overflow-hidden">
          <div className="flex border-b border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setLeftTab('sections')}
              className={`flex-1 py-2.5 font-medium ${leftTab === 'sections' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-zinc-400'}`}
            >
              Sections
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('theme')}
              className={`flex-1 py-2.5 font-medium ${leftTab === 'theme' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-zinc-400'}`}
            >
              Theme &amp; Fonts
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {leftTab === 'sections' ? (
              <>
                {config.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    onClick={() => setSelectedSectionId(sec.id)}
                    className={`rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                      selectedSection?.id === sec.id
                        ? 'border-amber-400/60 bg-amber-400/10'
                        : 'border-white/10 bg-white/[0.02] hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-medium truncate">{sec.name}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(idx, -1);
                          }}
                          className="p-0.5 text-zinc-400 hover:text-white"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(idx, 1);
                          }}
                          className="p-0.5 text-zinc-400 hover:text-white"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSection(sec.id);
                          }}
                          className="p-0.5 text-zinc-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 text-[10px] text-zinc-500 flex justify-between">
                      <span>{sec.type}</span>
                      {sec.userEdited && <span className="text-amber-400">Edited</span>}
                    </div>
                  </div>
                ))}

                <div className="pt-3 border-t border-white/10">
                  <label className="block text-[10px] uppercase tracking-wider text-zinc-400 mb-1.5">
                    Add Section
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {ADDABLE_SECTIONS.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => addSection(item.type)}
                        className="flex items-center gap-1.5 rounded border border-white/10 px-2.5 py-1.5 text-[11px] text-zinc-300 hover:border-amber-400/50 text-left"
                      >
                        <Plus className="w-3 h-3 text-amber-400" /> {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Design Style</label>
                  <select
                    value={config.styleId}
                    onChange={(e) => {
                      const nextStyle = getDesignStyle(e.target.value as DesignStyleId);
                      commitChange({ ...config, styleId: nextStyle.id, theme: { ...nextStyle.theme } });
                    }}
                    className="w-full rounded border border-white/15 bg-[#06070a] p-2 text-xs"
                  >
                    {DESIGN_STYLE_LIST.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={config.theme.accent}
                    onChange={(e) =>
                      commitChange({ ...config, theme: { ...config.theme, accent: e.target.value } })
                    }
                    className="h-9 w-full rounded bg-transparent cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Background Color</label>
                  <input
                    type="color"
                    value={config.theme.background}
                    onChange={(e) =>
                      commitChange({ ...config, theme: { ...config.theme, background: e.target.value } })
                    }
                    className="h-9 w-full rounded bg-transparent cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Display Font</label>
                  <select
                    value={config.theme.fontDisplay}
                    onChange={(e) =>
                      commitChange({ ...config, theme: { ...config.theme, fontDisplay: e.target.value } })
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] p-2 text-xs"
                  >
                    <option value='"Cormorant Garamond", Georgia, serif'>Cormorant Garamond</option>
                    <option value='"Playfair Display", Georgia, serif'>Playfair Display</option>
                    <option value='"Space Grotesk", sans-serif'>Space Grotesk</option>
                    <option value='"Syne", sans-serif'>Syne</option>
                    <option value='"Plus Jakarta Sans", sans-serif'>Plus Jakarta Sans</option>
                    <option value='"Inter", sans-serif'>Inter</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center: Live Responsive Canvas */}
        <section className="flex-1 overflow-y-auto bg-[#050608] p-4 sm:p-6 flex justify-center">
          <div
            className={`w-full ${frameWidth} transition-all duration-300 rounded-xl overflow-hidden border border-white/15 shadow-2xl h-fit`}
          >
            <WebsiteRenderer
              config={config}
              contained
              interactiveEditMode
              selectedSectionId={selectedSection?.id}
              onSelectSection={setSelectedSectionId}
            />
          </div>
        </section>

        {/* Right: Inspector + AI Chat Commands */}
        <aside className="w-80 shrink-0 border-l border-white/10 bg-[#0b0d13] flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            <div className="font-semibold text-sm flex items-center justify-between">
              <span>Section Inspector</span>
              {selectedSection && (
                <span className="text-[10px] font-mono text-amber-400">{selectedSection.type}</span>
              )}
            </div>

            {selectedSection && (
              <div className="space-y-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={selectedSection.content.eyebrow ?? ''}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        content: { ...s.content, eyebrow: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Headline</label>
                  <textarea
                    rows={2}
                    value={selectedSection.content.headline}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        content: { ...s.content, headline: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Subheadline</label>
                  <textarea
                    rows={3}
                    value={selectedSection.content.subheadline ?? ''}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        content: { ...s.content, subheadline: e.target.value },
                      }))
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Animation Intensity</label>
                  <select
                    value={selectedSection.animation.intensity}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({
                        ...s,
                        animation: { ...s.animation, intensity: e.target.value as AnimationIntensity },
                      }))
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                  >
                    <option value="subtle">Subtle</option>
                    <option value="moderate">Moderate</option>
                    <option value="cinematic">Cinematic</option>
                    <option value="hyper">Hyper</option>
                  </select>
                </div>

                {selectedSection.content.primaryCta && (
                  <div>
                    <label className="block text-zinc-400 mb-1">Primary CTA Label</label>
                    <input
                      type="text"
                      value={selectedSection.content.primaryCta.label}
                      onChange={(e) =>
                        updateSelectedSection((s) => ({
                          ...s,
                          content: {
                            ...s.content,
                            primaryCta: s.content.primaryCta
                              ? { ...s.content.primaryCta, label: e.target.value }
                              : undefined,
                          },
                        }))
                      }
                      className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-zinc-400 mb-1">Primary Image URL</label>
                  <input
                    type="url"
                    value={selectedSection.content.media?.[0]?.url ?? ''}
                    placeholder="https://images.unsplash.com/..."
                    onChange={(e) =>
                      updateSelectedSection((s) => {
                        const existing = s.content.media ?? [];
                        const first = existing[0] ?? {
                          id: 'media-0',
                          url: '',
                          alt: s.content.headline,
                          type: 'image' as const,
                        };
                        return {
                          ...s,
                          content: {
                            ...s.content,
                            media: [{ ...first, url: e.target.value }, ...existing.slice(1)],
                          },
                        };
                      })
                    }
                    className="w-full rounded border border-white/15 bg-[#06070a] px-2.5 py-2"
                  />
                </div>

                <label className="flex items-center justify-between pt-1 text-zinc-300 cursor-pointer">
                  <span>Section Visible</span>
                  <input
                    type="checkbox"
                    checked={selectedSection.visible}
                    onChange={(e) =>
                      updateSelectedSection((s) => ({ ...s, visible: e.target.checked }))
                    }
                  />
                </label>

                {(selectedSection.content.items ?? []).length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Section Cards / Items
                    </div>
                    {(selectedSection.content.items ?? []).map((item, idx) => (
                      <div key={item.id} className="rounded border border-white/10 bg-[#06070a] p-2 space-y-1.5">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            updateSelectedSection((s) => ({
                              ...s,
                              content: {
                                ...s.content,
                                items: (s.content.items ?? []).map((it, i) =>
                                  i === idx ? { ...it, title: e.target.value } : it
                                ),
                              },
                            }))
                          }
                          className="w-full rounded border border-white/10 bg-transparent px-2 py-1 text-[11px] font-medium"
                        />
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) =>
                            updateSelectedSection((s) => ({
                              ...s,
                              content: {
                                ...s.content,
                                items: (s.content.items ?? []).map((it, i) =>
                                  i === idx ? { ...it, description: e.target.value } : it
                                ),
                              },
                            }))
                          }
                          className="w-full rounded border border-white/10 bg-transparent px-2 py-1 text-[11px] text-zinc-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* AI Chat Command Dock */}
          <div className="border-t border-white/10 p-3 bg-[#090b10] space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
              <Sparkles className="w-3.5 h-3.5" /> AI Chat Commands
            </div>
            {aiLog.length > 0 && (
              <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] text-zinc-400">
                {aiLog.slice(0, 3).map((entry, i) => (
                  <p key={i} className="leading-snug">
                    {entry}
                  </p>
                ))}
              </div>
            )}
            <form onSubmit={handleAICommand} className="flex gap-1.5">
              <input
                type="text"
                value={aiCommand}
                onChange={(e) => setAiCommand(e.target.value)}
                placeholder='e.g. "Change theme to black and gold"'
                className="flex-1 rounded-lg border border-white/15 bg-[#06070a] px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading}
                aria-label="Send AI command"
                className="rounded-lg bg-amber-400 px-3 text-black hover:bg-amber-300 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Deployment & Custom Domain Modal (Approval Gated) */}
      {deployOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0d1017] p-6 space-y-4">
            <h3 className="text-lg font-semibold">Prepare Production Build &amp; Domain</h3>
            <p className="text-xs text-zinc-400">
              Configure a custom domain and prepare your production deployment bundle. Nothing is published publicly
              without your explicit approval.
            </p>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Custom Domain</label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="studio.yourdomain.com"
                className="w-full rounded-lg border border-white/15 bg-[#06070a] px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={deployApproved}
                onChange={(e) => setDeployApproved(e.target.checked)}
              />
              I approve preparing this production build configuration.
            </label>
            {deployStatus && <p className="text-xs text-emerald-400">{deployStatus}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeployOpen(false)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!deployApproved}
                onClick={async () => {
                  if (project?.id && customDomain.trim()) {
                    await updateProjectDomain(project.id, customDomain.trim());
                  }
                  setDeployStatus('Production bundle & domain config prepared! Use Export ZIP to download.');
                }}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-black disabled:opacity-40"
              >
                Approve &amp; Prepare
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
