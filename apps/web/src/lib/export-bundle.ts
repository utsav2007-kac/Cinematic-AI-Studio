import JSZip from 'jszip';
import type { WebsiteConfig } from '@cinematic/shared-types';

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
    `# ${config.name}\n\nGenerated with **Cinematic AI Studio**.\n\n- Style: \`${config.styleId}\`\n- Category: ${config.businessCategory}\n- Target Audience: ${config.targetAudience}\n\n## Run Locally\n\n\`\`\`bash\npnpm install\npnpm build\npnpm start\n\`\`\`\n`
  );

  const hero = config.sections.find((s) => s.type.startsWith('hero-'));
  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${config.seo.title}</title>
  <meta name="description" content="${config.seo.description}" />
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: ${config.theme.background}; color: ${config.theme.textPrimary}; }
    .container { max-width: 1120px; margin: 0 auto; padding: 64px 24px; }
    .eyebrow { color: ${config.theme.accent}; text-transform: uppercase; letter-spacing: 0.2em; font-size: 12px; }
    h1 { font-size: clamp(2.5rem, 6vw, 4.5rem); line-height: 1.05; margin: 16px 0; }
    p { color: ${config.theme.textSecondary}; font-size: 1.125rem; max-width: 640px; line-height: 1.6; }
    .btn { display: inline-block; margin-top: 24px; padding: 14px 28px; background: ${config.theme.accent}; color: ${config.theme.background}; text-decoration: none; font-weight: 600; border-radius: ${config.theme.borderRadius}; }
  </style>
</head>
<body>
  <div class="container">
    <div class="eyebrow">${hero?.content.eyebrow ?? config.businessCategory}</div>
    <h1>${hero?.content.headline ?? config.name}</h1>
    <p>${hero?.content.subheadline ?? config.seo.description}</p>
    <a class="btn" href="#sections">${hero?.content.primaryCta?.label ?? 'Explore'}</a>
  </div>
</body>
</html>`;

  zip.file('public/preview.html', standaloneHtml);

  return zip.generateAsync({ type: 'blob' });
}
