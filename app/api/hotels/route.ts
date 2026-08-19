import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';
import { LeadTier, OwnershipType, HotelType } from '@/types';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const city = searchParams.get('city') || undefined;
  const tier = (searchParams.get('tier') as LeadTier) || undefined;
  const minScore = searchParams.get('minScore') ? parseInt(searchParams.get('minScore')!, 10) : undefined;
  const ownership = (searchParams.get('ownership') as OwnershipType) || undefined;
  const hotelType = (searchParams.get('hotelType') as HotelType) || undefined;
  const pms = searchParams.get('pms') || undefined;
  const search = searchParams.get('search') || undefined;

  const hotels = repository.getHotels({
    city,
    tier,
    minScore,
    ownership,
    hotelType,
    pms,
    search,
  });

  return NextResponse.json({
    success: true,
    data: hotels,
    total: hotels.length,
  });
}
