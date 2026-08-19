'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Building2, Flame, MapPin, Send, Plus, Settings } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : onClose(); // handled by parent if needed
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    { label: 'Create New Campaign', icon: Plus, href: '/discover', color: 'bg-[#FFE66D]' },
    { label: 'View Hot Opportunities (🔥 90+)', icon: Flame, href: '/hotels?tier=HOT', color: 'bg-[#FF8A5B]' },
    { label: 'Open CRM Pipeline Board', icon: Building2, href: '/pipeline', color: 'bg-[#8ED8FF]' },
    { label: 'Explore Interactive Hotel Map', icon: MapPin, href: '/map', color: 'bg-[#A8F08A]' },
    { label: 'Generate Outreach Emails', icon: Send, href: '/outreach', color: 'bg-[#D4BBFF]' },
    { label: 'Lead Scoring Weight Settings', icon: Settings, href: '/settings', color: 'bg-white' },
  ];

  const filteredActions = actions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-[#FAF7F0] border-3 border-[#111111] shadow-[8px_8px_0_#111111] max-w-xl w-full p-4 relative animate-in fade-in zoom-in-95 duration-100">
        <div className="flex items-center gap-2 border-b-2.5 border-[#111111] pb-3 mb-3">
          <Search className="w-5 h-5 text-[#111111]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, search hotels, or jump to view..."
            autoFocus
            className="w-full bg-transparent text-sm font-black text-[#111111] outline-none"
          />
          <button onClick={onClose} className="p-1 hover:bg-gray-200">
            <X className="w-5 h-5 text-[#111111]" />
          </button>
        </div>

        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          <p className="text-[10px] font-black uppercase text-gray-500 px-2 py-1">Quick Navigation & Actions</p>
          {filteredActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(action.href)}
                className="w-full flex items-center justify-between p-2.5 bg-white border-2 border-[#111111] hover:bg-[#FFE66D] shadow-[2px_2px_0_#111111] hover:translate-x-[2px] transition-all text-xs font-bold text-[#111111] text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 border border-[#111111] ${action.color}`}>
                    <Icon className="w-4 h-4 text-[#111111]" />
                  </div>
                  <span>{action.label}</span>
                </div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Jump →</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
