import { z } from 'zod';

export const DESIGN_STYLE_IDS = [
  'luxury-black-gold',
  'apple-minimal',
  'futuristic-dark',
  'cinematic-automotive',
  'luxury-real-estate',
  'fashion-editorial',
  'restaurant-premium',
  'technology-saas',
  'creative-portfolio',
  'ecommerce-luxury',
  'gaming-entertainment',
  'travel-tourism',
  'architecture-studio',
  'fitness-sports',
  'premium-corporate',
] as const;

export const DesignStyleIdSchema = z.enum(DESIGN_STYLE_IDS);
export type DesignStyleId = z.infer<typeof DesignStyleIdSchema>;

export const SECTION_TYPES = [
  'hero-cinematic',
  'hero-3d',
  'hero-video',
  'scroll-storytelling',
  'horizontal-showcase',
  'product-3d-showcase',
  'parallax-editorial',
  'bento-features',
  'metrics-marquee',
  'testimonials-cinematic',
  'cta-magnetic',
  'footer-luxury',
] as const;

export const SectionTypeSchema = z.enum(SECTION_TYPES);
export type SectionType = z.infer<typeof SectionTypeSchema>;

export const AnimationIntensitySchema = z.enum(['subtle', 'moderate', 'cinematic', 'hyper']);
export type AnimationIntensity = z.infer<typeof AnimationIntensitySchema>;

export const AnimationEaseSchema = z.enum([
  'power3.out',
  'power4.out',
  'expo.out',
  'circ.out',
  'back.out(1.7)',
]);
export type AnimationEase = z.infer<typeof AnimationEaseSchema>;

export const SectionAnimationSchema = z.object({
  intensity: AnimationIntensitySchema.default('cinematic'),
  revealType: z.enum(['split-text', 'fade-up', 'clip-reveal', 'parallax-zoom', '3d-tilt']).default('split-text'),
  duration: z.number().min(0.2).max(3).default(0.95),
  stagger: z.number().min(0).max(0.5).default(0.08),
  ease: AnimationEaseSchema.default('power4.out'),
  scrollTrigger: z.boolean().default(true),
});
export type SectionAnimation = z.infer<typeof SectionAnimationSchema>;

export const ThemeTokensSchema = z.object({
  background: z.string(),
  surface: z.string(),
  surfaceElevated: z.string(),
  textPrimary: z.string(),
  textSecondary: z.string(),
  accent: z.string(),
  accentSecondary: z.string(),
  border: z.string(),
  fontDisplay: z.string(),
  fontBody: z.string(),
  fontMono: z.string().default('JetBrains Mono, monospace'),
  borderRadius: z.string(),
  cursorStyle: z.enum(['ring', 'dot-trail', 'spotlight', 'crosshair', 'minimal']),
  smoothScroll: z.boolean().default(true),
  grainOverlay: z.boolean().default(true),
});
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;

export const ActionButtonSchema = z.object({
  label: z.string().min(1),
  href: z.string().default('#contact'),
  variant: z.enum(['primary', 'secondary', 'ghost', 'magnetic']).default('magnetic'),
});
export type ActionButton = z.infer<typeof ActionButtonSchema>;

export const MediaItemSchema = z.object({
  id: z.string(),
  url: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  type: z.enum(['image', 'video', '3d']).default('image'),
});
export type MediaItem = z.infer<typeof MediaItemSchema>;

export const FeatureItemSchema = z.object({
  id: z.string(),
  eyebrow: z.string().optional(),
  title: z.string(),
  description: z.string(),
  metric: z.string().optional(),
  imageUrl: z.string().optional(),
  icon: z.string().optional(),
});
export type FeatureItem = z.infer<typeof FeatureItemSchema>;

export const SectionContentSchema = z.object({
  eyebrow: z.string().optional(),
  headline: z.string(),
  subheadline: z.string().optional(),
  body: z.string().optional(),
  primaryCta: ActionButtonSchema.optional(),
  secondaryCta: ActionButtonSchema.optional(),
  media: z.array(MediaItemSchema).default([]),
  items: z.array(FeatureItemSchema).default([]),
  videoUrl: z.string().optional(),
  threeDModelPreset: z
    .enum(['torus-luxury', 'cyber-sphere', 'crystal-prism', 'automotive-sculpture', 'architectural-monolith', 'neural-core'])
    .optional(),
  layoutVariant: z.string().default('default'),
  badgeText: z.string().optional(),
});
export type SectionContent = z.infer<typeof SectionContentSchema>;

export const WebsiteSectionSchema = z.object({
  id: z.string(),
  type: SectionTypeSchema,
  name: z.string(),
  visible: z.boolean().default(true),
  userEdited: z.boolean().default(false),
  backgroundOverride: z.string().optional(),
  textColorOverride: z.string().optional(),
  animation: SectionAnimationSchema,
  content: SectionContentSchema,
});
export type WebsiteSection = z.infer<typeof WebsiteSectionSchema>;

export const NavigationConfigSchema = z.object({
  brandName: z.string(),
  brandTagline: z.string().optional(),
  links: z.array(
    z.object({
      label: z.string(),
      href: z.string(),
    })
  ),
  ctaLabel: z.string().default('Book Consultation'),
  style: z.enum(['floating-glass', 'minimal-top', 'editorial-split', 'pill-island']).default('floating-glass'),
});
export type NavigationConfig = z.infer<typeof NavigationConfigSchema>;

export const WebsiteConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  prompt: z.string(),
  businessCategory: z.string(),
  brandIdentity: z.string(),
  targetAudience: z.string(),
  purpose: z.string().default('Brand showcase & conversion'),
  styleId: DesignStyleIdSchema,
  theme: ThemeTokensSchema,
  navigation: NavigationConfigSchema,
  sections: z.array(WebsiteSectionSchema).min(1),
  seo: z.object({
    title: z.string(),
    description: z.string(),
  }),
  version: z.number().int().positive().default(1),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WebsiteConfig = z.infer<typeof WebsiteConfigSchema>;

export const GenerationInputSchema = z.object({
  prompt: z.string().min(3),
  styleId: DesignStyleIdSchema.optional(),
  referenceUrl: z.string().optional(),
  referenceImageDataUrl: z.string().optional(),
  targetAudience: z.string().optional(),
  purpose: z.string().optional(),
});
export type GenerationInput = z.infer<typeof GenerationInputSchema>;

export const AICommandRequestSchema = z.object({
  command: z.string().min(2),
  config: WebsiteConfigSchema,
  selectedSectionId: z.string().optional(),
});
export type AICommandRequest = z.infer<typeof AICommandRequestSchema>;

export const AICommandResponseSchema = z.object({
  summary: z.string(),
  appliedChanges: z.array(z.string()),
  config: WebsiteConfigSchema,
});
export type AICommandResponse = z.infer<typeof AICommandResponseSchema>;

export interface ProjectRecord {
  id: string;
  userId: string;
  name: string;
  slug: string;
  styleId: DesignStyleId;
  prompt: string;
  config: WebsiteConfig;
  status: 'draft' | 'preview' | 'export_ready' | 'published';
  customDomain?: string | null;
  createdAt: string;
  updatedAt: string;
}
