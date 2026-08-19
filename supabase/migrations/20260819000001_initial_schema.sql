-- Retrod PMS Lead Gen / Hospitality Prospect Intelligence Platform (HPI)
-- Initial PostgreSQL + PostGIS Schema Migration

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. Organizations
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    industry VARCHAR(100) DEFAULT 'Hospitality SaaS',
    website VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'sales_rep' CHECK (role IN ('owner', 'admin', 'manager', 'sales_rep', 'viewer')),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Search Campaigns
CREATE TABLE IF NOT EXISTS search_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    states TEXT[] DEFAULT '{}',
    cities TEXT[] DEFAULT '{}',
    locations TEXT[] DEFAULT '{}',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    radius_km INTEGER DEFAULT 25,
    hotel_types TEXT[] DEFAULT '{"hotel","resort","boutique","business_hotel"}',
    star_ratings INTEGER[] DEFAULT '{3,4,5}',
    min_rooms INTEGER DEFAULT 30,
    max_rooms INTEGER DEFAULT 200,
    ownership_types TEXT[] DEFAULT '{"independent"}',
    hotel_categories TEXT[] DEFAULT '{}',
    include_chains BOOLEAN DEFAULT FALSE,
    exclude_chains BOOLEAN DEFAULT TRUE,
    target_pms TEXT[] DEFAULT '{}',
    target_regions TEXT[] DEFAULT '{}',
    product_target VARCHAR(100) DEFAULT 'pms',
    target_signals TEXT[] DEFAULT '{"pms_unknown","new_management","expansion","hiring"}',
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft','ready','running','paused','completed','failed','cancelled')),
    total_discovered INTEGER DEFAULT 0,
    total_unique INTEGER DEFAULT 0,
    total_enriched INTEGER DEFAULT 0,
    total_qualified INTEGER DEFAULT 0,
    total_high_priority INTEGER DEFAULT 0,
    total_hot INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 4. Discovery Jobs
CREATE TABLE IF NOT EXISTS discovery_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES search_campaigns(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'queued' CHECK (status IN ('queued','running','paused','completed','failed','cancelled')),
    current_step VARCHAR(100) DEFAULT 'initialized',
    progress INTEGER DEFAULT 0,
    total_sources INTEGER DEFAULT 0,
    completed_sources INTEGER DEFAULT 0,
    failed_sources INTEGER DEFAULT 0,
    total_discovered INTEGER DEFAULT 0,
    total_unique INTEGER DEFAULT 0,
    logs JSONB DEFAULT '[]'::jsonb,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT
);

-- 5. Hotels
CREATE TABLE IF NOT EXISTS hotels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    canonical_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    hotel_type VARCHAR(100) DEFAULT 'hotel',
    hotel_category TEXT[] DEFAULT '{}',
    star_rating NUMERIC(2,1),
    star_rating_confidence NUMERIC(3,2) DEFAULT 0.50,
    estimated_room_count INTEGER,
    room_count_min INTEGER,
    room_count_max INTEGER,
    room_count_confidence NUMERIC(3,2) DEFAULT 0.50,
    ownership_type VARCHAR(50) DEFAULT 'unknown' CHECK (ownership_type IN ('independent','chain','group','franchise','unknown')),
    ownership_confidence NUMERIC(3,2) DEFAULT 0.50,
    chain_name VARCHAR(255),
    parent_company VARCHAR(255),
    website TEXT,
    official_domain VARCHAR(255),
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    postal_code VARCHAR(50),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location GEOGRAPHY(Point, 4326),
    booking_engine VARCHAR(100),
    booking_engine_confidence NUMERIC(3,2) DEFAULT 0.0,
    pms_detected VARCHAR(100) DEFAULT 'unknown',
    pms_confidence NUMERIC(3,2) DEFAULT 0.0,
    pms_status VARCHAR(50) DEFAULT 'unknown' CHECK (pms_status IN ('confirmed','probable','possible','unknown','not_detected')),
    lead_score INTEGER DEFAULT 0,
    lead_tier VARCHAR(20) DEFAULT 'LOW' CHECK (lead_tier IN ('HOT','HIGH','MEDIUM','LOW')),
    data_quality_score INTEGER DEFAULT 50,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','archived','duplicate','needs_review')),
    first_discovered_at TIMESTAMPTZ DEFAULT NOW(),
    last_verified_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Hotel Aliases & Sources
CREATE TABLE IF NOT EXISTS hotel_aliases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    alias VARCHAR(255) NOT NULL,
    source VARCHAR(100) NOT NULL,
    external_id VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hotel_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    source_type VARCHAR(100) NOT NULL,
    source_name VARCHAR(255) NOT NULL,
    source_url TEXT,
    external_id VARCHAR(255),
    raw_data JSONB DEFAULT '{}'::jsonb,
    confidence NUMERIC(3,2) DEFAULT 0.80,
    first_seen TIMESTAMPTZ DEFAULT NOW(),
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    is_current BOOLEAN DEFAULT TRUE
);

-- 7. Evidence
CREATE TABLE IF NOT EXISTS evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    claim TEXT NOT NULL,
    value TEXT NOT NULL,
    source_url TEXT,
    source_name VARCHAR(255) NOT NULL,
    source_excerpt TEXT,
    confidence NUMERIC(3,2) DEFAULT 0.80,
    detected_by VARCHAR(100) NOT NULL,
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

-- 8. Signals
CREATE TABLE IF NOT EXISTS signals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    signal_type VARCHAR(100) NOT NULL,
    signal_strength VARCHAR(50) DEFAULT 'medium' CHECK (signal_strength IN ('high','medium','low')),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    source_url TEXT,
    evidence_id UUID REFERENCES evidence(id) ON DELETE SET NULL,
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    confidence NUMERIC(3,2) DEFAULT 0.80,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','archived','disproven')),
    recency_multiplier NUMERIC(3,2) DEFAULT 1.00
);

-- 9. Contacts
CREATE TABLE IF NOT EXISTS contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    job_title VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    seniority VARCHAR(50),
    email VARCHAR(255),
    phone VARCHAR(50),
    linkedin_url TEXT,
    email_confidence NUMERIC(3,2) DEFAULT 0.0,
    phone_confidence NUMERIC(3,2) DEFAULT 0.0,
    source VARCHAR(100) DEFAULT 'apollo',
    source_url TEXT,
    is_decision_maker BOOLEAN DEFAULT FALSE,
    decision_score INTEGER DEFAULT 50,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. PMS Profiles
CREATE TABLE IF NOT EXISTS pms_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID UNIQUE REFERENCES hotels(id) ON DELETE CASCADE,
    pms_name VARCHAR(100) NOT NULL,
    pms_category VARCHAR(100),
    confidence NUMERIC(3,2) DEFAULT 0.50,
    detection_status VARCHAR(50) DEFAULT 'unknown',
    evidence_summary TEXT,
    detected_features TEXT[] DEFAULT '{}',
    possible_systems JSONB DEFAULT '[]'::jsonb,
    source_urls TEXT[] DEFAULT '{}',
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    last_verified_at TIMESTAMPTZ DEFAULT NOW(),
    manually_overridden BOOLEAN DEFAULT FALSE,
    override_reason TEXT,
    override_by UUID REFERENCES users(id) ON DELETE SET NULL
);

-- 11. Lead Scores
CREATE TABLE IF NOT EXISTS lead_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID UNIQUE REFERENCES hotels(id) ON DELETE CASCADE,
    hotel_fit_score INTEGER DEFAULT 0,
    size_score INTEGER DEFAULT 0,
    ownership_score INTEGER DEFAULT 0,
    location_score INTEGER DEFAULT 0,
    category_score INTEGER DEFAULT 0,
    technology_score INTEGER DEFAULT 0,
    pms_opportunity_score INTEGER DEFAULT 0,
    growth_signal_score INTEGER DEFAULT 0,
    contactability_score INTEGER DEFAULT 0,
    negative_signal_score INTEGER DEFAULT 0,
    final_score INTEGER DEFAULT 0,
    tier VARCHAR(20) DEFAULT 'LOW',
    reasoning TEXT,
    calculated_at TIMESTAMPTZ DEFAULT NOW(),
    model_version VARCHAR(50) DEFAULT 'v1.0.0'
);

-- 12. CRM Leads & Pipeline
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    stage VARCHAR(50) DEFAULT 'new' CHECK (stage IN ('new','researching','qualified','contacted','replied','meeting','proposal','negotiation','won','lost','nurture')),
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('urgent','high','medium','low')),
    next_action VARCHAR(255) DEFAULT 'Review prospect intelligence',
    next_action_at TIMESTAMPTZ,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open','closed_won','closed_lost')),
    deal_value_est NUMERIC(12,2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Activities
CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('note','email_sent','email_received','call','meeting','status_change','research','manual_verification','score_override')),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    performed_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Email Messages
CREATE TABLE IF NOT EXISTS email_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
    provider VARCHAR(50) DEFAULT 'resend',
    provider_message_id VARCHAR(255),
    to_email VARCHAR(255) NOT NULL,
    to_name VARCHAR(255),
    from_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft','pending_approval','approved','queued','sent','delivered','opened','clicked','bounced','failed')),
    verified_evidence_used TEXT[] DEFAULT '{}',
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    opened_at TIMESTAMPTZ,
    clicked_at TIMESTAMPTZ,
    bounced_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Agent Runs
CREATE TABLE IF NOT EXISTS agent_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES search_campaigns(id) ON DELETE CASCADE,
    hotel_id UUID REFERENCES hotels(id) ON DELETE SET NULL,
    job_id UUID REFERENCES discovery_jobs(id) ON DELETE SET NULL,
    agent_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'running' CHECK (status IN ('running','completed','failed')),
    input JSONB DEFAULT '{}'::jsonb,
    output JSONB DEFAULT '{}'::jsonb,
    tokens_used INTEGER DEFAULT 0,
    estimated_cost NUMERIC(6,4) DEFAULT 0.0000,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    model_version VARCHAR(50) DEFAULT 'gpt-4o-mini'
);

-- 16. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_name VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    before JSONB,
    after JSONB,
    reason TEXT,
    ip_hash VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Catalogs
CREATE TABLE IF NOT EXISTS hotel_chains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    aliases TEXT[] DEFAULT '{}',
    parent_company VARCHAR(255) NOT NULL,
    tier VARCHAR(50) DEFAULT 'upscale',
    estimated_properties INTEGER DEFAULT 50
);

CREATE TABLE IF NOT EXISTS pms_catalog (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    vendor VARCHAR(100) NOT NULL,
    category VARCHAR(100) DEFAULT 'modern_cloud',
    aliases TEXT[] DEFAULT '{}',
    technology_signatures TEXT[] DEFAULT '{}',
    booking_engine_signatures TEXT[] DEFAULT '{}',
    job_title_keywords TEXT[] DEFAULT '{}'
);

-- Indexes for optimal performance
CREATE INDEX IF NOT EXISTS idx_hotels_org_id ON hotels(organization_id);
CREATE INDEX IF NOT EXISTS idx_hotels_city ON hotels(city);
CREATE INDEX IF NOT EXISTS idx_hotels_state ON hotels(state);
CREATE INDEX IF NOT EXISTS idx_hotels_star_rating ON hotels(star_rating);
CREATE INDEX IF NOT EXISTS idx_hotels_lead_score ON hotels(lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_hotels_lead_tier ON hotels(lead_tier);
CREATE INDEX IF NOT EXISTS idx_hotels_pms_detected ON hotels(pms_detected);
CREATE INDEX IF NOT EXISTS idx_hotels_ownership ON hotels(ownership_type);
CREATE INDEX IF NOT EXISTS idx_hotels_location ON hotels USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_hotels_updated ON hotels(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_contacts_hotel_id ON contacts(hotel_id);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_contacts_decision_score ON contacts(decision_score DESC);

CREATE INDEX IF NOT EXISTS idx_signals_hotel_id ON signals(hotel_id);
CREATE INDEX IF NOT EXISTS idx_signals_type ON signals(signal_type);
CREATE INDEX IF NOT EXISTS idx_signals_detected ON signals(detected_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_stage ON leads(stage);
CREATE INDEX IF NOT EXISTS idx_leads_owner ON leads(owner_id);
CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority);
