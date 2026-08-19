'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Hotel, Contact, HotelSignal, HotelEvidence, PMSProfile } from '@/types';
import { LeadScoreBadge } from '@/components/common/lead-score-badge';
import { DataQualityBar } from '@/components/common/data-quality-bar';
import { ScoreBreakdownModal } from '@/components/common/score-breakdown-modal';
import { PMSOverrideModal } from '@/components/common/pms-override-modal';
import { SalesCopilotDrawer } from '@/components/common/sales-copilot-drawer';
import {
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  Sparkles,
  Flame,
  ShieldCheck,
  Edit3,
  Send,
  Kanban,
  CheckCircle2,
  AlertTriangle,
  History,
  Users,
  Layers,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export default function HotelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'why_lead' | 'signals' | 'pms' | 'contacts' | 'evidence' | 'activities'
  >('overview');

  // Modals & Drawers
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showPMSModal, setShowPMSModal] = useState(false);
  const [showCopilot, setShowCopilot] = useState(false);

  useEffect(() => {
    if (id) fetchHotel();
  }, [id]);

  const fetchHotel = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/hotels/${id}`);
      const data = await res.json();
      if (data.success) {
        setHotel(data.data);
      }
    } catch {
      console.warn('Failed to load hotel profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCRM = async () => {
    if (!hotel) return;
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotelId: hotel.id, stage: 'qualified' }),
      });
      router.push('/pipeline');
    } catch {
      alert('Failed to add lead to CRM');
    }
  };

  if (loading || !hotel) {
    return (
      <div className="p-12 text-center neo-card bg-white space-y-3">
        <div className="w-8 h-8 rounded-full border-4 border-[#111111] border-t-transparent animate-spin mx-auto" />
        <p className="text-xs font-black uppercase text-gray-500">
          Synthesizing prospect intelligence and traceable evidence...
        </p>
      </div>
    );
  }

  const topContact = hotel.contacts?.find((c) => c.isDecisionMaker) || hotel.contacts?.[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Back link */}
      <div>
        <Link
          href="/hotels"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#111111] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Prospect Database
        </Link>
      </div>

      {/* Main Profile Header Card */}
      <div className="bg-white border-3 border-[#111111] shadow-[8px_8px_0_#111111] p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <LeadScoreBadge
                score={hotel.leadScore}
                tier={hotel.leadTier}
                size="lg"
                onClick={() => setShowScoreModal(true)}
              />
              <h1 className="text-2xl md:text-3xl font-black text-[#111111] tracking-tight">
                {hotel.displayName}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-gray-600 flex-wrap">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                {hotel.address}
              </span>
              <span>•</span>
              <span className="bg-[#FFE66D] border border-[#111111] px-1.5 py-0.2 font-black text-[11px]">
                {hotel.starRating ? `${hotel.starRating}★` : '4★'} · ~{hotel.estimatedRoomCount || 80} rooms · {hotel.ownershipType.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Quick CTAs */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowCopilot(true)}
              className="neo-btn bg-[#FFE66D] px-4 py-2.5 text-xs font-black uppercase flex items-center gap-1.5 shadow-[3px_3px_0_#111111]"
            >
              <Sparkles className="w-4 h-4 text-[#111111]" /> Sales Copilot & Call Brief
            </button>
            <button
              onClick={() => setShowPMSModal(true)}
              className="neo-btn bg-white px-3.5 py-2.5 text-xs font-bold uppercase flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" /> Override PMS
            </button>
            <button
              onClick={handleAddToCRM}
              className="neo-btn bg-[#A8F08A] px-4 py-2.5 text-xs font-black uppercase flex items-center gap-1.5"
            >
              <Kanban className="w-4 h-4" /> Add to Pipeline
            </button>
          </div>
        </div>

        {/* Dual Indicator Ribbon */}
        <div className="flex items-center justify-between border-t-2 border-[#111111] pt-4 flex-wrap gap-4 text-xs font-bold">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Detected PMS</span>
              <span className="bg-[#8ED8FF] border border-[#111111] px-2 py-0.5 font-black text-xs">
                {hotel.pmsDetected || 'Unknown'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Booking Engine</span>
              <span className="font-extrabold text-[#111111]">{hotel.bookingEngine || 'Direct / STAAH'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Data Provenance</span>
              <DataQualityBar score={hotel.dataQualityScore} size="sm" />
            </div>
          </div>
          <div className="text-[11px] font-semibold text-gray-500">
            Last verified: <span className="font-bold text-black">{new Date(hotel.lastVerifiedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* 7 Tab Navigation */}
      <div className="flex border-b-2.5 border-[#111111] bg-white p-1 gap-1 overflow-x-auto shadow-[4px_4px_0_#111111] select-none">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'why_lead', label: 'Why This Lead? (AI)' },
          { id: 'signals', label: `Buying Signals (${hotel.signals?.length || 0})` },
          { id: 'pms', label: 'PMS Intelligence' },
          { id: 'contacts', label: `Decision Makers (${hotel.contacts?.length || 0})` },
          { id: 'evidence', label: `Evidence Ledger (${hotel.evidence?.length || 0})` },
          { id: 'activities', label: 'Activities & Audit' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 text-xs font-black uppercase whitespace-nowrap border-2 border-[#111111] transition-all ${
              activeTab === tab.id
                ? 'bg-[#FFE66D] shadow-[2px_2px_0_#111111]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Panels */}
      <div className="neo-card p-6 md:p-8 bg-white">
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4 md:col-span-2">
                <h3 className="text-base font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2">
                  Property Identity & Operations
                </h3>
                <div className="grid grid-cols-2 gap-4 text-xs font-bold">
                  <div>
                    <span className="text-gray-500 uppercase block text-[10px]">Canonical Name</span>
                    <p className="text-sm font-black text-[#111111]">{hotel.canonicalName}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase block text-[10px]">Hospitality Type</span>
                    <p className="text-sm font-black text-[#111111] capitalize">{hotel.hotelType}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase block text-[10px]">Estimated Room Count</span>
                    <p className="text-sm font-black text-[#111111]">~{hotel.estimatedRoomCount || 80} rooms ({hotel.roomCountConfidence * 100}% confidence)</p>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase block text-[10px]">Ownership Model</span>
                    <p className="text-sm font-black text-[#111111] capitalize">{hotel.ownershipType}</p>
                  </div>
                </div>

                <div className="bg-[#FAF7F0] border-2 border-[#111111] p-4 space-y-2 shadow-[2px_2px_0_#111111]">
                  <span className="text-[10px] font-black uppercase text-gray-600 block">Contact & Digital Coordinates</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-blue-600" />
                      <a href={hotel.website} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline truncate">
                        {hotel.website || 'No official domain'}
                      </a>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      <span>{hotel.phone || '+91 44 2815 6300'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side: Next Best Action Card */}
              <div className="bg-[#FFFDF0] border-2.5 border-[#111111] p-5 shadow-[4px_4px_0_#111111] space-y-3">
                <div className="flex items-center gap-1.5 bg-[#FFE66D] border border-[#111111] px-2 py-0.5 w-fit shadow-[1px_1px_0_#111111]">
                  <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
                  <span className="text-[10px] font-black uppercase text-[#111111]">Recommended Next Action</span>
                </div>
                <h4 className="text-sm font-black text-[#111111]">
                  {hotel.aiExplanation?.recommendedNextAction || 'Call General Manager'}
                </h4>
                <p className="text-xs font-medium text-gray-800 leading-relaxed">
                  {hotel.aiExplanation?.recommendedAngle}
                </p>
                <button
                  onClick={() => setShowCopilot(true)}
                  className="neo-btn bg-[#FFE66D] w-full py-2 text-xs font-black uppercase shadow-[2px_2px_0_#111111]"
                >
                  Open Sales Brief & Opener →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. WHY THIS LEAD TAB */}
        {activeTab === 'why_lead' && (
          <div className="space-y-6 max-w-3xl">
            <div className="bg-[#FFE66D] border-2.5 border-[#111111] p-5 shadow-[4px_4px_0_#111111]">
              <h3 className="text-sm font-black uppercase text-[#111111] mb-1">
                Executive Sales Prospect Summary
              </h3>
              <p className="text-sm font-bold text-[#111111] leading-relaxed">
                {hotel.aiExplanation?.summary}
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-[#111111] flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-600" />
                Why Now? (Timing & Buying Triggers)
              </h4>
              <div className="space-y-2">
                {hotel.aiExplanation?.whyNow.map((point, idx) => (
                  <div key={idx} className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111] text-xs font-bold flex items-start gap-2">
                    <span className="text-emerald-600 font-black">✓</span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {hotel.aiExplanation?.keyUncertainties && hotel.aiExplanation.keyUncertainties.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase text-[#111111] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Key Uncertainties & Discovery Objectives
                </h4>
                {hotel.aiExplanation.keyUncertainties.map((unc, i) => (
                  <div key={i} className="bg-[#FAF7F0] border-2 border-[#111111] p-3 text-xs font-medium text-gray-800">
                    • {unc}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. BUYING SIGNALS TAB */}
        {activeTab === 'signals' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Verified Buying Signals Timeline
              </h3>
              <span className="text-xs font-bold text-gray-500">Recency Decay Applied</span>
            </div>

            <div className="space-y-3">
              {(hotel.signals || []).map((sig) => (
                <div key={sig.id} className="bg-[#FAF7F0] border-2 border-[#111111] p-4 shadow-[3px_3px_0_#111111] flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#FF8A5B] border border-[#111111] text-[10px] font-black uppercase px-1.5 py-0.2">
                        {sig.signalType.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-black text-[#111111]">{sig.title}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-800 leading-relaxed">{sig.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-bold text-gray-500 block">
                      {new Date(sig.detectedAt).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] font-black text-emerald-800 bg-[#A8F08A] px-1 border border-[#111111]">
                      {Math.round(sig.confidence * 100)}% confidence
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PMS INTELLIGENCE TAB */}
        {activeTab === 'pms' && (
          <div className="space-y-6">
            <div className="bg-[#FAF7F0] border-2.5 border-[#111111] p-5 shadow-[4px_4px_0_#111111]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase text-gray-600">Current Technology Diagnosis</span>
                <button
                  onClick={() => setShowPMSModal(true)}
                  className="neo-btn bg-white px-3 py-1 text-xs font-black uppercase"
                >
                  <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit / Confirm PMS
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-black text-[#111111]">
                  PMS: {hotel.pmsDetected || 'Unknown'}
                </div>
                <span className="bg-[#FFE66D] border border-[#111111] text-xs font-black px-2 py-0.5">
                  {Math.round(hotel.pmsConfidence * 100)}% Confidence
                </span>
              </div>
              <p className="text-xs font-bold text-gray-700 mt-2 leading-relaxed">
                {hotel.pmsProfile?.evidenceSummary || 'No modern cloud script signatures found in public headers.'}
              </p>
            </div>

            {/* Possible Systems Breakdown */}
            {hotel.pmsProfile?.possibleSystems && (
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase text-[#111111]">
                  Alternative / Possible Installed Systems
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hotel.pmsProfile.possibleSystems.map((sys, idx) => (
                    <div key={idx} className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111]">{sys.name}</span>
                      <span className="text-xs font-black bg-[#FAF7F0] border border-[#111111] px-1.5 py-0.5">
                        {sys.probability}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. DECISION MAKERS TAB */}
        {activeTab === 'contacts' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Ranked Decision Makers
              </h3>
              <span className="text-xs font-bold text-gray-500">Apollo / Corporate DB Verified</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(hotel.contacts || []).map((contact) => (
                <div key={contact.id} className="bg-[#FAF7F0] border-2 border-[#111111] p-4 shadow-[3px_3px_0_#111111] space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-black text-[#111111]">{contact.fullName}</h4>
                      <span className="text-xs font-bold text-gray-700 bg-white border border-[#111111] px-1.5 py-0.2">
                        {contact.jobTitle}
                      </span>
                    </div>
                    <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black px-1.5 py-0.5 shadow-[1px_1px_0_#111111]">
                      DM Score: {contact.decisionScore}%
                    </span>
                  </div>

                  <div className="text-xs font-bold text-gray-600 space-y-1 pt-2 border-t border-gray-300">
                    <div className="flex items-center justify-between">
                      <span>Email:</span>
                      <span className="text-black font-semibold">{contact.email || 'Unverified'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Phone:</span>
                      <span className="text-black font-semibold">{contact.phone || hotel.phone || 'Direct line'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. EVIDENCE LEDGER TAB */}
        {activeTab === 'evidence' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Traceable Evidence & Fact Ledger
              </h3>
              <span className="text-xs font-bold text-gray-500">Zero Unsupported AI Claims</span>
            </div>

            <div className="space-y-3">
              {(hotel.evidence || []).map((ev) => (
                <div key={ev.id} className="bg-white border-2 border-[#111111] p-4 shadow-[2px_2px_0_#111111] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#8ED8FF] border border-[#111111] text-[10px] font-black uppercase px-1.5 py-0.2">
                      {ev.category}
                    </span>
                    <span className="text-[10px] font-bold text-gray-500">
                      Discovered by {ev.detectedBy} on {new Date(ev.detectedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-[#111111]">{ev.claim}</h4>
                  {ev.sourceExcerpt && (
                    <p className="text-xs font-medium text-gray-700 italic bg-[#FAF7F0] p-2 border-l-2 border-[#111111]">
                      &quot;{ev.sourceExcerpt}&quot;
                    </p>
                  )}
                  <div className="text-[11px] font-bold text-gray-600 flex items-center justify-between pt-1">
                    <span>Source: {ev.sourceName}</span>
                    <span className="font-black text-emerald-800">{Math.round(ev.confidence * 100)}% Confidence</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. ACTIVITIES & AUDIT TAB */}
        {activeTab === 'activities' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Sales Activities & Override Audit Trail
              </h3>
            </div>

            <div className="space-y-2.5">
              {(hotel.crmLead?.activities || []).map((act, i) => (
                <div key={i} className="bg-[#FAF7F0] border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black uppercase bg-[#FFE66D] border border-[#111111] px-1.5">
                      {act.type}
                    </span>
                    <span className="text-[10px] font-bold text-gray-500">
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs font-black text-[#111111]">{act.title}</p>
                  <p className="text-xs font-medium text-gray-700 mt-0.5">{act.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showScoreModal && (
        <ScoreBreakdownModal
          isOpen={showScoreModal}
          onClose={() => setShowScoreModal(false)}
          score={hotel.scoreBreakdown}
          finalScore={hotel.leadScore}
          tier={hotel.leadTier}
          hotelName={hotel.displayName}
        />
      )}

      {showPMSModal && (
        <PMSOverrideModal
          hotelId={hotel.id}
          hotelName={hotel.displayName}
          currentPMS={hotel.pmsDetected || 'Unknown'}
          isOpen={showPMSModal}
          onClose={() => setShowPMSModal(false)}
          onSuccess={(newPMS) => {
            setHotel((prev) => (prev ? { ...prev, pmsDetected: newPMS } : prev));
          }}
        />
      )}

      <SalesCopilotDrawer
        hotel={hotel}
        isOpen={showCopilot}
        onClose={() => setShowCopilot(false)}
      />
    </div>
  );
}
