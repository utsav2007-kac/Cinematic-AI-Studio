import { getDesignStyle } from '@cinematic/design-system';
import type { DesignStyleId, WebsiteConfig } from '@cinematic/shared-types';
import { CURATED_VISUAL_ASSETS } from './assets';

export interface TemplateSummary {
  id: string;
  name: string;
  styleId: DesignStyleId;
  category: string;
  description: string;
  previewImage: string;
  prompt: string;
}

export const TEMPLATE_CATALOG: TemplateSummary[] = [
  {
    id: 'tpl-valkyrie-motors',
    name: 'Valkyrie Hypercar Atelier',
    styleId: 'cinematic-automotive',
    category: 'Luxury Automotive',
    description: 'Carbon-tarmac showroom with widescreen motion hero, telemetry marquee, and 3D sculpture.',
    previewImage: CURATED_VISUAL_ASSETS['cinematic-automotive'][0]!,
    prompt: 'Make a cinematic for a luxury hypercar showroom named Valkyrie Motors',
  },
  {
    id: 'tpl-aurelia-horology',
    name: 'Aurelia Geneve Horology',
    styleId: 'luxury-black-gold',
    category: 'Haute Horology',
    description: 'Obsidian and brushed gold collector showcase with interactive 3D tourbillon centerpiece.',
    previewImage: CURATED_VISUAL_ASSETS['luxury-black-gold'][0]!,
    prompt: 'Make a cinematic for a bespoke Swiss luxury watch atelier named Aurelia Geneve',
  },
  {
    id: 'tpl-kuro-michelin',
    name: 'Kuro Omakase & Cellar',
    styleId: 'restaurant-premium',
    category: 'Fine Dining',
    description: 'Atmospheric candlelit tasting-menu narrative with parallax chef provenance.',
    previewImage: CURATED_VISUAL_ASSETS['restaurant-premium'][0]!,
    prompt: 'Make a cinematic for a Michelin-starred omakase restaurant named Kuro',
  },
  {
    id: 'tpl-synapse-ai',
    name: 'Synapse Neural Cloud',
    styleId: 'futuristic-dark',
    category: 'AI Infrastructure',
    description: 'Interactive 3D neural core hero with quantum telemetry and bento architecture.',
    previewImage: CURATED_VISUAL_ASSETS['futuristic-dark'][0]!,
    prompt: 'Make a cinematic for a frontier AI infrastructure startup named Synapse',
  },
  {
    id: 'tpl-maison-solstice',
    name: 'Maison Solstice Paris',
    styleId: 'fashion-editorial',
    category: 'Haute Couture',
    description: 'Avant-garde runway lookbook with asymmetric editorial parallax and split-text titles.',
    previewImage: CURATED_VISUAL_ASSETS['fashion-editorial'][0]!,
    prompt: 'Make a cinematic for an avant-garde Paris fashion house named Maison Solstice',
  },
  {
    id: 'tpl-montblanc-estates',
    name: 'Vespera Private Estates',
    styleId: 'luxury-real-estate',
    category: 'Luxury Real Estate',
    description: 'Travertine architectural showcase with panoramic residence chapters.',
    previewImage: CURATED_VISUAL_ASSETS['luxury-real-estate'][0]!,
    prompt: 'Make a cinematic for an ultra-luxury Mediterranean real estate company named Vespera Estates',
  },
];

export function buildStarterTemplate(styleId: DesignStyleId, brandName = 'Aether Studio'): WebsiteConfig {
  const style = getDesignStyle(styleId);
  const images = CURATED_VISUAL_ASSETS[styleId];
  const now = new Date().toISOString();

  return {
    id: `site-${styleId}-${Date.now()}`,
    name: brandName,
    slug: brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    prompt: `Starter template for ${style.name}`,
    businessCategory: style.name,
    brandIdentity: style.visualIdentity,
    targetAudience: 'Discerning modern clientele',
    purpose: 'Cinematic brand showcase',
    styleId,
    theme: style.theme,
    navigation: {
      brandName,
      brandTagline: style.name,
      links: [
        { label: 'Story', href: '#story' },
        { label: 'Showcase', href: '#showcase' },
        { label: 'Craft', href: '#craft' },
      ],
      ctaLabel: 'Experience',
      style: style.navigationStyle,
    },
    sections: [
      {
        id: 'sec-hero',
        type: style.defaultHeroType,
        name: 'Cinematic Hero',
        visible: true,
        userEdited: false,
        animation: style.defaultAnimation,
        content: {
          eyebrow: style.name,
          headline: `${brandName} — Crafted Beyond Ordinary`,
          subheadline: style.tagline,
          primaryCta: { label: 'Explore Collection', href: '#showcase', variant: 'magnetic' },
          secondaryCta: { label: 'Watch Film', href: '#story', variant: 'secondary' },
          threeDModelPreset: style.default3DPreset,
          media: [{ id: 'm1', url: images[0]!, alt: brandName, type: 'image' }],
        },
      },
      {
        id: 'sec-story',
        type: 'scroll-storytelling',
        name: 'Scroll Storytelling',
        visible: true,
        userEdited: false,
        animation: style.defaultAnimation,
        content: {
          eyebrow: 'Philosophy',
          headline: 'Every detail engineered for emotional resonance.',
          subheadline: 'Precision craft, spatial motion, and timeless proportion.',
          items: [
            {
              id: 'st-1',
              eyebrow: 'Chapter I',
              title: 'Architectural Form',
              description: 'Sculpted silhouettes balanced with effortless negative space.',
              metric: '01',
              imageUrl: images[1],
            },
            {
              id: 'st-2',
              eyebrow: 'Chapter II',
              title: 'Tactile Materiality',
              description: 'Curated finishes and luminous contrast tuned for every viewport.',
              metric: '02',
              imageUrl: images[2],
            },
          ],
        },
      },
      {
        id: 'sec-cta',
        type: 'cta-magnetic',
        name: 'Magnetic Call To Action',
        visible: true,
        userEdited: false,
        animation: style.defaultAnimation,
        content: {
          eyebrow: 'Private Access',
          headline: 'Begin Your Next Chapter',
          subheadline: 'Reserve a private consultation or explore the flagship release.',
          primaryCta: { label: 'Book Private Viewing', href: '#top', variant: 'magnetic' },
        },
      },
      {
        id: 'sec-footer',
        type: 'footer-luxury',
        name: 'Luxury Footer',
        visible: true,
        userEdited: false,
        animation: style.defaultAnimation,
        content: {
          eyebrow: brandName,
          headline: 'Designed for those who notice everything.',
          subheadline: 'Crafted with Cinematic AI Studio.',
          items: [
            { id: 'f1', title: 'Studio', description: 'Flagship Experience', metric: 'Global' },
            { id: 'f2', title: 'Concierge', description: 'Private Inquiries', metric: '24/7' },
          ],
        },
      },
    ],
    seo: {
      title: `${brandName} | ${style.name}`,
      description: style.tagline,
    },
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}
