import React from 'react';
import Link from 'next/link';
import { repository } from '@/lib/db/repository';
import { LeadScoreBadge } from '@/components/common/lead-score-badge';
import { DataQualityBar } from '@/components/common/data-quality-bar';
import {
  Building2,
  Flame,
  Zap,
  Target,
  ArrowRight,
  TrendingUp,
  Compass,
  CheckCircle2,
  Phone,
  Sparkles,
  Layers,
  BarChart3,
} from 'lucide-react';
import { DashboardCharts } from '@/components/dashboard/dashboard-charts';

export const revalidate = 0; // Dynamic data

export default async function DashboardPage() {
  const hotels = repository.getHotels();
  const leads = repository.getLeads();
  const activities = repository.getActivities().slice(0, 5);

  const hotLeads = hotels.filter((h) => h.leadTier === 'HOT');
  const highPriority = hotels.filter((h) => h.leadTier === 'HIGH');
  const qualifiedCount = hotels.filter((h) => h.leadScore >= 60).length;

  const topOpportunities = hotels.slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner / Product Statement */}
      <div className="bg-[#FFE66D] border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="bg-[#111111] text-white text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#FFE66D]">
              RETROD AI SALES INTELLIGENCE
            </span>
            <span className="text-xs font-black uppercase text-[#111111]">
              HOSPITALITY PROSPECTING ENGINE
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-[#111111] tracking-tight">
            Find the Hotels That Are Ready to Buy.
          </h1>
          <p className="text-xs md:text-sm font-bold text-gray-800 leading-relaxed">
            AI-powered PMS prospect intelligence. Discover independent 30–200 room properties, detect technology clues, uncover verified buying signals, and arm sales reps with actionable call briefs.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/discover"
            className="neo-btn bg-white px-5 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#111111] flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-[#111111]" />
            <span>Launch Discovery</span>
          </Link>
        </div>
      </div>

      {/* 4 Core Statistics Paper Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        <div className="neo-card p-5 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-gray-500 tracking-wider">Hotels Found</span>
            <Building2 className="w-5 h-5 text-gray-700" />
          </div>
          <div className="text-3xl md:text-4xl font-black text-[#111111] mt-2">1,284</div>
          <div className="text-[11px] font-bold text-gray-600 mt-1 flex items-center gap-1">
            <span className="text-emerald-700 font-extrabold">+153 unique</span> across Chennai
          </div>
        </div>

        <div className="neo-card p-5 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-gray-500 tracking-wider">Qualified Prospects</span>
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl md:text-4xl font-black text-[#111111] mt-2">{qualifiedCount}</div>
          <div className="text-[11px] font-bold text-gray-600 mt-1">
            Fit 30–200 room independent criteria
          </div>
        </div>

        <div className="neo-card p-5 bg-[#8ED8FF]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-[#111111] tracking-wider">High Priority</span>
            <Zap className="w-5 h-5 text-[#111111]" />
          </div>
          <div className="text-3xl md:text-4xl font-black text-[#111111] mt-2">{highPriority.length}</div>
          <div className="text-[11px] font-bold text-gray-900 mt-1">
            Scores 75–89 with active signals
          </div>
        </div>

        <div className="neo-card p-5 bg-[#FFE66D]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-[#111111] tracking-wider">Hot Opportunities</span>
            <Flame className="w-5 h-5 text-[#111111]" />
          </div>
          <div className="text-3xl md:text-4xl font-black text-[#111111] mt-2">🔥 {hotLeads.length}</div>
          <div className="text-[11px] font-bold text-gray-900 mt-1">
            Scores 90–100 · Immediate outreach
          </div>
        </div>
      </div>

      {/* Main Grid: Top Opportunities + Charts & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Top Opportunities */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-600" />
                Top Priority Opportunities
              </h2>
              <p className="text-xs font-bold text-gray-600">
                Ranked by deterministic fit, PMS opportunity, and verified signals
              </p>
            </div>
            <Link
              href="/hotels"
              className="neo-btn bg-white px-3 py-1.5 text-xs font-black uppercase flex items-center gap-1"
            >
              View All ({hotels.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {topOpportunities.map((hotel) => (
              <div
                key={hotel.id}
                className="neo-card neo-card-interactive p-5 bg-white flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <LeadScoreBadge score={hotel.leadScore} tier={hotel.leadTier} size="md" />
                    <h3 className="text-base font-black text-[#111111] hover:underline">
                      <Link href={`/hotels/${hotel.id}`}>{hotel.displayName}</Link>
                    </h3>
                    <span className="bg-[#FAF7F0] border border-[#111111] text-[10px] font-bold px-1.5 py-0.5">
                      {hotel.city}, {hotel.state}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-gray-700 flex items-center gap-3 flex-wrap">
                    <span>{hotel.starRating ? `${hotel.starRating}★` : '4★'}</span>
                    <span>•</span>
                    <span>~{hotel.estimatedRoomCount || 80} rooms</span>
                    <span>•</span>
                    <span className="uppercase">{hotel.ownershipType}</span>
                    <span>•</span>
                    <span className="bg-[#FFE66D] border border-[#111111] px-1 py-0.2 text-[10px] font-black">
                      PMS: {hotel.pmsDetected || 'Unknown'}
                    </span>
                  </div>

                  {/* Why This Lead Snippet */}
                  <div className="bg-[#FFFDF0] border-2 border-[#111111] p-2.5 shadow-[2px_2px_0_#111111]">
                    <span className="text-[10px] font-black uppercase text-gray-600 block mb-0.5">
                      Why This Lead:
                    </span>
                    <ul className="text-xs font-medium text-[#111111] space-y-0.5">
                      {(hotel.aiExplanation?.whyNow || []).slice(0, 2).map((reason, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-700 font-bold">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right Action Column */}
                <div className="flex md:flex-col items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 md:border-l-2 border-[#111111] pt-3 md:pt-0 md:pl-4">
                  <DataQualityBar score={hotel.dataQualityScore} size="sm" />
                  <div className="flex md:flex-col gap-2 w-full">
                    <Link
                      href={`/hotels/${hotel.id}`}
                      className="neo-btn bg-[#FFE66D] w-full py-2 px-3 text-xs font-black uppercase text-center shadow-[2px_2px_0_#111111]"
                    >
                      Inspect Profile
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Visualizations & Live Activity */}
        <div className="space-y-6">
          {/* Charts Component */}
          <DashboardCharts hotels={hotels} />

          {/* Recent Sales Activities & Audit */}
          <div className="neo-card p-5 bg-white space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-xs font-black uppercase tracking-tight text-[#111111] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#111111]" />
                Recent Sales Activities
              </h3>
              <span className="text-[10px] font-bold text-gray-500">Live</span>
            </div>

            <div className="space-y-2.5">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="bg-[#FAF7F0] border-2 border-[#111111] p-2.5 shadow-[2px_2px_0_#111111]"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-black uppercase text-blue-800 bg-[#8ED8FF] border border-[#111111] px-1">
                      {act.type.replace('_', ' ')}
                    </span>
                    <span className="text-[9px] font-bold text-gray-500">
                      {new Date(act.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs font-black text-[#111111] truncate">{act.title}</p>
                  <p className="text-[11px] font-medium text-gray-700 leading-tight mt-0.5">
                    {act.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
