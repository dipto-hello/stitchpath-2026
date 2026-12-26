import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert, Ship, SlidersHorizontal } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { calculateOrderCosting, formatCents } from '../engine/costing';
import { DEMO_ANCHOR_DATE, calculateTASlack } from '../engine/ta';
import { CostWaterfallChart } from '../components/CostWaterfallChart';

export function LandingPage() {
  const { orders, milestones, policy, isRuleEnabled, sp2601Revised, toggleSp2601Revision } = useAppState();
  const sp2601 = orders.find((o) => o.id === 'SP-2601') ?? orders[0];
  const sp2604 = orders.find((o) => o.id === 'SP-2604');
  const costing = calculateOrderCosting(sp2601, policy, isRuleEnabled('R-06'), isRuleEnabled('R-10'));
  const slack2604 = sp2604
    ? calculateTASlack(sp2604, milestones, policy, DEMO_ANCHOR_DATE, isRuleEnabled('R-07'))
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* Asymmetric 2-col hero anchored by live SP-2601 costing ledger */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-6 pt-2">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#141B29]">
            Stop losing RMG margin to unpriced WhatsApp revisions.
          </h1>
          <p className="text-base sm:text-lg text-[#4B5565] leading-relaxed max-w-xl">
            StitchPath parses messy buyer messages into exact BOM deltas, runs integer-cent FOB and CM math,
            flags Chattogram vessel cutoff risk, and requires human merchandiser sign-off before risky change orders lock.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to="/app"
              className="stitch-btn-primary px-4 py-2.5 rounded-md text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              Open Workbench
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/demo-user"
              className="stitch-btn-secondary px-4 py-2.5 rounded-md text-sm font-semibold whitespace-nowrap"
            >
              Walkthrough
            </Link>
            <Link
              to="/features"
              className="px-3 py-2.5 rounded-md text-sm font-semibold text-[#141B29] hover:bg-[#EFECE5] transition-colors whitespace-nowrap"
            >
              F1-F10
            </Link>
            <Link
              to="/pitchdeck"
              className="px-3 py-2.5 rounded-md text-sm font-semibold text-[#B84A27] hover:bg-[#EFECE5] transition-colors whitespace-nowrap"
            >
              US$100M Plan
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E2DDD3]">
            <div>
              <dt className="text-xs text-[#4B5565]">Triage Target</dt>
              <dd className="font-mono-num text-xl font-semibold text-[#141B29] mt-0.5">&lt;4 min</dd>
              <dd className="text-[11px] text-[#64748B]">vs ~45 min Excel</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B5565]">Cutoff Exposure</dt>
              <dd className="font-mono-num text-xl font-semibold text-[#B91C1C] mt-0.5">
                {slack2604 ? formatCents(slack2604.airPenaltyCents) : 'US$11,340.00'}
              </dd>
              <dd className="text-[11px] text-[#64748B]">SP-2604 (-5d slack)</dd>
            </div>
            <div>
              <dt className="text-xs text-[#4B5565]">Rule Guardrails</dt>
              <dd className="font-mono-num text-xl font-semibold text-[#1F6E52] mt-0.5">12 / 12</dd>
              <dd className="text-[11px] text-[#64748B]">Deterministic R-01..12</dd>
            </div>
          </dl>
        </div>

        {/* Right live product artifact */}
        <div className="lg:col-span-6 min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2DDD3] flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F4]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-semibold text-[#141B29]">{sp2601.id}</span>
                <span className="text-xs text-[#4B5565] truncate">{sp2601.style_name}</span>
              </div>
              <p className="text-[11px] text-[#64748B]">
                Live costing preview ({sp2601.order_qty.toLocaleString('en-US')} pcs, Synthetic Demo Data)
              </p>
            </div>
            <button
              type="button"
              onClick={toggleSp2601Revision}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                sp2601Revised
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C] hover:bg-[#991B1B]'
                  : 'bg-white text-[#141B29] border-[#CBC4B6] hover:border-[#141B29]'
              }`}
            >
              {sp2601Revised ? 'Revert to 180 GSM Baseline' : 'Toggle 220 GSM Organic Rev'}
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3 pb-4 border-b border-[#E2DDD3]">
              <div>
                <p className="text-[11px] text-[#4B5565]">Total FOB / pc</p>
                <p className="font-mono-num text-2xl font-semibold text-[#141B29]">
                  {formatCents(costing.total_fob_cents)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4B5565]">Net Margin / pc</p>
                <p
                  className={`font-mono-num text-2xl font-semibold ${
                    costing.net_margin_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                  }`}
                >
                  {formatCents(costing.net_margin_cents, true)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4B5565]">Order Variance</p>
                <p
                  className={`font-mono-num text-lg sm:text-xl font-semibold ${
                    costing.order_margin_total_cents < 0 ? 'text-[#B91C1C]' : 'text-[#1F6E52]'
                  }`}
                >
                  {formatCents(costing.order_margin_total_cents, true)}
                </p>
              </div>
            </div>

            <CostWaterfallChart costing={costing} />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2DDD3] text-xs">
              <span className="font-mono-num text-[#4B5565]">
                {sp2601.gsm} GSM · {costing.consumption.kgPerDozenDisplay} kg/doz ({costing.consumption.kgPerPieceDisplay} kg/pc)
              </span>
              {costing.cm_floor_breached ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  CM Floor Breach ({costing.margin_pct.toFixed(2)}%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-[#1F6E52]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Healthy Margin ({costing.margin_pct.toFixed(2)}%)
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Problem vs Solution ledger */}
      <section className="border-t border-[#E2DDD3] pt-12">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-6">
          Built for Gazipur, Ashulia, Narayanganj, and Dhaka merchandising floors
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#E2DDD3] rounded-lg bg-white divide-y md:divide-y-0 md:divide-x divide-[#E2DDD3]">
          <div className="p-6 space-y-2">
            <SlidersHorizontal className="w-5 h-5 text-[#B84A27]" />
            <h3 className="font-semibold text-[#141B29]">Deterministic costing math</h3>
            <p className="text-sm text-[#4B5565] leading-relaxed">
              Buyer threads mix English and Banglish shorthand. Constrained parsing extracts verbatim quotes and keeps missing fields null, while pure TypeScript calculates integer-cent FOB and CM totals.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <Ship className="w-5 h-5 text-[#1F6E52]" />
            <h3 className="font-semibold text-[#141B29]">Chattogram cutoff visibility</h3>
            <p className="text-sm text-[#4B5565] leading-relaxed">
              Backward-scheduled T&amp;A critical paths highlight negative slack days before dyeing or lab-dip delays trigger US$11,340+ air-freight penalties on 10,000-piece POs.
            </p>
          </div>
          <div className="p-6 space-y-2">
            <ShieldAlert className="w-5 h-5 text-[#141B29]" />
            <h3 className="font-semibold text-[#141B29]">Human sign-off gates</h3>
            <p className="text-sm text-[#4B5565] leading-relaxed">
              Margin breaches below the configurable CM floor (default 8.0%), pending PP samples, and hostile policy-override phrases are blocked and recorded in the audit log.
            </p>
          </div>
        </div>
      </section>

      {/* Launch Kit summary */}
      <section className="bg-white border border-[#E2DDD3] rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono-num text-[#B84A27] font-semibold">LAUNCH KIT · POSITIONING</p>
          <p className="font-display text-xl sm:text-2xl text-[#141B29] leading-snug">
            &ldquo;Turn chaotic buyer WhatsApp revisions into exact FOB margins, T&amp;A cutoff alerts, and merchandiser-approved change orders in minutes.&rdquo;
          </p>
          <p className="text-xs text-[#4B5565]">
            Illustrative pilot goal: cut revision triage from 45 min to under 4 min across buying houses in Uttara and export factories in Gazipur.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/pitchdeck" className="stitch-btn-primary px-4 py-2.5 rounded-md text-sm font-semibold">
            View Launch &amp; 5-Year Plan
          </Link>
          <Link to="/audit" className="stitch-btn-secondary px-4 py-2.5 rounded-md text-sm font-semibold">
            Run E1-E10 Self-Eval
          </Link>
        </div>
      </section>
    </div>
  );
}
