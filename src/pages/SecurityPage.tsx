import { ShieldAlert, ShieldCheck } from 'lucide-react';

export function SecurityPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          Security, Privacy &amp; Responsible AI
        </h1>
        <p className="text-sm text-[#4B5565] mt-2">
          Clear separation between this public synthetic demo and the planned multi-tenant production deployment.
        </p>
      </div>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2DDD3] bg-[#FAF8F4]">
          <h2 className="font-display text-xl font-semibold">Demo vs Planned Production RBAC</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead className="border-b border-[#E2DDD3] text-xs text-[#4B5565]">
              <tr>
                <th className="py-3 px-4 font-semibold">Control</th>
                <th className="py-3 px-4 font-semibold">Current Public Demo (Built)</th>
                <th className="py-3 px-4 font-semibold">Multi-Tenant SaaS (Planned)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD3]">
              <tr>
                <td className="py-3 px-4 font-semibold">Authentication</td>
                <td className="py-3 px-4 text-[#4B5565]">None (logged-out sandbox, zero secrets)</td>
                <td className="py-3 px-4 text-[#4B5565]">SSO / OIDC with tenant-scoped sessions</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Role separation</td>
                <td className="py-3 px-4 text-[#4B5565]">Simulated views (/demo-user, /demo-admin)</td>
                <td className="py-3 px-4 text-[#4B5565]">RBAC: Merchandiser, Costing Manager, Factory Director, Auditor</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Data isolation</td>
                <td className="py-3 px-4 text-[#4B5565]">Browser localStorage only (0-day server retention)</td>
                <td className="py-3 px-4 text-[#4B5565]">PostgreSQL Row-Level Security (docs/schema.sql blueprint)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Input hygiene</td>
                <td className="py-3 px-4 text-[#1F6E52] font-medium">1,200-char cap, R-04 bounds, integer cents, React escaping</td>
                <td className="py-3 px-4 text-[#4B5565]">Same plus server-side schema checks and WAF rate limits</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1F6E52]" />
            Application Hygiene
          </h2>
          <ul className="text-xs text-[#4B5565] space-y-2 leading-relaxed">
            <li>Zero hardcoded API keys, passwords, tokens, or real factory credentials anywhere in source or storage.</li>
            <li>Zero HTML injection sinks; React renders all buyer thread strings and audit logs escaped.</li>
            <li>Money calculations use integer USD cents in pure TypeScript; language models never compute FOB totals.</li>
            <li>Prompt-override patterns trigger R-12 neutralization with zero PO mutation and full audit logging.</li>
          </ul>
        </div>
        <div className="bg-white border border-[#E2DDD3] rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#B45309]" />
            Responsible AI &amp; Known Limits
          </h2>
          <ul className="text-xs text-[#4B5565] space-y-2 leading-relaxed">
            <li><strong className="text-[#141B29]">Bias and fairness:</strong> Banglish/English shorthand differences between junior and senior staff can cause uneven extraction recall; strict margin floor flags may penalize smaller subcontractors.</li>
            <li><strong className="text-[#141B29]">Explainability:</strong> Every parsed revision quotes verbatim source substrings and cites R-01..R-12 IDs.</li>
            <li><strong className="text-[#141B29]">Human oversight:</strong> Commercial decisions (approving floor breaches, issuing counter-offers, accepting air freight) always require a human click and written reason.</li>
            <li><strong className="text-[#141B29]">Limits:</strong> Deterministic fallback is not 100% accurate on arbitrary prose; no live WhatsApp/ERP sync or legal customs certification is provided.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
