import type { ProjectRecord, WebsiteConfig } from '@cinematic/shared-types';
import { getSupabaseClient } from './supabase';

const STORAGE_KEY = 'cinematic_ai_studio_projects_v1';

export function loadLocalProjects(): ProjectRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProjectRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalProjects(projects: ProjectRecord[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export async function createOrSaveProject(
  config: WebsiteConfig,
  existingId?: string,
  userId = 'local-creator'
): Promise<ProjectRecord> {
  const now = new Date().toISOString();
  const projects = loadLocalProjects();
  const existing = existingId ? projects.find((p) => p.id === existingId) : undefined;

  const record: ProjectRecord = existing
    ? {
        ...existing,
        name: config.name,
        slug: config.slug,
        styleId: config.styleId,
        prompt: config.prompt,
        config,
        updatedAt: now,
      }
    : {
        id: config.id || `proj-${Date.now()}`,
        userId,
        name: config.name,
        slug: config.slug,
        styleId: config.styleId,
        prompt: config.prompt,
        config,
        status: 'preview',
        customDomain: null,
        createdAt: now,
        updatedAt: now,
      };

  const nextList = existing
    ? projects.map((p) => (p.id === record.id ? record : p))
    : [record, ...projects];

  saveLocalProjects(nextList);

  const sb = getSupabaseClient();
  if (sb && userId !== 'local-creator') {
    await sb.from('projects').upsert({
      id: record.id,
      user_id: userId,
      name: record.name,
      slug: record.slug,
      style_id: record.styleId,
      prompt: record.prompt,
      config: record.config,
      status: record.status,
      custom_domain: record.customDomain ?? null,
      updated_at: record.updatedAt,
    });
  }

  return record;
}

export async function getProjectById(id: string): Promise<ProjectRecord | null> {
  const local = loadLocalProjects().find((p) => p.id === id);
  if (local) return local;

  const sb = getSupabaseClient();
  if (sb) {
    const { data } = await sb.from('projects').select('*').eq('id', id).maybeSingle();
    if (data) {
      return {
        id: data.id,
        userId: data.user_id,
        name: data.name,
        slug: data.slug,
        styleId: data.style_id,
        prompt: data.prompt,
        config: data.config,
        status: data.status,
        customDomain: data.custom_domain,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    }
  }

  return null;
}

export async function updateProjectDomain(id: string, customDomain: string): Promise<ProjectRecord | null> {
  const projects = loadLocalProjects();
  const target = projects.find((p) => p.id === id);
  if (!target) return null;

  const updated: ProjectRecord = {
    ...target,
    customDomain,
    status: 'export_ready',
    updatedAt: new Date().toISOString(),
  };

  saveLocalProjects(projects.map((p) => (p.id === id ? updated : p)));
  return updated;
}
