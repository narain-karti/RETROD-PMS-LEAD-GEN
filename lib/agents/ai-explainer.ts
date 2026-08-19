import { AIExplanation, Hotel, Contact, HotelSignal } from '@/types';

export class AIExplainerAgent {
  generateExplanation(params: {
    hotel: Hotel;
    contacts?: Contact[];
    signals?: HotelSignal[];
    leadScore: number;
  }): AIExplanation {
    const { hotel, contacts = [], signals = [], leadScore } = params;
    const rooms = hotel.estimatedRoomCount || 80;
    const ownership = hotel.ownershipType || 'independent';
    const city = hotel.city || 'Chennai';
    const pms = hotel.pmsDetected || 'Unknown';

    // Primary decision maker contact
    const topContact = contacts.find((c) => c.isDecisionMaker) || contacts[0];
    const contactName = topContact ? `${topContact.fullName} (${topContact.jobTitle})` : 'General Manager / Hotel Owner';

    // Build whyNow bullet points
    const whyNow: string[] = [];
    if (signals.some((s) => s.signalType === 'new_management' || s.signalType === 'hiring')) {
      whyNow.push('Recent management/operational leadership change detected — ideal 90-day window for tech re-evaluation.');
    }
    if (signals.some((s) => s.signalType === 'digital_gap')) {
      whyNow.push('Property exhibits manual booking friction and fragmented OTA channel management.');
    }
    if (signals.some((s) => s.signalType === 'renovation' || s.signalType === 'expansion')) {
      whyNow.push('Recent property expansion indicates active investment budget.');
    }
    if (pms.toLowerCase() === 'unknown') {
      whyNow.push('No modern cloud PMS signature identified; legacy on-premise system displacement opportunity.');
    }

    if (whyNow.length === 0) {
      whyNow.push('Independent property with high autonomous decision-making authority.');
    }

    const keyUncertainties: string[] = [];
    if (hotel.pmsConfidence < 0.70) {
      keyUncertainties.push('Exact PMS version requires confirmation during initial discovery call.');
    }
    if (!topContact?.email) {
      keyUncertainties.push('Direct verified email pending; phone outreach recommended.');
    }

    const recommendedAngle = ownership === 'independent'
      ? `Pitch direct booking uplift, zero-commission reservations, and automated night audit without costly enterprise IT overhead.`
      : `Highlight multi-property reporting, centralized rate distribution, and unified guest profiles.`;

    const recommendedNextAction = topContact?.phone
      ? `Call ${topContact.fullName} (${topContact.jobTitle}) at ${topContact.phone} using the 30-second call opener.`
      : `Initiate outreach to ${topContact?.fullName || 'General Manager'} via LinkedIn and corporate phone.`;

    return {
      summary: `High-value ${rooms}-room ${ownership} ${hotel.starRating ? `${hotel.starRating}★` : ''} hotel in ${city}. Scored ${leadScore}/100 with ${hotel.dataQualityScore}% verified evidence confidence.`,
      whyNow,
      evidenceStrength: hotel.dataQualityScore >= 80 ? 'high' : 'medium',
      keyUncertainties,
      recommendedContact: contactName,
      recommendedAngle,
      recommendedNextAction,
      callBrief: {
        overview: `${hotel.displayName} (${rooms} rooms, ${hotel.starRating || 4}★ ${ownership} property in ${city})`,
        estimatedSize: `~${rooms} rooms`,
        propertyType: `${ownership === 'independent' ? 'Independent' : 'Chain'} ${hotel.hotelType}`,
        pmsClues: pms === 'Unknown' ? 'Unknown (Likely Legacy On-Premise or IDS Next)' : `${pms} (${Math.round(hotel.pmsConfidence * 100)}% confidence)`,
        strongestOpportunity: 'Eliminate reservation friction, centralize OTA channel management, and modernize guest check-in.',
        decisionMakerTarget: contactName,
        whyNowContext: whyNow[0] || 'Active hospitality tech review cycle',
        opener30s: `"Hi ${topContact?.firstName || 'there'}, this is Narain calling from Retrod. I noticed ${hotel.displayName}'s recent growth in ${city} and was looking at how you handle direct bookings and channel distribution for your ${rooms} rooms. We help independent hotels in ${city} automate their front desk and eliminate OTA double-bookings without enterprise complexity. Do you have two minutes to compare notes?"`,
        discoveryQuestions: [
          'Which PMS are you currently running at the front desk, and is it cloud-based or on a local server?',
          'How much time does your team spend manually updating room rates across OTAs like MakeMyTrip, Agoda, and Booking.com?',
          'Are your direct website inquiries and front-desk reservations automatically synchronized in real time?',
          'If you could change one thing about your current check-in and billing workflow, what would it be?',
        ],
        potentialObjections: [
          {
            objection: '"We already have a system that works fine."',
            rebuttal: '"Understood! Many GMs we work with in the area said the same until they realized they were losing 3-4 hours daily reconciling OTA commissions and manual night audits. What system are you currently on?"',
          },
          {
            objection: '"Staff training and migration is too painful."',
            rebuttal: '"That is our biggest priority — our onboarding is done in under 48 hours with 24/7 dedicated regional support so your front desk never experiences downtime."',
          },
        ],
      },
    };
  }
}
