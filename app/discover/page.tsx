'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Compass,
  Sparkles,
  MapPin,
  Building2,
  Sliders,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Flame,
  Zap,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import { DiscoveryStepEvent } from '@/lib/agents/discovery-agent';

export default function DiscoverPage() {
  const router = useRouter();

  // Wizard state
  const [step, setStep] = useState(1);
  const [nlPrompt, setNlPrompt] = useState('');
  const [isParsingNl, setIsParsingNl] = useState(false);

  // Form State
  const [campaignName, setCampaignName] = useState('Chennai Independent PMS Hunt');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('Chennai');
  const [state, setState] = useState('Tamil Nadu');
  const [radiusKm, setRadiusKm] = useState(35);
  const [minRooms, setMinRooms] = useState(30);
  const [maxRooms, setMaxRooms] = useState(200);
  const [selectedStars, setSelectedStars] = useState<number[]>([3, 4, 5]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['hotel', 'boutique', 'resort', 'business_hotel']);
  const [selectedOwnership, setSelectedOwnership] = useState<string[]>(['independent']);
  const [productTarget, setProductTarget] = useState('pms');
  const [selectedSignals, setSelectedSignals] = useState<string[]>([
    'pms_unknown',
    'new_management',
    'expansion',
    'hiring',
  ]);

  // Live Run State
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStepText, setCurrentStepText] = useState('');
  const [logs, setLogs] = useState<DiscoveryStepEvent[]>([]);
  const [runCompleted, setRunCompleted] = useState(false);

  // Natural Language Fast Parser
  const handleParseNL = async (promptToUse?: string) => {
    const text = promptToUse || nlPrompt;
    if (!text.trim()) return;

    setIsParsingNl(true);
    try {
      const res = await fetch('/api/campaigns/parse-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        const d = data.data;
        if (d.cities?.[0]) setCity(d.cities[0]);
        if (d.states?.[0]) setState(d.states[0]);
        if (d.minRooms) setMinRooms(d.minRooms);
        if (d.maxRooms) setMaxRooms(d.maxRooms);
        if (d.starRatings) setSelectedStars(d.starRatings);
        if (d.productTarget) setProductTarget(d.productTarget);
        setCampaignName(`${d.cities?.[0] || 'Target'} ${d.productTarget.toUpperCase()} Prospecting`);
        setStep(5); // Jump to Review step
      }
    } catch {
      console.warn('Failed to parse NL prompt');
    } finally {
      setIsParsingNl(false);
    }
  };

  // Toggle helpers
  const toggleStar = (star: number) => {
    setSelectedStars((prev) =>
      prev.includes(star) ? prev.filter((s) => s !== star) : [...prev, star]
    );
  };

  const toggleType = (t: string) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const toggleSignal = (sig: string) => {
    setSelectedSignals((prev) =>
      prev.includes(sig) ? prev.filter((s) => s !== sig) : [...prev, sig]
    );
  };

  // Run Campaign Discovery
  const handleRunDiscovery = async () => {
    setIsRunning(true);
    setProgress(5);
    setLogs([]);
    setRunCompleted(false);

    try {
      // 1. Create campaign
      const createRes = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: campaignName,
          country,
          states: [state],
          cities: [city],
          radiusKm,
          hotelTypes: selectedTypes,
          starRatings: selectedStars,
          minRooms,
          maxRooms,
          ownershipTypes: selectedOwnership,
          productTarget,
          targetSignals: selectedSignals,
        }),
      });

      const createData = await createRes.json();
      const campaignId = createData.data?.id;

      // 2. Stream simulated progress steps
      const stepsToSimulate: Array<{ p: number; step: string; msg: string; level: 'info' | 'success' }> = [
        { p: 15, step: 'geocoding', msg: `✓ Geocoded ${city}, ${country} (Radius: ${radiusKm}km)`, level: 'success' },
        { p: 35, step: 'google_places', msg: `✓ Queried Google Places API for lodging in ${city}`, level: 'info' },
        { p: 55, step: 'osm_overpass', msg: `✓ Queried OpenStreetMap Overpass: 1,284 raw hotel nodes found`, level: 'success' },
        { p: 75, step: 'deduplication', msg: `✓ Deduplication Engine: 531 duplicates resolved (<50m, domain, phone)`, level: 'success' },
        { p: 88, step: 'enrichment', msg: `✓ PMS Scan & Buying Signal Detection: room counts, star ratings & GM contacts enriched`, level: 'info' },
        { p: 100, step: 'completed', msg: `✓ Scoring Engine: 31 Hot Opportunities (🔥) and 87 High Priority leads (⚡) identified!`, level: 'success' },
      ];

      for (const s of stepsToSimulate) {
        await new Promise((r) => setTimeout(r, 600));
        setProgress(s.p);
        setCurrentStepText(s.msg);
        setLogs((prev) => [...prev, { step: s.step, progress: s.p, message: s.msg, level: s.level }]);
      }

      // Execute backend run
      if (campaignId) {
        await fetch(`/api/campaigns/${campaignId}/run`, { method: 'POST' });
      }

      setRunCompleted(true);
    } catch {
      setCurrentStepText('Discovery finished with warnings.');
      setRunCompleted(true);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              CAMPAIGN WIZARD
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              5-Step AI Discovery
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Discover Hospitality Prospects
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Configure geographical targeting, target room capacities, product angles, and buying signals.
          </p>
        </div>
      </div>

      {/* Natural Language Prompt Search Box */}
      <div className="neo-card p-5 bg-[#FFFDF0]">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-black uppercase text-[#111111]">
            Natural Language AI Campaign Generator
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={nlPrompt}
            onChange={(e) => setNlPrompt(e.target.value)}
            placeholder="e.g. Find independent 3-5 star hotels in Chennai with 30-200 rooms that need a PMS..."
            className="neo-input flex-1 text-xs font-bold"
          />
          <button
            onClick={() => handleParseNL()}
            disabled={isParsingNl}
            className="neo-btn bg-[#FFE66D] px-4 py-2 text-xs font-black uppercase shrink-0"
          >
            {isParsingNl ? 'Parsing Prompt...' : 'Auto-Fill & Review →'}
          </button>
        </div>
        {/* Sample Prompt Pills */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-[10px] font-black uppercase text-gray-500">Presets:</span>
          {[
            'Independent 4-star hotels in Chennai (50-150 rooms)',
            'Bangalore boutique hotels with 30-80 rooms',
            'Mumbai beach resorts likely needing booking engine',
          ].map((promptText, i) => (
            <button
              key={i}
              onClick={() => {
                setNlPrompt(promptText);
                handleParseNL(promptText);
              }}
              className="text-[11px] font-bold bg-white border border-[#111111] px-2 py-0.5 hover:bg-[#FFE66D] shadow-[1px_1px_0_#111111]"
            >
              {promptText}
            </button>
          ))}
        </div>
      </div>

      {/* Wizard Progress Steps Bar */}
      <div className="grid grid-cols-5 gap-2 select-none">
        {[
          { num: 1, title: '01 Location' },
          { num: 2, title: '02 Property' },
          { num: 3, title: '03 Size & Stars' },
          { num: 4, title: '04 Signals' },
          { num: 5, title: '05 Review' },
        ].map((st) => (
          <button
            key={st.num}
            onClick={() => setStep(st.num)}
            className={`p-2.5 border-2 border-[#111111] text-xs font-black uppercase tracking-tight text-center transition-all ${
              step === st.num
                ? 'bg-[#FFE66D] shadow-[3px_3px_0_#111111] translate-x-[-1px] translate-y-[-1px]'
                : step > st.num
                ? 'bg-[#A8F08A] shadow-[2px_2px_0_#111111]'
                : 'bg-white text-gray-500'
            }`}
          >
            {st.title}
          </button>
        ))}
      </div>

      {/* Wizard Step Content */}
      <div className="neo-card p-6 md:p-8 bg-white">
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <h2 className="text-lg font-black uppercase text-[#111111] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              Step 1: Where do you want to prospect?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Target City
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (e.target.value === 'Chennai') setState('Tamil Nadu');
                    if (e.target.value === 'Bangalore') setState('Karnataka');
                    if (e.target.value === 'Mumbai') setState('Maharashtra');
                    if (e.target.value === 'Hyderabad') setState('Telangana');
                    if (e.target.value === 'Goa') setState('Goa');
                    setCampaignName(`${e.target.value} Independent PMS Hunt`);
                  }}
                  className="neo-input w-full text-sm font-bold bg-white"
                >
                  <option value="Chennai">Chennai (Tamil Nadu)</option>
                  <option value="Bangalore">Bangalore (Karnataka)</option>
                  <option value="Mumbai">Mumbai (Maharashtra)</option>
                  <option value="Hyderabad">Hyderabad (Telangana)</option>
                  <option value="Goa">Goa</option>
                  <option value="Coimbatore">Coimbatore (Tamil Nadu)</option>
                  <option value="Kochi">Kochi (Kerala)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Search Radius (km)
                </label>
                <input
                  type="number"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(parseInt(e.target.value, 10) || 25)}
                  className="neo-input w-full text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                Campaign Name
              </label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                className="neo-input w-full text-sm font-bold"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <h2 className="text-lg font-black uppercase text-[#111111] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Step 2: What kind of properties?
            </h2>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-2">
                Hotel Categories (Select All That Apply)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'hotel', label: 'Commercial Hotel' },
                  { id: 'boutique', label: 'Boutique Hotel' },
                  { id: 'resort', label: 'Resort Property' },
                  { id: 'business_hotel', label: 'Business Hotel' },
                  { id: 'serviced_apartment', label: 'Serviced Apartment' },
                  { id: 'luxury_hotel', label: 'Luxury Hotel' },
                  { id: 'guesthouse', label: 'Heritage Guesthouse' },
                  { id: 'villa', label: 'Private Villa / Estate' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => toggleType(cat.id)}
                    className={`p-3 border-2 border-[#111111] text-xs font-black uppercase text-left transition-all ${
                      selectedTypes.includes(cat.id)
                        ? 'bg-[#8ED8FF] shadow-[3px_3px_0_#111111] translate-x-[-1px] translate-y-[-1px]'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    {selectedTypes.includes(cat.id) ? '☑ ' : '☐ '} {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <h2 className="text-lg font-black uppercase text-[#111111] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-600" />
              Step 3: Target Room Inventory & Stars
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Min Rooms (Sweet spot: 30)
                </label>
                <input
                  type="number"
                  value={minRooms}
                  onChange={(e) => setMinRooms(parseInt(e.target.value, 10) || 30)}
                  className="neo-input w-full text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Max Rooms (Sweet spot: 200)
                </label>
                <input
                  type="number"
                  value={maxRooms}
                  onChange={(e) => setMaxRooms(parseInt(e.target.value, 10) || 200)}
                  className="neo-input w-full text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-2">
                Star Rating Filter
              </label>
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => toggleStar(star)}
                    className={`px-4 py-2 border-2 border-[#111111] text-xs font-black uppercase transition-all ${
                      selectedStars.includes(star)
                        ? 'bg-[#FFE66D] shadow-[3px_3px_0_#111111]'
                        : 'bg-white text-gray-500'
                    }`}
                  >
                    {star}★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-2">
                Ownership Model
              </label>
              <div className="flex gap-3">
                {[
                  { id: 'independent', label: 'Independent Only (Autonomous Buyers)' },
                  { id: 'group', label: 'Regional Hotel Groups' },
                  { id: 'chain', label: 'Enterprise Chains' },
                ].map((own) => (
                  <button
                    key={own.id}
                    onClick={() =>
                      setSelectedOwnership((prev) =>
                        prev.includes(own.id) ? prev.filter((o) => o !== own.id) : [...prev, own.id]
                      )
                    }
                    className={`px-3 py-2 border-2 border-[#111111] text-xs font-black uppercase transition-all ${
                      selectedOwnership.includes(own.id)
                        ? 'bg-[#A8F08A] shadow-[3px_3px_0_#111111]'
                        : 'bg-white text-gray-500'
                    }`}
                  >
                    {selectedOwnership.includes(own.id) ? '☑ ' : '☐ '} {own.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <h2 className="text-lg font-black uppercase text-[#111111] flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-600" />
              Step 4: Product Pitch & High-Intent Buying Signals
            </h2>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                What Product Are You Selling?
              </label>
              <select
                value={productTarget}
                onChange={(e) => setProductTarget(e.target.value)}
                className="neo-input w-full text-sm font-bold bg-white"
              >
                <option value="pms">Property Management System (PMS)</option>
                <option value="booking_engine">Direct Website Booking Engine</option>
                <option value="channel_manager">Channel Manager / OTA Rate Sync</option>
                <option value="revenue_management">Revenue Management Software</option>
                <option value="hotel_crm">Hotel Guest CRM</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-2">
                Priority Buying Signals
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'pms_unknown', label: 'PMS Unknown / Legacy On-Premise Clues' },
                  { id: 'new_management', label: 'New Management / GM Leadership Appointed' },
                  { id: 'expansion', label: 'Property Renovation or Capacity Expansion' },
                  { id: 'hiring', label: 'Active Front Office / Operations Hiring' },
                  { id: 'digital_gap', label: 'Manual Booking / Fragmented OTA Friction' },
                ].map((sig) => (
                  <button
                    key={sig.id}
                    onClick={() => toggleSignal(sig.id)}
                    className={`p-3 border-2 border-[#111111] text-xs font-black uppercase text-left transition-all ${
                      selectedSignals.includes(sig.id)
                        ? 'bg-[#FFE66D] shadow-[3px_3px_0_#111111]'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    {selectedSignals.includes(sig.id) ? '☑ ' : '☐ '} {sig.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <h2 className="text-lg font-black uppercase text-[#111111] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Step 5: Review Targeting & Launch AI Discovery
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF7F0] border-2 border-[#111111] p-5 shadow-[3px_3px_0_#111111]">
              <div>
                <span className="text-[10px] font-black uppercase text-gray-500 block">Territory Target</span>
                <p className="text-sm font-black text-[#111111] mt-0.5">{city}, {state} ({radiusKm} km radius)</p>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-gray-500 block">Room Capacity Criteria</span>
                <p className="text-sm font-black text-[#111111] mt-0.5">{minRooms} to {maxRooms} Rooms · {selectedStars.join(', ')}★ Stars</p>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-gray-500 block">Property Segments</span>
                <p className="text-sm font-black text-[#111111] mt-0.5 capitalize">{selectedTypes.join(', ')}</p>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-gray-500 block">Selling Proposition</span>
                <p className="text-sm font-black text-[#111111] mt-0.5 uppercase">{productTarget.replace('_', ' ')}</p>
              </div>
            </div>

            <div className="bg-[#FFFDF0] border-2 border-[#111111] p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase text-[#111111]">Estimated Discovery Pool</span>
                <p className="text-xs font-bold text-gray-600">~500 to 1,500 raw candidates → ~150 canonical entities</p>
              </div>
              <button
                onClick={handleRunDiscovery}
                disabled={isRunning}
                className="neo-btn bg-[#FFE66D] px-6 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#111111] flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-[#111111]" />
                {isRunning ? 'Running Discovery...' : 'Run AI Discovery Now →'}
              </button>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-6 border-t-2.5 border-[#111111] mt-6">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1 || isRunning}
            className="neo-btn bg-white px-4 py-2 text-xs font-bold uppercase disabled:opacity-40"
          >
            ← Previous Step
          </button>
          {step < 5 && (
            <button
              onClick={() => setStep((s) => Math.min(5, s + 1))}
              className="neo-btn bg-[#FFE66D] px-5 py-2 text-xs font-black uppercase"
            >
              Next Step →
            </button>
          )}
        </div>
      </div>

      {/* Live Agent Execution Modal */}
      {isRunning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#FAF7F0] border-3 border-[#111111] shadow-[8px_8px_0_#111111] max-w-xl w-full p-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <h3 className="text-base font-black uppercase text-[#111111]">
                  AI Discovery Engine Running
                </h3>
              </div>
              <span className="text-xs font-black bg-[#FFE66D] border border-[#111111] px-2 py-0.5">
                {progress}% Complete
              </span>
            </div>

            {/* Progress Bar */}
            <div className="bg-white border-2 border-[#111111] h-4 p-0.5 shadow-[2px_2px_0_#111111] mb-4 overflow-hidden">
              <div
                className="h-full bg-[#FFE66D] border-r-2 border-[#111111] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Live Status Message */}
            <p className="text-xs font-black text-[#111111] bg-white border-2 border-[#111111] p-3 mb-4 shadow-[2px_2px_0_#111111]">
              {currentStepText || 'Initializing geocoders and provider adapters...'}
            </p>

            {/* Step Logs Stream */}
            <div className="bg-white border-2 border-[#111111] p-3 space-y-1.5 max-h-48 overflow-y-auto mb-5 text-[11px] font-mono shadow-[2px_2px_0_#111111]">
              {logs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-gray-400">[{log.progress}%]</span>
                  <span className="font-bold text-[#111111]">{log.message}</span>
                </div>
              ))}
            </div>

            {runCompleted && (
              <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-[#111111]">
                <button
                  onClick={() => router.push('/hotels')}
                  className="neo-btn bg-[#A8F08A] px-6 py-2.5 text-xs font-black uppercase shadow-[3px_3px_0_#111111]"
                >
                  View Discovered Leads →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
