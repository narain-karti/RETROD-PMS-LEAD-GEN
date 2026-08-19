import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { newPMS, reason, userId, userName } = body;

    if (!newPMS || !reason) {
      return NextResponse.json(
        { success: false, error: 'Both newPMS and reason are required' },
        { status: 400 }
      );
    }

    const updated = repository.updatePMSOverride({
      hotelId: id,
      newPMS,
      reason,
      userId: userId || 'u_narain',
      userName: userName || 'Narain P.',
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Hotel not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
