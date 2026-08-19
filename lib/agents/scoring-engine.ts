import { LeadScore, LeadTier, Hotel, Contact, HotelSignal, ScoringConfig } from '@/types';

export class ScoringEngine {
  calculateScore(params: {
    hotel: Partial<Hotel>;
    contacts?: Contact[];
    signals?: HotelSignal[];
    customConfig?: ScoringConfig;
  }): LeadScore {
    const { hotel, contacts = [], signals = [] } = params;

    let hotelFitScore = 0;       // max 20
    let sizeScore = 0;           // max 20
    let ownershipScore = 0;      // max 15
    let locationScore = 10;      // max 10
    let categoryScore = 10;      // max 10
    let technologyScore = 8;     // max 10
    let pmsOpportunityScore = 0; // max 15
    let growthSignalScore = 0;   // max 15
    let contactabilityScore = 0; // max 10
    let negativeSignalScore = 0; // penalties 0-25

    // 1. Property Size (30–200 rooms is the sweet spot)
    const rooms = hotel.estimatedRoomCount || 60;
    if (rooms >= 30 && rooms <= 200) {
      sizeScore = 20;
    } else if (rooms >= 20 && rooms < 30) {
      sizeScore = 14;
    } else if (rooms > 200 && rooms <= 350) {
      sizeScore = 12;
    } else if (rooms < 20) {
      sizeScore = 5;
      negativeSignalScore += 8; // Too small for standard PMS ROI
    }

    // 2. Star Rating (3-5 stars)
    const stars = hotel.starRating || 3.5;
    if (stars >= 4.0) {
      hotelFitScore += 12;
    } else if (stars >= 3.0) {
      hotelFitScore += 8;
    }

    // 3. Ownership Type (Independent is prime prospect)
    const ownership = hotel.ownershipType || 'independent';
    if (ownership === 'independent') {
      ownershipScore = 15;
      hotelFitScore += 8;
    } else if (ownership === 'group') {
      ownershipScore = 10;
    } else if (ownership === 'franchise') {
      ownershipScore = 6;
    } else if (ownership === 'chain') {
      ownershipScore = 0;
      negativeSignalScore += 15; // Enterprise chains have centralized corporate mandates
    }

    // 4. PMS Opportunity
    const pms = (hotel.pmsDetected || 'unknown').toLowerCase();
    if (pms === 'unknown' || hotel.pmsStatus === 'unknown') {
      pmsOpportunityScore = 12;
    } else if (pms.includes('ids next') || pms.includes('fortune') || pms.includes('protel')) {
      pmsOpportunityScore = 15; // Legacy replacement candidate
    } else if (pms.includes('ezee') || pms.includes('hotelogix')) {
      pmsOpportunityScore = 8;  // Midmarket competitor displacement
    } else if (pms.includes('opera cloud') || pms.includes('mews')) {
      pmsOpportunityScore = 2;  // Already on premium modern cloud
      negativeSignalScore += 8;
    }

    // 5. Buying Signals
    for (const sig of signals) {
      const recency = sig.recencyMultiplier ?? 1.0;
      if (sig.signalType === 'new_management' || sig.signalType === 'hiring') {
        growthSignalScore += Math.round(6 * recency);
      } else if (sig.signalType === 'expansion' || sig.signalType === 'renovation') {
        growthSignalScore += Math.round(5 * recency);
      } else if (sig.signalType === 'digital_gap') {
        growthSignalScore += Math.round(4 * recency);
      }
    }
    growthSignalScore = Math.min(growthSignalScore, 15);

    // 6. Contactability Score
    const hasGM = contacts.some((c) => c.jobTitle.toLowerCase().includes('general manager') || c.jobTitle.toLowerCase().includes('gm'));
    const hasOwner = contacts.some((c) => c.jobTitle.toLowerCase().includes('owner') || c.jobTitle.toLowerCase().includes('director'));
    const hasVerifiedEmail = contacts.some((c) => c.email && c.emailConfidence >= 0.8);
    const hasVerifiedPhone = contacts.some((c) => c.phone && c.phoneConfidence >= 0.8);

    if (hasGM) contactabilityScore += 3;
    if (hasOwner) contactabilityScore += 3;
    if (hasVerifiedEmail) contactabilityScore += 2;
    if (hasVerifiedPhone) contactabilityScore += 2;
    contactabilityScore = Math.min(contactabilityScore, 10);

    // Sum total and clamp between 0 and 100
    const rawTotal = 
      hotelFitScore +
      sizeScore +
      ownershipScore +
      locationScore +
      categoryScore +
      technologyScore +
      pmsOpportunityScore +
      growthSignalScore +
      contactabilityScore -
      negativeSignalScore;

    const finalScore = Math.max(0, Math.min(100, Math.round(rawTotal * 0.95)));

    // Tier Assignment
    let tier: LeadTier = 'LOW';
    if (finalScore >= 90) tier = 'HOT';
    else if (finalScore >= 75) tier = 'HIGH';
    else if (finalScore >= 55) tier = 'MEDIUM';

    return {
      id: `score_${Date.now()}`,
      hotelId: hotel.id || '',
      hotelFitScore,
      sizeScore,
      ownershipScore,
      locationScore,
      categoryScore,
      technologyScore,
      pmsOpportunityScore,
      growthSignalScore,
      contactabilityScore,
      negativeSignalScore,
      finalScore,
      tier,
      reasoning: `Deterministic model calculated fit score of ${finalScore}/100 (${tier} priority) based on ${rooms} rooms, ${ownership} ownership, and PMS opportunity.`,
      calculatedAt: new Date().toISOString(),
      modelVersion: params.customConfig?.version || 'v1.0.0-retrod',
    };
  }
}
