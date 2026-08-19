import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function GET() {
  const config = repository.getScoringConfig();
  return NextResponse.json({ success: true, data: config });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { weights, version } = body;

    if (!weights) {
      return NextResponse.json({ success: false, error: 'weights object is required' }, { status: 400 });
    }

    const updated = repository.updateScoringConfig(weights, version || `v1.${Date.now().toString().slice(-3)}.0`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
