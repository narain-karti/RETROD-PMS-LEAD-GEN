import { DiscoveryProvider, HotelDiscoveryQuery, DiscoveredRawHotel } from './types';
import { SAMPLE_RAW_DISCOVERIES } from '@/lib/db/seeds/sample-raw-hotels';

export class MockDiscoveryProvider implements DiscoveryProvider {
  name = 'Mock Discovery Provider (Zero-Key Demo Engine)';

  async searchHotels(query: HotelDiscoveryQuery): Promise<DiscoveredRawHotel[]> {
    // Artificial slight delay to simulate realistic agent querying
    await new Promise((resolve) => setTimeout(resolve, 800));

    const cityLower = (query.cities[0] || 'Chennai').toLowerCase();

    // Filter seed pool by city or provide fallback rich pool
    const matches = SAMPLE_RAW_DISCOVERIES.filter((h) => 
      h.city.toLowerCase().includes(cityLower) || cityLower.includes(h.city.toLowerCase())
    );

    if (matches.length > 0) {
      return matches;
    }

    // Fallback if user searches an uncovered location: dynamically generate realistic records for the requested city
    return [
      {
        source: 'mock' as const,
        externalId: `mock_${Date.now()}_1`,
        name: `Grand Residency ${query.cities[0] || 'City'}`,
        address: `104 Central Boulevard, ${query.cities[0] || 'City'}`,
        city: query.cities[0] || 'City',
        state: query.states?.[0] || 'State',
        country: query.country || 'India',
        latitude: query.latitude || 13.0827,
        longitude: query.longitude || 80.2707,
        phone: '+91 44 2847 9000',
        website: `https://www.grandresidency${(query.cities[0] || 'city').toLowerCase().replace(/\s+/g, '')}.com`,
        starRating: 4,
        starRatingConfidence: 0.88,
        hotelType: 'hotel',
      },
      {
        source: 'mock' as const,
        externalId: `mock_${Date.now()}_2`,
        name: `The Heritage Boutique Hotel`,
        address: `45 Station Road, ${query.cities[0] || 'City'}`,
        city: query.cities[0] || 'City',
        state: query.states?.[0] || 'State',
        country: query.country || 'India',
        latitude: (query.latitude || 13.0827) + 0.015,
        longitude: (query.longitude || 80.2707) - 0.012,
        phone: '+91 44 2811 4433',
        website: `https://www.heritageboutique${(query.cities[0] || 'city').toLowerCase().replace(/\s+/g, '')}.com`,
        starRating: 3.5,
        starRatingConfidence: 0.82,
        hotelType: 'boutique',
      },
    ];
  }
}
