import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';
import { DiscoveryOrchestrator } from '@/lib/agents/discovery-agent';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const campaign = repository.getCampaignById(id);
    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    const orchestrator = new DiscoveryOrchestrator();
    const result = await orchestrator.executeDiscovery(campaign);

    return NextResponse.json({
      success: true,
      data: {
        campaign: repository.getCampaignById(id),
        discoveredCount: result.discoveredCount,
        uniqueCount: result.uniqueCount,
        hotelsCount: result.hotels.length,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
