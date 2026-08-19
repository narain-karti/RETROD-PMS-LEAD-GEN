'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Compass, Building2, Kanban, MapPin } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const pathname = usePathname();

  const items = [
    { label: 'Home', href: '/', icon: LayoutDashboard },
    { label: 'Discover', href: '/discover', icon: Compass },
    { label: 'Hotels', href: '/hotels', icon: Building2 },
    { label: 'Pipeline', href: '/pipeline', icon: Kanban },
    { label: 'Map', href: '/map', icon: MapPin },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t-3 border-[#111111] shadow-[0_-4px_0_#111111] flex items-center justify-around py-2 px-1 z-40 select-none">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-black uppercase transition-all ${
              isActive ? 'text-[#111111] bg-[#FFE66D] border border-[#111111] shadow-[2px_2px_0_#111111]' : 'text-gray-600'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
