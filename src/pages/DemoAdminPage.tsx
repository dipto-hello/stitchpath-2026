import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { calculateOrderCosting, formatCents } from '../engine/costing';
import { DEMO_ANCHOR_DATE, calculateTASlack } from '../engine/ta';

export function DemoAdminPage() {
  const { orders, milestones, rules, policy, auditEvents, isRuleEnabled } = useAppState();
  const cmEnabled = isRuleEnabled('R-06');
  const udEnabled = isRuleEnabled('R-10');
  const taEnabled = isRuleEnabled('R-07');

  const stats = orders.reduce(
    (acc, o) => {
      const c = calculateOrderCosting(o, policy, cmEnabled, udEnabled);
      const s = calculateTASlack(o, milestones, policy, DEMO_ANCHOR_DATE, taEnabled);
      if (c.cm_floor_breached) acc.floorBreaches += 1;
      if (c.order_margin_total_cents < 0) acc.marginLossCents += c.order_margin_total_cents;
      if (s.cutoffBreachRisk) {
        acc.delayedOrders += 1;
        acc.airExposureCents += s.airPenaltyCents;
      }
      if (c.ud_variance_alert) acc.udAlerts += 1;
      return acc;
    },
    { floorBreaches: 0, marginLossCents: 0, delayedOrders: 0, airExposureCents: 0, udAlerts: 0 }
  );

  const enabledRules = rules.filter((r) => r.enabled).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            Operations Director Snapshot
          </h1>
          <p className="text-sm text-[#4B5565] mt-1">
            Read-only synthetic overview across {orders.length} demo POs. Zero credentials or real buyer records.
          </p>
        </div>
        <Link
          to="/admin"
          className="stitch-btn-primary px-4 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 self-start"
        >
          Edit Live Policy
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E2DDD3] rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E2DDD3]">
        <div className="p-5">
          <p className="text-xs text-[#4B5565]">CM Floor Breaches</p>
          <p className="font-mono-num text-3xl font-semibold text-[#B91C1C] mt-1">{stats.floorBreaches}</p>
          <p className="text-[11px] text-[#64748B] mt-1">Floor threshold {policy.minCmMarginFloorPct.toFixed(1)}%</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#4B5565]">Air-Freight Exposure</p>
          <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#B91C1C] mt-1">
            {formatCents(stats.airExposureCents)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">{stats.delayedOrders} delayed POs (Slack &lt; 0)</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#4B5565]">Active Rules</p>
          <p className="font-mono-num text-3xl font-semibold text-[#1F6E52] mt-1">
            {enabledRules} / {rules.length}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">{stats.udAlerts} UD variance alerts</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#4B5565]">Audit Events Logged</p>
          <p className="font-mono-num text-3xl font-semibold text-[#141B29] mt-1">{auditEvents.length}</p>
          <p className="text-[11px] text-[#64748B] mt-1">Browser localStorage only</p>
        </div>
      </div>

      <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#1F6E52]" />
          Negative Margin &amp; Cutoff Risk Summary
        </h2>
        <p className="text-sm text-[#4B5565]">
          Unrealized negative margin across breached orders stands at{' '}
          <span className="font-mono-num font-semibold text-[#B91C1C]">{formatCents(stats.marginLossCents)}</span>.
          Combine this with air-freight exposure to prioritize counter-offers and mill expediting before vessel cutoff.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/app?tab=approval" className="stitch-btn-secondary px-4 py-2 rounded text-xs font-semibold">
            Review Approval Gate
          </Link>
          <Link to="/app?tab=ta&filter=breach" className="stitch-btn-secondary px-4 py-2 rounded text-xs font-semibold">
            Inspect Delayed POs
          </Link>
          <Link to="/audit" className="stitch-btn-secondary px-4 py-2 rounded text-xs font-semibold">
            Open Audit &amp; Evals
          </Link>
        </div>
      </div>
    </div>
  );
}
