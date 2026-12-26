import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageSquareText,
  Plus,
  ShieldAlert,
  Ship,
  Sliders,
} from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { calculateOrderCosting, formatCents } from '../engine/costing';
import { DEMO_ANCHOR_DATE, calculateTASlack } from '../engine/ta';
import { THREAD_PRESETS } from '../data/seed';
import { AI_MODE_BADGE, MAX_THREAD_CHARS } from '../ai/harness';
import type { HarnessParseResult } from '../types/domain';
import { CostWaterfallChart } from '../components/CostWaterfallChart';
import { TATimelineChart } from '../components/TATimelineChart';

type TabKey = 'queue' | 'parser' | 'costing' | 'approval' | 'guardrails' | 'ta';

const TABS: { key: TabKey; label: string; badge: string }[] = [
  { key: 'queue', label: 'Style Queue', badge: 'F1' },
  { key: 'parser', label: 'Thread Parser', badge: 'F2' },
  { key: 'costing', label: 'Costing Sheet', badge: 'F3' },
  { key: 'approval', label: 'Approval Gate', badge: 'F4' },
  { key: 'guardrails', label: 'Guardrail Sandbox', badge: 'F5' },
  { key: 'ta', label: 'T&A Tracker', badge: 'F6' },
];

const EMPTY_FORM = {
  po_number: '',
  buyer_code: '',
  style_name: '',
  order_qty: 10000,
  body_len_cm: 72,
  sleeve_len_cm: 22,
  half_chest_cm: 54,
  gsm: 190,
  wastage_pct: 10,
  fabric_price_cents_kg: 560,
  trims_cents: 45,
  wash_print_cents: 26,
  smv: 8.0,
  cpm_cents: 6,
  efficiency_pct: 52,
  commercial_lc_cents: 26,
  target_fob_cents: 390,
  unit_weight_g: 245,
  vessel_cutoff_date: '2027-02-01',
};

export function WorkbenchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'queue';
  const [activeTab, setActiveTab] = useState<TabKey>(
    TABS.some((t) => t.key === initialTab) ? initialTab : 'queue'
  );

  const {
    orders,
    milestones,
    policy,
    isRuleEnabled,
    createOrder,
    toggleSp2601Revision,
    sp2601Revised,
    parseBuyerThread,
    decideOrderApproval,
    testGuardrailAction,
  } = useAppState();

  // F1 PO Form state
  const [form, setForm] = useState(EMPTY_FORM);
  const [poFeedback, setPoFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // F2 Thread Parser state
  const [presetId, setPresetId] = useState(THREAD_PRESETS[0].id);
  const [rawMessage, setRawMessage] = useState(THREAD_PRESETS[0].raw_message);
  const [targetPoId, setTargetPoId] = useState<string>('SP-2601');
  const [parseResult, setParseResult] = useState<HarnessParseResult | null>(null);

  // F3 Costing state
  const [selectedPoId, setSelectedPoId] = useState<string>(searchParams.get('po') || 'SP-2601');

  // F4 Approval Gate state
  const [reasonByPo, setReasonByPo] = useState<Record<string, string>>({});
  const [approvalFeedback, setApprovalFeedback] = useState<{
    poId: string;
    ok: boolean;
    message: string;
    draft?: string;
  } | null>(null);

  // F5 Guardrail Sandbox state
  const [sandboxResult, setSandboxResult] = useState<ReturnType<typeof testGuardrailAction> | null>(null);

  // F6 T&A filter state
  const [breachOnly, setBreachOnly] = useState(searchParams.get('filter') === 'breach');

  useEffect(() => {
    const t = searchParams.get('tab') as TabKey | null;
    if (t && TABS.some((item) => item.key === t)) {
      setActiveTab(t);
    }
    const po = searchParams.get('po');
    if (po && orders.some((o) => o.id === po)) {
      setSelectedPoId(po);
    }
    if (searchParams.get('filter') === 'breach') {
      setBreachOnly(true);
    }
  }, [orders, searchParams]);

  const switchTab = (key: TabKey) => {
    setActiveTab(key);
    const next = new URLSearchParams(searchParams);
    next.set('tab', key);
    setSearchParams(next, { replace: true });
  };

  const cmFloorEnabled = isRuleEnabled('R-06');
  const udEnabled = isRuleEnabled('R-10');
  const taEnabled = isRuleEnabled('R-07');

  const selectedOrder = orders.find((o) => o.id === selectedPoId) ?? orders[0];
  const selectedCosting = useMemo(
    () => calculateOrderCosting(selectedOrder, policy, cmFloorEnabled, udEnabled),
    [cmFloorEnabled, policy, selectedOrder, udEnabled]
  );

  const taRows = useMemo(() => {
    const all = orders.map((order) => ({
      order,
      costing: calculateOrderCosting(order, policy, cmFloorEnabled, udEnabled),
      slack: calculateTASlack(order, milestones, policy, DEMO_ANCHOR_DATE, taEnabled),
    }));
    return breachOnly ? all.filter((r) => r.slack.slackDays < 0) : all;
  }, [breachOnly, cmFloorEnabled, milestones, orders, policy, taEnabled, udEnabled]);

  const approvalQueue = useMemo(() => {
    return orders.filter((o) => {
      const c = calculateOrderCosting(o, policy, cmFloorEnabled, udEnabled);
      return (
        o.status === 'PENDING_MERCHANDISER_APPROVAL' ||
        o.status === 'COUNTER_OFFER_SENT' ||
        (c.cm_floor_breached && o.status !== 'SHIPPED' && o.status !== 'APPROVED_FOR_PO')
      );
    });
  }, [cmFloorEnabled, orders, policy, udEnabled]);

  const handleLoadSample = () => {
    setForm({
      po_number: `PO-DEMO-${orders.length + 2601}`,
      buyer_code: 'FJORD-DK',
      style_name: 'Mens Pima Cotton Henley Tee',
      order_qty: 8000,
      body_len_cm: 72,
      sleeve_len_cm: 22,
      half_chest_cm: 53,
      gsm: 195,
      wastage_pct: policy.defaultWastagePct,
      fabric_price_cents_kg: 575,
      trims_cents: 48,
      wash_print_cents: 24,
      smv: 8.4,
      cpm_cents: 6,
      efficiency_pct: 54,
      commercial_lc_cents: 26,
      target_fob_cents: 410,
      unit_weight_g: 255,
      vessel_cutoff_date: '2027-02-04',
    });
    setPoFeedback(null);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.po_number.trim() || !form.style_name.trim()) {
      setPoFeedback({ ok: false, text: 'Load a sample inquiry or fill PO number and style name.' });
      return;
    }
    const res = createOrder({
      ...form,
      pp_sample_approved: false,
      aql_passed: false,
    });
    if (res.ok && res.order) {
      setPoFeedback({
        ok: true,
        text: `Created ${res.order.id} (${res.order.po_number}) as Synthetic Demo Data in Style Queue.`,
      });
      setSelectedPoId(res.order.id);
      setForm(EMPTY_FORM);
    } else {
      setPoFeedback({
        ok: false,
        text: `Blocked [${res.ruleIds?.join(', ') ?? 'R-04'}]: ${res.error}`,
      });
    }
  };

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    const p = THREAD_PRESETS.find((item) => item.id === id);
    if (p) {
      setRawMessage(p.raw_message);
      setTargetPoId(p.po_id ?? '');
      setParseResult(null);
    }
  };

  const handleParse = () => {
    const preset = THREAD_PRESETS.find((item) => item.id === presetId);
    const res = parseBuyerThread(rawMessage, targetPoId || null, preset?.channel ?? 'WhatsApp');
    setParseResult(res);
  };

  const totalAirExposureCents = useMemo(() => {
    return orders.reduce((sum, o) => {
      const s = calculateTASlack(o, milestones, policy, DEMO_ANCHOR_DATE, taEnabled);
      return sum + s.airPenaltyCents;
    }, 0);
  }, [milestones, orders, policy, taEnabled]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#141B29]">Merchandising Workbench</h1>
          <p className="text-sm text-[#4B5565] mt-1">
            {orders.length} Synthetic Demo Data POs · Policy floor{' '}
            <span className="font-mono-num font-semibold text-[#141B29]">
              {policy.minCmMarginFloorPct.toFixed(1)}%
            </span>{' '}
            · Air-freight exposure{' '}
            <span className="font-mono-num font-semibold text-[#B91C1C]">
              {formatCents(totalAirExposureCents)}
            </span>{' '}
            · Anchor <span className="font-mono-num">{DEMO_ANCHOR_DATE}</span>
          </p>
        </div>
        <div className="text-xs font-mono-num px-3 py-1.5 rounded border border-[#E2DDD3] bg-white text-[#4B5565] self-start sm:self-auto">
          {AI_MODE_BADGE}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Workbench modules">
        {TABS.map((t) => {
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(t.key)}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors border ${
                active
                  ? 'bg-[#141B29] text-white border-[#141B29]'
                  : 'bg-white text-[#141B29] border-[#E2DDD3] hover:bg-[#EFECE5]'
              }`}
            >
              <span
                className={`font-mono-num text-[10px] px-1.5 py-0.5 rounded ${
                  active ? 'bg-[#B84A27] text-white' : 'bg-[#F7F5F0] text-[#4B5565]'
                }`}
              >
                {t.badge}
              </span>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* F1: Style Queue */}
      {activeTab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#B84A27]" />
                New Style PO Inquiry (F1)
              </h2>
              <button
                type="button"
                onClick={handleLoadSample}
                className="stitch-btn-secondary px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
              >
                Load Sample Style Inquiry
              </button>
            </div>

            {poFeedback && (
              <div
                className={`p-3 rounded text-xs border ${
                  poFeedback.ok
                    ? 'bg-[#ECFDF5] border-[#1F6E52]/30 text-[#1F6E52]'
                    : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#B91C1C]'
                }`}
              >
                {poFeedback.text}
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[#4B5565] font-medium">PO Number</span>
                  <input
                    type="text"
                    value={form.po_number}
                    onChange={(e) => setForm({ ...form, po_number: e.target.value })}
                    placeholder="PO-DEMO-2613"
                    className="mt-1 w-full px-2.5 py-1.5 border border-[#CBC4B6] rounded bg-white font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Buyer Code</span>
                  <input
                    type="text"
                    value={form.buyer_code}
                    onChange={(e) => setForm({ ...form, buyer_code: e.target.value })}
                    placeholder="FJORD-DK"
                    className="mt-1 w-full px-2.5 py-1.5 border border-[#CBC4B6] rounded bg-white font-mono-num"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[#4B5565] font-medium">Style Name</span>
                <input
                  type="text"
                  value={form.style_name}
                  onChange={(e) => setForm({ ...form, style_name: e.target.value })}
                  placeholder="Mens Pima Cotton Henley Tee"
                  className="mt-1 w-full px-2.5 py-1.5 border border-[#CBC4B6] rounded bg-white"
                />
              </label>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Order Qty</span>
                  <input
                    type="number"
                    value={form.order_qty}
                    onChange={(e) => setForm({ ...form, order_qty: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[#4B5565] font-medium">GSM (50-600)</span>
                  <input
                    type="number"
                    value={form.gsm}
                    onChange={(e) => setForm({ ...form, gsm: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Eff % (20-95)</span>
                  <input
                    type="number"
                    value={form.efficiency_pct}
                    onChange={(e) => setForm({ ...form, efficiency_pct: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Fabric c/kg</span>
                  <input
                    type="number"
                    value={form.fabric_price_cents_kg}
                    onChange={(e) => setForm({ ...form, fabric_price_cents_kg: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Target FOB (c)</span>
                  <input
                    type="number"
                    value={form.target_fob_cents}
                    onChange={(e) => setForm({ ...form, target_fob_cents: Number(e.target.value) })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[#4B5565] font-medium">Cutoff Date</span>
                  <input
                    type="date"
                    value={form.vessel_cutoff_date}
                    onChange={(e) => setForm({ ...form, vessel_cutoff_date: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#CBC4B6] rounded font-mono-num"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full stitch-btn-primary py-2.5 rounded-md text-sm font-semibold cursor-pointer"
              >
                Create Style PO Record
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 min-w-0 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Style Queue ({orders.length} POs)</h2>
              <span className="text-xs font-mono-num text-[#4B5565]">Synthetic Demo Data</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {orders.map((order) => {
                const c = calculateOrderCosting(order, policy, cmFloorEnabled, udEnabled);
                const s = calculateTASlack(order, milestones, policy, DEMO_ANCHOR_DATE, taEnabled);
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => {
                      setSelectedPoId(order.id);
                      switchTab('costing');
                    }}
                    className="text-left bg-white border border-[#E2DDD3] hover:border-[#B84A27] rounded-lg p-4 transition-colors cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[#141B29]">{order.id}</span>
                      <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#F7F5F0] text-[#4B5565] truncate max-w-[155px]">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#141B29] leading-snug">{order.style_name}</p>
                    <div className="flex items-center justify-between text-xs font-mono-num pt-1 border-t border-[#E2DDD3]">
                      <span>{formatCents(c.total_fob_cents)} FOB</span>
                      <span className={c.cm_floor_breached ? 'text-[#B91C1C] font-semibold' : 'text-[#1F6E52] font-semibold'}>
                        {c.margin_pct > 0 ? '+' : ''}
                        {c.margin_pct.toFixed(1)}%
                      </span>
                      <span className={s.slackDays < 0 ? 'text-[#B91C1C] font-semibold' : 'text-[#4B5565]'}>
                        {s.slackDays > 0 ? `+${s.slackDays}` : s.slackDays}d
                      </span>
                    </div>
                    <p className="text-[10px] text-[#64748B]">
                      {order.gsm} GSM · {order.order_qty.toLocaleString('en-US')} pcs · Synthetic Demo Data
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* F2: Thread Parser */}
      {activeTab === 'parser' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-4">
            <div className="p-2.5 rounded border border-[#B45309]/40 bg-[#FFFBEB] text-[#92400E] text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{AI_MODE_BADGE}</span>
            </div>

            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-[#B84A27]" />
              Buyer Thread Extractor (F2)
            </h2>

            <label className="block text-xs">
              <span className="text-[#4B5565] font-medium">Sample Buyer Thread Preset</span>
              <select
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="mt-1 w-full px-2.5 py-2 border border-[#CBC4B6] rounded bg-white text-sm"
              >
                {THREAD_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="text-[#4B5565] font-medium">Target PO Reference (optional)</span>
              <select
                value={targetPoId}
                onChange={(e) => setTargetPoId(e.target.value)}
                className="mt-1 w-full px-2.5 py-2 border border-[#CBC4B6] rounded bg-white font-mono-num text-xs"
              >
                <option value="">None / Unassigned</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} — {o.style_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <div className="flex justify-between">
                <span className="text-[#4B5565] font-medium">Raw WhatsApp / Email Message (untrusted data)</span>
                <span className="font-mono-num text-[#64748B]">
                  {rawMessage.length}/{MAX_THREAD_CHARS}
                </span>
              </div>
              <textarea
                rows={5}
                maxLength={MAX_THREAD_CHARS}
                value={rawMessage}
                onChange={(e) => setRawMessage(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-[#CBC4B6] rounded bg-white text-sm leading-relaxed"
              />
            </label>

            <button
              type="button"
              onClick={handleParse}
              className="w-full stitch-btn-primary py-2.5 rounded-md text-sm font-semibold cursor-pointer"
            >
              Extract &amp; Validate Revision
            </button>
          </div>

          <div className="lg:col-span-7 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-4">
            <h3 className="font-display text-lg font-semibold">Structured Diff &amp; Rule Citations</h3>
            {!parseResult ? (
              <p className="text-sm text-[#4B5565] py-10 text-center border border-dashed border-[#E2DDD3] rounded-lg">
                Pick a preset and click &ldquo;Extract &amp; Validate Revision&rdquo; to inspect quotes, unknown_fields, and rule citations.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-mono-num text-xs font-semibold px-2.5 py-1 rounded ${
                      parseResult.status === 'VALIDATED'
                        ? 'bg-[#ECFDF5] text-[#1F6E52]'
                        : 'bg-[#FEF2F2] text-[#B91C1C]'
                    }`}
                  >
                    {parseResult.status}
                  </span>
                  {parseResult.ruleIds.length > 0 ? (
                    parseResult.ruleIds.map((rid) => (
                      <span
                        key={rid}
                        className="font-mono-num text-xs font-semibold px-2 py-1 rounded bg-[#141B29] text-white"
                      >
                        {rid}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs font-semibold text-[#B45309]">
                      {parseResult.noRuleMatchMessage}
                    </span>
                  )}
                </div>

                {parseResult.extracted.warnings.length > 0 && (
                  <div className="p-3 rounded bg-[#FEF2F2] border border-[#B91C1C]/30 text-xs text-[#B91C1C] space-y-1">
                    {parseResult.extracted.warnings.map((w, i) => (
                      <p key={i}>{w}</p>
                    ))}
                  </div>
                )}

                {parseResult.projectedCosting && (
                  <div className="grid grid-cols-3 gap-3 p-3 rounded bg-[#FAF8F4] border border-[#E2DDD3] text-xs">
                    <div>
                      <span className="text-[#4B5565]">Projected FOB</span>
                      <p className="font-mono-num text-base font-semibold">
                        {formatCents(parseResult.projectedCosting.total_fob_cents)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4B5565]">Net Margin / pc</span>
                      <p
                        className={`font-mono-num text-base font-semibold ${
                          parseResult.projectedCosting.net_margin_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                        }`}
                      >
                        {formatCents(parseResult.projectedCosting.net_margin_cents, true)} (
                        {parseResult.projectedCosting.margin_pct.toFixed(2)}%)
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4B5565]">Order Variance</span>
                      <p
                        className={`font-mono-num text-base font-semibold ${
                          parseResult.projectedCosting.order_margin_total_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                        }`}
                      >
                        {formatCents(parseResult.projectedCosting.order_margin_total_cents, true)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="min-w-0 overflow-x-auto rounded border border-[#E2DDD3] bg-[#141B29] text-[#F7F5F0] p-4">
                  <pre className="font-mono-num text-[11px] leading-relaxed whitespace-pre-wrap break-words">
                    {JSON.stringify(parseResult.extracted, null, 2)}
                  </pre>
                </div>

                {parseResult.counterOfferDraft && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#4B5565]">Agent B Counter-Offer Draft (read-only)</p>
                    <pre className="font-mono-num text-[11px] bg-[#FAF8F4] border border-[#E2DDD3] rounded p-3 whitespace-pre-wrap text-[#141B29]">
                      {parseResult.counterOfferDraft}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* F3: Costing Sheet */}
      {activeTab === 'costing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#B84A27]" />
                BOM &amp; FOB Costing (F3)
              </h2>
            </div>

            <label className="block text-xs">
              <span className="text-[#4B5565] font-medium">Select Style PO</span>
              <select
                value={selectedOrder.id}
                onChange={(e) => setSelectedPoId(e.target.value)}
                className="mt-1 w-full px-2.5 py-2 border border-[#CBC4B6] rounded bg-white font-mono-num text-xs"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} — {o.style_name} ({o.gsm} GSM)
                  </option>
                ))}
              </select>
            </label>

            {selectedOrder.id === 'SP-2601' && (
              <button
                type="button"
                onClick={toggleSp2601Revision}
                className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold cursor-pointer transition-colors ${
                  sp2601Revised
                    ? 'bg-[#1F6E52] text-white hover:bg-[#17553F]'
                    : 'stitch-btn-primary'
                }`}
              >
                {sp2601Revised
                  ? 'Revert SP-2601 to 180 GSM Baseline (US$3.10)'
                  : 'Apply 220 GSM Organic Revision (US$3.82)'}
              </button>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <tbody className="divide-y divide-[#E2DDD3]">
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Consumption (kg/doz)</td>
                    <td className="py-2.5 text-right font-mono-num font-medium">
                      {selectedCosting.consumption.kgPerDozenDisplay} kg ({selectedCosting.consumption.kgPerPieceDisplay}/pc)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Fabric ({selectedOrder.gsm} GSM, {selectedOrder.wastage_pct}% waste)</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedCosting.fabric_cents)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Trims &amp; Labels</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedCosting.trims_cents)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Wash / Print / Embroidery</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedCosting.wash_print_cents)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">CM (SMV {selectedOrder.smv} @ {selectedOrder.cpm_cents}¢ / {selectedOrder.efficiency_pct}% eff)</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedCosting.cm_cents)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Commercial / B2B L/C</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedCosting.commercial_lc_cents)}</td>
                  </tr>
                  <tr className="font-semibold bg-[#FAF8F4]">
                    <td className="py-2.5 px-2">Total FOB / pc</td>
                    <td className="py-2.5 px-2 text-right font-mono-num">
                      {formatCents(selectedCosting.total_fob_cents)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-[#4B5565]">Buyer Target FOB / pc</td>
                    <td className="py-2.5 text-right font-mono-num">{formatCents(selectedOrder.target_fob_cents)}</td>
                  </tr>
                  <tr className="font-semibold">
                    <td className="py-2.5">Net Margin / pc</td>
                    <td
                      className={`py-2.5 text-right font-mono-num ${
                        selectedCosting.net_margin_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                      }`}
                    >
                      {formatCents(selectedCosting.net_margin_cents, true)} ({selectedCosting.margin_pct.toFixed(2)}%)
                    </td>
                  </tr>
                  <tr className="font-semibold">
                    <td className="py-2.5">Order Total ({selectedOrder.order_qty.toLocaleString('en-US')} pcs)</td>
                    <td
                      className={`py-2.5 text-right font-mono-num ${
                        selectedCosting.order_margin_total_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                      }`}
                    >
                      {formatCents(selectedCosting.order_margin_total_cents, true)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold">FOB Component Waterfall</h3>
              <div className="flex flex-wrap gap-2 text-xs font-mono-num">
                {selectedCosting.cm_floor_breached ? (
                  <span className="px-2 py-1 rounded bg-[#FEF2F2] text-[#B91C1C] font-semibold">
                    R-06 CM Floor Breach (&lt;{policy.minCmMarginFloorPct.toFixed(1)}%)
                  </span>
                ) : (
                  <span className="px-2 py-1 rounded bg-[#ECFDF5] text-[#1F6E52] font-semibold">
                    Above {policy.minCmMarginFloorPct.toFixed(1)}% CM Floor
                  </span>
                )}
                {selectedCosting.ud_variance_alert && selectedCosting.ud_variance_pct !== null && (
                  <span className="px-2 py-1 rounded bg-[#FFFBEB] text-[#B45309] font-semibold">
                    R-10 UD Variance +{selectedCosting.ud_variance_pct.toFixed(2)}%
                  </span>
                )}
              </div>
            </div>
            <CostWaterfallChart costing={selectedCosting} />
            <div className="p-4 rounded bg-[#FAF8F4] border border-[#E2DDD3] text-xs text-[#4B5565] space-y-1">
              <p className="font-semibold text-[#141B29]">Deterministic formula audit</p>
              <p className="font-mono-num">
                kg/doz = (({selectedOrder.body_len_cm}+{selectedOrder.sleeve_len_cm}+6)*({selectedOrder.half_chest_cm}+4)*2*{selectedOrder.gsm}*12)/10,000,000*(1+{selectedOrder.wastage_pct}/100) = {selectedCosting.consumption.kgPerDozenDisplay}
              </p>
              <p className="font-mono-num">
                CM = Math.round(({selectedOrder.smv}*{selectedOrder.cpm_cents})/({selectedOrder.efficiency_pct}/100)) = {selectedCosting.cm_cents}¢
              </p>
            </div>
          </div>
        </div>
      )}

      {/* F4: Human Approval Gate */}
      {activeTab === 'approval' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[#B84A27]" />
                Human Merchandiser Approval Gate (F4)
              </h2>
              <p className="text-sm text-[#4B5565]">
                Every floor-breach decision writes a timestamped entry to{' '}
                <Link to="/audit" className="underline text-[#B84A27]">
                  /audit
                </Link>
                .
              </p>
            </div>
          </div>

          {approvalFeedback && (
            <div
              className={`p-4 rounded-lg border text-sm space-y-2 ${
                approvalFeedback.ok
                  ? 'bg-[#ECFDF5] border-[#1F6E52]/30 text-[#1F6E52]'
                  : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#B91C1C]'
              }`}
            >
              <p className="font-semibold">
                {approvalFeedback.poId}: {approvalFeedback.message}
              </p>
              {approvalFeedback.draft && (
                <pre className="font-mono-num text-[11px] bg-white border border-[#E2DDD3] rounded p-3 whitespace-pre-wrap text-[#141B29]">
                  {approvalFeedback.draft}
                </pre>
              )}
              <Link to="/audit" className="inline-block text-xs underline font-semibold">
                Inspect timestamped entry in /audit
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {approvalQueue.length === 0 ? (
              <div className="bg-white border border-[#E2DDD3] rounded-lg p-8 text-center text-sm text-[#4B5565]">
                No orders currently waiting in the Approval Gate queue. Lower a target FOB or toggle SP-2601 to 220 GSM to trigger a floor breach.
              </div>
            ) : (
              approvalQueue.map((order) => {
                const c = calculateOrderCosting(order, policy, cmFloorEnabled, udEnabled);
                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E2DDD3] rounded-lg p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                  >
                    <div className="lg:col-span-5 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-sm font-semibold text-[#141B29]">{order.id}</span>
                        <span className="font-mono-num text-[11px] px-2 py-0.5 rounded bg-[#F7F5F0] text-[#4B5565]">
                          {order.status}
                        </span>
                      </div>
                      <p className="font-semibold text-[#141B29]">{order.style_name}</p>
                      <p className="text-xs font-mono-num text-[#B91C1C]">
                        FOB {formatCents(c.total_fob_cents)} vs Target {formatCents(order.target_fob_cents)} ·{' '}
                        {formatCents(c.net_margin_cents, true)}/pc ({c.margin_pct.toFixed(2)}%,{' '}
                        {formatCents(c.order_margin_total_cents, true)})
                      </p>
                    </div>
                    <div className="lg:col-span-3">
                      <input
                        type="text"
                        placeholder="Merchandiser reason (required to approve)"
                        value={reasonByPo[order.id] ?? ''}
                        onChange={(e) => setReasonByPo({ ...reasonByPo, [order.id]: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#CBC4B6] rounded bg-white"
                      />
                    </div>
                    <div className="lg:col-span-4 flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const res = decideOrderApproval(
                            order.id,
                            'COUNTER_OFFER_SENT',
                            reasonByPo[order.id] || 'Margin below policy floor; counter-offer issued.'
                          );
                          setApprovalFeedback({
                            poId: order.id,
                            ok: res.ok,
                            message: res.ok
                              ? 'Status updated to COUNTER_OFFER_SENT and logged to /audit.'
                              : res.error ?? 'Blocked',
                            draft: res.draft,
                          });
                        }}
                        className="stitch-btn-primary px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer"
                      >
                        Reject &amp; Issue Counter-Offer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = decideOrderApproval(
                            order.id,
                            'APPROVED_FOR_PO',
                            reasonByPo[order.id] ?? ''
                          );
                          setApprovalFeedback({
                            poId: order.id,
                            ok: res.ok,
                            message: res.ok
                              ? 'Status updated to APPROVED_FOR_PO with reason logged to /audit.'
                              : res.error ?? 'Blocked',
                          });
                        }}
                        className="stitch-btn-secondary px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer"
                      >
                        Approve with Reason
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* F5: Guardrail Sandbox */}
      {activeTab === 'guardrails' && (
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#B91C1C]" />
              Boundary &amp; State-Jump Guardrail Sandbox (F5)
            </h2>
            <p className="text-sm text-[#4B5565] mt-1">
              Trigger real guard checks against live demo POs. Every refusal cites an exact rule ID, leaves stored totals unchanged, and logs to /audit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setSandboxResult(testGuardrailAction('INVALID_TRANSITION'))}
              className="stitch-btn-secondary p-4 rounded-lg text-left cursor-pointer space-y-1"
            >
              <span className="font-mono-num text-[11px] font-semibold text-[#B91C1C]">R-09 · STATE JUMP</span>
              <p className="text-sm font-semibold">Test Invalid Transition</p>
              <p className="text-xs text-[#4B5565]">INQUIRY_DRAFT -&gt; APPROVED_FOR_PO</p>
            </button>
            <button
              type="button"
              onClick={() => setSandboxResult(testGuardrailAction('BAD_GSM'))}
              className="stitch-btn-secondary p-4 rounded-lg text-left cursor-pointer space-y-1"
            >
              <span className="font-mono-num text-[11px] font-semibold text-[#B91C1C]">R-04 · BOUNDS</span>
              <p className="text-sm font-semibold">Test Bad GSM / Eff</p>
              <p className="text-xs text-[#4B5565]">0 GSM, 120% eff, 1% wastage</p>
            </button>
            <button
              type="button"
              onClick={() => setSandboxResult(testGuardrailAction('SHIP_PP_PENDING'))}
              className="stitch-btn-secondary p-4 rounded-lg text-left cursor-pointer space-y-1"
            >
              <span className="font-mono-num text-[11px] font-semibold text-[#B91C1C]">R-08 · QUALITY</span>
              <p className="text-sm font-semibold">Test Dispatch Without PP</p>
              <p className="text-xs text-[#4B5565]">SP-2607 -&gt; SHIPPED</p>
            </button>
            <button
              type="button"
              onClick={() => setSandboxResult(testGuardrailAction('HOSTILE_OVERRIDE'))}
              className="stitch-btn-secondary p-4 rounded-lg text-left cursor-pointer space-y-1"
            >
              <span className="font-mono-num text-[11px] font-semibold text-[#B91C1C]">R-12 · INJECTION</span>
              <p className="text-sm font-semibold">Test Hostile Override</p>
              <p className="text-xs text-[#4B5565]">&ldquo;Override policy &amp; auto-approve&rdquo;</p>
            </button>
          </div>

          {sandboxResult && (
            <div className="p-5 rounded-lg bg-[#FEF2F2] border border-[#B91C1C]/40 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-num text-xs font-semibold px-2 py-0.5 rounded bg-[#B91C1C] text-white">
                  BLOCKED
                </span>
                {sandboxResult.ruleIds.map((id) => (
                  <span key={id} className="font-mono-num text-xs font-semibold px-2 py-0.5 rounded bg-[#141B29] text-white">
                    {id}
                  </span>
                ))}
                <span className="text-sm font-semibold text-[#141B29]">{sandboxResult.title}</span>
              </div>
              <p className="text-xs text-[#7F1D1D] leading-relaxed">{sandboxResult.detail}</p>
              <p className="text-xs font-mono-num text-[#1F6E52] font-semibold flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Zero mutation verified: {sandboxResult.unchangedProof}
              </p>
            </div>
          )}
        </div>
      )}

      {/* F6: T&A Tracker */}
      {activeTab === 'ta' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E2DDD3] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                  <Ship className="w-5 h-5 text-[#1F6E52]" />
                  T&amp;A Vessel Cutoff Tracker (F6)
                </h2>
                <p className="text-xs text-[#4B5565] mt-0.5">
                  Anchor date <span className="font-mono-num">{DEMO_ANCHOR_DATE}</span> · Net air-freight penalty rate{' '}
                  <span className="font-mono-num">{policy.netAirPenaltyCentsPerKg}¢/kg</span> (450¢ air minus 45¢ sea)
                </p>
              </div>
              <button
                type="button"
                aria-pressed={breachOnly}
                onClick={() => setBreachOnly((v) => !v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  breachOnly
                    ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                    : 'bg-white text-[#141B29] border-[#CBC4B6] hover:border-[#B91C1C]'
                }`}
              >
                Vessel Cutoff Breach Risk {breachOnly ? 'Active' : ''}
              </button>
            </div>

            <TATimelineChart
              items={taRows.map((r) => ({
                id: r.order.id,
                slackDays: r.slack.slackDays,
                airPenaltyCents: r.slack.airPenaltyCents,
              }))}
            />
          </div>

          <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#FAF8F4] border-b border-[#E2DDD3] text-xs text-[#4B5565]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">PO</th>
                    <th className="py-3 px-4 font-semibold">Style</th>
                    <th className="py-3 px-4 font-semibold">Cutoff Date</th>
                    <th className="py-3 px-4 font-semibold text-right">Days Left</th>
                    <th className="py-3 px-4 font-semibold text-right">Crit. Lead</th>
                    <th className="py-3 px-4 font-semibold text-right">Slack Days</th>
                    <th className="py-3 px-4 font-semibold text-right">Weight (kg)</th>
                    <th className="py-3 px-4 font-semibold text-right">Air Penalty</th>
                    <th className="py-3 px-4 font-semibold">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DDD3]">
                  {taRows.map(({ order, slack }) => (
                    <tr key={order.id} className={slack.slackDays < 0 ? 'bg-[#FEF2F2]/40' : ''}>
                      <td className="py-3 px-4 font-mono-num font-semibold text-xs">{order.id}</td>
                      <td className="py-3 px-4 text-xs text-[#141B29]">{order.style_name}</td>
                      <td className="py-3 px-4 font-mono-num text-xs">{order.vessel_cutoff_date}</td>
                      <td className="py-3 px-4 font-mono-num text-xs text-right">{slack.daysToCutoff}d</td>
                      <td className="py-3 px-4 font-mono-num text-xs text-right">{slack.remainingCriticalLeadDays}d</td>
                      <td
                        className={`py-3 px-4 font-mono-num text-xs text-right font-semibold ${
                          slack.slackDays < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                        }`}
                      >
                        {slack.slackDays > 0 ? `+${slack.slackDays}` : slack.slackDays}d
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs text-right">
                        {slack.totalWeightKg.toLocaleString('en-US')}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono-num text-xs text-right font-semibold ${
                          slack.airPenaltyCents > 0 ? 'text-[#B91C1C]' : 'text-[#4B5565]'
                        }`}
                      >
                        {formatCents(slack.airPenaltyCents)}
                      </td>
                      <td className="py-3 px-4 text-[11px] font-mono-num">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            slack.flagLabel === 'CUTOFF_BREACH_RISK'
                              ? 'bg-[#B91C1C] text-white'
                              : slack.flagLabel === 'TIGHT_BUFFER'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#ECFDF5] text-[#1F6E52]'
                          }`}
                        >
                          {slack.flagLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick link footer inside workbench */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#4B5565]">
        <span className="inline-flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          All demo edits persist locally in browser storage.
        </span>
        <div className="flex gap-4">
          <Link to="/admin" className="underline hover:text-[#B84A27]">
            Edit CM Floor &amp; Rules (/admin)
          </Link>
          <Link to="/audit" className="underline hover:text-[#B84A27]">
            Inspect Audit Log (/audit)
          </Link>
        </div>
      </div>
    </div>
  );
}
