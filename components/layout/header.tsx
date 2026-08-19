'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, Bell, Command, Flame, Check } from 'lucide-react';
import { CommandPalette } from '@/components/common/command-palette';

export const Header: React.FC = () => {
  const router = useRouter();
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: '🔥 Grand Chennai Residency score rose to 94/100', time: '10m ago' },
    { id: 2, title: '⚡ New GM appointed at Marina Bay Suites', time: '1h ago' },
    { id: 3, title: '◎ 24 prospects need PMS verification', time: '3h ago' },
  ];

  return (
    <>
      <header className="bg-white border-b-2.5 border-[#111111] shadow-[0_3px_0_#111111] sticky top-0 z-20 px-4 md:px-6 py-3 flex items-center justify-between gap-3 select-none">
        {/* Global Search Bar (Trigger for Command Palette) */}
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button
            onClick={() => setIsCommandOpen(true)}
            className="neo-input flex items-center justify-between w-full text-xs font-bold text-gray-600 bg-[#FAF7F0] py-2 px-3 hover:bg-white transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[#111111]" />
              <span>Search hotels, PMS, cities, contacts...</span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 bg-white border border-[#111111] px-1.5 py-0.5 text-[10px] font-black shadow-[1px_1px_0_#111111]">
              <Command className="w-3 h-3" /> K
            </kbd>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="neo-btn bg-white p-2 shadow-[2px_2px_0_#111111] relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-[#111111]" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#FF8A5B] border border-[#111111] rounded-full" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#FAF7F0] border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2 mb-2">
                  <span className="text-xs font-black uppercase text-[#111111]">Signal Alerts</span>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-[10px] font-bold text-gray-600 hover:text-black"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="bg-white border-2 border-[#111111] p-2 text-xs font-bold shadow-[2px_2px_0_#111111]"
                    >
                      <p className="text-[#111111] leading-tight">{n.title}</p>
                      <span className="text-[10px] font-semibold text-gray-500 mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick New Campaign Button */}
          <Link
            href="/discover"
            className="neo-btn bg-[#FFE66D] px-3.5 py-2 text-xs font-black uppercase flex items-center gap-1.5 shadow-[3px_3px_0_#111111]"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Campaign</span>
          </Link>
        </div>
      </header>

      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
};
