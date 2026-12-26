export function ArchitecturePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          System Architecture &amp; Trust Boundaries
        </h1>
        <p className="text-sm text-[#4B5565] mt-2">
          Governed pipeline separating untrusted buyer messages from deterministic costing math and human commercial sign-off.
        </p>
      </div>

      <div className="bg-white border border-[#E2DDD3] rounded-lg p-5 overflow-x-auto">
        <svg
          viewBox="0 0 820 260"
          className="w-full h-auto min-w-[580px]"
          role="img"
          aria-label="StitchPath architecture diagram showing UI, Agent A harness, rules lookup, deterministic engine, local storage, and planned cloud boundary"
        >
          {/* Trust boundary dashed box */}
          <rect x="14" y="16" width="600" height="226" rx="10" fill="#FAF8F4" stroke="#B84A27" strokeDasharray="6 4" strokeWidth="1.5" />
          <text x="28" y="36" fontSize="11" fontWeight="600" fill="#B84A27" fontFamily="JetBrains Mono, monospace">
            BUILT: BROWSER SANDBOX (ZERO SECRETS, LOCALSTORAGE)
          </text>

          {/* Planned box */}
          <rect x="632" y="16" width="174" height="226" rx="10" fill="#F1F5F9" stroke="#64748B" strokeDasharray="4 4" strokeWidth="1.2" />
          <text x="646" y="36" fontSize="10" fontWeight="600" fill="#4B5565" fontFamily="JetBrains Mono, monospace">
            PLANNED CLOUD
          </text>

          {/* Nodes */}
          <rect x="34" y="64" width="120" height="62" rx="6" fill="#FFFFFF" stroke="#141B29" strokeWidth="1.5" />
          <text x="94" y="90" textAnchor="middle" fontSize="12" fontWeight="600" fill="#141B29" fontFamily="Plus Jakarta Sans, sans-serif">React UI</text>
          <text x="94" y="108" textAnchor="middle" fontSize="10" fill="#4B5565" fontFamily="JetBrains Mono, monospace">14 Routes</text>

          <rect x="184" y="64" width="132" height="62" rx="6" fill="#FFFFFF" stroke="#B84A27" strokeWidth="1.5" />
          <text x="250" y="88" textAnchor="middle" fontSize="12" fontWeight="600" fill="#141B29" fontFamily="Plus Jakarta Sans, sans-serif">Agent A Harness</text>
          <text x="250" y="105" textAnchor="middle" fontSize="9.5" fill="#B84A27" fontFamily="JetBrains Mono, monospace">1,200c · Fallback</text>

          <rect x="346" y="64" width="118" height="62" rx="6" fill="#FFFFFF" stroke="#141B29" strokeWidth="1.5" />
          <text x="405" y="88" textAnchor="middle" fontSize="12" fontWeight="600" fill="#141B29" fontFamily="Plus Jakarta Sans, sans-serif">Rules Lookup</text>
          <text x="405" y="105" textAnchor="middle" fontSize="10" fill="#4B5565" fontFamily="JetBrains Mono, monospace">R-01 .. R-12</text>

          <rect x="492" y="64" width="104" height="62" rx="6" fill="#141B29" />
          <text x="544" y="88" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#FFFFFF" fontFamily="Plus Jakarta Sans, sans-serif">Pure Engine</text>
          <text x="544" y="105" textAnchor="middle" fontSize="9.5" fill="#F3B097" fontFamily="JetBrains Mono, monospace">src/engine/</text>

          {/* Bottom row */}
          <rect x="184" y="158" width="132" height="58" rx="6" fill="#FFFFFF" stroke="#1F6E52" strokeWidth="1.5" />
          <text x="250" y="182" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#141B29" fontFamily="Plus Jakarta Sans, sans-serif">Human Gate</text>
          <text x="250" y="199" textAnchor="middle" fontSize="9.5" fill="#1F6E52" fontFamily="JetBrains Mono, monospace">Sign-off + Agent B</text>

          <rect x="346" y="158" width="250" height="58" rx="6" fill="#FFFFFF" stroke="#141B29" strokeWidth="1.2" />
          <text x="471" y="182" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#141B29" fontFamily="Plus Jakarta Sans, sans-serif">localStorage + Audit Trail</text>
          <text x="471" y="199" textAnchor="middle" fontSize="9.5" fill="#4B5565" fontFamily="JetBrains Mono, monospace">stitchpath_v1_* · JSON Export</text>

          {/* Planned nodes */}
          <rect x="650" y="64" width="138" height="62" rx="6" fill="#FFFFFF" stroke="#64748B" />
          <text x="719" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4B5565" fontFamily="Plus Jakarta Sans, sans-serif">LLM API Gateway</text>
          <text x="719" y="105" textAnchor="middle" fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">Schema-validated</text>

          <rect x="650" y="158" width="138" height="58" rx="6" fill="#FFFFFF" stroke="#64748B" />
          <text x="719" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4B5565" fontFamily="Plus Jakarta Sans, sans-serif">Postgres + RLS</text>
          <text x="719" y="199" textAnchor="middle" fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">docs/schema.sql</text>

          {/* Arrows */}
          <line x1="154" y1="95" x2="184" y2="95" stroke="#141B29" strokeWidth="1.5" />
          <polygon points="184,95 177,91 177,99" fill="#141B29" />
          <line x1="316" y1="95" x2="346" y2="95" stroke="#141B29" strokeWidth="1.5" />
          <polygon points="346,95 339,91 339,99" fill="#141B29" />
          <line x1="464" y1="95" x2="492" y2="95" stroke="#141B29" strokeWidth="1.5" />
          <polygon points="492,95 485,91 485,99" fill="#141B29" />
          <line x1="544" y1="126" x2="544" y2="158" stroke="#141B29" strokeWidth="1.5" />
          <polygon points="544,158 540,151 548,151" fill="#141B29" />
          <line x1="346" y1="187" x2="316" y2="187" stroke="#1F6E52" strokeWidth="1.5" />
          <polygon points="316,187 323,183 323,191" fill="#1F6E52" />
          <line x1="596" y1="95" x2="650" y2="95" stroke="#64748B" strokeDasharray="4 3" />
          <line x1="596" y1="187" x2="650" y2="187" stroke="#64748B" strokeDasharray="4 3" />
        </svg>
      </div>

      <div className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead className="bg-[#FAF8F4] border-b border-[#E2DDD3] text-xs text-[#4B5565]">
              <tr>
                <th className="py-3 px-4 font-semibold">Layer</th>
                <th className="py-3 px-4 font-semibold">Allowed</th>
                <th className="py-3 px-4 font-semibold">Forbidden</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD3]">
              <tr>
                <td className="py-3 px-4 font-semibold">Agent A (Extractor)</td>
                <td className="py-3 px-4 text-[#4B5565]">Read-only lookupRules, verbatim quotes, null unknown_fields</td>
                <td className="py-3 px-4 text-[#4B5565]">Editing POs, approving orders, external URL calls</td>
                <td className="py-3 px-4 font-mono-num text-[#1F6E52] font-semibold">Built (Fallback)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Deterministic Engine</td>
                <td className="py-3 px-4 text-[#4B5565]">Integer-cent costing, T&amp;A slack, R-04/R-08/R-09 guards</td>
                <td className="py-3 px-4 text-[#4B5565]">Floating-point money or LLM arithmetic</td>
                <td className="py-3 px-4 font-mono-num text-[#1F6E52] font-semibold">Built</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Agent B (Drafter)</td>
                <td className="py-3 px-4 text-[#4B5565]">Draft buyer counter-offer citing exact numbers &amp; R-xx</td>
                <td className="py-3 px-4 text-[#4B5565]">Auto-sending emails/WhatsApp or mutating state</td>
                <td className="py-3 px-4 font-mono-num text-[#1F6E52] font-semibold">Built</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Persistence</td>
                <td className="py-3 px-4 text-[#4B5565]">Browser localStorage with try/catch memory fallback</td>
                <td className="py-3 px-4 text-[#4B5565]">Storing buyer text as instructions or PII</td>
                <td className="py-3 px-4 font-mono-num text-[#B45309] font-semibold">Cloud RLS Planned</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
