# Cinematic AI Studio

An AI-powered **Cinematic Website Generator** built with Next.js, React, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Three.js / React Three Fiber / Drei, Lenis, Motion, Supabase, Playwright, and an Expo React Native Android companion app.

## Project Structure

```text
Cinematic-AI-Studio/
├── apps/
│   ├── web/                  # Next.js SaaS Dashboard, Visual Editor, Preview & ZIP Export
│   └── mobile/               # Expo React Native Android companion app
├── packages/
│   ├── shared-types/         # Zod-validated WebsiteConfig, Sections & AI Command schemas
│   ├── design-system/        # 15 distinct professional Design Systems
│   ├── cinematic-engine/     # Reusable GSAP, ScrollTrigger, Three.js/R3F, Lenis & Motion components
│   ├── website-renderer/     # Trusted JSON-to-React cinematic website renderer
│   ├── ai-core/              # AI Design Brain & AI Chat Command engine
│   └── templates/            # Curated starter templates & visual asset mappings
├── supabase/                 # PostgreSQL migrations & Row Level Security (RLS) policies
├── tests/                    # Playwright E2E tests
└── documentation/            # Architecture & usage documentation
```

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` and type any command such as:
- `Make a cinematic for a luxury car showroom.`
- `Make a cinematic for a restaurant.`
- `Make a cinematic for an AI startup.`

## Verification

```bash
pnpm -r typecheck
pnpm --filter @cinematic/web build
pnpm test:e2e
```
