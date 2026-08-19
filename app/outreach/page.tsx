'use client';

import React, { useState, useEffect } from 'react';
import { Hotel, EmailMessage } from '@/types';
import {
  Send,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Mail,
  User,
  Clock,
  ExternalLink,
} from 'lucide-react';

export default function OutreachPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  // Email form state
  const [toEmail, setToEmail] = useState('');
  const [toName, setToName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [evidenceUsed, setEvidenceUsed] = useState<string[]>([]);
  const [sentSuccess, setSentSuccess] = useState<EmailMessage | null>(null);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      const res = await fetch('/api/hotels');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setHotels(data.data);
        setSelectedHotelId(data.data[0].id);
        generateDraft(data.data[0].id);
      }
    } catch {
      console.warn('Failed to load hotels for outreach');
    }
  };

  const generateDraft = async (hotelId: string) => {
    if (!hotelId) return;
    setGenerating(true);
    setSentSuccess(null);

    try {
      const res = await fetch(`/api/leads/${hotelId}/generate-outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotelId }),
      });
      const data = await res.json();
      if (data.success) {
        setToEmail(data.data.toEmail);
        setToName(data.data.toName);
        setSubject(data.data.subject);
        setBody(data.data.body);
        setEvidenceUsed(data.data.verifiedEvidenceUsed || []);
      }
    } catch {
      console.warn('Failed to generate outreach draft');
    } finally {
      setGenerating(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toEmail || !subject || !body) return;

    setSending(true);
    try {
      const res = await fetch(`/api/leads/${selectedHotelId}/send-outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelId: selectedHotelId,
          toEmail,
          toName,
          subject,
          emailBody: body,
          verifiedEvidenceUsed: evidenceUsed,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSentSuccess(data.data);
      }
    } catch {
      alert('Failed to send outreach');
    } finally {
      setSending(false);
    }
  };

  const selectedHotel = hotels.find((h) => h.id === selectedHotelId);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#D4BBFF] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              HUMAN-IN-THE-LOOP OUTREACH
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              Evidence-Backed Email Generator
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Personalized Sales Outreach Assistant
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Generate strictly truthful, evidence-backed email drafts for verified decision makers. Requires human approval before sending.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Prospect Selection & Guardrails */}
        <div className="space-y-5">
          <div className="neo-card p-5 bg-white space-y-3">
            <label className="block text-xs font-black uppercase text-[#111111]">
              Select Target Prospect Hotel
            </label>
            <select
              value={selectedHotelId}
              onChange={(e) => {
                setSelectedHotelId(e.target.value);
                generateDraft(e.target.value);
              }}
              className="neo-input w-full text-xs font-bold bg-white"
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.displayName} ({h.leadTier} 🔥 {h.leadScore}) - {h.city}
                </option>
              ))}
            </select>

            {selectedHotel && (
              <div className="bg-[#FAF7F0] border-2 border-[#111111] p-3 text-xs font-bold space-y-1 mt-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Rooms:</span>
                  <span className="text-black">~{selectedHotel.estimatedRoomCount || 80} rooms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Detected PMS:</span>
                  <span className="bg-[#FFE66D] border border-[#111111] px-1 text-[10px] font-black">
                    {selectedHotel.pmsDetected || 'Unknown'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Decision Maker:</span>
                  <span className="text-black">{selectedHotel.contacts?.[0]?.fullName || 'General Manager'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Truthfulness Guardrail Checklist */}
          <div className="neo-card p-5 bg-[#FFFDF0] space-y-3">
            <h3 className="text-xs font-black uppercase text-[#111111] flex items-center gap-1.5 border-b-2 border-[#111111] pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Verified Evidence Used in Draft
            </h3>
            <div className="space-y-2">
              {evidenceUsed.map((ev, idx) => (
                <div key={idx} className="bg-white border-2 border-[#111111] p-2.5 text-xs font-bold flex items-start gap-2 shadow-[2px_2px_0_#111111]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-gray-800">{ev}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Email Composer & Review */}
        <div className="lg:col-span-2 space-y-4">
          <div className="neo-card p-6 md:p-8 bg-white space-y-4 shadow-[6px_6px_0_#111111]">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#111111]" />
                <h3 className="text-base font-black uppercase text-[#111111]">
                  Review & Approve Outreach Draft
                </h3>
              </div>
              <button
                type="button"
                onClick={() => generateDraft(selectedHotelId)}
                disabled={generating}
                className="neo-btn bg-[#FFE66D] px-3 py-1.5 text-xs font-bold uppercase flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {generating ? 'Regenerating...' : 'Regenerate Draft'}
              </button>
            </div>

            {sentSuccess && (
              <div className="bg-[#A8F08A] border-2.5 border-[#111111] p-4 shadow-[3px_3px_0_#111111] space-y-1">
                <div className="flex items-center gap-2 font-black text-sm text-[#111111]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                  Email Approved & Sent Successfully!
                </div>
                <p className="text-xs font-bold text-gray-800">
                  Delivered to {sentSuccess.toEmail} via {sentSuccess.provider}. Logged in CRM activity ledger.
                </p>
              </div>
            )}

            <form onSubmit={handleSendEmail} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="neo-input w-full text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-[#111111] mb-1">
                  Email Body (Editable)
                </label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={10}
                  className="neo-input w-full text-xs font-mono font-medium leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t-2 border-[#111111]">
                <div className="text-[11px] font-bold text-gray-600">
                  Manual human review required prior to sending.
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="neo-btn bg-[#A8F08A] px-6 py-2.5 text-xs font-black uppercase flex items-center gap-2 shadow-[3px_3px_0_#111111]"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : 'Approve & Send Outreach →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
