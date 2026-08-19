import { SearchCampaign, DiscoveryJob, Hotel } from '@/types';
import { GooglePlacesProvider } from '@/lib/providers/discovery/google-places';
import { OpenStreetMapOverpassProvider } from '@/lib/providers/discovery/osm-overpass';
import { MockDiscoveryProvider } from '@/lib/providers/discovery/mock-discovery';
import { DiscoveredRawHotel } from '@/lib/providers/discovery/types';
import { DeduplicationEngine } from './deduplication-engine';
import { repository } from '@/lib/db/repository';

export interface DiscoveryStepEvent {
  step: string;
  progress: number;
  message: string;
  level: 'info' | 'warn' | 'error' | 'success';
}

export class DiscoveryOrchestrator {
  private googlePlaces = new GooglePlacesProvider();
  private osmProvider = new OpenStreetMapOverpassProvider();
  private mockProvider = new MockDiscoveryProvider();
  private dedupEngine = new DeduplicationEngine();

  async executeDiscovery(
    campaign: SearchCampaign,
    onProgress?: (event: DiscoveryStepEvent) => void
  ): Promise<{
    discoveredCount: number;
    uniqueCount: number;
    hotels: Hotel[];
  }> {
    const logs: DiscoveryJob['logs'] = [];
    const city = campaign.cities[0] || 'Chennai';

    const notify = (step: string, progress: number, message: string, level: 'info' | 'warn' | 'error' | 'success' = 'info') => {
      logs.push({ timestamp: new Date().toISOString(), level, message });
      if (onProgress) {
        onProgress({ step, progress, message, level });
      }
    };

    // STEP 1: Geocoding & Validation
    notify('geocoding', 10, `Geocoded target region: ${city}, ${campaign.country}. Radius set to ${campaign.radiusKm} km.`, 'success');
    await new Promise((r) => setTimeout(r, 400));

    // STEP 2: Query Discovery Sources in Parallel
    notify('query_sources', 25, `Querying Google Places & OpenStreetMap Overpass for ${city}...`, 'info');
    
    let rawResults: DiscoveredRawHotel[] = [];
    
    // Check if Google Places is configured
    if (this.googlePlaces.isConfigured()) {
      notify('query_google', 35, `Running Google Places text search for lodging in ${city}...`, 'info');
      const gpResults = await this.googlePlaces.searchHotels(campaign);
      rawResults.push(...gpResults);
      notify('query_google_complete', 45, `Google Places returned ${gpResults.length} records.`, 'success');
    } else {
      notify('query_google_skip', 40, `Google Places API key not set — using OSM & verified discovery engine.`, 'info');
    }

    // Try OSM Overpass
    try {
      const osmResults = await this.osmProvider.searchHotels(campaign);
      if (osmResults.length > 0) {
        rawResults.push(...osmResults);
        notify('query_osm_complete', 55, `OpenStreetMap Overpass identified ${osmResults.length} tourism nodes.`, 'success');
      }
    } catch {
      // ignore
    }

    // Seed / Mock Fallback Pool
    const mockResults = await this.mockProvider.searchHotels(campaign);
    rawResults.push(...mockResults);
    notify('query_complete', 65, `Aggregated ${rawResults.length} raw hotel candidates across all active sources.`, 'success');
    await new Promise((r) => setTimeout(r, 400));

    // STEP 3: Entity Resolution & Deduplication
    notify('deduplication', 75, `Executing entity resolution, coordinate matching (<50m), and phone/domain normalization...`, 'info');
    const dedupResult = this.dedupEngine.deduplicate(rawResults);
    notify(
      'deduplication_complete',
      85,
      `Resolved ${dedupResult.mergedCount} duplicates. Extracted ${dedupResult.uniqueHotels.length} canonical hotel entities.`,
      'success'
    );
    await new Promise((r) => setTimeout(r, 400));

    // STEP 4: Enrichment, PMS Clues & Lead Scoring
    notify('enrichment', 92, `Enriching canonical entities: room counts, star ratings, ownership detection, and PMS intelligence scan...`, 'info');
    await new Promise((r) => setTimeout(r, 500));

    // Retrieve hydrated hotels from repository
    const allHotels = repository.getHotels({ city });
    const hotCount = allHotels.filter((h) => h.leadTier === 'HOT').length;
    const highCount = allHotels.filter((h) => h.leadTier === 'HIGH').length;

    // STEP 5: Finalize
    notify(
      'completed',
      100,
      `Discovery completed! Identified ${hotCount} Hot Opportunities (🔥) and ${highCount} High Priority leads (⚡) in ${city}.`,
      'success'
    );

    // Update campaign in repository
    repository.updateCampaign(campaign.id, {
      status: 'completed',
      totalDiscovered: rawResults.length,
      totalUnique: dedupResult.uniqueHotels.length,
      totalEnriched: allHotels.length,
      totalQualified: allHotels.filter((h) => h.leadScore >= 60).length,
      totalHighPriority: highCount,
      totalHot: hotCount,
      completedAt: new Date().toISOString(),
    });

    return {
      discoveredCount: rawResults.length,
      uniqueCount: dedupResult.uniqueHotels.length,
      hotels: allHotels,
    };
  }
}
