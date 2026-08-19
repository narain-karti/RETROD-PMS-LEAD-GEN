'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Hotel, LeadTier } from '@/types';
import { LeadScoreBadge } from '@/components/common/lead-score-badge';
import { Building2, Phone, Globe, Sparkles } from 'lucide-react';

interface HotelMapViewProps {
  hotels: Hotel[];
  initialCenter?: [number, number];
  initialZoom?: number;
}

export const HotelMapView: React.FC<HotelMapViewProps> = ({
  hotels,
  initialCenter = [13.0827, 80.2707], // Default Chennai
  initialZoom = 12,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markersRef = useRef<unknown[]>([]);
  const [selectedTier, setSelectedTier] = useState<LeadTier | 'ALL'>('ALL');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const filteredHotels = selectedTier === 'ALL'
    ? hotels
    : hotels.filter((h) => h.leadTier === selectedTier);

  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (!mapContainerRef.current) return;
      if (typeof window === 'undefined') return;

      // Dynamic import of Leaflet
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      // Initialize map instance if not already created
      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current).setView(initialCenter, initialZoom);
        
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a> & OpenStreetMap',
          maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current as any;
      if (!map) return;

      // Clear existing markers
      markersRef.current.forEach((m: any) => m.remove());
      markersRef.current = [];

      // Add custom Neo-Brutalist markers
      filteredHotels.forEach((hotel) => {
        const iconSymbol = hotel.leadTier === 'HOT' ? '🔥' : hotel.leadTier === 'HIGH' ? '⚡' : hotel.leadTier === 'MEDIUM' ? '◎' : '○';
        const bgHex = hotel.leadTier === 'HOT' ? '#FFE66D' : hotel.leadTier === 'HIGH' ? '#8ED8FF' : hotel.leadTier === 'MEDIUM' ? '#A8F08A' : '#EADFC9';

        const customIcon = L.divIcon({
          className: 'custom-neo-pin',
          html: `
            <div style="
              background-color: ${bgHex};
              border: 2.5px solid #111111;
              box-shadow: 3px 3px 0 #111111;
              width: 38px;
              height: 38px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 16px;
              font-weight: 900;
              cursor: pointer;
              transform: translate(-50%, -50%);
            ">
              ${iconSymbol}
            </div>
          `,
          iconSize: [38, 38],
          iconAnchor: [19, 19],
        });

        const marker = L.marker([hotel.latitude, hotel.longitude], { icon: customIcon }).addTo(map);

        marker.on('click', () => {
          setSelectedHotel(hotel);
        });

        markersRef.current.push(marker);
      });
    };

    initMap();

    return () => {
      isMounted = false;
    };
  }, [filteredHotels, initialCenter, initialZoom]);

  return (
    <div className="relative w-full h-[calc(100vh-140px)] min-h-[500px] border-3 border-[#111111] shadow-[6px_6px_0_#111111] overflow-hidden bg-[#FAF7F0]">
      {/* Tier Filter Toolbar Overlay */}
      <div className="absolute top-4 left-4 z-400 bg-white border-2.5 border-[#111111] p-2 shadow-[4px_4px_0_#111111] flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-black uppercase text-[#111111] mr-1">Filter Tier:</span>
        {(['ALL', 'HOT', 'HIGH', 'MEDIUM', 'LOW'] as const).map((tier) => (
          <button
            key={tier}
            onClick={() => setSelectedTier(tier)}
            className={`px-2.5 py-1 text-xs font-extrabold uppercase border-2 border-[#111111] transition-all ${
              selectedTier === tier
                ? tier === 'HOT'
                  ? 'bg-[#FFE66D] shadow-[2px_2px_0_#111111]'
                  : tier === 'HIGH'
                  ? 'bg-[#8ED8FF] shadow-[2px_2px_0_#111111]'
                  : tier === 'MEDIUM'
                  ? 'bg-[#A8F08A] shadow-[2px_2px_0_#111111]'
                  : 'bg-[#111111] text-white shadow-[2px_2px_0_#111111]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            {tier === 'HOT' ? '🔥 HOT' : tier === 'HIGH' ? '⚡ HIGH' : tier === 'MEDIUM' ? '◎ MED' : tier}
          </button>
        ))}
      </div>

      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Selected Hotel Quick Drawer Overlay */}
      {selectedHotel && (
        <div className="absolute bottom-6 right-6 z-400 max-w-sm w-full bg-white border-3 border-[#111111] shadow-[8px_8px_0_#111111] p-5 animate-in slide-in-from-bottom duration-150">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <span className="text-[10px] font-black uppercase text-gray-500 block">
                {selectedHotel.city}, {selectedHotel.state}
              </span>
              <h3 className="text-base font-black text-[#111111] leading-tight mt-0.5">
                {selectedHotel.displayName}
              </h3>
            </div>
            <LeadScoreBadge score={selectedHotel.leadScore} tier={selectedHotel.leadTier} size="md" />
          </div>

          <div className="text-xs font-bold text-gray-700 space-y-1.5 py-2.5 border-t-2 border-b-2 border-[#111111] my-3">
            <div className="flex items-center justify-between">
              <span>Rooms:</span>
              <span className="font-black text-[#111111]">~{selectedHotel.estimatedRoomCount || 80} rooms</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Ownership:</span>
              <span className="font-black text-[#111111] uppercase">{selectedHotel.ownershipType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Detected PMS:</span>
              <span className="bg-[#FFE66D] border border-[#111111] px-1.5 py-0.2 text-[11px] font-black">
                {selectedHotel.pmsDetected || 'Unknown'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/hotels/${selectedHotel.id}`}
              className="neo-btn bg-[#FFE66D] flex-1 py-2 text-xs font-black uppercase text-center"
            >
              View Full Intelligence Profile →
            </Link>
            <button
              onClick={() => setSelectedHotel(null)}
              className="neo-btn bg-white px-3 py-2 text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
