import { DESIGN_STYLE_LIST, getDesignStyle } from '@cinematic/design-system';
import {
  WebsiteConfigSchema,
  type DesignStyleId,
  type GenerationInput,
  type SectionType,
  type WebsiteConfig,
  type WebsiteSection,
} from '@cinematic/shared-types';
import { CURATED_VISUAL_ASSETS } from '@cinematic/templates';

interface DomainCopyProfile {
  category: string;
  brandName: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  audience: string;
  ctaPrimary: string;
  ctaSecondary: string;
  storyHeadline: string;
  storyItems: Array<{ title: string; description: string; metric: string }>;
  showcaseHeadline: string;
  showcaseItems: Array<{ title: string; description: string; metric: string }>;
  metrics: Array<{ metric: string; title: string; description: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
}

export function extractSubjectFromPrompt(prompt: string): string {
  const cleaned = prompt
    .replace(/make\s+a\s+cinematic\s+(website\s+)?for\s+(this\s*:?\s*)?/i, '')
    .replace(/create\s+a\s+(cinematic\s+)?website\s+for\s+/i, '')
    .trim();
  return cleaned.length > 0 ? cleaned : 'Signature Atelier';
}

export function inferDesignStyle(prompt: string, explicitStyle?: DesignStyleId): DesignStyleId {
  if (explicitStyle) return explicitStyle;
  const lower = prompt.toLowerCase();

  let bestStyle: DesignStyleId = 'luxury-black-gold';
  let bestScore = 0;

  for (const style of DESIGN_STYLE_LIST) {
    let score = 0;
    for (const kw of style.categoryKeywords) {
      if (lower.includes(kw)) score += 2;
    }
    if (lower.includes(style.name.toLowerCase())) score += 4;
    if (score > bestScore) {
      bestScore = score;
      bestStyle = style.id;
    }
  }

  return bestStyle;
}

function deriveBrandName(subject: string): string {
  const namedMatch = subject.match(/(?:named|called|for)\s+([A-Z][A-Za-z0-9&\s]{2,28})/);
  if (namedMatch?.[1]) return namedMatch[1].trim();

  const words = subject
    .replace(/^(a|an|the)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));

  return words.join(' ') || 'Obsidian Atelier';
}

function buildDomainCopy(subject: string, styleId: DesignStyleId, input: GenerationInput): DomainCopyProfile {
  const brandName = deriveBrandName(subject);
  const style = getDesignStyle(styleId);
  const audience = input.targetAudience?.trim() || 'Discerning clients & modern collectors';

  const domainMap: Partial<Record<DesignStyleId, Partial<DomainCopyProfile>>> = {
    'cinematic-automotive': {
      category: 'Luxury Automotive Showroom',
      eyebrow: 'Bespoke Hypercar & GT Atelier',
      headline: `${brandName}: Sculpted by Aerodynamics`,
      subheadline: `Experience hand-built carbon engineering, bespoke telemetry, and private gallery commissioning.`,
      ctaPrimary: 'Reserve Private Viewing',
      ctaSecondary: 'Explore Fleet',
      storyHeadline: 'Every curve calibrated in the wind tunnel.',
      metrics: [
        { metric: '2.1s', title: '0–100 km/h', description: 'Instantaneous twin-motor torque vectoring' },
        { metric: '1,180 HP', title: 'Peak Output', description: 'Track-calibrated powertrain architecture' },
        { metric: '980 kg', title: 'Dry Weight', description: 'Autoclave monocoque carbon chassis' },
        { metric: '1 of 18', title: 'Atelier Allocation', description: 'Numbered collector commissions' },
      ],
    },
    'restaurant-premium': {
      category: 'Fine Dining & Culinary',
      eyebrow: 'Seasonal Tasting & Cellar',
      headline: `${brandName} — Fire, Craft & Memory`,
      subheadline: `An intimate multi-course culinary journey celebrating micro-seasonal harvests and rare vintages.`,
      ctaPrimary: 'Reserve a Table',
      ctaSecondary: 'View Tasting Menu',
      storyHeadline: 'Rooted in provenance, plated with quiet theatre.',
      metrics: [
        { metric: '14 Courses', title: 'Chef Tasting', description: 'Curated nightly from local artisans' },
        { metric: '420+', title: 'Cellar Labels', description: 'Biodynamic & grand cru selections' },
        { metric: '24 Seats', title: 'Intimate Room', description: 'Open-hearth counter & private salon' },
        { metric: '2 Stars', title: 'Culinary Distinction', description: 'Recognized for precision & warmth' },
      ],
    },
    'fashion-editorial': {
      category: 'Haute Couture & Fashion',
      eyebrow: 'Autumn / Winter Collection',
      headline: `${brandName} — Silhouette in Motion`,
      subheadline: `Architectural tailoring, raw silk drape, and avant-garde editorial silhouettes.`,
      ctaPrimary: 'Explore Lookbook',
      ctaSecondary: 'Private Atelier',
      storyHeadline: 'Tailoring that moves like cinema.',
    },
    'luxury-real-estate': {
      category: 'Ultra-Luxury Real Estate',
      eyebrow: 'Private Architectural Residences',
      headline: `${brandName} — Horizon & Stone`,
      subheadline: `Curated cliffside villas, sky penthouses, and sanctuary estates designed for generational living.`,
      ctaPrimary: 'Request Dossier',
      ctaSecondary: 'Private Tour',
      storyHeadline: 'Architecture framed by light, water, and silence.',
    },
    'futuristic-dark': {
      category: 'Frontier AI & Deep Tech',
      eyebrow: 'Autonomous Neural Architecture',
      headline: `${brandName} — Intelligence at Light Speed`,
      subheadline: `Next-generation reasoning pipelines, real-time spatial synthesis, and sub-millisecond inference.`,
      ctaPrimary: 'Launch Studio',
      ctaSecondary: 'Read Architecture',
      storyHeadline: 'Engineered from first principles for planetary scale.',
      metrics: [
        { metric: '0.4 ms', title: 'Edge Latency', description: 'Deterministic global inference mesh' },
        { metric: '99.99%', title: 'Uptime SLA', description: 'Multi-region active-active cluster' },
        { metric: '10M+', title: 'Daily Generations', description: 'Zero-downtime autoscaling fabric' },
        { metric: 'SOC 2 II', title: 'Zero-Trust Core', description: 'End-to-end cryptographic isolation' },
      ],
    },
  };

  const override = domainMap[styleId] ?? {};

  return {
    category: override.category ?? style.name,
    brandName,
    eyebrow: override.eyebrow ?? style.name,
    headline: override.headline ?? `${brandName} — Extraordinary by Design`,
    subheadline:
      override.subheadline ??
      `A cinematic digital flagship crafted for ${subject}. ${style.tagline}.`,
    audience,
    ctaPrimary: override.ctaPrimary ?? 'Begin Experience',
    ctaSecondary: override.ctaSecondary ?? 'Explore Craft',
    storyHeadline: override.storyHeadline ?? 'Designed with narrative tension and spatial precision.',
    storyItems: [
      {
        title: 'Signature Craftsmanship',
        description: `Every surface and interaction in ${brandName} is tuned for unforgettable first impressions.`,
        metric: 'CHAPTER 01',
      },
      {
        title: 'Cinematic Motion Language',
        description: 'Scroll-synchronized choreography that guides attention effortlessly toward conversion.',
        metric: 'CHAPTER 02',
      },
      {
        title: 'Bespoke Performance',
        description: 'Responsive across desktop, tablet, and mobile with hardware-accelerated rendering.',
        metric: 'CHAPTER 03',
      },
    ],
    showcaseHeadline: `Inside ${brandName}`,
    showcaseItems: [
      { title: 'Flagship Edition', description: 'Our signature offering crafted with uncompromising detail.', metric: 'SERIES I' },
      { title: 'Atelier Reserve', description: 'Limited-release bespoke configuration for collectors.', metric: 'SERIES II' },
      { title: 'Spatial Experience', description: 'Interactive 3D inspection and tactile micro-interactions.', metric: 'SERIES III' },
      { title: 'Private Concierge', description: 'Dedicated onboarding and white-glove consultation.', metric: 'BESPOKE' },
    ],
    metrics: override.metrics ?? [
      { metric: '99.8%', title: 'Client Satisfaction', description: 'Verified across flagship launches' },
      { metric: '60 FPS', title: 'Motion Fluidity', description: 'GPU-accelerated GSAP & WebGL' },
      { metric: '4.9/5', title: 'Design Craft Score', description: 'Agency-grade visual hierarchy' },
      { metric: '24/7', title: 'Global Presence', description: 'Adaptive across every viewport' },
    ],
    testimonials: [
      {
        quote: `${brandName} transformed how our clients experience our brand online—every scroll feels like a film premiere.`,
        author: 'Elena Vance',
        role: 'Creative Director',
      },
      {
        quote: 'The balance of 3D depth, typography, and effortless speed doubled our flagship inquiries in the first month.',
        author: 'Marcus Sterling',
        role: 'Managing Partner',
      },
      {
        quote: 'Rarely does a digital experience feel this tactile, intentional, and unmistakably bespoke.',
        author: 'Sora Takahashi',
        role: 'Principal Architect',
      },
    ],
  };
}

function buildSection(
  type: SectionType,
  idx: number,
  copy: DomainCopyProfile,
  styleId: DesignStyleId,
  referenceImage?: string
): WebsiteSection {
  const style = getDesignStyle(styleId);
  const images = CURATED_VISUAL_ASSETS[styleId];
  const heroImg = referenceImage || images[0]!;
  const img1 = images[1] ?? heroImg;
  const img2 = images[2] ?? heroImg;

  const baseAnim = { ...style.defaultAnimation };

  switch (type) {
    case 'hero-cinematic':
    case 'hero-3d':
    case 'hero-video':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Cinematic Hero',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: copy.eyebrow,
          headline: copy.headline,
          subheadline: copy.subheadline,
          primaryCta: { label: copy.ctaPrimary, href: '#cta', variant: 'magnetic' },
          secondaryCta: { label: copy.ctaSecondary, href: '#showcase', variant: 'secondary' },
          threeDModelPreset: style.default3DPreset,
          media: [{ id: 'hero-media', url: heroImg, alt: copy.brandName, type: 'image' }],
        },
      };

    case 'scroll-storytelling':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Scroll Storytelling',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'The Narrative',
          headline: copy.storyHeadline,
          subheadline: `Crafted for ${copy.audience}.`,
          items: copy.storyItems.map((it, i) => ({
            id: `story-${i}`,
            eyebrow: it.metric,
            title: it.title,
            description: it.description,
            metric: it.metric,
            imageUrl: i % 2 === 0 ? img1 : img2,
          })),
        },
      };

    case 'horizontal-showcase':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Horizontal Showcase',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Curated Gallery',
          headline: copy.showcaseHeadline,
          items: copy.showcaseItems.map((it, i) => ({
            id: `horiz-${i}`,
            eyebrow: it.metric,
            title: it.title,
            description: it.description,
            metric: it.metric,
            imageUrl: [heroImg, img1, img2, img1][i]!,
          })),
        },
      };

    case 'product-3d-showcase':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: '3D Interactive Showcase',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Interactive 3D',
          headline: 'Inspect Every Dimension in Real Time',
          subheadline: 'Drag to orbit our procedural WebGL centerpiece engineered for spatial clarity.',
          threeDModelPreset: style.default3DPreset,
          items: copy.showcaseItems.map((it, i) => ({
            id: `3d-spec-${i}`,
            eyebrow: it.metric,
            title: it.title,
            description: it.description,
            metric: it.metric,
          })),
        },
      };

    case 'parallax-editorial':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Parallax Editorial',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Visual Philosophy',
          headline: 'Depth, Contrast & Quiet Authority',
          body: `Every frame of ${copy.brandName} balances architectural restraint with tactile visual storytelling.`,
          media: [
            { id: 'par-1', url: img1, alt: `${copy.brandName} detail`, caption: 'Material Study 01', type: 'image' },
            { id: 'par-2', url: img2, alt: `${copy.brandName} atmosphere`, caption: 'Spatial Frame 02', type: 'image' },
          ],
        },
      };

    case 'bento-features':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Bento Capabilities',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Architecture',
          headline: `Why Leaders Choose ${copy.brandName}`,
          items: copy.showcaseItems.map((it, i) => ({
            id: `bento-${i}`,
            title: it.title,
            description: it.description,
            metric: it.metric,
          })),
        },
      };

    case 'metrics-marquee':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Key Metrics',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          headline: 'Performance Benchmarks',
          items: copy.metrics.map((m, i) => ({
            id: `met-${i}`,
            metric: m.metric,
            title: m.title,
            description: m.description,
          })),
        },
      };

    case 'testimonials-cinematic':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Client Perspectives',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Endorsements',
          headline: 'Trusted by Visionaries',
          items: copy.testimonials.map((t, i) => ({
            id: `test-${i}`,
            title: t.author,
            eyebrow: t.role,
            description: t.quote,
          })),
        },
      };

    case 'cta-magnetic':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Magnetic Call To Action',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: 'Private Invitation',
          headline: `Experience ${copy.brandName} Today`,
          subheadline: 'Schedule a private consultation or request our bespoke digital dossier.',
          primaryCta: { label: copy.ctaPrimary, href: '#top', variant: 'magnetic' },
        },
      };

    case 'footer-luxury':
      return {
        id: `sec-${idx}-${type}`,
        type,
        name: 'Luxury Footer',
        visible: true,
        userEdited: false,
        animation: baseAnim,
        content: {
          eyebrow: copy.brandName,
          headline: 'Crafted without compromise.',
          subheadline: copy.subheadline,
          items: [
            { id: 'ft-1', title: 'Category', description: copy.category, metric: style.name },
            { id: 'ft-2', title: 'Concierge', description: 'Private Inquiries', metric: 'Global' },
          ],
        },
      };
  }
}

export async function generateCinematicWebsite(
  input: GenerationInput & { referenceContext?: string }
): Promise<WebsiteConfig> {
  const subject = extractSubjectFromPrompt(input.prompt);
  let styleId = inferDesignStyle(input.prompt, input.styleId);
  let copy = buildDomainCopy(subject, styleId, input);
  const now = new Date().toISOString();

  // Real Gemini AI Design Brain when GEMINI_API_KEY is configured on server
  const runtimeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const apiKey = runtimeEnv?.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const enriched = await tryEnrichWithGemini(apiKey, input, styleId, copy);
      if (enriched) {
        styleId = enriched.styleId;
        copy = enriched.copy;
      }
    } catch {
      // Fallback gracefully to deterministic AI Design Brain
    }
  }

  const style = getDesignStyle(styleId);

  const sections = style.recommendedSequence.map((secType, idx) =>
    buildSection(secType, idx, copy, styleId, input.referenceImageDataUrl)
  );

  const config: WebsiteConfig = {
    id: `site-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: copy.brandName,
    slug: copy.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    prompt: input.prompt,
    businessCategory: copy.category,
    brandIdentity: style.visualIdentity,
    targetAudience: copy.audience,
    purpose: input.purpose || 'Cinematic brand flagship & conversion',
    styleId,
    theme: { ...style.theme },
    navigation: {
      brandName: copy.brandName,
      brandTagline: copy.category,
      links: [
        { label: 'Story', href: '#top' },
        { label: 'Showcase', href: '#cta' },
        { label: 'Contact', href: '#cta' },
      ],
      ctaLabel: copy.ctaPrimary,
      style: style.navigationStyle,
    },
    sections,
    seo: {
      title: `${copy.brandName} | ${copy.category}`,
      description: copy.subheadline,
    },
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  return WebsiteConfigSchema.parse(config);
}

async function tryEnrichWithGemini(
  apiKey: string,
  input: GenerationInput & { referenceContext?: string },
  fallbackStyleId: DesignStyleId,
  fallbackCopy: DomainCopyProfile
): Promise<{ styleId: DesignStyleId; copy: DomainCopyProfile } | null> {
  const validStyles = DESIGN_STYLE_LIST.map((s) => `${s.id} (${s.name})`).join(', ');
  const systemInstruction = `You are an elite creative director and web architect for Cinematic AI Studio.
Analyze the user's request and return ONLY valid JSON matching this exact shape:
{
  "styleId": one of [${DESIGN_STYLE_LIST.map((s) => `"${s.id}"`).join(', ')}],
  "category": "string",
  "brandName": "string",
  "eyebrow": "string",
  "headline": "string (bold, poetic, agency-grade, max 9 words)",
  "subheadline": "string (compelling value proposition, 1-2 sentences)",
  "audience": "string",
  "ctaPrimary": "string (2-3 words)",
  "ctaSecondary": "string (2-3 words)",
  "storyHeadline": "string",
  "storyItems": [{ "title": "string", "description": "string", "metric": "string" }] (3 items),
  "showcaseHeadline": "string",
  "showcaseItems": [{ "title": "string", "description": "string", "metric": "string" }] (4 items),
  "metrics": [{ "metric": "string", "title": "string", "description": "string" }] (4 items),
  "testimonials": [{ "quote": "string", "author": "string", "role": "string" }] (3 items)
}
Available styles: ${validStyles}.
${input.styleId ? `User explicitly chose styleId: "${input.styleId}", so keep styleId as "${input.styleId}".` : ''}
${input.referenceContext ? `Reference website context: ${input.referenceContext}` : ''}`;

  const parts: Array<Record<string, unknown>> = [
    { text: `${systemInstruction}\n\nUser Prompt: ${input.prompt}` },
  ];

  if (input.referenceImageDataUrl?.startsWith('data:image/')) {
    const match = input.referenceImageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (match?.[1] && match?.[2]) {
      parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
      }),
    }
  );

  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const parsed = JSON.parse(rawText) as Partial<DomainCopyProfile> & { styleId?: DesignStyleId };
  const chosenStyle =
    input.styleId ??
    (parsed.styleId && DESIGN_STYLE_LIST.some((s) => s.id === parsed.styleId) ? parsed.styleId : fallbackStyleId);

  return {
    styleId: chosenStyle,
    copy: {
      ...fallbackCopy,
      ...parsed,
      storyItems: parsed.storyItems?.length ? parsed.storyItems : fallbackCopy.storyItems,
      showcaseItems: parsed.showcaseItems?.length ? parsed.showcaseItems : fallbackCopy.showcaseItems,
      metrics: parsed.metrics?.length ? parsed.metrics : fallbackCopy.metrics,
      testimonials: parsed.testimonials?.length ? parsed.testimonials : fallbackCopy.testimonials,
    },
  };
}
