import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
