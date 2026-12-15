import JSZip from 'jszip';
import type { WebsiteConfig, WebsiteSection } from '@cinematic/shared-types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSectionHtml(sec: WebsiteSection, config: WebsiteConfig): string {
  if (!sec.visible) return '';
  const c = sec.content;
  const eyebrow = c.eyebrow ? `<div class="eyebrow">${escapeHtml(c.eyebrow)}</div>` : '';
  const sub = c.subheadline ? `<p class="sub">${escapeHtml(c.subheadline)}</p>` : '';
  const items = c.items ?? [];

  if (sec.type.startsWith('hero-')) {
    const heroImg = c.media?.[0]?.url;
    return `
      <section class="hero reveal">
        ${heroImg ? `<img class="hero-bg" src="${escapeHtml(heroImg)}" alt="${escapeHtml(config.name)}" />` : ''}
        <div class="container hero-inner">
          ${eyebrow}
          <h1>${escapeHtml(c.headline)}</h1>
          ${sub}
          <div class="actions">
            ${c.primaryCta ? `<a class="btn" href="${escapeHtml(c.primaryCta.href)}">${escapeHtml(c.primaryCta.label)}</a>` : ''}
            ${c.secondaryCta ? `<a class="btn btn-outline" href="${escapeHtml(c.secondaryCta.href)}">${escapeHtml(c.secondaryCta.label)}</a>` : ''}
          </div>
        </div>
      </section>`;
  }

  if (sec.type === 'footer-luxury') {
    return `
      <footer class="footer">
        <div class="container">
          ${eyebrow}
          <h2>${escapeHtml(c.headline)}</h2>
          ${sub}
          <div class="footer-meta">© ${new Date().getFullYear()} ${escapeHtml(config.navigation.brandName)} · Built with Cinematic AI Studio</div>
        </div>
      </footer>`;
  }

  const cardsHtml = items
    .map(
      (item) => `
      <article class="card reveal">
        ${item.imageUrl ? `<img class="card-img" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />` : ''}
        <div class="card-body">
          ${item.metric ? `<div class="metric">${escapeHtml(item.metric)}</div>` : ''}
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
      </article>`
    )
    .join('');

  return `
    <section class="section reveal">
      <div class="container">
        ${eyebrow}
        <h2>${escapeHtml(c.headline)}</h2>
        ${sub}
        ${c.body ? `<p class="sub">${escapeHtml(c.body)}</p>` : ''}
        ${cardsHtml ? `<div class="grid">${cardsHtml}</div>` : ''}
        ${c.primaryCta ? `<div class="actions"><a class="btn" href="${escapeHtml(c.primaryCta.href)}">${escapeHtml(c.primaryCta.label)}</a></div>` : ''}
      </div>
    </section>`;
}

export async function exportWebsiteZip(config: WebsiteConfig): Promise<Blob> {
  const zip = new JSZip();

  zip.file('website.config.json', JSON.stringify(config, null, 2));

  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: config.slug || 'cinematic-website',
        version: '1.0.0',
        private: true,
        scripts: {
          dev: 'next dev',
          build: 'next build',
          start: 'next start',
        },
        dependencies: {
          next: '^15.2.4',
          react: '^19.0.0',
          'react-dom': '^19.0.0',
          gsap: '^3.12.7',
          lenis: '^1.2.3',
          three: '^0.175.0',
          '@react-three/fiber': '^9.1.0',
          '@react-three/drei': '^10.0.4',
          'lucide-react': '^0.483.0',
        },
      },
      null,
      2
    )
  );

  zip.file(
    'README.md',
    `# ${config.name}\n\nGenerated with **Cinematic AI Studio**.\n\n- Style: \`${config.styleId}\`\n- Category: ${config.businessCategory}\n- Target Audience: ${config.targetAudience}\n\nOpen \`public/preview.html\` directly in any browser for an instant full-page preview, or run \`pnpm install && pnpm build && pnpm start\` for Next.js.\n`
  );

  const sectionsHtml = config.sections.map((s) => renderSectionHtml(s, config)).join('\n');
  const navLinks = config.navigation.links
    .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
    .join('');

  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(config.seo.title)}</title>
  <meta name="description" content="${escapeHtml(config.seo.description)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600&family=Space+Grotesk:wght@600;700&family=Syne:wght@700&display=swap" rel="stylesheet" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
  <style>
    :root {
      --bg: ${config.theme.background};
      --surface: ${config.theme.surface};
      --elevated: ${config.theme.surfaceElevated};
      --text: ${config.theme.textPrimary};
      --muted: ${config.theme.textSecondary};
      --accent: ${config.theme.accent};
      --border: ${config.theme.border};
      --radius: ${config.theme.borderRadius};
      --font-display: ${config.theme.fontDisplay};
      --font-body: ${config.theme.fontBody};
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: var(--font-body); background: var(--bg); color: var(--text); line-height: 1.6; }
    .nav { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; padding: 16px 32px; background: color-mix(in srgb, var(--surface) 82%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border); }
    .nav-brand { font-family: var(--font-display); font-weight: 700; font-size: 1.15rem; }
    .nav-links { display: flex; gap: 24px; }
    .nav-links a { color: var(--muted); text-decoration: none; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.14em; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
    .hero { position: relative; min-height: 84vh; display: flex; align-items: center; padding: 96px 0; overflow: hidden; }
    .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.28; }
    .hero-inner { position: relative; z-index: 2; }
    .section { padding: 84px 0; border-top: 1px solid var(--border); }
    .eyebrow { color: var(--accent); text-transform: uppercase; letter-spacing: 0.2em; font-size: 0.75rem; margin-bottom: 12px; }
    h1, h2, h3 { font-family: var(--font-display); margin: 0 0 14px; line-height: 1.08; }
    h1 { font-size: clamp(2.5rem, 6vw, 4.75rem); }
    h2 { font-size: clamp(1.9rem, 4vw, 3.1rem); }
    .sub { color: var(--muted); max-width: 680px; font-size: 1.05rem; }
    .actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 28px; }
    .btn { display: inline-block; padding: 13px 26px; background: var(--accent); color: var(--bg); text-decoration: none; font-weight: 600; font-size: 0.875rem; border-radius: var(--radius); }
    .btn-outline { background: transparent; color: var(--accent); border: 1px solid var(--accent); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin-top: 36px; }
    .card { background: var(--elevated); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
    .card-img { width: 100%; aspect-ratio: 16/10; object-fit: cover; display: block; }
    .card-body { padding: 20px; }
    .metric { color: var(--accent); font-size: 0.85rem; font-weight: 700; letter-spacing: 0.12em; margin-bottom: 8px; }
    .card p { color: var(--muted); font-size: 0.92rem; margin: 0; }
    .footer { padding: 64px 0 40px; border-top: 1px solid var(--border); background: var(--surface); }
    .footer-meta { margin-top: 36px; padding-top: 20px; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.8rem; }
    @media (max-width: 720px) { .nav-links { display: none; } }
  </style>
</head>
<body>
  <header class="nav">
    <div class="nav-brand">${escapeHtml(config.navigation.brandName)}</div>
    <nav class="nav-links">${navLinks}</nav>
  </header>
  <main>
    ${sectionsHtml}
  </main>
  <script>
    window.addEventListener('DOMContentLoaded', () => {
      if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        gsap.utils.toArray('.reveal').forEach((el) => {
          gsap.from(el, { y: 28, opacity: 0, duration: 0.85, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
        });
      }
    });
  </script>
</body>
</html>`;

  zip.file('public/preview.html', standaloneHtml);

  return zip.generateAsync({ type: 'blob' });
}
