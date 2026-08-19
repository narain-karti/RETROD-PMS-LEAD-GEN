import { DiscoveredRawHotel } from '@/lib/providers/discovery/types';
import { Hotel } from '@/types';

export interface DeduplicationResult {
  uniqueHotels: DiscoveredRawHotel[];
  mergedCount: number;
  duplicateGroups: { canonical: DiscoveredRawHotel; duplicates: DiscoveredRawHotel[] }[];
}

export class DeduplicationEngine {
  // Normalize hotel name for comparison
  normalizeName(name: string): string {
    return name
      .toLowerCase()
      .replace(/\b(the|hotel|resort|suites|inn|palace|grand|stay|regency|residency|boutique)\b/gi, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  }

  // Calculate distance in meters using Haversine formula
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  // Extract root domain
  extractDomain(urlOrDomain?: string): string | null {
    if (!urlOrDomain) return null;
    try {
      const url = urlOrDomain.startsWith('http') ? urlOrDomain : `https://${urlOrDomain}`;
      const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
      return hostname;
    } catch {
      return null;
    }
  }

  // Clean phone numbers to standard format
  normalizePhone(phone?: string): string | null {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : null;
  }

  // Check if two records are the same entity
  isDuplicate(a: DiscoveredRawHotel, b: DiscoveredRawHotel): { isMatch: boolean; confidence: number; reason: string } {
    // 1. Exact Domain Match (Very Strong)
    const domainA = this.extractDomain(a.website);
    const domainB = this.extractDomain(b.website);
    if (domainA && domainB && domainA === domainB) {
      return { isMatch: true, confidence: 0.98, reason: `Exact domain match (${domainA})` };
    }

    // 2. Exact Phone Match (Very Strong)
    const phoneA = this.normalizePhone(a.phone);
    const phoneB = this.normalizePhone(b.phone);
    if (phoneA && phoneB && phoneA === phoneB) {
      return { isMatch: true, confidence: 0.95, reason: `Exact phone match (${phoneA})` };
    }

    // 3. Coordinates within 50 meters + Name similarity (Strong)
    if (a.latitude && a.longitude && b.latitude && b.longitude) {
      const distance = this.calculateDistance(a.latitude, a.longitude, b.latitude, b.longitude);
      if (distance <= 50) {
        const normA = this.normalizeName(a.name);
        const normB = this.normalizeName(b.name);
        if (normA.includes(normB) || normB.includes(normA) || normA === normB) {
          return { isMatch: true, confidence: 0.92, reason: `Proximity within ${Math.round(distance)}m and name similarity` };
        }
      }
    }

    // 4. Exact normalized name in same city
    const nameA = this.normalizeName(a.name);
    const nameB = this.normalizeName(b.name);
    if (nameA.length > 4 && nameA === nameB && a.city.toLowerCase() === b.city.toLowerCase()) {
      return { isMatch: true, confidence: 0.85, reason: `Identical normalized name in ${a.city}` };
    }

    return { isMatch: false, confidence: 0.0, reason: 'Distinct entities' };
  }

  // Deduplicate array of raw discoveries
  deduplicate(rawHotels: DiscoveredRawHotel[]): DeduplicationResult {
    const unique: DiscoveredRawHotel[] = [];
    const groups: { canonical: DiscoveredRawHotel; duplicates: DiscoveredRawHotel[] }[] = [];
    let mergedCount = 0;

    for (const hotel of rawHotels) {
      let matchedCanonicalIdx = -1;

      for (let i = 0; i < unique.length; i++) {
        const match = this.isDuplicate(unique[i], hotel);
        if (match.isMatch) {
          matchedCanonicalIdx = i;
          break;
        }
      }

      if (matchedCanonicalIdx !== -1) {
        // Merge attributes into canonical
        const canonical = unique[matchedCanonicalIdx];
        if (!canonical.phone && hotel.phone) canonical.phone = hotel.phone;
        if (!canonical.website && hotel.website) canonical.website = hotel.website;
        if (!canonical.starRating && hotel.starRating) canonical.starRating = hotel.starRating;

        // Add to duplicate group
        let group = groups.find((g) => g.canonical.externalId === canonical.externalId);
        if (!group) {
          group = { canonical, duplicates: [] };
          groups.push(group);
        }
        group.duplicates.push(hotel);
        mergedCount++;
      } else {
        unique.push({ ...hotel });
      }
    }

    return {
      uniqueHotels: unique,
      mergedCount,
      duplicateGroups: groups,
    };
  }
}
