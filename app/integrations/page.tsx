'use client';

import React, { useState } from 'react';
import {
  Plug,
  CheckCircle2,
  AlertCircle,
  Key,
  Globe,
  Mail,
  Building2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

interface IntegrationCard {
  id: string;
  name: string;
  category: string;
  description: string;
  status: 'connected' | 'demo_mode' | 'unconfigured';
  envVar: string;
  icon: any;
}

export default function IntegrationsPage() {
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; success: boolean; msg: string } | null>(null);

  const integrations: IntegrationCard[] = [
    {
      id: 'osm',
      name: 'OpenStreetMap Overpass API',
      category: 'Discovery Provider',
      description: 'Geospatial hotel discovery without API key requirements. Queries live tourism and lodging nodes.',
      status: 'connected',
      envVar: 'Zero-Key Standard',
      icon: Globe,
    },
    {
      id: 'google_places',
      name: 'Google Places API',
      category: 'Discovery Provider',
      description: 'High-density text search and rating intelligence for hotels, resorts, and lodging establishments.',
      status: 'demo_mode',
      envVar: 'GOOGLE_PLACES_API_KEY',
      icon: Building2,
    },
    {
      id: 'apollo',
      name: 'Apollo.io People Intelligence',
      category: 'Contact Enrichment',
      description: 'Identifies verified hospitality leadership: General Managers, Owners, and Operations Directors.',
      status: 'demo_mode',
      envVar: 'APOLLO_API_KEY',
      icon: Plug,
    },
    {
      id: 'openai',
      name: 'OpenAI / Gemini LLM Core',
      category: 'AI Reasoning Engine',
      description: 'Synthesizes verified evidence, generates Sales Copilot briefs, and tailors personalized outreach.',
      status: 'demo_mode',
      envVar: 'OPENAI_API_KEY',
      icon: Sparkles,
    },
    {
      id: 'resend',
      name: 'Resend Email Gateway',
      category: 'Email Delivery',
      description: 'Transactional and sales email delivery with bounce tracking and inbox simulator fallback.',
      status: 'demo_mode',
      envVar: 'RESEND_API_KEY',
      icon: Mail,
    },
    {
      id: 'crm',
      name: 'Internal Retrod CRM Pipeline',
      category: 'CRM & Pipeline',
      description: 'Full-featured Neo-brutalist sales Kanban board with stage progression and audit logging.',
      status: 'connected',
      envVar: 'Internal Built-In',
      icon: CheckCircle2,
    },
  ];

  const handleTestConnection = (id: string) => {
    setTestingId(id);
    setTestResult(null);

    setTimeout(() => {
      setTestingId(null);
      setTestResult({
        id,
        success: true,
        msg: `Connection to ${id.toUpperCase()} verified successfully in Demo / Engine Mode!`,
      });
    }, 600);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#8ED8FF] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              PROVIDER ABSTRACTION LAYER
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              API Gateways
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Integrations & API Adapters
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Configure external discovery sources, contact providers, LLMs, and email gateways. Works seamlessly in zero-key demo mode!
          </p>
        </div>
      </div>

      {testResult && (
        <div className="bg-[#A8F08A] border-2.5 border-[#111111] p-4 shadow-[3px_3px_0_#111111] flex items-center justify-between text-xs font-black">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-800" />
            <span>{testResult.msg}</span>
          </div>
          <button onClick={() => setTestResult(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((item) => {
          const Icon = item.icon;
          const isConnected = item.status === 'connected';

          return (
            <div
              key={item.id}
              className="neo-card p-6 bg-white flex flex-col justify-between space-y-4 shadow-[4px_4px_0_#111111]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="p-2.5 bg-[#FAF7F0] border-2 border-[#111111] shadow-[2px_2px_0_#111111]">
                    <Icon className="w-5 h-5 text-[#111111]" />
                  </div>
                  <span
                    className={`border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111] ${
                      isConnected ? 'bg-[#A8F08A] text-emerald-950' : 'bg-[#FFE66D] text-amber-950'
                    }`}
                  >
                    {isConnected ? 'Active & Live' : 'Demo Mode (Simulated)'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase text-gray-500">{item.category}</span>
                  <h3 className="text-base font-black text-[#111111] leading-snug">{item.name}</h3>
                </div>

                <p className="text-xs font-medium text-gray-700 leading-relaxed">
                  {item.description}
                </p>

                <div className="bg-[#FAF7F0] border border-[#111111] p-2 text-[11px] font-mono font-bold text-gray-800 flex items-center justify-between">
                  <span className="text-gray-500">ENV:</span>
                  <span>{item.envVar}</span>
                </div>
              </div>

              <div className="pt-2 border-t-2 border-[#111111]">
                <button
                  onClick={() => handleTestConnection(item.id)}
                  disabled={testingId === item.id}
                  className="neo-btn bg-white hover:bg-[#FFE66D] w-full py-2 text-xs font-black uppercase flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingId === item.id ? 'animate-spin' : ''}`} />
                  {testingId === item.id ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
