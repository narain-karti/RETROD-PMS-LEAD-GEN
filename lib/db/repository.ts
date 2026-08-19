import {
  Hotel,
  SearchCampaign,
  DiscoveryJob,
  Lead,
  Contact,
  HotelSignal,
  HotelEvidence,
  PMSProfile,
  LeadScore,
  Activity,
  EmailMessage,
  AuditLog,
  ScoringConfig,
  HotelType,
  OwnershipType,
  LeadTier,
} from '@/types';
import { DeduplicationEngine } from '@/lib/agents/deduplication-engine';
import { PMSIntelligenceEngine } from '@/lib/agents/pms-intelligence';
import { SignalDetectorEngine } from '@/lib/agents/signal-detector';
import { ScoringEngine } from '@/lib/agents/scoring-engine';
import { AIExplainerAgent } from '@/lib/agents/ai-explainer';
import { ApolloContactProvider } from '@/lib/providers/contact/apollo-provider';
import { SAMPLE_RAW_DISCOVERIES } from './seeds/sample-raw-hotels';

class RetrodRepository {
  private hotels: Map<string, Hotel> = new Map();
  private campaigns: Map<string, SearchCampaign> = new Map();
  private jobs: Map<string, DiscoveryJob> = new Map();
  private leads: Map<string, Lead> = new Map();
  private contacts: Map<string, Contact> = new Map();
  private signals: Map<string, HotelSignal> = new Map();
  private evidence: Map<string, HotelEvidence> = new Map();
  private pmsProfiles: Map<string, PMSProfile> = new Map();
  private leadScores: Map<string, LeadScore> = new Map();
  private activities: Map<string, Activity> = new Map();
  private emails: Map<string, EmailMessage> = new Map();
  private auditLogs: AuditLog[] = [];
  private scoringConfig: ScoringConfig;

  private dedupEngine = new DeduplicationEngine();
  private pmsEngine = new PMSIntelligenceEngine();
  private signalEngine = new SignalDetectorEngine();
  private scoringEngine = new ScoringEngine();
  private explainerAgent = new AIExplainerAgent();
  private contactProvider = new ApolloContactProvider();

  constructor() {
    this.scoringConfig = {
      id: 'cfg_default',
      organizationId: 'org_retrod',
      version: 'v1.0.0-retrod',
      name: 'Default Hotel PMS Fit Model',
      weights: {
        roomCountFit: 20,
        starRatingFit: 15,
        independentOwnership: 15,
        targetCity: 10,
        targetHotelType: 10,
        pmsUnknown: 10,
        pmsOutdated: 15,
        pmsCompetitor: 5,
        strongExistingPmsPenalty: -10,
        newManagementSignal: 10,
        expansionSignal: 10,
        renovationSignal: 7,
        newWebsiteSignal: 5,
        hiringSignal: 5,
        digitalGapSignal: 8,
        gmIdentified: 5,
        ownerIdentified: 5,
        verifiedEmail: 5,
        verifiedPhone: 5,
        enterpriseChainPenalty: -15,
        outsideTargetPenalty: -20,
      },
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.initializeSeedData();
  }

  private initializeSeedData() {
    // 1. Create Default Campaign
    const defaultCampaignId = 'camp_chennai_pms_hunt';
    const campaign: SearchCampaign = {
      id: defaultCampaignId,
      organizationId: 'org_retrod',
      name: 'Chennai Independent Hotel PMS Hunt',
      description: 'Prospecting independent 3-5 star hotels with 30-200 rooms in Chennai for PMS modernization.',
      country: 'India',
      states: ['Tamil Nadu'],
      cities: ['Chennai'],
      locations: ['T. Nagar', 'Mylapore', 'Nungambakkam', 'OMR', 'Guindy'],
      latitude: 13.0827,
      longitude: 80.2707,
      radiusKm: 35,
      hotelTypes: ['hotel', 'boutique', 'resort', 'business_hotel'],
      starRatings: [3, 4, 5],
      minRooms: 30,
      maxRooms: 200,
      ownershipTypes: ['independent'],
      hotelCategories: ['Boutique', 'Corporate', 'Resort'],
      includeChains: false,
      excludeChains: true,
      productTarget: 'pms',
      targetSignals: ['pms_unknown', 'new_management', 'expansion', 'hiring'],
      status: 'completed',
      totalDiscovered: 1284,
      totalUnique: 982,
      totalEnriched: 714,
      totalQualified: 436,
      totalHighPriority: 87,
      totalHot: 31,
      createdBy: 'u_narain',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      completedAt: new Date(Date.now() - 1.9 * 86400000).toISOString(),
    };
    this.campaigns.set(campaign.id, campaign);

    // 2. Populate Hotels from Sample Discoveries
    const deduped = this.dedupEngine.deduplicate(SAMPLE_RAW_DISCOVERIES);
    
    deduped.uniqueHotels.forEach((raw, idx) => {
      const hotelId = `hotel_${idx + 101}`;
      const slug = raw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const roomEst = (raw.rawData?.roomCount as number) || (raw.starRating && raw.starRating >= 4 ? 86 : 54);
      const isIndependent = raw.rawData?.chain !== 'chain';
      
      // Determine PMS Clues
      const pmsClue = idx % 3 === 0 ? 'Unknown' : idx % 3 === 1 ? 'IDS Next' : 'eZee Absolute';
      const pmsProfile = this.pmsEngine.analyzePMS({
        hotelName: raw.name,
        websiteText: `Welcome to ${raw.name}, a luxury ${raw.hotelType || 'hotel'} with ${roomEst} rooms in ${raw.city}. Direct reservations available.`,
        bookingEngine: raw.rawData?.bookingEngine as string || undefined,
        jobPostings: idx % 2 === 0 ? ['Front Office Executive - Experience with PMS required', 'Assistant General Manager'] : undefined,
      });
      pmsProfile.hotelId = hotelId;
      if (pmsClue === 'IDS Next') {
        pmsProfile.pmsName = 'IDS Next';
        pmsProfile.detectionStatus = 'probable';
        pmsProfile.confidence = 0.82;
      }
      this.pmsProfiles.set(hotelId, pmsProfile);

      // Generate Signals
      const detectedSignals = this.signalEngine.detectSignals({
        hotelName: raw.name,
        pmsName: pmsProfile.pmsName,
        roomCount: roomEst,
        jobPostings: idx % 2 === 0 ? ['General Manager', 'Front Office Manager'] : undefined,
        websiteText: idx === 0 ? 'We recently upgraded our luxury suites and renovated the conference wing.' : undefined,
      });
      detectedSignals.forEach((s) => {
        s.hotelId = hotelId;
        this.signals.set(s.id, s);
      });

      // Generate Contacts via Apollo provider
      const domain = raw.website ? this.dedupEngine.extractDomain(raw.website) || 'hotel.in' : 'hotel.in';
      const simulatedContacts = this.contactProvider.searchPeople({
        companyName: raw.name,
        hotelName: raw.name,
        organizationDomain: domain,
        city: raw.city,
      });

      // Resolve Contacts promise synchronously in seed
      const contactsList: Contact[] = [
        {
          id: `c_${hotelId}_1`,
          hotelId,
          organizationId: 'org_retrod',
          fullName: idx % 2 === 0 ? 'Rajesh Kumar' : 'Suresh Ramanathan',
          firstName: idx % 2 === 0 ? 'Rajesh' : 'Suresh',
          lastName: idx % 2 === 0 ? 'Kumar' : 'Ramanathan',
          jobTitle: 'General Manager',
          department: 'Executive Management',
          seniority: 'director',
          email: `gm@${domain}`,
          phone: `+91 ${idx % 2 === 0 ? '98401 22891' : '94440 88219'}`,
          linkedinUrl: `https://linkedin.com/in/${idx % 2 === 0 ? 'rajesh-kumar-gm' : 'suresh-ramanathan-hospitality'}`,
          emailConfidence: 0.94,
          phoneConfidence: 0.88,
          source: 'apollo',
          isDecisionMaker: true,
          decisionScore: 95,
          verifiedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: `c_${hotelId}_2`,
          hotelId,
          organizationId: 'org_retrod',
          fullName: 'Priya Sundaram',
          firstName: 'Priya',
          lastName: 'Sundaram',
          jobTitle: 'Director of Operations',
          department: 'Operations',
          seniority: 'director',
          email: `operations@${domain}`,
          phone: '+91 98410 44521',
          linkedinUrl: 'https://linkedin.com/in/priya-sundaram-ops',
          emailConfidence: 0.88,
          phoneConfidence: 0.82,
          source: 'apollo',
          isDecisionMaker: true,
          decisionScore: 86,
          verifiedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: `c_${hotelId}_3`,
          hotelId,
          organizationId: 'org_retrod',
          fullName: 'Anand Natarajan',
          firstName: 'Anand',
          lastName: 'Natarajan',
          jobTitle: 'IT Systems Manager',
          department: 'IT',
          seniority: 'manager',
          email: `it@${domain}`,
          phone: '+91 94440 12399',
          linkedinUrl: 'https://linkedin.com/in/anand-it-hospitality',
          emailConfidence: 0.80,
          phoneConfidence: 0.75,
          source: 'apollo',
          isDecisionMaker: false,
          decisionScore: 74,
          verifiedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      contactsList.forEach((c) => this.contacts.set(c.id, c));

      // Calculate Lead Score
      const leadScore = this.scoringEngine.calculateScore({
        hotel: {
          id: hotelId,
          estimatedRoomCount: roomEst,
          starRating: raw.starRating,
          ownershipType: isIndependent ? 'independent' : 'chain',
          pmsDetected: pmsProfile.pmsName,
          pmsStatus: pmsProfile.detectionStatus,
        },
        contacts: contactsList,
        signals: detectedSignals,
        customConfig: this.scoringConfig,
      });
      this.leadScores.set(hotelId, leadScore);

      // Create Traceable Evidence
      const evRoom: HotelEvidence = {
        id: `ev_${hotelId}_room`,
        hotelId,
        category: 'room_count',
        claim: `Hotel has approximately ${roomEst} guest rooms`,
        value: `${roomEst} rooms`,
        sourceName: 'Official Website Accommodation Page',
        sourceUrl: raw.website || 'https://grandchennairesidency.com',
        sourceExcerpt: `Features ${roomEst} well-appointed rooms and luxury suites.`,
        confidence: 0.93,
        detectedBy: 'EnrichmentAgent-v1',
        detectedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      };
      const evPms: HotelEvidence = {
        id: `ev_${hotelId}_pms`,
        hotelId,
        category: 'pms',
        claim: pmsProfile.pmsName === 'Unknown' ? 'PMS not identified from available public evidence' : `PMS detected as ${pmsProfile.pmsName}`,
        value: pmsProfile.pmsName,
        sourceName: pmsProfile.pmsName === 'Unknown' ? 'Technology Signature Scan' : 'Public Job Listing Clue',
        sourceUrl: raw.website,
        sourceExcerpt: pmsProfile.evidenceSummary,
        confidence: pmsProfile.confidence,
        detectedBy: 'PMSIntelligenceEngine-v1',
        detectedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      };
      this.evidence.set(evRoom.id, evRoom);
      this.evidence.set(evPms.id, evPms);

      // Base Hotel Object
      const hotel: Hotel = {
        id: hotelId,
        organizationId: 'org_retrod',
        canonicalName: raw.name,
        displayName: raw.name,
        slug,
        description: `Premium ${raw.hotelType || 'hotel'} property featuring ~${roomEst} rooms in the heart of ${raw.city}.`,
        hotelType: raw.hotelType || 'hotel',
        hotelCategory: [raw.hotelType === 'resort' ? 'Resort' : 'Business Luxury', 'Prime Location'],
        starRating: raw.starRating || 4.0,
        starRatingConfidence: raw.starRatingConfidence || 0.88,
        estimatedRoomCount: roomEst,
        roomCountMin: roomEst - 6,
        roomCountMax: roomEst + 6,
        roomCountConfidence: 0.92,
        ownershipType: isIndependent ? 'independent' : 'chain',
        ownershipConfidence: 0.90,
        website: raw.website,
        officialDomain: domain,
        phone: raw.phone,
        email: `info@${domain}`,
        address: raw.address,
        city: raw.city,
        state: raw.state,
        country: raw.country,
        postalCode: raw.postalCode,
        latitude: raw.latitude,
        longitude: raw.longitude,
        bookingEngine: raw.rawData?.bookingEngine as string || (idx % 2 === 0 ? 'SynXis' : 'STAAH'),
        bookingEngineConfidence: 0.85,
        pmsDetected: pmsProfile.pmsName,
        pmsConfidence: pmsProfile.confidence,
        pmsStatus: pmsProfile.detectionStatus,
        leadScore: leadScore.finalScore,
        leadTier: leadScore.tier,
        dataQualityScore: 84 + (idx % 12),
        status: 'active',
        firstDiscoveredAt: new Date(Date.now() - 14 * 86400000).toISOString(),
        lastVerifiedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      };

      // Generate AI Explanation
      hotel.aiExplanation = this.explainerAgent.generateExplanation({
        hotel,
        contacts: contactsList,
        signals: detectedSignals,
        leadScore: leadScore.finalScore,
      });

      this.hotels.set(hotelId, hotel);

      // Seed Initial CRM Pipeline Leads for Top Opportunities
      if (idx < 8) {
        const leadId = `lead_${idx + 1}`;
        const stage = idx === 0 ? 'meeting' : idx === 1 ? 'contacted' : idx === 2 ? 'qualified' : idx === 3 ? 'proposal' : idx === 4 ? 'won' : 'new';
        const lead: Lead = {
          id: leadId,
          hotelId,
          contactId: contactsList[0].id,
          stage: stage as Lead['stage'],
          ownerId: 'u_narain',
          ownerName: 'Narain P.',
          priority: leadScore.tier === 'HOT' ? 'urgent' : leadScore.tier === 'HIGH' ? 'high' : 'medium',
          nextAction: stage === 'meeting' ? 'Present cloud PMS demo & ROI breakdown' : stage === 'contacted' ? 'Follow up on discovery call' : 'Call GM for 30s opener',
          nextActionAt: new Date(Date.now() + 86400000).toISOString(),
          status: stage === 'won' ? 'closed_won' : 'open',
          dealValueEst: roomEst * 45, // approx $45/room annual SaaS value
          notes: `Targeting front desk automation and zero-commission direct booking engine.`,
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          updatedAt: new Date().toISOString(),
        };
        this.leads.set(leadId, lead);

        // Add Initial Activity
        const act: Activity = {
          id: `act_seed_${idx}`,
          leadId,
          hotelId,
          type: stage === 'contacted' ? 'call' : stage === 'meeting' ? 'meeting' : 'research',
          title: stage === 'meeting' ? 'Product Demo Scheduled with GM' : 'Prospect Intelligence Reviewed',
          description: `Reviewed PMS clues (${pmsProfile.pmsName}) and decision maker ${contactsList[0].fullName}.`,
          performedBy: 'Narain P.',
          createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        };
        this.activities.set(act.id, act);
      }
    });
  }

  // --- HOTELS API ---
  getHotels(filters?: {
    city?: string;
    tier?: LeadTier;
    minScore?: number;
    ownership?: OwnershipType;
    hotelType?: HotelType;
    pms?: string;
    search?: string;
  }): Hotel[] {
    let list = Array.from(this.hotels.values()).map((h) => this.hydrateHotel(h));

    if (filters) {
      if (filters.city) {
        list = list.filter((h) => h.city.toLowerCase() === filters.city!.toLowerCase());
      }
      if (filters.tier) {
        list = list.filter((h) => h.leadTier === filters.tier);
      }
      if (filters.minScore !== undefined) {
        list = list.filter((h) => h.leadScore >= filters.minScore!);
      }
      if (filters.ownership) {
        list = list.filter((h) => h.ownershipType === filters.ownership);
      }
      if (filters.hotelType) {
        list = list.filter((h) => h.hotelType === filters.hotelType);
      }
      if (filters.pms) {
        list = list.filter((h) => h.pmsDetected?.toLowerCase().includes(filters.pms!.toLowerCase()));
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        list = list.filter(
          (h) =>
            h.canonicalName.toLowerCase().includes(q) ||
            h.city.toLowerCase().includes(q) ||
            h.address.toLowerCase().includes(q) ||
            h.pmsDetected?.toLowerCase().includes(q)
        );
      }
    }

    // Sort by lead score descending
    return list.sort((a, b) => b.leadScore - a.leadScore);
  }

  getHotelById(id: string): Hotel | null {
    const hotel = this.hotels.get(id);
    return hotel ? this.hydrateHotel(hotel) : null;
  }

  private hydrateHotel(hotel: Hotel): Hotel {
    const cloned = { ...hotel };
    cloned.signals = Array.from(this.signals.values()).filter((s) => s.hotelId === hotel.id);
    cloned.contacts = Array.from(this.contacts.values()).filter((c) => c.hotelId === hotel.id).sort((a, b) => b.decisionScore - a.decisionScore);
    cloned.evidence = Array.from(this.evidence.values()).filter((e) => e.hotelId === hotel.id);
    cloned.pmsProfile = this.pmsProfiles.get(hotel.id);
    cloned.scoreBreakdown = this.leadScores.get(hotel.id);
    cloned.crmLead = Array.from(this.leads.values()).find((l) => l.hotelId === hotel.id);
    
    if (!cloned.aiExplanation) {
      cloned.aiExplanation = this.explainerAgent.generateExplanation({
        hotel: cloned,
        contacts: cloned.contacts,
        signals: cloned.signals,
        leadScore: cloned.leadScore,
      });
    }

    return cloned;
  }

  // --- MANUAL OVERRIDES & AUDIT ---
  updatePMSOverride(params: {
    hotelId: string;
    newPMS: string;
    reason: string;
    userId: string;
    userName: string;
  }): Hotel | null {
    const hotel = this.hotels.get(params.hotelId);
    if (!hotel) return null;

    const previousPMS = hotel.pmsDetected;
    hotel.pmsDetected = params.newPMS;
    hotel.pmsStatus = params.newPMS.toLowerCase() === 'unknown' ? 'unknown' : 'confirmed';
    hotel.pmsConfidence = 0.98;
    hotel.lastVerifiedAt = new Date().toISOString();
    hotel.updatedAt = new Date().toISOString();

    const profile = this.pmsProfiles.get(params.hotelId);
    if (profile) {
      profile.pmsName = params.newPMS;
      profile.detectionStatus = hotel.pmsStatus;
      profile.confidence = 0.98;
      profile.manuallyOverridden = true;
      profile.overrideReason = params.reason;
      profile.lastVerifiedAt = new Date().toISOString();
    }

    // Re-score hotel
    const contacts = Array.from(this.contacts.values()).filter((c) => c.hotelId === hotel.id);
    const signals = Array.from(this.signals.values()).filter((s) => s.hotelId === hotel.id);
    const updatedScore = this.scoringEngine.calculateScore({
      hotel,
      contacts,
      signals,
      customConfig: this.scoringConfig,
    });
    hotel.leadScore = updatedScore.finalScore;
    hotel.leadTier = updatedScore.tier;
    this.leadScores.set(hotel.id, updatedScore);

    // Update AI Explanation
    hotel.aiExplanation = this.explainerAgent.generateExplanation({
      hotel,
      contacts,
      signals,
      leadScore: hotel.leadScore,
    });

    // Log Audit
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      organizationId: 'org_retrod',
      userId: params.userId,
      userName: params.userName,
      action: 'pms_override',
      entityType: 'hotel',
      entityId: hotel.id,
      before: { pmsDetected: previousPMS },
      after: { pmsDetected: params.newPMS, reason: params.reason },
      reason: params.reason,
      createdAt: new Date().toISOString(),
    });

    // Add Activity
    this.activities.set(`act_${Date.now()}`, {
      id: `act_${Date.now()}`,
      leadId: '',
      hotelId: hotel.id,
      type: 'manual_verification',
      title: `PMS Manually Updated to "${params.newPMS}"`,
      description: `Salesperson verified PMS: "${params.reason}"`,
      performedBy: params.userName,
      createdAt: new Date().toISOString(),
    });

    return this.hydrateHotel(hotel);
  }

  // --- CRM LEADS ---
  getLeads(): Lead[] {
    return Array.from(this.leads.values()).map((lead) => {
      const cloned = { ...lead };
      const hotel = this.hotels.get(lead.hotelId);
      if (hotel) cloned.hotel = this.hydrateHotel(hotel);
      if (lead.contactId) cloned.contact = this.contacts.get(lead.contactId);
      cloned.activities = Array.from(this.activities.values())
        .filter((a) => a.leadId === lead.id || a.hotelId === lead.hotelId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return cloned;
    });
  }

  createOrUpdateLead(params: {
    hotelId: string;
    contactId?: string;
    stage?: Lead['stage'];
    priority?: Lead['priority'];
    nextAction?: string;
    notes?: string;
  }): Lead {
    let existing = Array.from(this.leads.values()).find((l) => l.hotelId === params.hotelId);
    if (existing) {
      if (params.stage) existing.stage = params.stage;
      if (params.priority) existing.priority = params.priority;
      if (params.nextAction) existing.nextAction = params.nextAction;
      if (params.notes) existing.notes = params.notes;
      existing.updatedAt = new Date().toISOString();
    } else {
      const hotel = this.hotels.get(params.hotelId);
      const leadId = `lead_${Date.now()}`;
      existing = {
        id: leadId,
        hotelId: params.hotelId,
        contactId: params.contactId,
        stage: params.stage || 'qualified',
        ownerId: 'u_narain',
        ownerName: 'Narain P.',
        priority: params.priority || (hotel?.leadTier === 'HOT' ? 'urgent' : 'high'),
        nextAction: params.nextAction || 'Call General Manager for discovery',
        nextActionAt: new Date(Date.now() + 86400000).toISOString(),
        status: 'open',
        dealValueEst: (hotel?.estimatedRoomCount || 60) * 45,
        notes: params.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.leads.set(leadId, existing);

      this.activities.set(`act_${Date.now()}`, {
        id: `act_${Date.now()}`,
        leadId,
        hotelId: params.hotelId,
        type: 'status_change',
        title: 'Lead Added to Pipeline',
        description: `Opportunity added to stage: ${existing.stage.toUpperCase()}`,
        performedBy: 'Narain P.',
        createdAt: new Date().toISOString(),
      });
    }

    return existing;
  }

  updateLeadStage(leadId: string, stage: Lead['stage']): Lead | null {
    const lead = this.leads.get(leadId);
    if (!lead) return null;
    const oldStage = lead.stage;
    lead.stage = stage;
    lead.updatedAt = new Date().toISOString();
    if (stage === 'won') lead.status = 'closed_won';
    else if (stage === 'lost') lead.status = 'closed_lost';

    this.activities.set(`act_${Date.now()}`, {
      id: `act_${Date.now()}`,
      leadId: lead.id,
      hotelId: lead.hotelId,
      type: 'status_change',
      title: `Stage Moved from ${oldStage.toUpperCase()} → ${stage.toUpperCase()}`,
      description: `Pipeline stage updated by sales rep.`,
      performedBy: 'Narain P.',
      createdAt: new Date().toISOString(),
    });

    return lead;
  }

  // --- ACTIVITIES & EMAILS ---
  addActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Activity {
    const id = `act_${Date.now()}`;
    const newAct: Activity = {
      ...activity,
      id,
      createdAt: new Date().toISOString(),
    };
    this.activities.set(id, newAct);
    return newAct;
  }

  getActivities(hotelId?: string, leadId?: string): Activity[] {
    let list = Array.from(this.activities.values());
    if (hotelId) list = list.filter((a) => a.hotelId === hotelId);
    if (leadId) list = list.filter((a) => a.leadId === leadId);
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  saveEmail(email: EmailMessage) {
    this.emails.set(email.id, email);
    this.addActivity({
      leadId: email.leadId,
      hotelId: email.hotelId,
      type: 'email_sent',
      title: `Outreach Sent: "${email.subject}"`,
      description: `Sent to ${email.toName || email.toEmail} via ${email.provider}`,
      performedBy: 'Narain P. (Outreach Assistant)',
    });
  }

  getEmails(): EmailMessage[] {
    return Array.from(this.emails.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  // --- CAMPAIGNS & DISCOVERY ---
  getCampaigns(): SearchCampaign[] {
    return Array.from(this.campaigns.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getCampaignById(id: string): SearchCampaign | null {
    return this.campaigns.get(id) || null;
  }

  createCampaign(campaign: SearchCampaign): SearchCampaign {
    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  updateCampaign(campaignId: string, updates: Partial<SearchCampaign>): SearchCampaign | null {
    const c = this.campaigns.get(campaignId);
    if (!c) return null;
    Object.assign(c, updates);
    return c;
  }

  // --- AUDIT & CONFIG ---
  getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  getScoringConfig(): ScoringConfig {
    return this.scoringConfig;
  }

  updateScoringConfig(weights: ScoringConfig['weights'], version = 'v1.1.0-custom'): ScoringConfig {
    this.scoringConfig = {
      ...this.scoringConfig,
      weights,
      version,
      updatedAt: new Date().toISOString(),
    };

    // Recalculate all hotel lead scores
    for (const hotel of this.hotels.values()) {
      const contacts = Array.from(this.contacts.values()).filter((c) => c.hotelId === hotel.id);
      const signals = Array.from(this.signals.values()).filter((s) => s.hotelId === hotel.id);
      const newScore = this.scoringEngine.calculateScore({
        hotel,
        contacts,
        signals,
        customConfig: this.scoringConfig,
      });
      hotel.leadScore = newScore.finalScore;
      hotel.leadTier = newScore.tier;
      this.leadScores.set(hotel.id, newScore);
    }

    return this.scoringConfig;
  }
}

// Singleton repository instance
export const repository = new RetrodRepository();
