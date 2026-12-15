import { NextResponse } from 'next/server';
import { GenerationInputSchema } from '@cinematic/shared-types';
import { generateCinematicWebsite } from '@cinematic/ai-core';

async function extractReferenceContext(rawUrl?: string): Promise<string | undefined> {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: { 'User-Agent': 'CinematicAIStudio/1.0' },
    });
    clearTimeout(timer);
    if (!res.ok) return `Reference URL: ${parsed.hostname}`;
    const html = (await res.text()).slice(0, 32_000);
    const titleMatch = html.match(/<title[^>]*>([^<]{1,140})<\/title>/i);
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,240})["']/i);
    const parts = [
      `Domain: ${parsed.hostname}`,
      titleMatch?.[1] ? `Title: ${titleMatch[1].trim()}` : '',
      descMatch?.[1] ? `Description: ${descMatch[1].trim()}` : '',
    ].filter(Boolean);
    return parts.join(' | ');
  } catch {
    return undefined;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerationInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid generation request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const referenceContext = await extractReferenceContext(parsed.data.referenceUrl);
    const config = await generateCinematicWebsite({
      ...parsed.data,
      referenceContext,
    });
    return NextResponse.json({ config });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate website';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
