import { HotelSignal, SignalType } from '@/types';

export class SignalDetectorEngine {
  // Recency Decay Formula
  calculateRecencyMultiplier(detectedAtIso: string): number {
    const detectedDate = new Date(detectedAtIso).getTime();
    const now = Date.now();
    const daysElapsed = Math.max(0, (now - detectedDate) / (1000 * 60 * 60 * 24));

    if (daysElapsed <= 30) return 1.00;
    if (daysElapsed <= 90) return 0.85;
    if (daysElapsed <= 180) return 0.65;
    if (daysElapsed <= 365) return 0.40;
    return 0.20;
  }

  // Detect and tag signals with decaying score
  detectSignals(params: {
    hotelName: string;
    websiteText?: string;
    pmsName?: string;
    hasNewWebsite?: boolean;
    jobPostings?: string[];
    roomCount?: number;
    ownership?: string;
  }): HotelSignal[] {
    const signals: HotelSignal[] = [];
    const now = new Date();

    // 1. PMS Unknown Opportunity Signal
    if (!params.pmsName || params.pmsName.toLowerCase() === 'unknown') {
      signals.push({
        id: `sig_${Date.now()}_1`,
        hotelId: '',
        signalType: 'pms_unknown',
        signalStrength: 'high',
        title: 'PMS Not Identified in Public Signatures',
        description: 'Property does not display modern cloud PMS badges or modern booking distributors. High likelihood of legacy system replacement opportunity.',
        detectedAt: new Date(now.getTime() - 2 * 86400000).toISOString(),
        confidence: 0.88,
        status: 'active',
        recencyMultiplier: 1.0,
      });
    }

    // 2. New Management / Hiring Signal
    if (params.jobPostings && params.jobPostings.length > 0) {
      signals.push({
        id: `sig_${Date.now()}_2`,
        hotelId: '',
        signalType: 'hiring',
        signalStrength: 'high',
        title: 'Key Operational Hiring Detected',
        description: `Recent job opening for: "${params.jobPostings[0]}". New leadership frequently evaluates tech stack upgrades in first 90 days.`,
        detectedAt: new Date(now.getTime() - 12 * 86400000).toISOString(),
        confidence: 0.92,
        status: 'active',
        recencyMultiplier: 1.0,
      });
    }

    // 3. Digital Gap / Booking Complexity Signal
    if (params.websiteText && (params.websiteText.includes('call to book') || params.websiteText.includes('email us for reservations'))) {
      signals.push({
        id: `sig_${Date.now()}_3`,
        hotelId: '',
        signalType: 'digital_gap',
        signalStrength: 'medium',
        title: 'Manual Booking Workflow Opportunity',
        description: 'Website indicates manual inquiry or unintegrated reservation flow. Strong candidate for direct booking engine and automated PMS.',
        detectedAt: new Date(now.getTime() - 20 * 86400000).toISOString(),
        confidence: 0.85,
        status: 'active',
        recencyMultiplier: 1.0,
      });
    }

    // 4. Expansion / Renovation Signal
    if (params.websiteText && (params.websiteText.includes('new wing') || params.websiteText.includes('renovated') || params.websiteText.includes('expanded'))) {
      signals.push({
        id: `sig_${Date.now()}_4`,
        hotelId: '',
        signalType: 'renovation',
        signalStrength: 'medium',
        title: 'Recent Property Renovation / Expansion',
        description: 'Property marketing highlights recent upgrade or capacity expansion.',
        detectedAt: new Date(now.getTime() - 45 * 86400000).toISOString(),
        confidence: 0.80,
        status: 'active',
        recencyMultiplier: 0.85,
      });
    }

    return signals;
  }
}
