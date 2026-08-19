import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { stage } = body;

    if (!stage) {
      return NextResponse.json({ success: false, error: 'stage is required' }, { status: 400 });
    }

    const updated = repository.updateLeadStage(id, stage);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Lead not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
