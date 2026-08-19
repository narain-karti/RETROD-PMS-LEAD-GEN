import { DiscoveryProvider, HotelDiscoveryQuery, DiscoveredRawHotel } from './types';

export class GooglePlacesProvider implements DiscoveryProvider {
  name = 'Google Places API';
  private apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_PLACES_API_KEY;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 5);
  }

  async searchHotels(query: HotelDiscoveryQuery): Promise<DiscoveredRawHotel[]> {
    if (!this.isConfigured()) {
      return [];
    }

    try {
      const city = query.cities[0] || 'Chennai';
      const searchText = `hotels in ${city}, ${query.country || 'India'}`;
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchText)}&type=lodging&key=${this.apiKey}`;
      
      const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) {
        throw new Error(`Google Places API error: ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.results || !Array.isArray(data.results)) {
        return [];
      }

      return data.results.map((place: Record<string, unknown>) => {
        const geometry = (place.geometry as Record<string, unknown>) || {};
        const location = (geometry.location as Record<string, number>) || { lat: 0, lng: 0 };
        
        return {
          source: 'google_places',
          externalId: (place.place_id as string) || `gp_${Math.random()}`,
          name: (place.name as string) || 'Unnamed Hotel',
          address: (place.formatted_address as string) || place.vicinity as string || `${city}, India`,
          city: city,
          state: query.states?.[0] || 'Tamil Nadu',
          country: query.country || 'India',
          latitude: location.lat || 13.0827,
          longitude: location.lng || 80.2707,
          starRating: typeof place.rating === 'number' ? Math.round(place.rating * 10) / 10 : undefined,
          starRatingConfidence: 0.85,
          hotelType: 'hotel',
          rawData: place,
        };
      });
    } catch (err) {
      console.warn('Google Places search error:', err);
      return [];
    }
  }
}
