import { Link } from 'react-router-dom';

const ROUTES = [
  { path: '/', desc: 'Landing, interactive SP-2601 preview, Launch Kit' },
  { path: '/app', desc: 'Workbench: Style Queue, Thread Parser, Costing, Approval Gate, Guardrails, T&A' },
  { path: '/features', desc: 'F1-F10 verification matrix with Built/Not built badges' },
  { path: '/demo-user', desc: 'Guided 6-step Merchandiser walkthrough & reset' },
  { path: '/demo-admin', desc: 'Ops Director synthetic portfolio summary' },
  { path: '/admin', desc: 'Live CM floor policy editor, R-01..R-12 toggles & reset sync' },
  { path: '/data', desc: '5-table schema, SQL RLS blueprint note, JSON export & wipe' },
  { path: '/security', desc: 'Demo vs planned RBAC, input hygiene & Responsible AI' },
  { path: '/architecture', desc: 'Trust-boundary SVG diagram & layer permissions' },
  { path: '/presentation', desc: 'Interactive 6-chapter product story' },
  { path: '/pitchdeck', desc: 'US$100M Y1-Y5 Projection, regional tabs & Launch Kit' },
  { path: '/audit', desc: 'Audit log, E1-E10 live eval runner & build telemetry' },
  { path: '/documentation', desc: 'Route index, setup/test commands & formulas' },
  { path: '/prompt', desc: 'Structured system specification architecture reference' },
];

export function DocumentationPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          Documentation
        </h1>
        <p className="text-sm text-[#4B5565] mt-2">
          Route map, deterministic formulas, local setup commands, and honest limitations.
        </p>
      </div>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2DDD3] bg-[#FAF8F4]">
          <h2 className="font-display text-xl font-semibold">Public Routes (14)</h2>
        </div>
        <div className="divide-y divide-[#E2DDD3]">
          {ROUTES.map((r) => (
            <div key={r.path} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <Link to={r.path} className="font-mono-num font-semibold text-[#B84A27] hover:underline">
                {r.path}
              </Link>
              <span className="text-[#4B5565]">{r.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-2">
          <h2 className="font-display text-lg font-semibold">Local Setup &amp; Commands</h2>
          <pre className="font-mono-num text-xs bg-[#141B29] text-[#F7F5F0] p-4 rounded overflow-x-auto">
{`npm install
npm test
npm run build
npm run dev`}
          </pre>
        </div>
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-2 text-xs text-[#4B5565]">
          <h2 className="font-display text-lg font-semibold text-[#141B29]">Deterministic Formulas</h2>
          <p className="font-mono-num text-[#141B29]">
            kg/doz = ((Body + Sleeve + 6) * (HalfChest + 4) * 2 * GSM * 12) / 10,000,000 * (1 + Wastage/100)
          </p>
          <p className="font-mono-num text-[#141B29]">
            CM_cents = Math.round((SMV * CPM_cents) / (Efficiency / 100))
          </p>
          <p className="font-mono-num text-[#141B29]">
            Slack_Days = Days_To_Cutoff - Sum(Remaining_Critical_Lead_Days)
          </p>
          <p className="font-mono-num text-[#141B29]">
            Air_Penalty_cents = Math.round(Total_Weight_kg * (450 - 45))
          </p>
        </div>
      </div>
    </div>
  );
}
