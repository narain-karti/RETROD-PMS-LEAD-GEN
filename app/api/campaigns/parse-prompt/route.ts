import { NextResponse } from 'next/server';
import { StructuredLLMProvider } from '@/lib/providers/llm/llm-provider';

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ success: false, error: 'Prompt is required' }, { status: 400 });
    }

    const llm = new StructuredLLMProvider();
    const parsed = await llm.parseNaturalLanguageQuery(prompt);

    return NextResponse.json({ success: true, data: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
