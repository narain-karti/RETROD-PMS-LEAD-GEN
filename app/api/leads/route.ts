import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function GET() {
  const leads = repository.getLeads();
  return NextResponse.json({ success: true, data: leads });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { hotelId, contactId, stage, priority, nextAction, notes } = body;

    if (!hotelId) {
      return NextResponse.json({ success: false, error: 'hotelId is required' }, { status: 400 });
    }

    const lead = repository.createOrUpdateLead({
      hotelId,
      contactId,
      stage,
      priority,
      nextAction,
      notes,
    });

    return NextResponse.json({ success: true, data: lead });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
