export type UserRole = 'owner' | 'admin' | 'manager' | 'sales_rep' | 'viewer';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  website?: string;
  createdAt: string;
  updatedAt: string;
}

export type HotelType = 
  | 'hotel'
  | 'resort'
  | 'boutique'
  | 'hostel'
  | 'villa'
  | 'serviced_apartment'
  | 'guesthouse'
  | 'motel'
  | 'homestay'
  | 'business_hotel'
  | 'luxury_hotel'
  | 'budget_hotel'
  | 'other';

export type OwnershipType = 'independent' | 'chain' | 'group' | 'franchise' | 'unknown';

export type PMSStatus = 'confirmed' | 'probable' | 'possible' | 'unknown' | 'not_detected';

export type LeadTier = 'HOT' | 'HIGH' | 'MEDIUM' | 'LOW';

export type SignalType = 
  | 'new_hotel'
  | 'new_management'
  | 'expansion'
  | 'renovation'
  | 'rebranding'
  | 'new_website'
  | 'hiring'
  | 'technology_change'
  | 'multiple_properties'
  | 'booking_complexity'
  | 'digital_gap'
  | 'pms_unknown'
  | 'pms_outdated'
  | 'new_property'
  | 'ownership_change';

export type LeadStage = 
  | 'new'
  | 'researching'
  | 'qualified'
  | 'contacted'
  | 'replied'
  | 'meeting'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost'
  | 'nurture';

export type ActivityType = 
  | 'note'
  | 'email_sent'
  | 'email_received'
  | 'call'
  | 'meeting'
  | 'status_change'
  | 'research'
  | 'manual_verification'
  | 'score_override';

export interface HotelSource {
  id: string;
  hotelId: string;
  sourceType: 'google_places' | 'osm' | 'hotel_website' | 'booking_platform' | 'company_database' | 'apollo' | 'manual';
  sourceName: string;
  sourceUrl?: string;
  externalId?: string;
  rawData?: Record<string, unknown>;
  confidence: number;
  firstSeen: string;
  lastSeen: string;
  isCurrent: boolean;
}

export interface HotelEvidence {
  id: string;
  hotelId: string;
  category: 'room_count' | 'star_rating' | 'ownership' | 'pms' | 'booking_engine' | 'contact' | 'signal' | 'general';
  claim: string;
  value: string;
  sourceUrl?: string;
  sourceName: string;
  sourceExcerpt?: string;
  confidence: number;
  detectedBy: string;
  detectedAt: string;
  expiresAt?: string;
}

export interface HotelSignal {
  id: string;
  hotelId: string;
  signalType: SignalType;
  signalStrength: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  sourceUrl?: string;
  evidenceId?: string;
  detectedAt: string;
  expiresAt?: string;
  confidence: number;
  status: 'active' | 'archived' | 'disproven';
  recencyMultiplier?: number;
}

export interface Contact {
  id: string;
  hotelId: string;
  organizationId: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  jobTitle: string;
  department?: string;
  seniority?: 'c_level' | 'director' | 'manager' | 'staff' | 'owner';
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  emailConfidence: number;
  phoneConfidence: number;
  source: string;
  sourceUrl?: string;
  isDecisionMaker: boolean;
  decisionScore: number;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PMSProfile {
  id: string;
  hotelId: string;
  pmsName: string;
  pmsCategory?: string;
  confidence: number;
  detectionStatus: PMSStatus;
  evidenceSummary: string;
  detectedFeatures: string[];
  possibleSystems?: { name: string; probability: number }[];
  sourceUrls: string[];
  detectedAt: string;
  lastVerifiedAt?: string;
  manuallyOverridden?: boolean;
  overrideReason?: string;
  overrideBy?: string;
}

export interface LeadScore {
  id: string;
  hotelId: string;
  hotelFitScore: number;       // max 20
  sizeScore: number;           // max 20
  ownershipScore: number;      // max 15
  locationScore: number;       // max 10
  categoryScore: number;       // max 10
  technologyScore: number;     // max 10
  pmsOpportunityScore: number; // max 15
  growthSignalScore: number;   // max 15
  contactabilityScore: number; // max 10
  negativeSignalScore: number; // penalty 0-25
  finalScore: number;          // 0-100
  tier: LeadTier;
  reasoning?: string;
  calculatedAt: string;
  modelVersion: string;
}

export interface Hotel {
  id: string;
  organizationId: string;
  canonicalName: string;
  displayName: string;
  slug: string;
  description?: string;
  hotelType: HotelType;
  hotelCategory?: string[];
  starRating?: number;
  starRatingConfidence: number;
  estimatedRoomCount?: number;
  roomCountMin?: number;
  roomCountMax?: number;
  roomCountConfidence: number;
  ownershipType: OwnershipType;
  ownershipConfidence: number;
  chainName?: string;
  parentCompany?: string;
  website?: string;
  officialDomain?: string;
  phone?: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  latitude: number;
  longitude: number;
  bookingEngine?: string;
  bookingEngineConfidence: number;
  pmsDetected?: string;
  pmsConfidence: number;
  pmsStatus: PMSStatus;
  leadScore: number;
  leadTier: LeadTier;
  dataQualityScore: number; // 0-100%
  status: 'active' | 'archived' | 'duplicate' | 'needs_review';
  firstDiscoveredAt: string;
  lastVerifiedAt: string;
  createdAt: string;
  updatedAt: string;

  // Joined/Hydrated fields
  sources?: HotelSource[];
  evidence?: HotelEvidence[];
  signals?: HotelSignal[];
  contacts?: Contact[];
  pmsProfile?: PMSProfile;
  scoreBreakdown?: LeadScore;
  aiExplanation?: AIExplanation;
  crmLead?: Lead;
}

export interface AIExplanation {
  summary: string;
  whyNow: string[];
  evidenceStrength: 'high' | 'medium' | 'low';
  keyUncertainties: string[];
  recommendedContact?: string;
  recommendedAngle: string;
  recommendedNextAction: string;
  callBrief?: {
    overview: string;
    estimatedSize: string;
    propertyType: string;
    pmsClues: string;
    strongestOpportunity: string;
    decisionMakerTarget: string;
    whyNowContext: string;
    opener30s: string;
    discoveryQuestions: string[];
    potentialObjections: { objection: string; rebuttal: string }[];
  };
}

export interface SearchCampaign {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  country: string;
  states: string[];
  cities: string[];
  locations: string[];
  latitude?: number;
  longitude?: number;
  radiusKm: number;
  hotelTypes: HotelType[];
  starRatings: number[];
  minRooms: number;
  maxRooms: number;
  ownershipTypes: OwnershipType[];
  hotelCategories: string[];
  includeChains: boolean;
  excludeChains: boolean;
  targetPms?: string[];
  targetRegions?: string[];
  productTarget: 'pms' | 'booking_engine' | 'channel_manager' | 'revenue_management' | 'hotel_crm' | 'custom_software';
  targetSignals: SignalType[];
  status: 'draft' | 'ready' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  totalDiscovered: number;
  totalUnique: number;
  totalEnriched: number;
  totalQualified: number;
  totalHighPriority: number;
  totalHot: number;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

export interface DiscoveryJob {
  id: string;
  campaignId: string;
  status: 'queued' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  currentStep: string;
  progress: number; // 0-100
  totalSources: number;
  completedSources: number;
  failedSources: number;
  totalDiscovered: number;
  totalUnique: number;
  logs: { timestamp: string; level: 'info' | 'warn' | 'error' | 'success'; message: string; details?: unknown }[];
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface Lead {
  id: string;
  hotelId: string;
  contactId?: string;
  stage: LeadStage;
  ownerId?: string;
  ownerName?: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  nextAction: string;
  nextActionAt?: string;
  status: 'open' | 'closed_won' | 'closed_lost';
  dealValueEst?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;

  // Hydrated
  hotel?: Hotel;
  contact?: Contact;
  activities?: Activity[];
}

export interface Activity {
  id: string;
  leadId: string;
  hotelId: string;
  type: ActivityType;
  title: string;
  description: string;
  metadata?: Record<string, unknown>;
  performedBy: string;
  createdAt: string;
}

export interface EmailMessage {
  id: string;
  leadId: string;
  contactId?: string;
  hotelId: string;
  provider: string;
  providerMessageId?: string;
  toEmail: string;
  toName?: string;
  fromEmail: string;
  subject: string;
  body: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'queued' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed';
  verifiedEvidenceUsed: string[];
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  bouncedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface AgentRun {
  id: string;
  campaignId?: string;
  hotelId?: string;
  jobId?: string;
  agentName: string;
  status: 'running' | 'completed' | 'failed';
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  tokensUsed?: number;
  estimatedCost?: number;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
  modelVersion?: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
  ipHash?: string;
  createdAt: string;
}

export interface ScoringConfig {
  id: string;
  organizationId: string;
  version: string;
  name: string;
  weights: {
    roomCountFit: number;      // 20
    starRatingFit: number;     // 15
    independentOwnership: number; // 15
    targetCity: number;        // 10
    targetHotelType: number;   // 10
    pmsUnknown: number;        // 10
    pmsOutdated: number;       // 15
    pmsCompetitor: number;     // 5
    strongExistingPmsPenalty: number; // -10
    newManagementSignal: number; // 10
    expansionSignal: number;   // 10
    renovationSignal: number;  // 7
    newWebsiteSignal: number;  // 5
    hiringSignal: number;      // 5
    digitalGapSignal: number;  // 8
    gmIdentified: number;      // 5
    ownerIdentified: number;   // 5
    verifiedEmail: number;     // 5
    verifiedPhone: number;     // 5
    enterpriseChainPenalty: number; // -15
    outsideTargetPenalty: number;   // -20
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HotelChain {
  id: string;
  name: string;
  aliases: string[];
  parentCompany: string;
  tier: 'luxury' | 'upscale' | 'midscale' | 'economy';
  estimatedProperties: number;
}

export interface PMSCatalogItem {
  id: string;
  name: string;
  vendor: string;
  category: 'legacy_on_premise' | 'modern_cloud' | 'all_in_one' | 'custom';
  aliases: string[];
  technologySignatures: string[];
  bookingEngineSignatures: string[];
  jobTitleKeywords: string[];
}
