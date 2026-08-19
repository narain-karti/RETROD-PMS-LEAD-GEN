'use client';

import React, { useState } from 'react';
import { Hotel } from '@/types';
import { X, Sparkles, Copy, Check, MessageSquare, PhoneCall, HelpCircle, ShieldAlert } from 'lucide-react';

interface SalesCopilotDrawerProps {
  hotel: Hotel;
  isOpen: boolean;
  onClose: () => void;
}

export const SalesCopilotDrawer: React.FC<SalesCopilotDrawerProps> = ({
  hotel,
  isOpen,
  onClose,
}) => {
  const [copiedOpener, setCopiedOpener] = useState(false);
  const [activeTab, setActiveTab] = useState<'brief' | 'questions' | 'chat'>('brief');
  const [userQuery, setUserQuery] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Hello! I'm your Sales Copilot for ${hotel.displayName}. I've synthesized verified signals, room capacity (~${hotel.estimatedRoomCount || 80} rooms), and PMS clues (${hotel.pmsDetected || 'Unknown'}). Ask me anything before calling!`,
    },
  ]);

  if (!isOpen) return null;

  const callBrief = hotel.aiExplanation?.callBrief;
  const topContact = hotel.contacts?.find((c) => c.isDecisionMaker) || hotel.contacts?.[0];

  const handleCopyOpener = () => {
    if (callBrief?.opener30s) {
      navigator.clipboard.writeText(callBrief.opener30s);
      setCopiedOpener(true);
      setTimeout(() => setCopiedOpener(false), 2000);
    }
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim()) return;

    const q = userQuery.trim();
    const newMsgs = [...chatMessages, { role: 'user' as const, text: q }];
    setUserQuery('');
    setChatMessages(newMsgs);

    // AI Copilot context-aware response based on verified evidence
    setTimeout(() => {
      let reply = '';
      const qLower = q.toLowerCase();
      if (qLower.includes('pms') || qLower.includes('software') || qLower.includes('system')) {
        reply = `[Verified Evidence]: PMS detected as "${hotel.pmsDetected || 'Unknown'}" (${Math.round(hotel.pmsConfidence * 100)}% confidence). Clues: ${hotel.pmsProfile?.evidenceSummary || 'No modern cloud script tags found'}. Recommended: Ask if they run legacy on-premise IDS Next or desktop software.`;
      } else if (qLower.includes('who') || qLower.includes('contact') || qLower.includes('gm')) {
        reply = `Top decision-maker: ${topContact?.fullName || 'General Manager'} (${topContact?.jobTitle || 'GM'}) with ${topContact?.decisionScore || 95}% decision score. Email: ${topContact?.email || 'Corporate info'}, Phone: ${topContact?.phone || hotel.phone || 'Direct line'}.`;
      } else if (qLower.includes('price') || qLower.includes('quote') || qLower.includes('cost')) {
        const estSaaS = (hotel.estimatedRoomCount || 60) * 4.5;
        reply = `For ~${hotel.estimatedRoomCount || 60} rooms, our recommended standard plan is $${estSaaS}/month ($4.50/room/mo) or ₹${Math.round(estSaaS * 83)}/mo, inclusive of booking engine and channel manager modules.`;
      } else {
        reply = `For ${hotel.displayName}, your best angle is ${hotel.aiExplanation?.recommendedAngle || 'direct booking uplift and night audit automation'}. They have ~${hotel.estimatedRoomCount || 80} rooms and operate independently, giving them autonomy to buy without board delays.`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="bg-[#FAF7F0] border-l-3 border-[#111111] shadow-[-8px_0_0_#111111] w-full max-w-xl h-full flex flex-col justify-between animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b-2.5 border-[#111111] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#FFE66D] border-2 border-[#111111] p-2 shadow-[2px_2px_0_#111111]">
              <Sparkles className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#111111] uppercase tracking-tight">
                AI Sales Copilot & Call Brief
              </h2>
              <p className="text-xs font-bold text-gray-600 truncate max-w-xs">{hotel.displayName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="bg-white border-2 border-[#111111] p-1.5 shadow-[2px_2px_0_#111111] hover:bg-[#FF9FB2]"
          >
            <X className="w-5 h-5 text-[#111111]" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b-2 border-[#111111] bg-[#F5F1E8] p-1.5 gap-1.5">
          <button
            onClick={() => setActiveTab('brief')}
            className={`flex-1 py-1.5 px-2 text-xs font-black uppercase transition-all flex items-center justify-center gap-1 border-2 border-[#111111] ${
              activeTab === 'brief' ? 'bg-[#FFE66D] shadow-[2px_2px_0_#111111]' : 'bg-white hover:bg-gray-100'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" /> Call Brief
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`flex-1 py-1.5 px-2 text-xs font-black uppercase transition-all flex items-center justify-center gap-1 border-2 border-[#111111] ${
              activeTab === 'questions' ? 'bg-[#8ED8FF] shadow-[2px_2px_0_#111111]' : 'bg-white hover:bg-gray-100'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> 4 Questions
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-1.5 px-2 text-xs font-black uppercase transition-all flex items-center justify-center gap-1 border-2 border-[#111111] ${
              activeTab === 'chat' ? 'bg-[#A8F08A] shadow-[2px_2px_0_#111111]' : 'bg-white hover:bg-gray-100'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Ask Copilot
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'brief' && (
            <>
              {/* 30s Opener Card */}
              <div className="bg-[#FFFDF0] border-2.5 border-[#111111] p-4 shadow-[4px_4px_0_#111111] relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider bg-[#FFE66D] border border-[#111111] px-2 py-0.5 shadow-[1px_1px_0_#111111]">
                    30-Second Call Opener
                  </span>
                  <button
                    onClick={handleCopyOpener}
                    className="neo-btn bg-white px-2 py-1 text-xs flex items-center gap-1"
                  >
                    {copiedOpener ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedOpener ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm font-semibold text-[#111111] leading-relaxed italic">
                  {callBrief?.opener30s || `"Hi ${topContact?.firstName || 'there'}, this is Narain from Retrod..."`}
                </p>
              </div>

              {/* Snapshot Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111]">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Target Decision Maker</span>
                  <p className="text-xs font-black text-[#111111] mt-0.5 truncate">{callBrief?.decisionMakerTarget || 'General Manager'}</p>
                </div>
                <div className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111]">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">PMS Clues</span>
                  <p className="text-xs font-black text-[#111111] mt-0.5 truncate">{callBrief?.pmsClues || 'Unknown'}</p>
                </div>
              </div>

              {/* Pitch Angle */}
              <div className="bg-white border-2 border-[#111111] p-4 shadow-[3px_3px_0_#111111]">
                <h4 className="text-xs font-black uppercase text-[#111111] mb-1.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#111111] inline-block" /> Strongest Sales Angle
                </h4>
                <p className="text-xs font-bold text-gray-800 leading-relaxed">
                  {hotel.aiExplanation?.recommendedAngle}
                </p>
              </div>

              {/* Objections & Rebuttals */}
              {callBrief?.potentialObjections && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-black uppercase text-[#111111] flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-orange-600" /> Anticipated Objections & Rebuttals
                  </h4>
                  {callBrief.potentialObjections.map((obj, i) => (
                    <div key={i} className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111]">
                      <p className="text-xs font-black text-red-700 mb-1">{obj.objection}</p>
                      <p className="text-xs font-semibold text-gray-800 pl-2 border-l-2 border-[#111111]">{obj.rebuttal}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-3">
              <div className="bg-[#8ED8FF] border-2 border-[#111111] p-3 shadow-[3px_3px_0_#111111]">
                <h3 className="text-xs font-black uppercase text-[#111111]">
                  4 Custom Discovery Questions for {hotel.displayName}
                </h3>
                <p className="text-[11px] font-bold text-gray-800">
                  Ask these on your discovery call to uncover PMS pain points and operational friction.
                </p>
              </div>

              {(callBrief?.discoveryQuestions || [
                'Which PMS are you currently running at the front desk?',
                'How are room rates synchronized across OTAs like MakeMyTrip and Booking.com?',
                'Are direct website bookings automatically pushed into front desk billing?',
                'What is your biggest headache during night audit and daily reporting?',
              ]).map((q, idx) => (
                <div key={idx} className="bg-white border-2 border-[#111111] p-3 shadow-[3px_3px_0_#111111] flex items-start gap-3">
                  <span className="bg-[#111111] text-white font-black text-xs w-6 h-6 flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </span>
                  <p className="text-xs font-bold text-[#111111] leading-relaxed pt-0.5">{q}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="flex flex-col h-full space-y-3">
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 border-2 border-[#111111] text-xs font-bold leading-relaxed ${
                      msg.role === 'assistant'
                        ? 'bg-white shadow-[3px_3px_0_#111111] mr-4'
                        : 'bg-[#FFE66D] shadow-[3px_3px_0_#111111] ml-4'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase text-gray-500 block mb-1">
                      {msg.role === 'assistant' ? 'Copilot AI' : 'You'}
                    </span>
                    {msg.text}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendQuestion} className="flex gap-2 pt-2 border-t-2 border-[#111111]">
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ask copilot: 'Who to call?', 'PMS details'..."
                  className="neo-input flex-1 text-xs"
                />
                <button type="submit" className="neo-btn bg-[#A8F08A] px-4 py-2 text-xs font-black">
                  Ask
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2.5 border-[#111111] bg-white flex items-center justify-between">
          <div className="text-[11px] font-bold text-gray-600">
            Backed by verified evidence ledger
          </div>
          <button
            onClick={onClose}
            className="neo-btn bg-[#FFE66D] px-4 py-2 text-xs font-black"
          >
            Close Copilot
          </button>
        </div>
      </div>
    </div>
  );
};
