import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ArrProjectionChart } from '../components/ArrProjectionChart';

type RegionTab = 'local' | 'national' | 'global';

const ARR_ROWS = [
  { year: 'Year 1', region: 'Dhaka & Gazipur', core: '120 × $4K = $480K', pro: '25 × $12K = $300K', ent: '—', total: 'US$780K' },
  { year: 'Year 2', region: 'Bangladesh', core: '550 × $4K = $2.2M', pro: '150 × $12K = $1.8M', ent: '15 × $40K = $600K', total: 'US$4.6M' },
  { year: 'Year 3', region: 'Regional', core: '1,800 × $4K = $7.2M', pro: '600 × $12K = $7.2M', ent: '90 × $40K = $3.6M', total: 'US$18.0M' },
  { year: 'Year 4', region: 'Multi-Country', core: '4,500 × $4K = $18.0M', pro: '1,750 × $12K = $21.0M', ent: '325 × $40K = $13.0M', total: 'US$52.0M' },
  { year: 'Year 5', region: 'Global (12,250 accts)', core: '8,500 × $4K = $34.0M', pro: '3,000 × $12K = $36.0M', ent: '750 × $40K = $30.0M', total: 'US$100.0M' },
];

const LAUNCH_POST = `One unpriced GSM change on WhatsApp can erase US$0.22/pc on a 10,000-piece knit PO (US$2,200 gone before sewing even starts).

Merchandising heads across Gazipur, Ashulia, and Uttara spend hours re-keying buyer revisions into Excel while chasing lab-dip approvals and Chattogram vessel cutoffs.

We built StitchPath to parse buyer threads into exact BOM deltas, run integer-cent FOB/CM math, flag negative T&A slack before air-freight penalties hit, and keep every risky change order behind a human merchandiser approval gate.

Try the logged-out synthetic demo: https://stitchpath-2026.vercel.app/app`;

export function PitchDeckPage() {
  const [regionTab, setRegionTab] = useState<RegionTab>('local');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(LAUNCH_POST).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            US$100M ARR Projection &amp; Launch Kit (F9)
          </h1>
          <p className="text-sm text-[#4B5565] mt-1">
            Every revenue, account, and margin figure on this page is a <strong className="text-[#141B29]">Projection</strong>. Zero real customers or revenue are claimed.
          </p>
        </div>
        <span className="font-mono-num text-xs font-semibold px-3 py-1.5 rounded bg-[#FFFBEB] border border-[#B45309]/40 text-[#92400E] self-start">
          PROJECTION ONLY
        </span>
      </div>

      {/* Regional expansion tabs */}
      <section className="bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2DDD3] bg-[#FAF8F4] flex flex-wrap gap-2" role="tablist">
          {(
            [
              { key: 'local', label: 'Local (Dhaka)' },
              { key: 'national', label: 'National (Bangladesh)' },
              { key: 'global', label: 'Global (Vietnam / India / Turkey)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={regionTab === tab.key}
              onClick={() => setRegionTab(tab.key)}
              className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                regionTab === tab.key
                  ? 'bg-[#141B29] text-white'
                  : 'bg-white border border-[#CBC4B6] text-[#141B29] hover:bg-[#EFECE5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="p-6 text-sm text-[#4B5565] space-y-3">
          {regionTab === 'local' && (
            <>
              <h2 className="font-display text-2xl font-semibold text-[#141B29]">
                Local Phase: Dhaka, Gazipur &amp; Ashulia (Projection)
              </h2>
              <p>Target first 50 knitwear factories (150 to 600 machines) and 15 Uttara buying houses. Supports Bangla, English, and Banglish shorthand parsing on weak 4G mobile devices.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Currency &amp; Billing</strong>
                  USD costing with BDT display; local wire &amp; pilot credits.
                </div>
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Compliance Targets</strong>
                  BGMEA / BKMEA UD &amp; Back-to-Back L/C templates.
                </div>
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Data Residency</strong>
                  Browser demo now; Singapore nearest region planned for production.
                </div>
              </div>
            </>
          )}
          {regionTab === 'national' && (
            <>
              <h2 className="font-display text-2xl font-semibold text-[#141B29]">
                National Phase: Chattogram, Narayanganj &amp; Savar (Projection)
              </h2>
              <p>Expand to 550 Factory Core, 150 Buying House Pro, and 15 Enterprise Group accounts (Year 2 total US$4.6M Projection) with Chattogram port vessel cutoff schedules.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Currency &amp; Billing</strong>
                  BDT/USD dual costing; SSLCommerz &amp; corporate bank wire billing.
                </div>
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Compliance Targets</strong>
                  Bangladesh Customs Act 2023 UD alignment &amp; Labour Act 2006 (2018 amend.).
                </div>
                <div className="p-3 bg-[#FAF8F4] rounded border border-[#E2DDD3]">
                  <strong className="text-[#141B29] block">Data Residency</strong>
                  Configurable by Tenant Region (Planned), encrypted backups.
                </div>
              </div>
            </>
          )}
          {regionTab === 'global' && (
            <>
              <h2 className="font-display text-2xl font-semibold text-[#141B29]">
                Global Phase: Vietnam, India &amp; Turkey (Projection)
              </h2>
              <p>Three export apparel hubs scaling the platform to 12,250 accounts and US$100.0M ARR Projection by Year 5.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
                <div className="p-4 bg-[#FAF8F4] rounded border border-[#E2DDD3] space-y-1">
                  <strong className="text-[#141B29] text-sm block">Vietnam (HCMC / Hanoi)</strong>
                  <p>Languages: Vietnamese + EN</p>
                  <p>Currency: VND / USD</p>
                  <p>Law: EVFTA origin rules</p>
                  <p>Residency: SG / VN region</p>
                </div>
                <div className="p-4 bg-[#FAF8F4] rounded border border-[#E2DDD3] space-y-1">
                  <strong className="text-[#141B29] text-sm block">India (Tiruppur / Bengaluru)</strong>
                  <p>Languages: EN / HI / TA</p>
                  <p>Currency: INR / USD + GST e-invoicing</p>
                  <p>Law: DPDP Act 2023</p>
                  <p>Residency: Mumbai region</p>
                </div>
                <div className="p-4 bg-[#FAF8F4] rounded border border-[#E2DDD3] space-y-1">
                  <strong className="text-[#141B29] text-sm block">Turkey (Istanbul / Izmir)</strong>
                  <p>Languages: TR / EN</p>
                  <p>Currency: TRY / EUR / USD</p>
                  <p>Law: KVKK &amp; EU ESPR / DPP</p>
                  <p>Residency: Frankfurt EU region</p>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ARR Chart & Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 min-w-0 bg-white border border-[#E2DDD3] rounded-lg p-6">
          <h2 className="font-display text-xl font-semibold mb-4">Year 1-5 ARR Progression (Projection)</h2>
          <ArrProjectionChart />
        </div>
        <div className="lg:col-span-6 min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2DDD3] bg-[#FAF8F4]">
            <h2 className="font-display text-xl font-semibold">Account Mix &amp; Revenue (Projection)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="border-b border-[#E2DDD3] text-[#4B5565]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Year</th>
                  <th className="py-2.5 px-3 font-semibold">Core</th>
                  <th className="py-2.5 px-3 font-semibold">Pro</th>
                  <th className="py-2.5 px-3 font-semibold">Enterprise</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD3] font-mono-num">
                {ARR_ROWS.map((r) => (
                  <tr key={r.year} className={r.year === 'Year 5' ? 'bg-[#FAF8F4] font-semibold' : ''}>
                    <td className="py-3 px-3">
                      <span className="block text-[#141B29]">{r.year}</span>
                      <span className="text-[10px] font-sans font-normal text-[#64748B]">{r.region}</span>
                    </td>
                    <td className="py-3 px-3">{r.core}</td>
                    <td className="py-3 px-3">{r.pro}</td>
                    <td className="py-3 px-3">{r.ent}</td>
                    <td className="py-3 px-3 text-right text-[#1F6E52]">{r.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Unit Economics + Risks */}
      <section className="grid grid-cols-1 md:grid-cols-3 border border-[#E2DDD3] rounded-lg bg-white divide-y md:divide-y-0 md:divide-x divide-[#E2DDD3]">
        <div className="p-5 space-y-1">
          <p className="font-mono-num text-xs text-[#B84A27] font-semibold">FACTORY CORE (PROJECTION)</p>
          <p className="font-mono-num text-2xl font-semibold text-[#141B29]">US$4,000/yr</p>
          <p className="text-xs text-[#4B5565]">15 seats · Cost-to-serve $680/yr · ~83% GM</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="font-mono-num text-xs text-[#B84A27] font-semibold">BUYING HOUSE PRO (PROJECTION)</p>
          <p className="font-mono-num text-2xl font-semibold text-[#141B29]">US$12,000/yr</p>
          <p className="text-xs text-[#4B5565]">50 seats · Cost-to-serve $1,800/yr · ~85% GM</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="font-mono-num text-xs text-[#B84A27] font-semibold">ENTERPRISE GROUP (PROJECTION)</p>
          <p className="font-mono-num text-2xl font-semibold text-[#141B29]">US$40,000/yr</p>
          <p className="text-xs text-[#4B5565]">5+ units, ERP/DPP · Cost-to-serve $6,800/yr · ~83% GM</p>
        </div>
      </section>

      {/* Launch Kit */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Ready-to-Share Launch Post</h2>
            <button
              type="button"
              onClick={handleCopy}
              className="stitch-btn-secondary px-3 py-1.5 rounded text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1F6E52]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Post'}
            </button>
          </div>
          <pre className="text-xs font-sans bg-[#FAF8F4] border border-[#E2DDD3] rounded p-4 whitespace-pre-wrap text-[#141B29] leading-relaxed">
            {LAUNCH_POST}
          </pre>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-4 text-xs text-[#4B5565]">
          <h2 className="font-display text-xl font-semibold text-[#141B29]">3-Channel GTM &amp; First-100 Plan</h2>
          <div>
            <p className="font-semibold text-[#141B29] mb-1">Channels</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>BGMEA / BKMEA / BGBA cluster demos in Uttara, Gulshan, and Gazipur.</li>
              <li>Free Excel-to-BOM Variance Calculator lead magnet on LinkedIn.</li>
              <li>Partnerships with local RMG ERP implementers.</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#141B29] mb-1">First-100-Customers Plan (no fake testimonials)</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Weeks 1-4: Pilot with 15 Uttara buying houses (free 30-day audit on anonymized past styles).</li>
              <li>Weeks 5-8: Convert on ROI (1 avoided air-freight penalty covers 3 years of Factory Core).</li>
              <li>Weeks 9-12: Referral loop from each buying house to its 5 to 10 vendor factories.</li>
            </ul>
          </div>
          <p className="text-[11px] text-[#64748B] pt-2 border-t border-[#E2DDD3]">
            Key risks: long ERP procurement cycles, seasonal order dips, low willingness-to-pay for sub-100-machine subcontractors.
          </p>
        </div>
      </section>
    </div>
  );
}
