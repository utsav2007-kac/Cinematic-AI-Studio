import { NextResponse } from 'next/server';
import { GenerationInputSchema } from '@cinematic/shared-types';
import { generateCinematicWebsite } from '@cinematic/ai-core';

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

    const config = await generateCinematicWebsite(parsed.data);
    return NextResponse.json({ config });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate website';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
