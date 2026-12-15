# Architecture Overview

## 1. Safe JSON-Driven Rendering
AI never executes arbitrary code in the main application. Instead:
1. `packages/ai-core` (`generateCinematicWebsite`) analyzes the prompt, business category, target audience, reference URL, and reference image.
2. It selects one of the 15 Design Systems from `packages/design-system` and outputs a strict `WebsiteConfig` JSON object validated by `WebsiteConfigSchema` (`zod`).
3. `packages/website-renderer` maps each validated section to trusted components from `packages/cinematic-engine`.

## 2. Preserving User Edits During AI Chat Commands
When a user edits a section in `VisualEditor`, that section is flagged with `userEdited: true`. Subsequent AI commands (`applyAIChatCommand`) respect `userEdited: true` and only modify unedited sections or the explicitly selected section.

## 3. Supabase & Local Studio Mode
- `supabase/migrations/001_initial_schema.sql` provisions `profiles`, `projects`, `project_versions`, `project_assets`, and the `project-assets` storage bucket with strict `auth.uid()` RLS policies.
- When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not configured, the studio seamlessly runs in **Local Studio Mode** using browser storage so you can generate, edit, preview, and export immediately.
