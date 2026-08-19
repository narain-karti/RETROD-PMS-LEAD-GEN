import { HotelType, OwnershipType } from '@/types';

export interface HotelDiscoveryQuery {
  country: string;
  states?: string[];
  cities: string[];
  latitude?: number;
  longitude?: number;
  radiusKm: number;
  hotelTypes?: HotelType[];
  starRatings?: number[];
  minRooms?: number;
  maxRooms?: number;
  ownershipTypes?: OwnershipType[];
  limit?: number;
}

export interface DiscoveredRawHotel {
  source: 'google_places' | 'osm' | 'mock';
  externalId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  website?: string;
  starRating?: number;
  starRatingConfidence?: number;
  hotelType?: HotelType;
  rawData?: Record<string, unknown>;
}

export interface DiscoveryProvider {
  name: string;
  searchHotels(query: HotelDiscoveryQuery): Promise<DiscoveredRawHotel[]>;
  getPlaceDetails?(externalId: string): Promise<DiscoveredRawHotel | null>;
}
