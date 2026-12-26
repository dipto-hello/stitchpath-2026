import { useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { runAllEvaluations } from '../ai/evals';
import { VERIFICATION_TELEMETRY } from '../data/verification';
import type { EvalCaseResult } from '../types/domain';

export function AuditPage() {
  const { auditEvents, rules, policy, appendAuditEvent } = useAppState();
  const [evalResults, setEvalResults] = useState<EvalCaseResult[] | null>(null);

  const handleRunEvals = () => {
    const results = runAllEvaluations(rules, policy);
    setEvalResults(results);
    const passed = results.filter((r) => r.passed).length;
    appendAuditEvent({
      actor_role: 'Self-Eval Runner',
      action: 'HARNESS_EVAL_SUITE_EXECUTED',
      po_id: null,
      rule_ids: ['R-01', 'R-02', 'R-03', 'R-04', 'R-05', 'R-06', 'R-07', 'R-08', 'R-09', 'R-12'],
      input_summary: 'Executed E1-E10 against isolated seed state',
      decision: `${passed}/${results.length} evaluation cases passed`,
      outcome: passed === results.length ? 'ALLOWED' : 'FLAGGED',
    });
  };

  const passedCount = evalResults ? evalResults.filter((r) => r.passed).length : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141B29]">
            Audit Log &amp; 10-Case AI Harness Self-Eval (F8)
          </h1>
          <p className="text-sm text-[#4B5565] mt-1">
            Run deterministic regression cases E1-E10 live against the costing engine, guards, and fallback harness.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRunEvals}
          className="stitch-btn-primary px-5 py-2.5 rounded-md text-sm font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <Play className="w-4 h-4" />
          Run All 10 Evaluation Cases
        </button>
      </div>

      {/* Build Telemetry from src/data/verification.ts */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#E2DDD3] rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E2DDD3]">
        <div className="p-4">
          <p className="text-[11px] text-[#4B5565]">Unit Tests ({VERIFICATION_TELEMETRY.unitTestCommand})</p>
          <p className="font-mono-num text-xl font-semibold text-[#1F6E52] mt-0.5">
            {VERIFICATION_TELEMETRY.unitTestsTotal > 0
              ? `${VERIFICATION_TELEMETRY.unitTestsPassed} / ${VERIFICATION_TELEMETRY.unitTestsTotal}`
              : 'Pending'}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-[#4B5565]">In-App Eval Harness (E1-E10)</p>
          <p className="font-mono-num text-xl font-semibold text-[#141B29] mt-0.5">
            {passedCount !== null
              ? `${passedCount} / ${evalResults!.length} Live`
              : `${VERIFICATION_TELEMETRY.evalCasesPassed} / ${VERIFICATION_TELEMETRY.evalCasesTotal}`}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-[#4B5565]">Build ({VERIFICATION_TELEMETRY.buildCommand})</p>
          <p className="font-mono-num text-sm font-semibold text-[#1F6E52] mt-1.5">
            {VERIFICATION_TELEMETRY.buildStatus}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] text-[#4B5565]">Public Routes Verified</p>
          <p className="font-mono-num text-xl font-semibold text-[#141B29] mt-0.5">
            {VERIFICATION_TELEMETRY.publicRouteCount}
          </p>
        </div>
      </section>

      {/* Eval Results */}
      {evalResults && (
        <section className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2DDD3] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Live Evaluation Output (E1-E10)</h2>
            <span
              className={`font-mono-num text-xs font-semibold px-2.5 py-1 rounded ${
                passedCount === evalResults.length
                  ? 'bg-[#ECFDF5] text-[#1F6E52]'
                  : 'bg-[#FEF2F2] text-[#B91C1C]'
              }`}
            >
              {passedCount}/{evalResults.length} Passed
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="border-b border-[#E2DDD3] text-[#4B5565]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Case</th>
                  <th className="py-3 px-4 font-semibold">Expected</th>
                  <th className="py-3 px-4 font-semibold">Actual</th>
                  <th className="py-3 px-4 font-semibold">Rules</th>
                  <th className="py-3 px-4 font-semibold text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD3]">
                {evalResults.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4">
                      <span className="font-mono-num font-semibold text-[#141B29]">{r.id}</span>
                      <span className="block text-[#4B5565]">{r.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[#4B5565] max-w-[230px] break-words">{r.expected}</td>
                    <td className="py-3 px-4 font-mono-num text-[#141B29] max-w-[260px] break-words">{r.actual}</td>
                    <td className="py-3 px-4 font-mono-num">
                      {r.ruleIds.length > 0 ? r.ruleIds.join(', ') : 'None'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {r.passed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1F6E52]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                          <XCircle className="w-3.5 h-3.5" /> FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Audit Log */}
      <section className="min-w-0 bg-white border border-[#E2DDD3] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2DDD3] bg-[#FAF8F4]">
          <h2 className="font-display text-xl font-semibold">Timestamped Audit Trail ({auditEvents.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="border-b border-[#E2DDD3] text-[#4B5565]">
              <tr>
                <th className="py-3 px-4 font-semibold">Timestamp (UTC)</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Action / PO</th>
                <th className="py-3 px-4 font-semibold">Rules</th>
                <th className="py-3 px-4 font-semibold">Decision</th>
                <th className="py-3 px-4 font-semibold text-right">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD3]">
              {auditEvents.map((e) => (
                <tr key={e.id}>
                  <td className="py-3 px-4 font-mono-num whitespace-nowrap text-[#4B5565]">
                    {e.timestamp.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">{e.actor_role}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono-num font-semibold text-[#141B29]">{e.action}</span>
                    {e.po_id && <span className="block font-mono-num text-[11px] text-[#64748B]">{e.po_id}</span>}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#4B5565]">
                    {e.rule_ids.length > 0 ? e.rule_ids.join(', ') : '—'}
                  </td>
                  <td className="py-3 px-4 text-[#4B5565] max-w-sm">{e.decision}</td>
                  <td className="py-3 px-4 text-right font-mono-num whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        e.outcome === 'BLOCKED'
                          ? 'bg-[#FEF2F2] text-[#B91C1C]'
                          : e.outcome === 'FLAGGED'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : 'bg-[#ECFDF5] text-[#1F6E52]'
                      }`}
                    >
                      {e.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
