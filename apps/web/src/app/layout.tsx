import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://cinematic-ai-studio-ten.vercel.app'
  ),
  title: {
    default: 'Cinematic AI Studio — AI-Powered Cinematic Website Generator',
    template: '%s | Cinematic AI Studio',
  },
  description:
    'Enter any business, brand, product, or idea and generate an extraordinary, GSAP & 3D-powered cinematic website.',
  openGraph: {
    type: 'website',
    title: 'Cinematic AI Studio',
    description:
      'AI-powered cinematic website generator with GSAP ScrollTrigger, Lenis, Three.js 3D scenes, and a live visual editor.',
    siteName: 'Cinematic AI Studio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cinematic AI Studio',
    description:
      'Generate, visually edit, and export cinematic websites powered by GSAP, Lenis, and React Three Fiber.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#06070a] text-[#f4f4f6]">{children}</body>
    </html>
  );
}
