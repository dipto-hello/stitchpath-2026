import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Save } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { inspectStorage } from '../lib/storage';
import { calculateOrderCosting } from '../engine/costing';
import type { DomainRule, PolicyConfig } from '../types/domain';

export function AdminPage() {
  const { orders, policy, rules, resetVersion, savePolicyAndRules, resetDemoState } = useAppState();

  const [draftPolicy, setDraftPolicy] = useState<PolicyConfig>(policy);
  const [draftRules, setDraftRules] = useState<DomainRule[]>(rules);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [storageRows, setStorageRows] = useState(() => inspectStorage());

  // Sync local form drafts whenever global state resets or updates
  useEffect(() => {
    setDraftPolicy(policy);
    setDraftRules(rules);
    setStorageRows(inspectStorage());
  }, [policy, rules, resetVersion]);

  const handleToggleRule = (id: string) => {
    setDraftRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePolicyAndRules(draftPolicy, draftRules);
    setStorageRows(inspectStorage());
    setFeedback(
      `Saved policy: CM Floor ${draftPolicy.minCmMarginFloorPct.toFixed(1)}%, Wastage ${draftPolicy.defaultWastagePct.toFixed(
        1
      )}%, Air rate ${draftPolicy.netAirPenaltyCentsPerKg}c/kg. Logged to /audit.`
    );
  };

  const handleReset = () => {
    resetDemoState();
    setFeedback('Demo state reset: global policy, rule toggles, and local form drafts restored to defaults.');
  };

  const activeFloorRule = rules.some((r) => r.id === 'R-06' && r.enabled);
  const liveBreachCount = orders.filter(
    (o) => calculateOrderCosting(o, policy, activeFloorRule, true).cm_floor_breached
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            Live Admin Policy &amp; Rule Matrix (F7)
          </h1>
          <p className="text-sm text-[#4B5565] mt-1">
            Live CM floor breaches across {orders.length} POs:{' '}
            <span className="font-mono-num font-semibold text-[#B91C1C]">{liveBreachCount}</span> · Rule R-06 is{' '}
            <span className="font-mono-num font-semibold text-[#141B29]">
              {activeFloorRule ? 'ENABLED' : 'DISABLED'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="stitch-btn-secondary px-4 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo State
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#1F6E52]/30 text-sm text-[#1F6E52] flex flex-wrap items-center justify-between gap-2">
          <span>{feedback}</span>
          <Link to="/audit" className="text-xs underline font-semibold">
            View Audit Log
          </Link>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold">Commercial Policy Thresholds</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs">
              <span className="font-semibold text-[#141B29]">Minimum CM Margin Floor (%)</span>
              <input
                type="number"
                step="0.5"
                min="0"
                max="40"
                value={draftPolicy.minCmMarginFloorPct}
                onChange={(e) =>
                  setDraftPolicy({ ...draftPolicy, minCmMarginFloorPct: Number(e.target.value) })
                }
                className="mt-1.5 w-full px-3 py-2 border border-[#CBC4B6] rounded font-mono-num text-sm"
              />
              <span className="text-[11px] text-[#64748B]">Default 8.0%</span>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#141B29]">Default Fabric Wastage (%)</span>
              <input
                type="number"
                step="0.5"
                min="2"
                max="35"
                value={draftPolicy.defaultWastagePct}
                onChange={(e) =>
                  setDraftPolicy({ ...draftPolicy, defaultWastagePct: Number(e.target.value) })
                }
                className="mt-1.5 w-full px-3 py-2 border border-[#CBC4B6] rounded font-mono-num text-sm"
              />
              <span className="text-[11px] text-[#64748B]">Allowed 2-35% (R-04)</span>
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#141B29]">Net Air-Freight Penalty (cents/kg)</span>
              <input
                type="number"
                step="5"
                min="100"
                max="1500"
                value={draftPolicy.netAirPenaltyCentsPerKg}
                onChange={(e) =>
                  setDraftPolicy({ ...draftPolicy, netAirPenaltyCentsPerKg: Number(e.target.value) })
                }
                className="mt-1.5 w-full px-3 py-2 border border-[#CBC4B6] rounded font-mono-num text-sm"
              />
              <span className="text-[11px] text-[#64748B]">Default 405c (450c air - 45c sea)</span>
            </label>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="stitch-btn-primary px-5 py-2.5 rounded-md text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Policy
            </button>
          </div>
        </div>

        <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2DDD3] bg-[#FAF8F4]">
            <h2 className="font-display text-xl font-semibold">Domain Rules (R-01 to R-12)</h2>
          </div>
          <div className="divide-y divide-[#E2DDD3]">
            {draftRules.map((rule) => (
              <label
                key={rule.id}
                className="px-6 py-3.5 flex items-start justify-between gap-4 hover:bg-[#FAF8F4] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-xs font-semibold px-1.5 py-0.5 rounded bg-[#141B29] text-white">
                      {rule.id}
                    </span>
                    <span className="font-semibold text-sm text-[#141B29]">{rule.title}</span>
                    <span className="font-mono-num text-[10px] text-[#64748B]">{rule.category}</span>
                  </div>
                  <p className="text-xs text-[#4B5565] mt-1">{rule.condition_summary}</p>
                </div>
                <div className="shrink-0 flex items-center gap-2 pt-1">
                  <span className="font-mono-num text-[11px] text-[#4B5565]">
                    {rule.enabled ? 'ON' : 'OFF'}
                  </span>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => handleToggleRule(rule.id)}
                    className="w-4 h-4 accent-[#B84A27] cursor-pointer"
                  />
                </div>
              </label>
            ))}
          </div>
        </div>
      </form>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold">Browser Memory Inspector</h2>
        <p className="text-xs text-[#4B5565]">
          Only user-approved thresholds, rule toggles, and synthetic demo state live here. Buyer text is never stored as system instructions.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="border-b border-[#E2DDD3] text-[#4B5565]">
              <tr>
                <th className="py-2 pr-4 font-semibold">Storage Key</th>
                <th className="py-2 pr-4 font-semibold">Store</th>
                <th className="py-2 font-semibold text-right">Size (bytes)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD3] font-mono-num">
              {storageRows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-3 text-[#64748B]">
                    Using clean initial defaults (no overrides written yet).
                  </td>
                </tr>
              ) : (
                storageRows.map((row) => (
                  <tr key={row.key}>
                    <td className="py-2 pr-4">{row.key}</td>
                    <td className="py-2 pr-4">{row.source}</td>
                    <td className="py-2 text-right">{row.bytes.toLocaleString('en-US')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
