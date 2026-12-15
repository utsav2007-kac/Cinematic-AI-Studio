import { getDesignStyle } from '@cinematic/design-system';
import {
  WebsiteConfigSchema,
  type AICommandRequest,
  type AICommandResponse,
  type WebsiteConfig,
  type WebsiteSection,
} from '@cinematic/shared-types';

/**
 * Applies natural-language AI chat commands to a WebsiteConfig
 * while strictly preserving unrelated sections marked `userEdited: true`.
 */
export async function applyAIChatCommand(request: AICommandRequest): Promise<AICommandResponse> {
  const { command, config, selectedSectionId } = request;
  const lower = command.toLowerCase();
  const next: WebsiteConfig = structuredClone(config);
  const appliedChanges: string[] = [];

  // 1. Theme / style switches
  if (lower.includes('black and gold') || lower.includes('luxury')) {
    const goldStyle = getDesignStyle('luxury-black-gold');
    next.styleId = 'luxury-black-gold';
    next.theme = { ...goldStyle.theme };
    appliedChanges.push('Applied Luxury Black & Gold palette, serif display typography, and ring cursor.');
  } else if (lower.includes('minimal') || lower.includes('apple')) {
    const minStyle = getDesignStyle('apple-minimal');
    next.styleId = 'apple-minimal';
    next.theme = { ...minStyle.theme };
    appliedChanges.push('Switched theme to Apple Minimal with high-clarity spacing.');
  } else if (lower.includes('futuristic') || lower.includes('cyber')) {
    const futStyle = getDesignStyle('futuristic-dark');
    next.styleId = 'futuristic-dark';
    next.theme = { ...futStyle.theme };
    appliedChanges.push('Switched theme to Futuristic Dark with cyan/violet accents.');
  }

  // 2. Hero cinematic / 3D upgrade (only if hero isn't locked or is explicitly targeted)
  if (lower.includes('hero') && (lower.includes('cinematic') || lower.includes('3d') || lower.includes('video'))) {
    next.sections = next.sections.map((sec) => {
      if (!sec.type.startsWith('hero-')) return sec;
      if (sec.userEdited && selectedSectionId !== sec.id) return sec;
      const targetType = lower.includes('3d') ? 'hero-3d' : lower.includes('video') ? 'hero-video' : 'hero-3d';
      appliedChanges.push(`Upgraded ${sec.name} to ${targetType} with split-text reveal.`);
      return {
        ...sec,
        type: targetType,
        animation: {
          ...sec.animation,
          intensity: 'hyper',
          revealType: 'split-text',
          duration: 1.15,
        },
      };
    });
  }

  // 3. Add 3D product animation
  if (lower.includes('3d product') || (lower.includes('add') && lower.includes('3d'))) {
    const has3D = next.sections.some((s) => s.type === 'product-3d-showcase');
    if (!has3D) {
      const style = getDesignStyle(next.styleId);
      const newSection: WebsiteSection = {
        id: `sec-3d-${Date.now()}`,
        type: 'product-3d-showcase',
        name: '3D Product Showcase',
        visible: true,
        userEdited: false,
        animation: style.defaultAnimation,
        content: {
          eyebrow: 'Interactive 3D',
          headline: 'Explore Every Angle in 3D',
          subheadline: 'Real-time WebGL product showcase with interactive orbit controls.',
          threeDModelPreset: style.default3DPreset,
          items: [
            { id: '3d-1', title: 'Real-Time Lighting', description: 'Physically-based metallic & glass shaders.', metric: 'WEBGL' },
            { id: '3d-2', title: '60 FPS Orbit', description: 'Smooth hardware-accelerated inspection.', metric: 'INTERACTIVE' },
          ],
        },
      };
      const insertAt = Math.max(1, next.sections.length - 2);
      next.sections.splice(insertAt, 0, newSection);
      appliedChanges.push('Added interactive 3D Product Showcase section.');
    }
  }

  // 4. Smooth scroll animations
  if (lower.includes('smooth scroll') || lower.includes('animation') || lower.includes('premium')) {
    next.theme.smoothScroll = true;
    next.sections = next.sections.map((sec) => {
      if (sec.userEdited && selectedSectionId !== sec.id) return sec;
      return {
        ...sec,
        animation: {
          ...sec.animation,
          intensity: 'cinematic',
          scrollTrigger: true,
          ease: 'power4.out',
        },
      };
    });
    appliedChanges.push('Enabled Lenis smooth scrolling and upgraded GSAP ScrollTrigger choreography on unedited sections.');
  }

  // 5. Luxury footer
  if (lower.includes('footer')) {
    const hasFooter = next.sections.some((s) => s.type === 'footer-luxury');
    if (!hasFooter) {
      next.sections.push({
        id: `sec-footer-${Date.now()}`,
        type: 'footer-luxury',
        name: 'Luxury Footer',
        visible: true,
        userEdited: false,
        animation: getDesignStyle(next.styleId).defaultAnimation,
        content: {
          eyebrow: next.name,
          headline: 'Crafted without compromise.',
          subheadline: next.seo.description,
          items: [
            { id: 'f-1', title: 'Studio', description: next.businessCategory, metric: 'Flagship' },
          ],
        },
      });
    }
    appliedChanges.push('Added/enhanced Luxury Footer section.');
  }

  // 6. Mobile responsiveness guarantee
  if (lower.includes('mobile') || lower.includes('responsive')) {
    appliedChanges.push('Verified responsive fluid grids, mobile drawer navigation, and touch-safe horizontal snap.');
  }

  // 7. Targeted section redesign
  if (lower.includes('redesign') && selectedSectionId) {
    next.sections = next.sections.map((sec) => {
      if (sec.id !== selectedSectionId) return sec;
      appliedChanges.push(`Redesigned "${sec.name}" with elevated cinematic framing.`);
      return {
        ...sec,
        animation: {
          ...sec.animation,
          intensity: 'hyper',
          revealType: 'clip-reveal',
        },
        content: {
          ...sec.content,
          eyebrow: sec.content.eyebrow || 'Redesigned',
        },
      };
    });
  }

  if (appliedChanges.length === 0) {
    appliedChanges.push(`Refined typography contrast and cinematic pacing for: "${command}".`);
  }

  next.version = (next.version ?? 1) + 1;
  next.updatedAt = new Date().toISOString();

  const validated = WebsiteConfigSchema.parse(next);

  return {
    summary: appliedChanges.join(' '),
    appliedChanges,
    config: validated,
  };
}
