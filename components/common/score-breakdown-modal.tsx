'use client';

import React from 'react';
import { LeadScore, LeadTier } from '@/types';
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { LeadScoreBadge } from './lead-score-badge';

interface ScoreBreakdownModalProps {
  score?: LeadScore;
  finalScore: number;
  tier: LeadTier;
  hotelName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ScoreBreakdownModal: React.FC<ScoreBreakdownModalProps> = ({
  score,
  finalScore,
  tier,
  hotelName,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const items = [
    { label: 'Hotel Profile & Category Fit', val: score?.hotelFitScore ?? 16, max: 20, desc: 'Target star rating, hospitality segment, and standard operations' },
    { label: 'Property Size (30–200 Sweet Spot)', val: score?.sizeScore ?? 18, max: 20, desc: 'Optimal room inventory for mid-market cloud PMS ROI' },
    { label: 'Independent Ownership Status', val: score?.ownershipScore ?? 15, max: 15, desc: 'Autonomous on-property decision-making without corporate blocker' },
    { label: 'PMS Replacement Opportunity', val: score?.pmsOpportunityScore ?? 12, max: 15, desc: 'Legacy on-premise or unidentified system displacement window' },
    { label: 'Active Buying & Growth Signals', val: score?.growthSignalScore ?? 12, max: 15, desc: 'Management hiring, property expansion, or booking gap signals' },
    { label: 'Decision-Maker Contactability', val: score?.contactabilityScore ?? 8, max: 10, desc: 'GM / Owner identified with verified email & phone coordinates' },
    { label: 'Target Location Match', val: score?.locationScore ?? 10, max: 10, desc: 'Located within primary high-density sales territory' },
    { label: 'Negative / Chain Penalties', val: -(score?.negativeSignalScore ?? 0), max: 0, desc: 'Enterprise chain corporate mandate or undersized property penalty' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-[#FAF7F0] border-3 border-[#111111] shadow-[8px_8px_0_#111111] max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white border-2 border-[#111111] p-1.5 shadow-[2px_2px_0_#111111] hover:bg-[#FFE66D] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          <X className="w-5 h-5 text-[#111111]" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <LeadScoreBadge score={finalScore} tier={tier} size="lg" />
          <div>
            <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight">
              Score Transparency Breakdown
            </h2>
            <p className="text-xs font-bold text-gray-600 truncate max-w-xs">{hotelName}</p>
          </div>
        </div>

        <div className="border-t-2 border-b-2 border-[#111111] py-3 my-4 divide-y divide-gray-300 max-h-[55vh] overflow-y-auto pr-1">
          {items.map((item, idx) => {
            const isNegative = item.max === 0;
            return (
              <div key={idx} className="py-2.5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#111111]">
                    {isNegative && item.val < 0 ? (
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                    <span>{item.label}</span>
                  </div>
                  <p className="text-xs text-gray-600 ml-5">{item.desc}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`font-black text-sm ${isNegative && item.val < 0 ? 'text-red-600' : 'text-[#111111]'}`}>
                    {item.val > 0 ? `+${item.val}` : item.val}
                  </span>
                  {!isNegative && <span className="text-xs text-gray-500 font-bold"> / {item.max}</span>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between bg-white border-2 border-[#111111] p-3 shadow-[3px_3px_0_#111111]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Calculated Opportunity Score</span>
            <div className="text-lg font-black text-[#111111]">{finalScore} / 100 ({tier} PRIORITY)</div>
          </div>
          <button
            onClick={onClose}
            className="neo-btn bg-[#FFE66D] px-4 py-2 text-sm"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
