'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Hotel, LeadTier, OwnershipType } from '@/types';
import { LeadScoreBadge } from '@/components/common/lead-score-badge';
import { DataQualityBar } from '@/components/common/data-quality-bar';
import { ScoreBreakdownModal } from '@/components/common/score-breakdown-modal';
import {
  Building2,
  Search,
  Filter,
  Download,
  Plus,
  Flame,
  Zap,
  ArrowUpDown,
  CheckCircle2,
  Phone,
  ExternalLink,
} from 'lucide-react';

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTier, setSelectedTier] = useState<LeadTier | 'ALL'>('ALL');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [selectedOwnership, setSelectedOwnership] = useState<string>('ALL');
  const [selectedPMS, setSelectedPMS] = useState<string>('ALL');
  const [selectedHotelIds, setSelectedHotelIds] = useState<string[]>([]);
  const [modalHotel, setModalHotel] = useState<Hotel | null>(null);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hotels');
      const data = await res.json();
      if (data.success) {
        setHotels(data.data);
      }
    } catch {
      console.warn('Failed to load hotels');
    } finally {
      setLoading(false);
    }
  };

  // Filter logic
  const filteredHotels = hotels.filter((h) => {
    if (selectedTier !== 'ALL' && h.leadTier !== selectedTier) return false;
    if (selectedCity !== 'ALL' && h.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
    if (selectedOwnership !== 'ALL' && h.ownershipType !== selectedOwnership) return false;
    if (selectedPMS !== 'ALL') {
      if (selectedPMS === 'unknown' && h.pmsDetected?.toLowerCase() !== 'unknown') return false;
      if (selectedPMS !== 'unknown' && !h.pmsDetected?.toLowerCase().includes(selectedPMS.toLowerCase())) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        h.canonicalName.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q) ||
        h.pmsDetected?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Bulk Selection
  const toggleSelectAll = () => {
    if (selectedHotelIds.length === filteredHotels.length) {
      setSelectedHotelIds([]);
    } else {
      setSelectedHotelIds(filteredHotels.map((h) => h.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedHotelIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Export CSV
  const handleExportCSV = () => {
    const rows = [
      ['Hotel Name', 'City', 'State', 'Rooms', 'Stars', 'Ownership', 'PMS Detected', 'Lead Score', 'Lead Tier', 'Contact GM', 'Phone', 'Website'],
      ...filteredHotels.map((h) => [
        `"${h.displayName}"`,
        `"${h.city}"`,
        `"${h.state}"`,
        h.estimatedRoomCount || 80,
        h.starRating || 4,
        h.ownershipType,
        `"${h.pmsDetected || 'Unknown'}"`,
        h.leadScore,
        h.leadTier,
        `"${h.contacts?.[0]?.fullName || 'GM'}"`,
        `"${h.phone || ''}"`,
        `"${h.website || ''}"`,
      ]),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `retrod_pms_prospects_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Bulk Add to CRM
  const handleBulkAddToCRM = async () => {
    for (const id of selectedHotelIds) {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotelId: id, stage: 'qualified' }),
      });
    }
    alert(`Successfully pushed ${selectedHotelIds.length} leads to CRM pipeline!`);
    setSelectedHotelIds([]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              PROSPECT INTELLIGENCE
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              {filteredHotels.length} Hotels Loaded
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Hotel Prospect Database
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Filter, inspect, and qualify high-fit hospitality technology prospects with verified provenance.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {selectedHotelIds.length > 0 && (
            <button
              onClick={handleBulkAddToCRM}
              className="neo-btn bg-[#A8F08A] px-3.5 py-2 text-xs font-black uppercase"
            >
              Add Selected ({selectedHotelIds.length}) to CRM →
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="neo-btn bg-white px-3.5 py-2 text-xs font-bold uppercase flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <Link
            href="/discover"
            className="neo-btn bg-[#FFE66D] px-3.5 py-2 text-xs font-black uppercase flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Discover More
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="neo-card p-4 bg-white space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotel name, street, or PMS..."
              className="neo-input w-full text-xs font-bold pl-9"
            />
          </div>

          {/* City Filter */}
          <div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="neo-input w-full text-xs font-bold bg-white"
            >
              <option value="ALL">All Cities</option>
              <option value="Chennai">Chennai</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Goa">Goa</option>
            </select>
          </div>

          {/* Tier Filter */}
          <div>
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value as any)}
              className="neo-input w-full text-xs font-bold bg-white"
            >
              <option value="ALL">All Priority Tiers</option>
              <option value="HOT">🔥 Hot (90-100)</option>
              <option value="HIGH">⚡ High (75-89)</option>
              <option value="MEDIUM">◎ Medium (55-74)</option>
              <option value="LOW">○ Low (&lt;55)</option>
            </select>
          </div>

          {/* PMS Clue Filter */}
          <div>
            <select
              value={selectedPMS}
              onChange={(e) => setSelectedPMS(e.target.value)}
              className="neo-input w-full text-xs font-bold bg-white"
            >
              <option value="ALL">All PMS Statuses</option>
              <option value="unknown">PMS Unknown (Displacement Target)</option>
              <option value="IDS Next">IDS Next / Fortune</option>
              <option value="eZee">eZee Absolute</option>
              <option value="Opera">Oracle Opera</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="neo-card bg-white overflow-hidden shadow-[6px_6px_0_#111111]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse select-none">
            <thead>
              <tr className="bg-[#FAF7F0] border-b-2.5 border-[#111111] text-[11px] font-black uppercase text-[#111111]">
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedHotelIds.length > 0 && selectedHotelIds.length === filteredHotels.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 border-2 border-[#111111]"
                  />
                </th>
                <th className="p-3">Hotel & Location</th>
                <th className="p-3">Rooms</th>
                <th className="p-3">Stars</th>
                <th className="p-3">Ownership</th>
                <th className="p-3">Detected PMS</th>
                <th className="p-3">Opportunity Score</th>
                <th className="p-3">Quality</th>
                <th className="p-3">Decision Maker</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-gray-200 text-xs font-bold text-[#111111]">
              {loading ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center font-bold text-gray-500">
                    Loading hotel prospect intelligence...
                  </td>
                </tr>
              ) : filteredHotels.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center font-bold text-gray-500">
                    No hotels match the selected criteria. Try adjusting your filters or search term.
                  </td>
                </tr>
              ) : (
                filteredHotels.map((hotel) => {
                  const isSelected = selectedHotelIds.includes(hotel.id);
                  const topContact = hotel.contacts?.[0];

                  return (
                    <tr
                      key={hotel.id}
                      className={`hover:bg-[#FFFDF0] transition-all ${
                        isSelected ? 'bg-[#FFE66D]/20' : ''
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(hotel.id)}
                          className="w-4 h-4 border-2 border-[#111111]"
                        />
                      </td>

                      {/* Hotel Name */}
                      <td className="p-3 max-w-xs">
                        <Link
                          href={`/hotels/${hotel.id}`}
                          className="font-black text-[#111111] hover:underline block truncate text-sm"
                        >
                          {hotel.displayName}
                        </Link>
                        <span className="text-[10px] font-semibold text-gray-500 block truncate">
                          {hotel.address}
                        </span>
                      </td>

                      {/* Rooms */}
                      <td className="p-3 whitespace-nowrap">
                        <span className="font-extrabold text-[#111111]">
                          ~{hotel.estimatedRoomCount || 80}
                        </span>
                      </td>

                      {/* Stars */}
                      <td className="p-3 whitespace-nowrap">
                        <span>{hotel.starRating ? `${hotel.starRating}★` : '4★'}</span>
                      </td>

                      {/* Ownership */}
                      <td className="p-3 whitespace-nowrap">
                        <span className="capitalize">{hotel.ownershipType}</span>
                      </td>

                      {/* PMS */}
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`border border-[#111111] text-[10px] font-black px-1.5 py-0.5 shadow-[1px_1px_0_#111111] ${
                            hotel.pmsDetected === 'Unknown' ? 'bg-[#FFE66D]' : 'bg-[#8ED8FF]'
                          }`}
                        >
                          {hotel.pmsDetected || 'Unknown'}
                        </span>
                      </td>

                      {/* Opportunity Score */}
                      <td className="p-3 whitespace-nowrap">
                        <LeadScoreBadge
                          score={hotel.leadScore}
                          tier={hotel.leadTier}
                          size="sm"
                          onClick={() => setModalHotel(hotel)}
                        />
                      </td>

                      {/* Quality */}
                      <td className="p-3 whitespace-nowrap">
                        <DataQualityBar score={hotel.dataQualityScore} size="sm" showLabel={false} />
                      </td>

                      {/* Decision Maker */}
                      <td className="p-3 max-w-[140px] truncate">
                        {topContact ? (
                          <div>
                            <span className="font-extrabold text-[#111111] block truncate text-[11px]">
                              {topContact.fullName}
                            </span>
                            <span className="text-[9px] font-bold text-emerald-800 bg-[#A8F08A] px-1 border border-[#111111]">
                              {topContact.jobTitle}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-[10px]">Unassigned</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right whitespace-nowrap">
                        <Link
                          href={`/hotels/${hotel.id}`}
                          className="neo-btn bg-white hover:bg-[#FFE66D] px-2.5 py-1 text-[11px] font-black uppercase"
                        >
                          Inspect →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Score Transparency Breakdown Modal */}
      {modalHotel && (
        <ScoreBreakdownModal
          isOpen={Boolean(modalHotel)}
          onClose={() => setModalHotel(null)}
          score={modalHotel.scoreBreakdown}
          finalScore={modalHotel.leadScore}
          tier={modalHotel.leadTier}
          hotelName={modalHotel.displayName}
        />
      )}
    </div>
  );
}
