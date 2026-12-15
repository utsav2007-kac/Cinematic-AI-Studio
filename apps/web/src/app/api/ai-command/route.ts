import { NextResponse } from 'next/server';
import { AICommandRequestSchema } from '@cinematic/shared-types';
import { applyAIChatCommand } from '@cinematic/ai-core';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AICommandRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid AI command payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await applyAIChatCommand(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to process AI command';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
