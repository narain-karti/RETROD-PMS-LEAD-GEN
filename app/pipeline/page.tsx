'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Lead, LeadStage } from '@/types';
import { LeadScoreBadge } from '@/components/common/lead-score-badge';
import confetti from 'canvas-confetti';
import {
  Kanban,
  Plus,
  ArrowRight,
  Phone,
  Calendar,
  DollarSign,
  User,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

const PIPELINE_STAGES: Array<{ id: LeadStage; title: string; color: string }> = [
  { id: 'new', title: 'New Leads', color: 'bg-white' },
  { id: 'qualified', title: 'Qualified', color: 'bg-[#FAF7F0]' },
  { id: 'contacted', title: 'Contacted', color: 'bg-[#FFFDF0]' },
  { id: 'meeting', title: 'Meeting Scheduled', color: 'bg-[#8ED8FF]' },
  { id: 'proposal', title: 'Proposal Sent', color: 'bg-[#FFE66D]' },
  { id: 'negotiation', title: 'Negotiation', color: 'bg-[#FF9FB2]' },
  { id: 'won', title: 'Closed Won 🎉', color: 'bg-[#A8F08A]' },
];

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (data.success) {
        setLeads(data.data);
      }
    } catch {
      console.warn('Failed to load CRM leads');
    } finally {
      setLoading(false);
    }
  };

  const handleMoveStage = async (leadId: string, currentStage: LeadStage, direction: 'next' | 'prev') => {
    const currentIdx = PIPELINE_STAGES.findIndex((s) => s.id === currentStage);
    const targetIdx = direction === 'next' ? currentIdx + 1 : currentIdx - 1;
    if (targetIdx < 0 || targetIdx >= PIPELINE_STAGES.length) return;

    const targetStage = PIPELINE_STAGES[targetIdx].id;

    // Optimistic UI update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: targetStage } : l))
    );

    if (targetStage === 'won') {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }

    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: targetStage }),
      });
    } catch {
      fetchLeads();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              HOSPITALITY SALES PIPELINE
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              {leads.length} Active Deals
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Sales Pipeline Kanban Board
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Track qualified hotel leads from discovery to closed-won with next-action triggers.
          </p>
        </div>

        <Link
          href="/hotels"
          className="neo-btn bg-[#FFE66D] px-4 py-2.5 text-xs font-black uppercase flex items-center gap-1.5 shadow-[3px_3px_0_#111111]"
        >
          <Plus className="w-4 h-4" /> Add Prospects from DB
        </Link>
      </div>

      {/* Kanban Board Horizontal Scroll */}
      <div className="flex gap-4 overflow-x-auto pb-6 select-none">
        {PIPELINE_STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.stage === stage.id);

          return (
            <div
              key={stage.id}
              className="w-72 shrink-0 bg-[#FAF7F0] border-3 border-[#111111] shadow-[4px_4px_0_#111111] flex flex-col max-h-[75vh]"
            >
              {/* Column Header */}
              <div className={`p-3 border-b-2.5 border-[#111111] flex items-center justify-between ${stage.color}`}>
                <span className="text-xs font-black uppercase text-[#111111]">
                  {stage.title}
                </span>
                <span className="bg-[#111111] text-white text-[10px] font-black px-1.5 py-0.2">
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1">
                {stageLeads.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-300 p-6 text-center text-xs font-bold text-gray-400">
                    No deals in {stage.title}
                  </div>
                ) : (
                  stageLeads.map((lead) => {
                    const hotel = lead.hotel;
                    const contact = lead.contact || hotel?.contacts?.[0];

                    return (
                      <div
                        key={lead.id}
                        className="bg-white border-2 border-[#111111] p-3.5 shadow-[3px_3px_0_#111111] space-y-2.5 hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                      >
                        {/* Title & Score */}
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/hotels/${lead.hotelId}`}
                            className="text-xs font-black text-[#111111] hover:underline leading-snug truncate"
                          >
                            {hotel?.displayName || 'Hotel Lead'}
                          </Link>
                          {hotel && (
                            <LeadScoreBadge score={hotel.leadScore} tier={hotel.leadTier} size="sm" />
                          )}
                        </div>

                        {/* Contact & PMS Badge */}
                        <div className="text-[11px] font-bold text-gray-700 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">DM:</span>
                            <span className="text-black font-extrabold truncate max-w-[130px]">
                              {contact?.fullName || 'General Manager'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">PMS:</span>
                            <span className="bg-[#FFE66D] border border-[#111111] px-1 text-[10px] font-black">
                              {hotel?.pmsDetected || 'Unknown'}
                            </span>
                          </div>
                        </div>

                        {/* Next Action Pill */}
                        <div className="bg-[#FFFDF0] border border-[#111111] p-1.5 text-[10px] font-bold text-gray-800 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-orange-600 shrink-0" />
                          <span className="truncate">{lead.nextAction}</span>
                        </div>

                        {/* Stage Movement Controls */}
                        <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                          <button
                            onClick={() => handleMoveStage(lead.id, lead.stage, 'prev')}
                            disabled={stage.id === 'new'}
                            className="text-[10px] font-bold text-gray-600 hover:text-black disabled:opacity-30"
                          >
                            ← Prev
                          </button>
                          <Link
                            href={`/hotels/${lead.hotelId}`}
                            className="text-[10px] font-black uppercase text-blue-700 hover:underline"
                          >
                            Brief →
                          </Link>
                          <button
                            onClick={() => handleMoveStage(lead.id, lead.stage, 'next')}
                            disabled={stage.id === 'won'}
                            className="neo-btn bg-[#A8F08A] px-2 py-0.5 text-[10px] font-black uppercase"
                          >
                            Next →
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
