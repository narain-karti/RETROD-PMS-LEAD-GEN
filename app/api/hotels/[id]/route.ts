import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const hotel = repository.getHotelById(id);

  if (!hotel) {
    return NextResponse.json({ success: false, error: 'Hotel not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: hotel });
}
