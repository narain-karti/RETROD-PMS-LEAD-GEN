import React from 'react';
import { repository } from '@/lib/db/repository';
import { HotelMapView } from '@/components/map/hotel-map-view';
import { MapPin, Compass } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0;

export default async function MapPage() {
  const hotels = repository.getHotels();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#A8F08A] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              GEOSPATIAL INTELLIGENCE
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              Interactive Territory Map
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Territory & Cluster Map
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Geographic density of independent hotels colored by priority tier (🔥 Hot, ⚡ High, ◎ Medium, ○ Low).
          </p>
        </div>

        <Link
          href="/discover"
          className="neo-btn bg-[#FFE66D] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#111111]"
        >
          Discover New Territory →
        </Link>
      </div>

      {/* Map View Container */}
      <HotelMapView hotels={hotels} />
    </div>
  );
}
