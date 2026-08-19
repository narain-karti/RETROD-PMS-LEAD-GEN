# Retrod PMS Lead Gen — Hospitality Prospect Intelligence Platform (HPI)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PostGIS-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

> **"Find the Hotels That Are Ready to Buy."**  
> AI-powered hotel prospecting and sales-intelligence platform for companies selling Property Management Systems (PMS), booking engines, channel managers, revenue-management software, guest-management systems, and hospitality technology.

---

## 1. Executive Summary & Core Loop

Unlike a simple hotel directory or generic AI chatbot, **Retrod PMS Lead Gen** is an autonomous B2B sales intelligence engine designed specifically for hospitality technology sales reps, business development representatives, founders, and sales managers.

$$\mathbf{DISCOVER} \rightarrow \mathbf{ENRICH} \rightarrow \mathbf{VERIFY} \rightarrow \mathbf{DETECT\ SIGNALS} \rightarrow \mathbf{IDENTIFY\ PMS} \rightarrow \mathbf{FIND\ DECISION\text{-}MAKERS} \rightarrow \mathbf{SCORE} \rightarrow \mathbf{EXPLAIN} \rightarrow \mathbf{CRM} \rightarrow \mathbf{ASSIST\ SALES}$$

### The 5 Core Questions Answered for Every Lead:
1. **Which Hotel?** (Canonical deduplicated entity with room count & geospatial coordinates)
2. **Why This Hotel?** (Sweet spot: 30–200 rooms, independent autonomous buyer)
3. **Why Now?** (Recent management change, hiring, expansion, or digital booking friction)
4. **Who Should I Contact?** (General Manager, Owner, Operations Director with verified decision score)
5. **What Should I Do Next?** (Instant 30s opener, 4 custom discovery questions, and evidence-backed outreach)

---

## 2. Neo-Brutalist SaaS Design System

Built with a bold, high-contrast **Neo-Brutalist** aesthetic for speed, legibility, and professional confidence:
* **Palette**: Warm light paper background (`#FAF7F0` / `#F5F1E8`), crisp white cards (`#FFFFFF`), solid ink borders (`2.5px solid #111111`).
* **Tactile Accents**: `#FFE66D` (Hot Yellow), `#8ED8FF` (Electric Blue), `#A8F08A` (Mint Green), `#FF8A5B` (Coral), `#D4BBFF` (Lavender).
* **Hard Offset Shadows**: `3px 3px 0 #111111`, `4px 4px 0 #111111`, `6px 6px 0 #111111`.
* **Keyboard Shortcuts**: `Ctrl+K` / `Cmd+K` global command palette for quick navigation.
* **Dual Metrics**: Dual tracking of **Opportunity Fit Score** ($0\text{--}100$) vs. **Data Provenance Quality** ($0\text{--}100\%$).

---

## 3. High-Level System Architecture

```text
                         ┌──────────────────────┐
                         │   NEXT.JS WEB APP    │
                         │    App Router + TS   │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ PROVIDER ABSTRACTION │
                         │  /lib/providers/     │
                         └──────────┬───────────┘
                                    │
             ┌──────────────────────┼──────────────────────┐
             ▼                      ▼                      ▼
      DISCOVERY ADAPTERS     CONTACT ADAPTERS       AI & EMAIL ADAPTERS
       • Google Places        • Apollo.io            • OpenAI / Gemini LLM
       • OSM Overpass         • Corporate DB         • Resend Email Gateway
             │                      │                      │
             └──────────────────────┼──────────────────────┘
                                    ▼
                         ┌──────────────────────┐
                         │ MULTI-AGENT PIPELINE │
                         │ • Entity Resolution  │
                         │ • PMS Intelligence  │
                         │ • Signal Decay Model │
                         │ • Lead Scoring (0-100│
                         │ • AI Call Briefs     │
                         └──────────┬───────────┘
                                    ▼
                         ┌──────────────────────┐
                         │   POSTGRES / LOCAL   │
                         │   Evidence Ledger    │
                         │   Audit Trail        │
                         └──────────────────────┘
```

---

## 4. Key Functional Modules

### 1. Multi-Step Campaign Wizard & Natural Language Search (`/discover`)
* **5-Step Wizard**: Location (City/Radius) $\rightarrow$ Property Category $\rightarrow$ Room/Star Profile $\rightarrow$ Buying Signals $\rightarrow$ Review.
* **Natural Language Search**: Type queries like *"Find independent 4-star hotels in Chennai with 50-150 rooms likely needing a PMS"* to instantly auto-fill structured filters.
* **Live Agent Execution Tracker**: Real-time progress visualizer demonstrating geocoding, multi-source querying, deduplication ($<50\text{m}$ radius, domain, phone), PMS scanning, and lead scoring.

### 2. Prospect Database & Advanced Filtering (`/hotels`)
* Multi-facet filters for City, Priority Tier (🔥 Hot, ⚡ High, ◎ Medium, ○ Low), Ownership, and PMS Status.
* Bulk actions: Push to CRM pipeline, CSV export, and bulk verification.
* **Transparent Score Breakdown Modal**: Click any score badge (e.g. `🔥 94`) to view points allocated for Room Size ($/20$), Star Rating ($/15$), Independent Ownership ($/15$), PMS Opportunity ($/15$), Buying Signals ($/15$), Contactability ($/10$), and Negative Penalties ($0\text{ to }-25$).

### 3. Hotel Deep Profile with 7 Comprehensive Tabs (`/hotels/[id]`)
1. **Overview Tab**: Room count, star rating, verified phone, official domain, booking engine integration.
2. **"Why This Lead?" (AI Summary) Tab**: Executive summary, *"Why Now?"* timing triggers, and key uncertainties.
3. **Buying Signals Tab**: Chronological timeline of hiring notices, renovations, and digital friction with recency decay multipliers applied.
4. **PMS Intelligence Tab**: Technology diagnosis, confidence rating, possible alternative systems, and **Manual PMS Override Modal** with audit logging.
5. **Decision Makers (Contacts) Tab**: Ranked list of verified contacts with Decision-Maker scores (GM $95\%$, Owner $91\%$, Operations Director $86\%$).
6. **Traceable Evidence Ledger Tab**: Itemized proof for every claim with source URLs, excerpts, and confidence ratings.
7. **Activities & Audit Tab**: Complete audit trail of stage changes, call notes, and manual verifications.

### 4. AI Sales Copilot & Call Brief Drawer
* **30-Second Call Opener**: Customized pitch tailored to the hotel's room count, city, and operational profile.
* **4 Custom Discovery Questions**: Tactical questions to uncover PMS dissatisfaction and OTA rate parity headaches.
* **Anticipated Objections & Rebuttals**: Instant answers to common objections.
* **Context-Aware Interactive Q&A**: Ask Copilot questions like *"What should I know before calling?"* or *"What PMS clues were found?"*.

### 5. CRM Pipeline Kanban Board (`/pipeline`)
* Stages: `New Leads` $\rightarrow$ `Qualified` $\rightarrow$ `Contacted` $\rightarrow$ `Meeting Scheduled` $\rightarrow$ `Proposal Sent` $\rightarrow$ `Negotiation` $\rightarrow$ `Closed Won 🎉`.
* Lead cards with priority badges, decision maker tags, PMS clues, and next action countdowns.
* Confetti celebration on closed-won deals!

### 6. Human-in-the-Loop Outreach Assistant (`/outreach`)
* Generates tailored email drafts based **strictly on verified evidence**.
* Verified evidence checklist ensures zero hallucinated claims.
* One-click approve and send with Resend gateway integration.

### 7. Interactive Geospatial Map (`/map`)
* Leaflet interactive map with custom status pins (`🔥`, `⚡`, `◎`, `○`), tier filtering, and quick profile drawers.

### 8. Dynamic Scoring Calibration (`/settings`)
* Calibrate lead scoring weights without touching code.
* Manage 50+ built-in hotel chains in the Exclusion Dictionary.
* PMS Technology Signature Catalog and audit trail ledger.

---

## 5. Getting Started (Zero-Key Demo Engine)

The platform comes pre-configured with a rich dataset of 50+ realistic hotels across Indian tech and hospitality hubs (Chennai, Bangalore, Mumbai, Hyderabad, Goa).

### 1. Clone the Repository
```bash
git clone https://github.com/narain-karti/RETROD-PMS-LEAD-GEN.git
cd RETROD-PMS-LEAD-GEN
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 6. External API Configuration (Optional)

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

```env
# Google Places API (Lodging discovery & ratings)
GOOGLE_PLACES_API_KEY=

# Apollo.io API (General Manager & Owner contact enrichment)
APOLLO_API_KEY=

# OpenAI API (AI reasoning, Call Briefs, structured outputs)
OPENAI_API_KEY=

# Resend API (Email delivery gateway)
RESEND_API_KEY=

# Supabase / PostgreSQL (Production cloud database)
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Zero-Key Demo Mode (true by default)
DEMO_MODE=true
```

---

## 7. Security & Defense Guardrails

* **SSRF Protection**: `/lib/security/ssrf-filter.ts` blocks requests to `localhost`, private IP subnets (`127.*`, `10.*`, `192.168.*`), and cloud metadata endpoints (`169.254.169.254`).
* **Prompt-Injection Defense**: `/lib/security/prompt-guard.ts` sanitizes untrusted website text and wraps it in rigid `<UNTRUSTED_EXTERNAL_DATA>` fences prior to LLM reasoning.
* **Strict Evidence Transparency**: Sales copy and emails never hallucinate unverified facts.
* **Audit Logs**: All score overrides and PMS edits log timestamp, user, entity ID, previous value, new value, and mandatory reason.

---

## 8. Database Schema & Migrations

For Supabase / PostgreSQL deployments with PostGIS:
```bash
supabase/migrations/20260819000001_initial_schema.sql
```
Includes complete schema for organizations, users, search campaigns, discovery jobs, hotels, hotel aliases, sources, evidence, signals, contacts, pms profiles, lead scores, crm leads, activities, email messages, agent runs, and audit logs.

---

## 9. License

MIT License © 2026 Retrod Hospitality Intelligence.
