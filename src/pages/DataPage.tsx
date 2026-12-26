import { Download, RotateCcw } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';

const SCHEMA_TABLES = [
  {
    name: 'style_orders',
    pk: 'id',
    cols: 'id, po_number, buyer_code, style_name, order_qty, body_len_cm, sleeve_len_cm, half_chest_cm, gsm, wastage_pct, fabric_price_cents_kg, trims_cents, wash_print_cents, smv, cpm_cents, efficiency_pct, commercial_lc_cents, target_fob_cents, unit_weight_g, vessel_cutoff_date, pp_sample_approved, aql_passed, status, updated_at',
  },
  {
    name: 'revision_threads',
    pk: 'id',
    cols: 'id, po_id (FK), channel, raw_message, revision_fingerprint (unique), extracted_json, unknown_fields, matched_rule_ids, decision_status, reviewer_note, created_at',
  },
  {
    name: 'ta_milestones',
    pk: 'id',
    cols: 'id, po_id (FK), milestone_code, owner_role, lead_days, planned_date, completed, critical_path',
  },
  {
    name: 'domain_rules',
    pk: 'id (R-01..R-12)',
    cols: 'id, title, category, keywords, condition_summary, action_summary, enabled',
  },
  {
    name: 'audit_events',
    pk: 'id',
    cols: 'id, timestamp, actor_role, action, po_id, rule_ids, input_summary, decision, outcome',
  },
];

const SCHEMA_SQL_SNIPPET = `-- Blueprint only (docs/schema.sql) — not an active cloud database
ALTER TABLE style_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_style_orders ON style_orders
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);`;

export function DataPage() {
  const { orders, threads, rules, auditEvents, exportBundleJson, resetDemoState } = useAppState();

  const handleExport = () => {
    const json = exportBundleJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stitchpath-synthetic-demo.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            Data Schema, Export &amp; Residency (F10)
          </h1>
          <p className="text-sm text-[#4B5565] mt-1">
            {orders.length} synthetic POs · {threads.length} threads · {rules.length} rules · {auditEvents.length} audit events
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="stitch-btn-primary px-4 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Synthetic Demo JSON
          </button>
          <button
            type="button"
            onClick={resetDemoState}
            className="stitch-btn-secondary px-4 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Wipe &amp; Reset Local Data
          </button>
        </div>
      </div>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2DDD3] bg-[#FAF8F4]">
          <h2 className="font-display text-xl font-semibold">Five-Table Relational Schema</h2>
        </div>
        <div className="divide-y divide-[#E2DDD3]">
          {SCHEMA_TABLES.map((t) => (
            <div key={t.name} className="p-5 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-num text-sm font-semibold text-[#141B29]">{t.name}</span>
                <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[#F7F5F0] text-[#4B5565]">
                  PK: {t.pk}
                </span>
              </div>
              <p className="font-mono-num text-xs text-[#4B5565] leading-relaxed break-words">{t.cols}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold">PostgreSQL / RLS Blueprint (docs/schema.sql)</h2>
          <p className="text-xs text-[#B45309] font-semibold">
            Blueprint only, not an active cloud database. Demo runs exclusively in browser memory and localStorage.
          </p>
          <pre className="font-mono-num text-[11px] bg-[#141B29] text-[#F7F5F0] p-4 rounded overflow-x-auto">
            {SCHEMA_SQL_SNIPPET}
          </pre>
        </div>
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3 text-sm">
          <h2 className="font-display text-lg font-semibold">Provenance, Retention &amp; Residency</h2>
          <ul className="space-y-2 text-xs text-[#4B5565] leading-relaxed">
            <li><strong className="text-[#141B29]">Data provenance:</strong> 100% fictional Synthetic Demo Data (SP-2601 to SP-2612). Zero real buyer contracts, contacts, or L/C numbers.</li>
            <li><strong className="text-[#141B29]">Server retention:</strong> 0-day server retention in this public demo. All mutations stay on your device.</li>
            <li><strong className="text-[#141B29]">Production residency target:</strong> Configurable by Tenant Region (Planned) across Singapore/Vietnam, Mumbai, and Frankfurt EU.</li>
            <li><strong className="text-[#141B29]">Standards targets:</strong> Design alignment (not legal certification) with Bangladesh Customs Act 2023 UD rules, Labour Act 2006 (2018 amend.), ISO 2859-1 (AQL 2.5), and EU ESPR/DPP readiness.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
