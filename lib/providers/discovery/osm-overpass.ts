import { DiscoveryProvider, HotelDiscoveryQuery, DiscoveredRawHotel } from './types';

export class OpenStreetMapOverpassProvider implements DiscoveryProvider {
  name = 'OpenStreetMap Overpass API';

  async searchHotels(query: HotelDiscoveryQuery): Promise<DiscoveredRawHotel[]> {
    const lat = query.latitude || 13.0827; // Default Chennai
    const lng = query.longitude || 80.2707;
    const radiusMeters = Math.min((query.radiusKm || 25) * 1000, 50000);

    const overpassQuery = `
      [out:json][timeout:25];
      (
        node["tourism"~"hotel|guest_house|motel|resort"](around:${radiusMeters},${lat},${lng});
        way["tourism"~"hotel|guest_house|motel|resort"](around:${radiusMeters},${lat},${lng});
      );
      out center 50;
    `;

    try {
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: AbortSignal.timeout(12000),
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      if (!data.elements || !Array.isArray(data.elements)) {
        return [];
      }

      const city = query.cities[0] || 'Chennai';
      const state = query.states?.[0] || 'Tamil Nadu';

      return data.elements
        .filter((el: Record<string, unknown>) => {
          const tags = (el.tags as Record<string, string>) || {};
          return Boolean(tags.name);
        })
        .map((el: Record<string, unknown>) => {
          const tags = (el.tags as Record<string, string>) || {};
          const itemLat = (el.lat as number) || (el.center as Record<string, number>)?.lat || lat;
          const itemLng = (el.lon as number) || (el.center as Record<string, number>)?.lon || lng;
          
          let starRating: number | undefined;
          if (tags.stars) {
            const parsed = parseFloat(tags.stars);
            if (!isNaN(parsed)) starRating = parsed;
          }

          let roomCount: number | undefined;
          if (tags.rooms || tags['capacity:rooms']) {
            const parsed = parseInt(tags.rooms || tags['capacity:rooms'], 10);
            if (!isNaN(parsed)) roomCount = parsed;
          }

          return {
            source: 'osm' as const,
            externalId: `osm_${el.id}`,
            name: tags.name,
            address: tags['addr:street'] ? `${tags['addr:street']}, ${tags['addr:city'] || city}` : `${tags.name}, ${city}`,
            city: tags['addr:city'] || city,
            state: tags['addr:state'] || state,
            country: query.country || 'India',
            postalCode: tags['addr:postcode'],
            latitude: itemLat,
            longitude: itemLng,
            phone: tags.phone || tags['contact:phone'],
            website: tags.website || tags['contact:website'],
            starRating: starRating,
            starRatingConfidence: starRating ? 0.75 : 0.4,
            hotelType: tags.tourism === 'resort' ? 'resort' : tags.tourism === 'guest_house' ? 'guesthouse' : 'hotel',
            rawData: { tags, id: el.id, roomCount },
          };
        });
    } catch (err) {
      console.warn('OSM Overpass search failed or timed out:', err);
      return [];
    }
  }
}
