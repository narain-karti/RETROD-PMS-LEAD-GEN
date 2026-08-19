import { PMSProfile, PMSStatus } from '@/types';

export interface PMSSignature {
  name: string;
  vendor: string;
  category: string;
  webKeywords: string[];
  bookingEngineMatches: string[];
  jobKeywords: string[];
}

export const PMS_SIGNATURES: PMSSignature[] = [
  {
    name: 'Oracle Opera / Opera Cloud',
    vendor: 'Oracle Hospitality',
    category: 'Enterprise / Legacy / Cloud',
    webKeywords: ['opera', 'oracle hospitality', 'opera cloud', 'micros fidelio', 'opms'],
    bookingEngineMatches: ['opera', 'oracle', 'synxis'],
    jobKeywords: ['opera pms', 'opera cloud', 'opera certified', 'micros fidelio', 'opera version'],
  },
  {
    name: 'Cloudbeds',
    vendor: 'Cloudbeds Inc.',
    category: 'Modern Cloud PMS',
    webKeywords: ['cloudbeds', 'hotels.cloudbeds.com', 'cb-booking'],
    bookingEngineMatches: ['cloudbeds', 'cloudbeds booking widget'],
    jobKeywords: ['cloudbeds', 'cloudbeds pms'],
  },
  {
    name: 'Mews',
    vendor: 'Mews Hospitality',
    category: 'Next-Gen Cloud PMS',
    webKeywords: ['mews', 'mews.li', 'app.mews.com', 'mews-distributor'],
    bookingEngineMatches: ['mews distributor', 'mews booking'],
    jobKeywords: ['mews', 'mews commander'],
  },
  {
    name: 'eZee Absolute / eZee FrontDesk',
    vendor: 'eZee Technosys (Yanolja Cloud)',
    category: 'Midscale / Cloud & On-Premise',
    webKeywords: ['ezeetechnosys', 'ezee absolute', 'live.ipms247.com', 'ezee reservation'],
    bookingEngineMatches: ['ezeereservation', 'ipms247'],
    jobKeywords: ['ezee absolute', 'ezee frontdesk', 'ezee pms'],
  },
  {
    name: 'Hotelogix',
    vendor: 'Hotelogix Inc.',
    category: 'Cloud PMS for Independent Hotels',
    webKeywords: ['hotelogix', 'stay.hotelogix.com', 'hotelogix.net'],
    bookingEngineMatches: ['hotelogix web booking engine'],
    jobKeywords: ['hotelogix', 'hotelogix pms'],
  },
  {
    name: 'IDS Next / Fortune PMS',
    vendor: 'IDS Next Business Solutions',
    category: 'Heritage Enterprise PMS (India & MEA)',
    webKeywords: ['idsnext', 'ids next', 'fortune next', 'ids fortune enterprise'],
    bookingEngineMatches: ['ids booking', 'fortune portal'],
    jobKeywords: ['ids next', 'fortune pms', 'ids software', 'fortune next pms'],
  },
  {
    name: 'StayNTouch',
    vendor: 'StayNTouch (Rover PMS)',
    category: 'Mobile-First Cloud PMS',
    webKeywords: ['stayntouch', 'rover pms', 'stay-n-touch'],
    bookingEngineMatches: ['stayntouch guest kiosk'],
    jobKeywords: ['stayntouch', 'rover pms'],
  },
  {
    name: 'Protel',
    vendor: 'Planet / Protel Hotelsoftware',
    category: 'Traditional European & International PMS',
    webKeywords: ['protel', 'protel.net', 'protel cloud'],
    bookingEngineMatches: ['protel WBE'],
    jobKeywords: ['protel pms', 'protel on-premise'],
  },
  {
    name: 'RMS Cloud',
    vendor: 'RMS Hospitality Cloud',
    category: 'Cloud PMS & Holiday Park Software',
    webKeywords: ['rmscloud', 'rms hotel', 'rms hospitality'],
    bookingEngineMatches: ['rms web booking'],
    jobKeywords: ['rms cloud pms'],
  },
];

export class PMSIntelligenceEngine {
  analyzePMS(params: {
    hotelName: string;
    websiteText?: string;
    bookingEngine?: string;
    jobPostings?: string[];
    technologySignatures?: string[];
  }): PMSProfile {
    const combinedText = [
      params.websiteText || '',
      params.bookingEngine || '',
      ...(params.jobPostings || []),
      ...(params.technologySignatures || []),
    ].join(' ').toLowerCase();

    const matchedScores: { pms: PMSSignature; score: number; evidence: string[] }[] = [];

    for (const sig of PMS_SIGNATURES) {
      let score = 0;
      const evidence: string[] = [];

      // Check Job Posting Keywords (Strongest public signal)
      for (const kw of sig.jobKeywords) {
        if (combinedText.includes(kw)) {
          score += 45;
          evidence.push(`Job listing explicitly requires experience with "${kw}"`);
        }
      }

      // Check Website/Tech Signatures
      for (const kw of sig.webKeywords) {
        if (combinedText.includes(kw)) {
          score += 35;
          evidence.push(`Website technology analysis matches signature "${kw}"`);
        }
      }

      // Check Booking Engine integration
      if (params.bookingEngine) {
        const beLower = params.bookingEngine.toLowerCase();
        for (const beMatch of sig.bookingEngineMatches) {
          if (beLower.includes(beMatch)) {
            score += 30;
            evidence.push(`Booking engine integration matches "${beMatch}"`);
          }
        }
      }

      if (score > 0) {
        matchedScores.push({ pms: sig, score, evidence });
      }
    }

    // Sort by match score
    matchedScores.sort((a, b) => b.score - a.score);

    if (matchedScores.length > 0) {
      const top = matchedScores[0];
      let detectionStatus: PMSStatus = 'possible';
      let confidence = 0.60;

      if (top.score >= 70) {
        detectionStatus = 'confirmed';
        confidence = 0.92;
      } else if (top.score >= 40) {
        detectionStatus = 'probable';
        confidence = 0.78;
      }

      const possibleSystems = matchedScores.map((m) => ({
        name: m.pms.name,
        probability: Math.min(Math.round((m.score / 100) * 100), 95),
      }));

      return {
        id: `pms_${Date.now()}`,
        hotelId: '',
        pmsName: top.pms.name,
        pmsCategory: top.pms.category,
        confidence,
        detectionStatus,
        evidenceSummary: top.evidence.join('; '),
        detectedFeatures: [top.pms.category, `${detectionStatus.toUpperCase()} match`],
        possibleSystems,
        sourceUrls: [],
        detectedAt: new Date().toISOString(),
        lastVerifiedAt: new Date().toISOString(),
      };
    }

    // PMS Unknown fallback (Guardrail: Never claim "Hotel has no PMS")
    return {
      id: `pms_${Date.now()}`,
      hotelId: '',
      pmsName: 'Unknown',
      pmsCategory: 'Unidentified Technology',
      confidence: 0.65,
      detectionStatus: 'unknown',
      evidenceSummary: 'PMS not identified from available public evidence. Booking engine and front-office tech require discovery verification.',
      detectedFeatures: ['PMS Opportunity Candidate', 'Needs Sales Verification'],
      possibleSystems: [
        { name: 'IDS Next / Legacy On-Premise', probability: 28 },
        { name: 'eZee Absolute', probability: 22 },
        { name: 'Opera (On-Premise)', probability: 18 },
        { name: 'Custom / Spreadsheet / Manual', probability: 32 },
      ],
      sourceUrls: [],
      detectedAt: new Date().toISOString(),
      lastVerifiedAt: new Date().toISOString(),
    };
  }
}
