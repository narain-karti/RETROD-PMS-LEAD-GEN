import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';
import { SearchCampaign } from '@/types';

export async function GET() {
  const campaigns = repository.getCampaigns();
  return NextResponse.json({ success: true, data: campaigns });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const campaignId = `camp_${Date.now()}`;
    const newCampaign: SearchCampaign = {
      id: campaignId,
      organizationId: 'org_retrod',
      name: body.name || `Prospecting in ${body.cities?.[0] || 'Chennai'}`,
      description: body.description || '',
      country: body.country || 'India',
      states: body.states || ['Tamil Nadu'],
      cities: body.cities || ['Chennai'],
      locations: body.locations || [],
      latitude: body.latitude || 13.0827,
      longitude: body.longitude || 80.2707,
      radiusKm: body.radiusKm || 25,
      hotelTypes: body.hotelTypes || ['hotel', 'boutique', 'resort', 'business_hotel'],
      starRatings: body.starRatings || [3, 4, 5],
      minRooms: body.minRooms || 30,
      maxRooms: body.maxRooms || 200,
      ownershipTypes: body.ownershipTypes || ['independent'],
      hotelCategories: body.hotelCategories || [],
      includeChains: Boolean(body.includeChains),
      excludeChains: body.excludeChains !== false,
      productTarget: body.productTarget || 'pms',
      targetSignals: body.targetSignals || ['pms_unknown', 'new_management', 'expansion'],
      status: 'ready',
      totalDiscovered: 0,
      totalUnique: 0,
      totalEnriched: 0,
      totalQualified: 0,
      totalHighPriority: 0,
      totalHot: 0,
      createdBy: 'u_narain',
      createdAt: new Date().toISOString(),
    };

    const saved = repository.createCampaign(newCampaign);
    return NextResponse.json({ success: true, data: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
