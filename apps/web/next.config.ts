import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  transpilePackages: [
    '@cinematic/shared-types',
    '@cinematic/design-system',
    '@cinematic/engine',
    '@cinematic/website-renderer',
    '@cinematic/ai-core',
    '@cinematic/templates',
  ],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
