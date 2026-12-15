-- Cinematic AI Studio — Initial PostgreSQL & Supabase Schema
-- Enforces strict Row Level Security (RLS) for user-owned projects, history, and assets.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  style_id text not null,
  prompt text not null,
  config jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'preview', 'export_ready', 'published')),
  custom_domain text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_projects_updated_at on public.projects(updated_at desc);

create table if not exists public.project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  version_number integer not null,
  summary text,
  config jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.project_assets (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text,
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_versions enable row level security;
alter table public.project_assets enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Projects policies
create policy "Users can view own projects"
  on public.projects for select using (auth.uid() = user_id);

create policy "Users can insert own projects"
  on public.projects for insert with check (auth.uid() = user_id);

create policy "Users can update own projects"
  on public.projects for update using (auth.uid() = user_id);

create policy "Users can delete own projects"
  on public.projects for delete using (auth.uid() = user_id);

-- Project versions policies
create policy "Users can view own project versions"
  on public.project_versions for select using (auth.uid() = user_id);

create policy "Users can insert own project versions"
  on public.project_versions for insert with check (auth.uid() = user_id);

-- Project assets policies
create policy "Users can manage own project assets"
  on public.project_assets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage bucket for uploaded brand/reference assets
insert into storage.buckets (id, name, public)
values ('project-assets', 'project-assets', false)
on conflict (id) do nothing;

create policy "Users can upload own assets"
  on storage.objects for insert
  with check (bucket_id = 'project-assets' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own assets"
  on storage.objects for select
  using (bucket_id = 'project-assets' and auth.uid()::text = (storage.foldername(name))[1]);
