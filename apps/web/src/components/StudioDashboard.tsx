'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Wand2,
  LayoutGrid,
  FolderKanban,
  Clock,
  Bot,
  User,
  Settings,
  Upload,
  Globe,
  ArrowUpRight,
  Eye,
  Pencil,
  CheckCircle2,
  Loader2,
  Film,
  LogOut,
} from 'lucide-react';
import { DESIGN_STYLE_LIST } from '@cinematic/design-system';
import type { DesignStyleId, ProjectRecord, WebsiteConfig } from '@cinematic/shared-types';
import { TEMPLATE_CATALOG, buildStarterTemplate } from '@cinematic/templates';
import { createOrSaveProject, loadLocalProjects } from '@/lib/project-store';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

type DashboardTab = 'generator' | 'templates' | 'websites' | 'recent' | 'assistant' | 'profile' | 'settings';

const QUICK_PROMPTS = [
  'Make a cinematic for a luxury car showroom.',
  'Make a cinematic for a restaurant.',
  'Make a cinematic for a fashion brand.',
  'Make a cinematic for a real estate company.',
  'Make a cinematic for an AI startup.',
  'Make a cinematic for a luxury Swiss watch.',
];

export function StudioDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>('generator');
  const [prompt, setPrompt] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [referenceImage, setReferenceImage] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<DesignStyleId | 'auto'>('auto');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);

  // Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  useEffect(() => {
    setProjects(loadLocalProjects());
    const sb = getSupabaseClient();
    if (sb) {
      sb.auth.getUser().then(({ data }) => {
        setUserEmail(data.user?.email ?? null);
      });
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReferenceImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (overridePrompt?: string) => {
    const effectivePrompt = (overridePrompt ?? prompt).trim();
    if (effectivePrompt.length < 3) {
      setErrorMsg('Please enter a business, product, or "Make a cinematic for..." prompt.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: effectivePrompt,
          styleId: selectedStyle === 'auto' ? undefined : selectedStyle,
          referenceUrl: referenceUrl.trim() || undefined,
          referenceImageDataUrl: referenceImage || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');

      const config = data.config as WebsiteConfig;
      const saved = await createOrSaveProject(config);
      setProjects(loadLocalProjects());
      router.push(`/editor/${saved.id}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate website');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseTemplate = async (styleId: DesignStyleId, name: string) => {
    const config = buildStarterTemplate(styleId, name);
    const saved = await createOrSaveProject(config);
    setProjects(loadLocalProjects());
    router.push(`/editor/${saved.id}`);
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    const sb = getSupabaseClient();
    if (!sb) {
      setAuthMessage('Supabase env vars not set — running in Local Studio Mode.');
      return;
    }
    setAuthMessage(null);
    const fn = mode === 'signin' ? sb.auth.signInWithPassword : sb.auth.signUp;
    const { data, error } = await fn.call(sb.auth, { email: authEmail, password: authPassword });
    if (error) {
      setAuthMessage(error.message);
    } else {
      setUserEmail(data.user?.email ?? authEmail);
      setAuthMessage(mode === 'signup' ? 'Account created! Check email if confirmation is enabled.' : 'Signed in.');
    }
  };

  const handleSignOut = async () => {
    const sb = getSupabaseClient();
    if (sb) await sb.auth.signOut();
    setUserEmail(null);
  };

  const navItems: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'generator', label: 'AI Generator', icon: <Wand2 className="w-4 h-4" /> },
    { id: 'templates', label: 'Template Gallery', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'websites', label: 'My Websites', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'recent', label: 'Recent Projects', icon: <Clock className="w-4 h-4" /> },
    { id: 'assistant', label: 'AI Assistant', icon: <Bot className="w-4 h-4" /> },
    { id: 'profile', label: 'User Profile', icon: <User className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex bg-[#06070a] text-[#f4f4f6]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#0b0d13] hidden md:flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2.5 px-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-bold">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Cinematic AI</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-amber-400">Studio v1.0</div>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                    active
                      ? 'bg-amber-400/15 text-amber-300 font-medium border border-amber-400/30'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs">
          <div className="flex items-center justify-between text-zinc-300 font-medium">
            <span>{userEmail ? userEmail : 'Local Studio Mode'}</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <p className="mt-1 text-zinc-500">
            {projects.length} saved {projects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#06070a]/85 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Cinematic AI Studio</h1>
            <p className="text-xs text-zinc-400">
              Type &ldquo;MAKE A CINEMATIC FOR THIS&rdquo; with any business, product, or brand.
            </p>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as DashboardTab)}
              className="bg-[#12141c] border border-white/15 rounded-lg px-3 py-1.5 text-xs"
            >
              {navItems.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-6 sm:p-10">
          {activeTab === 'generator' && (
            <div className="space-y-10">
              {/* Hero Prompt Card */}
              <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#121520] to-[#0b0d13] p-6 sm:p-8 shadow-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-300 mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Design Brain · 15 Cinematic Design Systems
                </div>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">
                  What cinematic website shall we direct today?
                </h2>
                <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
                  Enter any business name, product, brand, or idea. Our AI Design Brain selects the optimal design
                  system, typography, GSAP ScrollTrigger choreography, and interactive 3D scenes.
                </p>

                <div className="mt-6">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                    placeholder="e.g. Make a cinematic for a luxury car showroom named Valkyrie Motors..."
                    className="w-full rounded-xl border border-white/15 bg-[#07090e] p-4 text-sm sm:text-base text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Quick Command Pills */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => setPrompt(qp)}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 hover:border-amber-400/50 hover:text-amber-200 transition-colors"
                    >
                      {qp}
                    </button>
                  ))}
                </div>

                {/* Reference URL, Image Upload, Design Style */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Reference Website URL (Optional)
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="url"
                        value={referenceUrl}
                        onChange={(e) => setReferenceUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full rounded-lg border border-white/15 bg-[#07090e] pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Reference Image (Optional)
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#07090e] px-3 py-2.5 text-xs text-zinc-400 cursor-pointer hover:border-amber-400/50">
                      <Upload className="w-4 h-4 text-amber-400" />
                      <span className="truncate">
                        {referenceImage ? 'Image attached ✓' : 'Upload brand/hero image'}
                      </span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
                      Design Style
                    </label>
                    <select
                      value={selectedStyle}
                      onChange={(e) => setSelectedStyle(e.target.value as DesignStyleId | 'auto')}
                      className="w-full rounded-lg border border-white/15 bg-[#07090e] px-3 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="auto">Auto-Select via AI Design Brain</option>
                      {DESIGN_STYLE_LIST.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {errorMsg && (
                  <p className="mt-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-zinc-500">
                    Generates a separate, editable project with GSAP, Lenis &amp; Three.js.
                  </span>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => handleGenerate()}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-300 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Directing Cinematic Website...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4" />
                        Generate Website
                      </>
                    )}
                  </button>
                </div>
              </section>

              {/* 15 Design Systems Showcase */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">15 Professional Design Systems</h3>
                  <span className="text-xs text-zinc-400">Distinct layouts, typography &amp; motion</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {DESIGN_STYLE_LIST.map((style) => (
                    <div
                      key={style.id}
                      className="rounded-xl border border-white/10 bg-[#0d1017] p-4 flex flex-col justify-between hover:border-amber-400/40 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{style.name}</span>
                          <div className="flex items-center gap-1">
                            <span
                              className="h-3 w-3 rounded-full border border-white/20"
                              style={{ backgroundColor: style.theme.background }}
                            />
                            <span
                              className="h-3 w-3 rounded-full border border-white/20"
                              style={{ backgroundColor: style.theme.accent }}
                            />
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{style.tagline}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                          {style.defaultHeroType} · {style.theme.cursorStyle}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUseTemplate(style.id, `${style.name} Studio`)}
                          className="text-xs text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          Launch <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold">Curated Template Gallery</h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Start from an agency-crafted cinematic blueprint or customize with AI.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TEMPLATE_CATALOG.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="rounded-2xl border border-white/10 bg-[#0d1017] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-black/40 overflow-hidden">
                      <img src={tpl.previewImage} alt={tpl.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
                          {tpl.category}
                        </span>
                        <h3 className="mt-1 text-base font-semibold">{tpl.name}</h3>
                        <p className="mt-1.5 text-xs text-zinc-400">{tpl.description}</p>
                      </div>
                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleGenerate(tpl.prompt)}
                          className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-300 cursor-pointer"
                        >
                          Generate from Template
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeTab === 'websites' || activeTab === 'recent') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">
                    {activeTab === 'websites' ? 'My Websites' : 'Recent Projects'}
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Every generated site is preserved as its own independent project.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-black cursor-pointer"
                >
                  + New Website
                </button>
              </div>

              {projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
                  <p className="text-sm text-zinc-400">No projects yet. Generate your first cinematic website!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-2xl border border-white/10 bg-[#0d1017] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
                            {proj.styleId}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {new Date(proj.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-semibold">{proj.name}</h3>
                        <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{proj.prompt}</p>
                      </div>
                      <div className="mt-5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => router.push(`/editor/${proj.id}`)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium hover:bg-white/15 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Visual Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push(`/preview/${proj.id}`)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium hover:border-amber-400/50 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'assistant' && (
            <div className="rounded-2xl border border-white/10 bg-[#0d1017] p-8 space-y-4">
              <h2 className="text-2xl font-semibold">AI Creative Director Assistant</h2>
              <p className="text-sm text-zinc-400">
                Open any project in the Visual Editor to issue live AI commands like &ldquo;Make the hero more
                cinematic&rdquo;, &ldquo;Add a 3D product animation&rdquo;, or &ldquo;Change the theme to black and
                gold&rdquo;. Or launch a new site directly below:
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => handleGenerate(qp)}
                    className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-md rounded-2xl border border-white/10 bg-[#0d1017] p-6 space-y-4">
              <h2 className="text-xl font-semibold">Account &amp; Supabase Sync</h2>
              <p className="text-xs text-zinc-400">
                {isSupabaseConfigured()
                  ? 'Supabase is connected. Sign in to sync your projects to PostgreSQL.'
                  : 'Supabase environment variables are not configured yet. Projects are saved locally in your browser.'}
              </p>

              {userEmail ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Signed in as {userEmail}
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs hover:bg-white/5"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full rounded-lg border border-white/15 bg-[#07090e] px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full rounded-lg border border-white/15 bg-[#07090e] px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAuth('signin')}
                      className="flex-1 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-black"
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAuth('signup')}
                      className="flex-1 rounded-lg border border-white/15 px-3 py-2 text-xs"
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
              )}

              {authMessage && <p className="text-xs text-amber-300">{authMessage}</p>}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="rounded-2xl border border-white/10 bg-[#0d1017] p-6 space-y-4">
              <h2 className="text-xl font-semibold">Studio Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-white/10 p-4">
                  <div className="font-medium text-white">AI Design Brain Engine</div>
                  <div className="mt-1 text-zinc-400">
                    Validated JSON Schema Mode (Zero arbitrary AI code execution)
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 p-4">
                  <div className="font-medium text-white">Database &amp; Storage</div>
                  <div className="mt-1 text-zinc-400">
                    {isSupabaseConfigured() ? 'Connected to Supabase PostgreSQL' : 'Local Storage Mode (Ready for Supabase)'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
