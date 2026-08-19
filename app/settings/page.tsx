'use client';

import React, { useState, useEffect } from 'react';
import { ScoringConfig, AuditLog } from '@/types';
import {
  Settings,
  Sliders,
  CheckCircle2,
  Building2,
  Cpu,
  History,
  Save,
  RotateCcw,
} from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'scoring' | 'chains' | 'pms_catalog' | 'audit'>('scoring');
  const [config, setConfig] = useState<ScoringConfig | null>(null);
  const [weights, setWeights] = useState<ScoringConfig['weights'] | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/settings/scoring')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setConfig(data.data);
          setWeights(data.data.weights);
        }
      });

    fetch('/api/audit-logs')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setAuditLogs(data.data);
        }
      });
  }, []);

  const handleWeightChange = (key: keyof ScoringConfig['weights'], val: number) => {
    if (!weights) return;
    setWeights({ ...weights, [key]: val });
  };

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weights) return;

    setSaving(true);
    setSavedSuccess(false);

    try {
      const res = await fetch('/api/settings/scoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weights,
          version: `v1.${Date.now().toString().slice(-4)}.0-custom`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setConfig(data.data);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch {
      alert('Failed to save scoring weights');
    } finally {
      setSaving(false);
    }
  };

  const defaultHotelChains = [
    { name: 'Taj Hotels & Palaces', parent: 'IHCL', tier: 'Luxury', count: 180 },
    { name: 'ITC Hotels & Welcomhotel', parent: 'ITC Limited', tier: 'Luxury / Upscale', count: 110 },
    { name: 'Marriott International (Courtyard, Fairfield)', parent: 'Marriott', tier: 'Upscale', count: 140 },
    { name: 'Lemon Tree Hotels & Premier', parent: 'Lemon Tree Hotels', tier: 'Midscale', count: 90 },
    { name: 'Ginger Hotels', parent: 'IHCL (Roots Corp)', tier: 'Economy', count: 85 },
    { name: 'Sarovar Hotels & Resorts', parent: 'Louvre Hotels Group', tier: 'Midscale', count: 95 },
    { name: 'The Park Hotels', parent: 'Apeejay Surrendra Group', tier: 'Boutique Luxury', count: 25 },
    { name: 'Radisson Hotel Group (Park Inn, Country Inn)', parent: 'Radisson', tier: 'Upscale', count: 105 },
  ];

  const pmsCatalog = [
    { name: 'Oracle Opera / Opera Cloud', vendor: 'Oracle Hospitality', category: 'Enterprise Legacy & Cloud' },
    { name: 'IDS Next / Fortune PMS', vendor: 'IDS Next Solutions', category: 'Heritage On-Premise & Cloud' },
    { name: 'eZee Absolute / FrontDesk', vendor: 'eZee Technosys (Yanolja)', category: 'Midscale Cloud PMS' },
    { name: 'Cloudbeds', vendor: 'Cloudbeds Inc.', category: 'Modern Independent Cloud' },
    { name: 'Mews Hospitality Cloud', vendor: 'Mews Systems', category: 'Next-Gen Cloud PMS' },
    { name: 'Hotelogix Cloud PMS', vendor: 'Hotelogix', category: 'Independent Cloud PMS' },
    { name: 'StayNTouch Rover', vendor: 'StayNTouch', category: 'Mobile PMS' },
    { name: 'Protel Hotelsoftware', vendor: 'Planet Hospitality', category: 'Global Enterprise' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border-3 border-[#111111] shadow-[6px_6px_0_#111111] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#FFE66D] border border-[#111111] text-[10px] font-black uppercase px-2 py-0.5 shadow-[1px_1px_0_#111111]">
              PLATFORM CONFIGURATION
            </span>
            <span className="text-xs font-black uppercase text-gray-500">
              Model: {config?.version || 'v1.0.0-retrod'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#111111] tracking-tight">
            Settings & Scoring Calibration
          </h1>
          <p className="text-xs font-bold text-gray-600">
            Tune lead scoring weights without changing code, manage chain exclusion rules, and inspect audit logs.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b-2.5 border-[#111111] bg-white p-1 gap-1 shadow-[4px_4px_0_#111111] select-none">
        {[
          { id: 'scoring', label: 'Lead Scoring Weights' },
          { id: 'chains', label: 'Hotel Chains Dictionary (50+)' },
          { id: 'pms_catalog', label: 'PMS Technology Catalog' },
          { id: 'audit', label: `Audit Trail (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 text-xs font-black uppercase border-2 border-[#111111] transition-all ${
              activeTab === tab.id
                ? 'bg-[#FFE66D] shadow-[2px_2px_0_#111111]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="neo-card p-6 md:p-8 bg-white">
        {/* 1. SCORING WEIGHTS TAB */}
        {activeTab === 'scoring' && weights && (
          <form onSubmit={handleSaveWeights} className="space-y-6 max-w-3xl">
            {savedSuccess && (
              <div className="bg-[#A8F08A] border-2 border-[#111111] p-3 text-xs font-black flex items-center gap-2 shadow-[2px_2px_0_#111111]">
                <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                Scoring weights updated and all hotel opportunity scores recalculated!
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2">
                1. Property Profile & Fit Weights
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Room Inventory Fit (30-200 rooms)
                  </label>
                  <input
                    type="number"
                    value={weights.roomCountFit}
                    onChange={(e) => handleWeightChange('roomCountFit', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Independent Ownership Bonus
                  </label>
                  <input
                    type="number"
                    value={weights.independentOwnership}
                    onChange={(e) => handleWeightChange('independentOwnership', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
              </div>

              <h3 className="text-sm font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2 pt-4">
                2. PMS Opportunity Weights
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    PMS Unknown (Displacement Target)
                  </label>
                  <input
                    type="number"
                    value={weights.pmsUnknown}
                    onChange={(e) => handleWeightChange('pmsUnknown', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Legacy On-Premise PMS Detected
                  </label>
                  <input
                    type="number"
                    value={weights.pmsOutdated}
                    onChange={(e) => handleWeightChange('pmsOutdated', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
              </div>

              <h3 className="text-sm font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2 pt-4">
                3. High-Intent Buying Signals
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    New Management / GM Hire
                  </label>
                  <input
                    type="number"
                    value={weights.newManagementSignal}
                    onChange={(e) => handleWeightChange('newManagementSignal', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Property Expansion
                  </label>
                  <input
                    type="number"
                    value={weights.expansionSignal}
                    onChange={(e) => handleWeightChange('expansionSignal', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Digital Booking Gap
                  </label>
                  <input
                    type="number"
                    value={weights.digitalGapSignal}
                    onChange={(e) => handleWeightChange('digitalGapSignal', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold"
                  />
                </div>
              </div>

              <h3 className="text-sm font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2 pt-4">
                4. Penalties
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Enterprise Chain Penalty
                  </label>
                  <input
                    type="number"
                    value={weights.enterpriseChainPenalty}
                    onChange={(e) => handleWeightChange('enterpriseChainPenalty', parseInt(e.target.value, 10))}
                    className="neo-input w-full text-xs font-bold text-red-600"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[#111111]">
              <button
                type="submit"
                disabled={saving}
                className="neo-btn bg-[#FFE66D] px-6 py-2.5 text-xs font-black uppercase flex items-center gap-2 shadow-[3px_3px_0_#111111]"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving & Recalculating...' : 'Save & Recalculate Model →'}
              </button>
            </div>
          </form>
        )}

        {/* 2. CHAINS DICTIONARY */}
        {activeTab === 'chains' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Configurable Hotel Chains Exclusion Dictionary
              </h3>
              <span className="text-xs font-bold text-gray-500">Autonomous Filter</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {defaultHotelChains.map((c, i) => (
                <div key={i} className="bg-[#FAF7F0] border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111] flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-black text-[#111111]">{c.name}</h4>
                    <span className="text-[10px] font-bold text-gray-600">Parent: {c.parent} · {c.tier}</span>
                  </div>
                  <span className="bg-white border border-[#111111] px-1.5 py-0.5 text-[10px] font-black">
                    ~{c.count} properties
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. PMS CATALOG */}
        {activeTab === 'pms_catalog' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
              <h3 className="text-sm font-black uppercase text-[#111111]">
                Hospitality PMS Technology Signature Catalog
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pmsCatalog.map((pms, i) => (
                <div key={i} className="bg-white border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111] space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-[#111111]">{pms.name}</h4>
                    <span className="bg-[#FFE66D] border border-[#111111] text-[9px] font-black px-1.5 py-0.2">
                      SIGNATURE ACTIVE
                    </span>
                  </div>
                  <p className="text-[10px] font-bold text-gray-600">Vendor: {pms.vendor} · {pms.category}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. AUDIT LOGS */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase text-[#111111] border-b-2 border-[#111111] pb-2">
              System Audit Trail & Manual Overrides Ledger
            </h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs font-bold text-gray-500 py-4">No manual overrides recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="bg-[#FAF7F0] border-2 border-[#111111] p-3 shadow-[2px_2px_0_#111111] text-xs font-bold space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="bg-[#8ED8FF] border border-[#111111] px-1 text-[10px] font-black uppercase">
                      {log.action}
                    </span>
                    <span className="text-[10px] font-semibold text-gray-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#111111]">
                    User <span className="font-black">{log.userName}</span> performed {log.action} on entity {log.entityId}
                  </p>
                  {log.reason && (
                    <p className="text-[11px] font-medium text-gray-700 italic border-l-2 border-[#111111] pl-2">
                      Reason: &quot;{log.reason}&quot;
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
