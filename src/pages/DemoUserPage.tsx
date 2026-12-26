import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';

const STEPS = [
  {
    n: '01',
    title: 'Inspect healthy baseline SP-2601',
    desc: 'Open the Costing Sheet for SP-2601 (180 GSM combed cotton tee, 10,000 pcs) at US$3.10 FOB (+13.89% margin).',
    to: '/app?tab=costing&po=SP-2601',
    cta: 'Open Costing Sheet',
  },
  {
    n: '02',
    title: 'Parse buyer WhatsApp 220 GSM revision',
    desc: 'Run the deterministic Thread Parser on the Banglish/English shorthand update to inspect verbatim quotes and R-01/R-02/R-03/R-06 citations.',
    to: '/app?tab=parser',
    cta: 'Open Thread Parser',
  },
  {
    n: '03',
    title: 'Flip to 220 GSM organic revision',
    desc: 'Toggle SP-2601 to 220 GSM organic yarn + 22c woven neck label and watch margin invert to -US$0.22/pc (-6.11%, -US$2,200.00).',
    to: '/app?tab=costing&po=SP-2601',
    cta: 'Compare Revision',
  },
  {
    n: '04',
    title: 'Filter T&A cutoff breaches',
    desc: 'Highlight delayed POs including SP-2604 (-5 days slack, US$11,340.00 net air-freight penalty exposure on 2,800 kg).',
    to: '/app?tab=ta&filter=breach',
    cta: 'View Breach Filter',
  },
  {
    n: '05',
    title: 'Issue merchandiser counter-offer',
    desc: 'Open the Approval Gate to send a drafted counter-offer memo or record an exception reason, then verify the timestamped audit row.',
    to: '/app?tab=approval',
    cta: 'Open Approval Gate',
  },
  {
    n: '06',
    title: 'Run all 10 harness self-evaluations',
    desc: 'Execute E1-E10 live inside /audit covering math, null preservation, bounds, idempotency, dispatch gates, and R-12 override defense.',
    to: '/audit',
    cta: 'Run E1-E10 Evals',
  },
];

export function DemoUserPage() {
  const { resetDemoState } = useAppState();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            Merchandiser Walkthrough
          </h1>
          <p className="text-sm sm:text-base text-[#4B5565] mt-2">
            Six quick steps through a typical RMG buyer revision cycle using Synthetic Demo Data. Zero login required.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoState}
          className="stitch-btn-secondary px-4 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo State
        </button>
      </div>

      <div className="divide-y divide-[#E2DDD3] bg-white border border-[#E2DDD3] rounded-lg">
        {STEPS.map((s) => (
          <div key={s.n} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="font-mono-num text-sm font-semibold text-[#B84A27] pt-0.5">{s.n}</span>
              <div>
                <h2 className="font-semibold text-[#141B29]">{s.title}</h2>
                <p className="text-xs sm:text-sm text-[#4B5565] mt-0.5 max-w-xl">{s.desc}</p>
              </div>
            </div>
            <Link
              to={s.to}
              className="stitch-btn-secondary px-3.5 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              {s.cta}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>

      <div className="bg-[#FAF8F4] border border-[#E2DDD3] rounded-lg p-5 text-xs text-[#4B5565] space-y-1.5">
        <p className="font-semibold text-[#141B29]">Honest demo boundaries</p>
        <p>No live LLM API keys are embedded; parsing runs in deterministic fallback mode. No real WhatsApp webhooks, ERP connectors, buyer contacts, or cloud databases are attached.</p>
      </div>
    </div>
  );
}
