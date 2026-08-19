'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Compass,
  Building2,
  Kanban,
  MapPin,
  Send,
  BarChart3,
  Plug,
  Settings,
  Sparkles,
  Layers,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Discover', href: '/discover', icon: Compass, badge: 'AI' },
  { label: 'Hotels', href: '/hotels', icon: Building2 },
  { label: 'Pipeline', href: '/pipeline', icon: Kanban },
  { label: 'Map View', href: '/map', icon: MapPin },
  { label: 'Outreach', href: '/outreach', icon: Send },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Integrations', href: '/integrations', icon: Plug },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-[#FAF7F0] border-r-3 border-[#111111] shadow-[4px_0_0_#111111] h-screen sticky top-0 shrink-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 border-b-2.5 border-[#111111] bg-white">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="bg-[#FFE66D] border-2 border-[#111111] p-2 shadow-[2px_2px_0_#111111] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] transition-all">
            <Building2 className="w-5 h-5 text-[#111111]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg tracking-tight text-[#111111]">RETROD</span>
              <span className="bg-[#FF8A5B] border border-[#111111] text-[10px] font-black px-1.5 py-0.2 shadow-[1px_1px_0_#111111]">
                PMS
              </span>
            </div>
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-wide">
              Prospect Intelligence
            </p>
          </div>
        </Link>
      </div>

      {/* Demo Badge */}
      <div className="px-4 py-2 bg-[#FFFDF0] border-b-2 border-[#111111] flex items-center justify-between">
        <span className="text-[11px] font-black uppercase text-[#111111] flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse border border-[#111111]" />
          DEMO ENGINE: ACTIVE
        </span>
        <span className="text-[10px] font-extrabold bg-[#A8F08A] border border-[#111111] px-1.5 py-0.5 shadow-[1px_1px_0_#111111]">
          50+ HOTELS
        </span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 border-2 border-[#111111] text-xs font-black uppercase tracking-wide transition-all ${
                isActive
                  ? 'bg-[#FFE66D] shadow-[3px_3px_0_#111111] translate-x-[2px]'
                  : 'bg-white hover:bg-[#F5F1E8] hover:translate-x-[2px] shadow-[2px_2px_0_#111111]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 text-[#111111]" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="bg-[#8ED8FF] border border-[#111111] text-[9px] font-black px-1.5 py-0.5 shadow-[1px_1px_0_#111111]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile Pill */}
      <div className="p-3 border-t-2.5 border-[#111111] bg-white">
        <div className="flex items-center justify-between bg-[#FAF7F0] border-2 border-[#111111] p-2.5 shadow-[2px_2px_0_#111111]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#8ED8FF] border-2 border-[#111111] flex items-center justify-center font-black text-xs text-[#111111] shadow-[1px_1px_0_#111111]">
              NP
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black text-[#111111] truncate">Narain P.</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase">Sales Director</p>
            </div>
          </div>
          <span className="text-[9px] font-bold bg-[#A8F08A] border border-[#111111] px-1 py-0.5">
            ORG
          </span>
        </div>
      </div>
    </aside>
  );
};
