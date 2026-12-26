import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    idx: '01',
    title: 'The Cost of Unstructured Revisions',
    body: 'Senior merchandisers across Gazipur, Ashulia, Narayanganj, and Dhaka spend 2.5 to 4 hours daily re-keying Excel costing and T&A sheets from WhatsApp. One missed GSM upgrade wipes US$0.15 to US$0.40/pc CM margin; one missed vessel cutoff on 10,000 pcs triggers US$11,000+ in air-freight penalties.',
    to: '/app?tab=costing&po=SP-2601',
    cta: 'Open Costing Sheet',
  },
  {
    idx: '02',
    title: 'Governed Extraction Over Raw Prompts',
    body: 'Agent A parses English and Banglish shorthand into strict JSON with verbatim quotes and keeps missing fields null (R-05). Hostile override text is neutralized via R-12. Pure TypeScript performs every calculation.',
    to: '/app?tab=parser',
    cta: 'Try Thread Parser',
  },
  {
    idx: '03',
    title: 'Integer-Cent FOB & CM Precision',
    body: 'SP-2601 flips cleanly from 180 GSM baseline (US$3.10 FOB, +13.89%) to 220 GSM organic + woven neck label (US$3.82 FOB, -6.11%, -US$2,200.00 variance), firing R-06 and BGMEA/BKMEA UD alert R-10.',
    to: '/features',
    cta: 'Inspect F1-F10 Matrix',
  },
  {
    idx: '04',
    title: 'Vessel Cutoff Slack Before Air Penalties',
    body: 'SP-2604 sits 15 days from vessel cutoff with 20 remaining critical-path days: -5 days slack triggers CUTOFF_BREACH_RISK and US$11,340.00 net air-freight penalty on 2,800 kg.',
    to: '/app?tab=ta&filter=breach',
    cta: 'Open Breach Filter',
  },
  {
    idx: '05',
    title: 'Human Approval Gate & In-App Self-Eval',
    body: 'Every decision, guardrail block, and policy edit writes a timestamped audit entry. E1-E10 run live inside /audit to verify costing math, bounds, idempotency, dispatch gates, and R-12 defense.',
    to: '/audit',
    cta: 'Run E1-E10 Evals',
  },
  {
    idx: '06',
    title: 'Path to US$100M ARR (Projection)',
    body: 'Expansion starts with 120 Dhaka/Gazipur factories and 25 buying houses in Year 1 (US$780K Projection), scaling across Bangladesh, Vietnam, India, and Turkey to US$100.0M ARR across 12,250 accounts in Year 5.',
    to: '/pitchdeck',
    cta: 'Open Pitch Deck',
  },
];

export function PresentationPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          Product Story
        </h1>
        <p className="text-sm text-[#4B5565] mt-2">
          Six chapters linking directly to live interactive states in the StitchPath workbench.
        </p>
      </div>

      <div className="space-y-4">
        {SLIDES.map((s) => (
          <article
            key={s.idx}
            className="bg-white border border-[#E2DDD3] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <span className="font-mono-num text-xs font-semibold text-[#B84A27]">CHAPTER {s.idx}</span>
              <h2 className="font-display text-2xl font-semibold text-[#141B29]">{s.title}</h2>
              <p className="text-sm text-[#4B5565] leading-relaxed">{s.body}</p>
            </div>
            <Link
              to={s.to}
              className="stitch-btn-secondary px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              {s.cta}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
