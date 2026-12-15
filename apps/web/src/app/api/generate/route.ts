import { NextResponse } from 'next/server';
import { GenerationInputSchema } from '@cinematic/shared-types';
import { generateCinematicWebsite } from '@cinematic/ai-core';

function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.startsWith('fc') ||
      host.startsWith('fd')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function extractReferenceContext(rawUrl?: string): Promise<string | undefined> {
  if (!rawUrl || !isSafePublicUrl(rawUrl)) return undefined;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(rawUrl, {
      signal: controller.signal,
      redirect: 'manual',
      headers: { 'User-Agent': 'CinematicAIStudio/1.0' },
    });
    clearTimeout(timer);
    if (!res.ok) return `Reference URL: ${new URL(rawUrl).hostname} (HTTP ${res.status})`;
    const html = (await res.text()).slice(0, 32_000);
    const titleMatch = html.match(/<title[^>]*>([^<]{1,140})<\/title>/i);
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,240})["']/i);
    const parts = [
      `Domain: ${new URL(rawUrl).hostname}`,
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

    if (parsed.data.referenceUrl && !isSafePublicUrl(parsed.data.referenceUrl)) {
      return NextResponse.json(
        { error: 'Reference URL must be a public http/https URL (private/internal hosts are blocked).' },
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
