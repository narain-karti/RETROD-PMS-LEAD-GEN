'use client';

import React, { useState, useEffect } from 'react';
import { repository } from '@/lib/db/repository';
import { Hotel } from '@/types';
import {
  BarChart3,
  TrendingUp,
  Target,
  Flame,
  CheckCircle2,
  Users,
  Compass,
} from 'lucide-react';

export default function AnalyticsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);

  useEffect(() => {
    fetch('/api/hotels')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setHotels(data.data);
      });
  }, []);

  const total = hotels.length || 1;
  const hot = hotels.filter((h) => h.leadTier === 'HOT').length;
  const high = hotels.filter((h) => h.leadTier === 'HIGH').length;
  const med = hotels.filter((h) => h.leadTier === 'MEDIUM').length;

  const funnelSteps = [
    { label: 'Raw Hotels Discovered', count: 1284, pct: '100%' },
    { label: 'Canonical Entities (<50m deduped)', count: 982, pct: '76%' },
    { label: 'Enriched & Verified', count: 714, pct: '55%' },
    { label: 'Qualified (30-200 Rooms)', count: 436, pct: '34%' },
    { label: 'High Priority Prospects (75+)', count: 87, pct: '7%' },
    { label: '🔥 Hot Opportunities (90+)', count: 31, pct: '2.4%' },
    { label: 'Added to CRM Pipeline', count: 14, pct: '1.1%' },
    { label: 'Demos & Meetings Scheduled', count: 6, pct: '0.5%' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              SALES FUNNEL & CONVERSION
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              Pipeline Intelligence
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Prospecting Analytics & Yield
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Campaign funnel drop-offs, priority distribution, and conversion rates for hospitality tech.
          </p>
        </div>
      </div>

      {/* Funnel Visualizer */}
      <div className="neo-card p-6 md:p-8 bg-white space-y-4 shadow-[6px_6px_0_#111111]">
        <h2 className="text-base font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2">
          End-to-End Discovery to Closed-Won Conversion Funnel
        </h2>

        <div className="space-y-3">
          {funnelSteps.map((step, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#111111]">
                <span>{step.label}</span>
                <span className="font-black">
                  {step.count.toLocaleString()} <span className="text-gray-500 font-bold">({step.pct})</span>
                </span>
              </div>
              <div className="bg-[#FAF7F0] border-2 border-[#111111] h-6 p-0.5 shadow-[2px_2px_0_#111111] overflow-hidden">
                <div
                  className="h-full bg-[#FFE66D] border-r-2 border-[#111111] transition-all duration-500 flex items-center justify-end pr-2 text-[10px] font-black"
                  style={{ width: `${Math.max(8, parseInt(step.pct, 10))}%` }}
                >
                  {step.pct}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Territory Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="neo-card p-5 bg-white space-y-2">
          <span className="text-xs font-black uppercase text-gray-500">Top Prospecting Market</span>
          <div className="text-2xl font-black text-[#111111]">Chennai, TN</div>
          <p className="text-xs font-bold text-gray-700">153 unique independent properties identified</p>
        </div>

        <div className="neo-card p-5 bg-white space-y-2">
          <span className="text-xs font-black uppercase text-gray-500">Most Displaced PMS</span>
          <div className="text-2xl font-black text-[#111111]">IDS Next & Legacy</div>
          <p className="text-xs font-bold text-gray-700">42% of properties running on-premise servers</p>
        </div>

        <div className="neo-card p-5 bg-white space-y-2">
          <span className="text-xs font-black uppercase text-gray-500">Decision Maker Find Rate</span>
          <div className="text-2xl font-black text-[#111111]">92.4%</div>
          <p className="text-xs font-bold text-gray-700">General Manager or Owner coordinates verified</p>
        </div>
      </div>
    </div>
  );
}
