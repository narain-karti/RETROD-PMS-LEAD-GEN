'use client';

import React from 'react';
import { Hotel } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardChartsProps {
  hotels: Hotel[];
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ hotels }) => {
  // Score Brackets Data
  const scoreBrackets = [
    { name: '90-100 (Hot)', count: hotels.filter((h) => h.leadScore >= 90).length, fill: '#FFE66D' },
    { name: '75-89 (High)', count: hotels.filter((h) => h.leadScore >= 75 && h.leadScore < 90).length, fill: '#8ED8FF' },
    { name: '55-74 (Med)', count: hotels.filter((h) => h.leadScore >= 55 && h.leadScore < 75).length, fill: '#A8F08A' },
    { name: '<55 (Low)', count: hotels.filter((h) => h.leadScore < 55).length, fill: '#EADFC9' },
  ];

  // PMS Distribution Data
  const pmsCounts: Record<string, number> = {};
  hotels.forEach((h) => {
    const pms = h.pmsDetected || 'Unknown';
    const cleanKey = pms.includes('Opera') ? 'Opera' : pms.includes('IDS') ? 'IDS Next' : pms.includes('eZee') ? 'eZee' : pms;
    pmsCounts[cleanKey] = (pmsCounts[cleanKey] || 0) + 1;
  });

  const pmsPieData = Object.entries(pmsCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#FFE66D', '#8ED8FF', '#A8F08A', '#FF9FB2', '#D4BBFF', '#EADFC9'];

  return (
    <div className="space-y-6">
      {/* Score Bracket Bar Chart */}
      <div className="neo-card p-5 bg-white space-y-3">
        <h3 className="text-xs font-black uppercase tracking-tight text-[#111111] border-b-2 border-[#111111] pb-2">
          Lead Score Distribution
        </h3>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoreBrackets} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
              <YAxis tick={{ fontSize: 10, fontWeight: 700 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #111111',
                  boxShadow: '3px 3px 0 #111111',
                  fontSize: '11px',
                  fontWeight: 'bold',
                }}
              />
              <Bar dataKey="count" stroke="#111111" strokeWidth={2} radius={[0, 0, 0, 0]}>
                {scoreBrackets.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PMS Distribution Pie Chart */}
      <div className="neo-card p-5 bg-white space-y-3">
        <h3 className="text-xs font-black uppercase tracking-tight text-[#111111] border-b-2 border-[#111111] pb-2">
          Detected PMS Breakdown
        </h3>
        <div className="h-44 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pmsPieData}
                cx="50%"
                cy="50%"
                outerRadius={65}
                dataKey="value"
                stroke="#111111"
                strokeWidth={2}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {pmsPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #111111',
                  boxShadow: '3px 3px 0 #111111',
                  fontSize: '11px',
                  fontWeight: 'bold',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
