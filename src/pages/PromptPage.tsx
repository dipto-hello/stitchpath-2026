export function PromptPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E2DDD3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
          Specification Architecture Reference
        </h1>
        <p className="text-sm text-[#4B5565] mt-2">
          Structured summary of the StitchPath build contract. This page summarizes the specification rather than reproducing an unverified transcript.
        </p>
      </div>

      <div className="bg-white border border-[#E2DDD3] rounded-lg divide-y divide-[#E2DDD3] text-sm">
        <div className="p-5 space-y-1">
          <h2 className="font-semibold text-[#141B29]">1. Problem &amp; Domain Fit</h2>
          <p className="text-xs text-[#4B5565]">RMG export factories (150 to 600 machines) and buying houses across Gazipur, Ashulia, Narayanganj, and Dhaka face margin leakage from unpriced WhatsApp revisions and Chattogram vessel cutoff air-freight penalties.</p>
        </div>
        <div className="p-5 space-y-1">
          <h2 className="font-semibold text-[#141B29]">2. Deterministic Engine (`src/engine/`)</h2>
          <p className="text-xs text-[#4B5565]">Integer USD cents only. Knit consumption, CM, FOB, variance, T&amp;A slack against anchor date 2026-12-26, air-freight penalty at 405c/kg, parameter bounds (R-04), state transitions (R-09), PP/AQL dispatch gate (R-08), and CM floor gate (R-06).</p>
        </div>
        <div className="p-5 space-y-1">
          <h2 className="font-semibold text-[#141B29]">3. Governed Agent Harness (`src/ai/harness.ts`)</h2>
          <p className="text-xs text-[#4B5565]">Agent A (bounded 1,200 chars, read-only lookupRules, verbatim quotes, null unknown_fields, R-12 override neutralization) feeds the deterministic validator, human Approval Gate, and read-only Agent B counter-offer drafter.</p>
        </div>
        <div className="p-5 space-y-1">
          <h2 className="font-semibold text-[#141B29]">4. Self-Evaluation &amp; Business Plan</h2>
          <p className="text-xs text-[#4B5565]">In-app E1-E10 runner inside /audit, 14 public routes with zero login walls, PostgreSQL/RLS blueprint in docs/schema.sql, and US$100M Y1-Y5 ARR Projection across Dhaka, Bangladesh, Vietnam, India, and Turkey.</p>
        </div>
      </div>
    </div>
  );
}
