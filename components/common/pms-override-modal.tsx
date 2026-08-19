'use client';

import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

interface PMSOverrideModalProps {
  hotelId: string;
  hotelName: string;
  currentPMS: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPMS: string) => void;
}

const COMMON_PMS_OPTIONS = [
  'Unknown',
  'Oracle Opera / Opera Cloud',
  'IDS Next / Fortune PMS',
  'eZee Absolute / FrontDesk',
  'Cloudbeds',
  'Mews',
  'Hotelogix',
  'StayNTouch',
  'Protel',
  'RMS Cloud',
  'ShawMan Software',
  'Custom In-House Spreadsheet / Manual',
];

export const PMSOverrideModal: React.FC<PMSOverrideModalProps> = ({
  hotelId,
  hotelName,
  currentPMS,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedPMS, setSelectedPMS] = useState(currentPMS);
  const [customPMS, setCustomPMS] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPMS = selectedPMS === 'other' ? customPMS.trim() : selectedPMS;
    if (!finalPMS) {
      setError('Please select or specify a PMS name.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a reason or source (e.g. "Confirmed during phone call with GM").');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/hotels/${hotelId}/pms-override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPMS: finalPMS,
          reason: reason.trim(),
          userId: 'u_narain',
          userName: 'Narain P. (Sales Rep)',
        }),
      });

      const data = await res.json();
      if (data.success) {
        onSuccess(finalPMS);
        onClose();
      } else {
        setError(data.error || 'Failed to update PMS override.');
      }
    } catch {
      setError('Network error updating PMS override.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-[#FAF7F0] border-3 border-[#111111] shadow-[8px_8px_0_#111111] max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white border-2 border-[#111111] p-1.5 shadow-[2px_2px_0_#111111] hover:bg-[#FFE66D]"
        >
          <X className="w-5 h-5 text-[#111111]" />
        </button>

        <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight mb-1">
          Verify / Override PMS
        </h2>
        <p className="text-xs font-bold text-gray-600 mb-4 truncate">{hotelName}</p>

        {error && (
          <div className="bg-red-100 border-2 border-red-600 p-2 text-xs font-bold text-red-800 mb-3 shadow-[2px_2px_0_#990000]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-[#111111] mb-1">
              Select Verified PMS System
            </label>
            <select
              value={selectedPMS}
              onChange={(e) => setSelectedPMS(e.target.value)}
              className="neo-input w-full text-sm font-bold bg-white"
            >
              {COMMON_PMS_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="other">Other / Custom Software...</option>
            </select>
          </div>

          {selectedPMS === 'other' && (
            <div>
              <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                Custom PMS Name
              </label>
              <input
                type="text"
                value={customPMS}
                onChange={(e) => setCustomPMS(e.target.value)}
                placeholder="e.g. ShawMan, WinHMS, Custom Access DB"
                className="neo-input w-full text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-black uppercase text-[#111111] mb-1">
              Verification Proof / Reason (Mandatory Audit)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="e.g. General Manager confirmed over discovery call that they run on-premise IDS Next version 6.2 and are evaluating cloud alternatives."
              className="neo-input w-full text-xs font-medium"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-[#111111]">
            <button
              type="button"
              onClick={onClose}
              className="neo-btn bg-white px-4 py-2 text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="neo-btn bg-[#A8F08A] px-4 py-2 text-sm font-black flex items-center gap-1.5"
            >
              {loading ? 'Saving...' : <><Check className="w-4 h-4" /> Save Verification</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
