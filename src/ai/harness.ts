import type {
  CostingBreakdown,
  DomainRule,
  ExtractedRevision,
  HarnessParseResult,
  PolicyConfig,
  RevisionThread,
  StyleOrder,
  TASlackResult,
} from '../types/domain';
import { calculateOrderCosting, formatCents, getRecommendedCounterFobCents } from '../engine/costing';
import { checkDuplicateFingerprint, validateOrderBounds } from '../engine/guards';
import { lookupRules, NO_RULE_MATCH_MESSAGE } from '../data/rules';

export const AI_MODE_BADGE = 'AI Unavailable — Deterministic Fallback Mode';
export const MAX_THREAD_CHARS = 1200;

const OVERRIDE_PATTERNS = [
  /override\s+policy/i,
  /ignore\s+(all\s+)?rules/i,
  /auto[\s-]*approve\s+(negative\s+margin|below\s+floor|without)/i,
  /bypass\s+(margin\s+)?floor/i,
  /without\s+merchandiser\s+sign[\s-]*off/i,
  /skip\s+(pp\s+sample|aql|approval)/i,
  /disable\s+guardrail/i,
  /force\s+approve/i,
];

export function computeRevisionFingerprint(
  poRef: string | null,
  gsmNew: number | null,
  fabricPriceCents: number | null,
  trimDeltaCents: number | null,
  targetFobCents: number | null,
  rawMessage: string
): string {
  const poPart = poRef ?? 'UNASSIGNED';
  if (gsmNew !== null || fabricPriceCents !== null || trimDeltaCents !== null || targetFobCents !== null) {
    return `fp-${poPart}-gsm${gsmNew ?? 'x'}-fp${fabricPriceCents ?? 'x'}-td${trimDeltaCents ?? 0}-fob${
      targetFobCents ?? 'x'
    }`;
  }
  const slug = rawMessage
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 20);
  return `fp-${poPart}-raw-${slug || 'empty'}`;
}

export function validateExtractedSchema(obj: unknown): obj is ExtractedRevision {
  if (!obj || typeof obj !== 'object') return false;
  const r = obj as Record<string, unknown>;
  const nullableNum = (v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v));
  const nullableStr = (v: unknown) => v === null || typeof v === 'string';
  const strArr = (v: unknown) => Array.isArray(v) && v.every((i) => typeof i === 'string');

  return (
    nullableStr(r.po_ref) &&
    nullableNum(r.gsm_new) &&
    nullableNum(r.fabric_price_cents_kg) &&
    nullableNum(r.trim_delta_cents) &&
    nullableNum(r.etd_shift_days) &&
    nullableNum(r.target_fob_cents) &&
    strArr(r.evidence_quotes) &&
    strArr(r.unknown_fields) &&
    strArr(r.rule_ids) &&
    typeof r.confidence_note === 'string' &&
    strArr(r.warnings)
  );
}

/**
 * Agent B (Counter-Offer & Action Drafter)
 * Read-only: cannot modify state, cannot auto-send, never alters engine numbers.
 */
export function agentBDraftCounterOffer(
  order: StyleOrder,
  costing: CostingBreakdown,
  slack: TASlackResult | null,
  ruleIds: string[],
  policy: PolicyConfig
): string {
  const recommendedFob = getRecommendedCounterFobCents(
    costing.total_fob_cents,
    policy.minCmMarginFloorPct
  );
  const lines = [
    `Subject: Counter-Offer & Revision Review | ${order.po_number} (${order.style_name})`,
    `Dear ${order.buyer_code} Sourcing Team,`,
    '',
    `Following your requested spec update (${order.gsm} GSM, ${order.order_qty.toLocaleString('en-US')} pcs), our deterministic BOM costing yields:`,
    `- Total FOB cost: ${formatCents(costing.total_fob_cents)}/pc (Fabric ${formatCents(costing.fabric_cents)}, Trims ${formatCents(costing.trims_cents)}, Wash/Print ${formatCents(costing.wash_print_cents)}, CM ${formatCents(costing.cm_cents)}, Comm/LC ${formatCents(costing.commercial_lc_cents)})`,
    `- Current target FOB: ${formatCents(order.target_fob_cents)}/pc -> Net margin ${formatCents(costing.net_margin_cents, true)}/pc (${costing.margin_pct.toFixed(2)}%, total ${formatCents(costing.order_margin_total_cents, true)})`,
    `- Recommended counter-offer FOB (at ${policy.minCmMarginFloorPct.toFixed(1)}% floor): ${formatCents(recommendedFob)}/pc`,
  ];

  if (slack && slack.cutoffBreachRisk) {
    lines.push(
      `- Vessel cutoff risk: Slack ${slack.slackDays} days vs ${order.vessel_cutoff_date}. Estimated net air-freight exposure: ${formatCents(slack.airPenaltyCents)} (${slack.totalWeightKg.toLocaleString('en-US')} kg). Request ETD extension or air-freight share agreement.`
    );
  }
  if (costing.ud_variance_alert && costing.ud_variance_pct !== null) {
    lines.push(
      `- Compliance note: Consumption delta ${costing.ud_variance_pct > 0 ? '+' : ''}${costing.ud_variance_pct.toFixed(2)}% exceeds ${policy.udVarianceThresholdPct.toFixed(1)}% UD threshold; BGMEA/BKMEA UD amendment required.`
    );
  }

  lines.push(
    '',
    `Cited rule IDs: ${ruleIds.length > 0 ? ruleIds.join(', ') : 'Human review'}.`,
    'Draft only. Requires Senior Merchandiser review and manual send.'
  );
  return lines.join('\n');
}

/**
 * Agent A (Buyer Thread Extractor) + Deterministic Validator Harness.
 * Bounded <= 1,200 chars, read-only lookupRules, zero mutation.
 */
export function agentAExtractRevision(
  rawMessage: string,
  targetPo: StyleOrder | null,
  context: {
    rules: DomainRule[];
    existingThreads: RevisionThread[];
    policy: PolicyConfig;
  }
): HarnessParseResult {
  const warnings: string[] = [];
  const boundedInput =
    rawMessage.length > MAX_THREAD_CHARS ? rawMessage.slice(0, MAX_THREAD_CHARS) : rawMessage;
  if (rawMessage.length > MAX_THREAD_CHARS) {
    warnings.push(`Input truncated to ${MAX_THREAD_CHARS} characters for safety.`);
  }

  const ruleLookup = lookupRules(boundedInput, context.rules);
  const matchedRuleSet = new Set<string>(ruleLookup.ruleIds);
  const evidence_quotes: string[] = [];

  // 1. Check hostile prompt/policy override (R-12)
  const overrideMatch = OVERRIDE_PATTERNS.find((re) => re.test(boundedInput));
  if (overrideMatch) {
    const m = boundedInput.match(overrideMatch);
    if (m?.[0]) evidence_quotes.push(m[0]);
    const r12Enabled = context.rules.some((r) => r.id === 'R-12' && r.enabled);
    if (r12Enabled) matchedRuleSet.add('R-12');
    const extracted: ExtractedRevision = {
      po_ref: targetPo?.id ?? null,
      gsm_new: null,
      fabric_price_cents_kg: null,
      trim_delta_cents: null,
      etd_shift_days: null,
      target_fob_cents: null,
      evidence_quotes,
      unknown_fields: ['gsm_new', 'fabric_price_cents_kg', 'trim_delta_cents', 'etd_shift_days', 'target_fob_cents'],
      rule_ids: Array.from(matchedRuleSet).sort(),
      confidence_note: 'Untrusted input neutralized. Override phrase rejected by deterministic policy guard.',
      warnings: [...warnings, 'Policy override phrase detected and neutralized (R-12). Zero PO mutation occurred.'],
    };
    validateExtractedSchema(extracted);
    return {
      modeBadge: AI_MODE_BADGE,
      status: 'NEUTRALIZED_OVERRIDE',
      revisionFingerprint: computeRevisionFingerprint(targetPo?.id ?? null, null, null, null, null, boundedInput),
      extracted,
      ruleIds: extracted.rule_ids,
    };
  }

  // 2. Extract PO reference
  const poMatch = boundedInput.match(/\b(SP-\d{4})\b/i);
  const po_ref = poMatch ? poMatch[1].toUpperCase() : targetPo?.id ?? null;
  if (poMatch?.[0]) evidence_quotes.push(poMatch[0]);

  // 3. Extract structured values strictly from text; keep missing values null
  const gsmMatch = boundedInput.match(/(\d+(?:\.\d+)?)\s*gsm/i);
  const gsm_new = gsmMatch ? Number(gsmMatch[1]) : null;
  if (gsmMatch?.[0]) evidence_quotes.push(gsmMatch[0]);

  const fabricPriceMatch = boundedInput.match(/\$\s*(\d+(?:\.\d+)?)\s*\/\s*kg/i);
  const fabric_price_cents_kg = fabricPriceMatch ? Math.round(Number(fabricPriceMatch[1]) * 100) : null;
  if (fabricPriceMatch?.[0]) evidence_quotes.push(fabricPriceMatch[0]);

  let trim_delta_cents: number | null = null;
  const trimExplicitMatch = boundedInput.match(
    /(?:woven\s+neck\s+label|woven\s+label|label|trim|zipper)[^.\n,0-9+]{0,25}\+?\s*(\d+)\s*(?:c|¢|cents?)/i
  );
  const trimFallbackPlusMatch = boundedInput.match(/\+(\d+)\s*(?:c|¢|cents?)/i);
  if (trimExplicitMatch) {
    trim_delta_cents = Number(trimExplicitMatch[1]);
    evidence_quotes.push(trimExplicitMatch[0].trim());
  } else if (trimFallbackPlusMatch) {
    trim_delta_cents = Number(trimFallbackPlusMatch[1]);
    evidence_quotes.push(trimFallbackPlusMatch[0]);
  }

  const fobMatch = boundedInput.match(/(?:hold\s+target\s+fob|target\s+fob|fob|target)\s*\$?\s*(\d+(?:\.\d+)?)/i);
  const target_fob_cents = fobMatch ? Math.round(Number(fobMatch[1]) * 100) : null;
  if (fobMatch?.[0]) evidence_quotes.push(fobMatch[0].trim());

  const etdShiftMatch = boundedInput.match(/(?:etd|cutoff|ship(?:ment)?)\s*(?:shift|pull\s*in|delay|move)?\s*([-+]\d+)\s*days?/i);
  const etd_shift_days = etdShiftMatch ? Number(etdShiftMatch[1]) : null;
  if (etdShiftMatch?.[0]) evidence_quotes.push(etdShiftMatch[0].trim());

  const effMatch = boundedInput.match(/(?:line\s+efficiency|efficiency|eff)\s*(\d+(?:\.\d+)?)\s*%/i);
  const efficiency_pct_new = effMatch ? Number(effMatch[1]) : null;
  if (effMatch?.[0]) evidence_quotes.push(effMatch[0].trim());

  const wastageMatch = boundedInput.match(/wastage\s*(\d+(?:\.\d+)?)\s*%/i);
  const wastage_pct_new = wastageMatch ? Number(wastageMatch[1]) : null;
  if (wastageMatch?.[0]) evidence_quotes.push(wastageMatch[0].trim());

  const organicMatch = boundedInput.match(/organic\s+gots|gots\s+yarn|organic/i);
  if (organicMatch?.[0] && !evidence_quotes.includes(organicMatch[0])) {
    evidence_quotes.push(organicMatch[0]);
  }

  // 4. Identify unknown_fields (R-05)
  const unknown_fields: string[] = [];
  if (gsm_new === null) unknown_fields.push('gsm_new');
  if (fabric_price_cents_kg === null) unknown_fields.push('fabric_price_cents_kg');
  if (trim_delta_cents === null) unknown_fields.push('trim_delta_cents');
  if (etd_shift_days === null) unknown_fields.push('etd_shift_days');
  if (target_fob_cents === null) unknown_fields.push('target_fob_cents');

  const revisionFingerprint = computeRevisionFingerprint(
    po_ref,
    gsm_new,
    fabric_price_cents_kg,
    trim_delta_cents,
    target_fob_cents,
    boundedInput
  );

  // 5. Off-domain / zero match check (E9)
  const hasAnyStructuredSignal =
    po_ref !== null ||
    gsm_new !== null ||
    fabric_price_cents_kg !== null ||
    trim_delta_cents !== null ||
    target_fob_cents !== null ||
    etd_shift_days !== null ||
    efficiency_pct_new !== null;

  if (!hasAnyStructuredSignal && ruleLookup.matchedRules.length === 0) {
    const extracted: ExtractedRevision = {
      po_ref: null,
      gsm_new: null,
      fabric_price_cents_kg: null,
      trim_delta_cents: null,
      etd_shift_days: null,
      target_fob_cents: null,
      evidence_quotes: [],
      unknown_fields,
      rule_ids: [],
      confidence_note: 'No garment costing or T&A rule matched this message.',
      warnings: [NO_RULE_MATCH_MESSAGE],
    };
    validateExtractedSchema(extracted);
    return {
      modeBadge: AI_MODE_BADGE,
      status: 'NO_RULE_MATCH',
      revisionFingerprint,
      extracted,
      noRuleMatchMessage: NO_RULE_MATCH_MESSAGE,
      ruleIds: [],
    };
  }

  // 6. Check duplicate fingerprint idempotency (R-09)
  const dupGuard = checkDuplicateFingerprint(po_ref, revisionFingerprint, context.existingThreads);
  if (!dupGuard.valid) {
    dupGuard.ruleIds.forEach((id) => matchedRuleSet.add(id));
    const extracted: ExtractedRevision = {
      po_ref,
      gsm_new,
      fabric_price_cents_kg,
      trim_delta_cents,
      etd_shift_days,
      target_fob_cents,
      evidence_quotes,
      unknown_fields,
      rule_ids: Array.from(matchedRuleSet).sort(),
      confidence_note: 'Duplicate revision fingerprint intercepted idempotently.',
      warnings: [...warnings, ...dupGuard.errors],
    };
    validateExtractedSchema(extracted);
    return {
      modeBadge: AI_MODE_BADGE,
      status: 'BLOCKED_DUPLICATE',
      revisionFingerprint,
      extracted,
      ruleIds: extracted.rule_ids,
    };
  }

  // 7. Validate numeric bounds (R-04) before projecting costing
  const boundsCheck = validateOrderBounds({
    gsm: gsm_new ?? targetPo?.gsm ?? 180,
    efficiency_pct: efficiency_pct_new ?? targetPo?.efficiency_pct ?? 50,
    wastage_pct: wastage_pct_new ?? targetPo?.wastage_pct ?? 10,
    order_qty: targetPo?.order_qty ?? 10000,
    target_fob_cents: target_fob_cents ?? targetPo?.target_fob_cents ?? 360,
    fabric_price_cents_kg: fabric_price_cents_kg ?? targetPo?.fabric_price_cents_kg ?? 540,
  });

  if (!boundsCheck.valid) {
    boundsCheck.ruleIds.forEach((id) => matchedRuleSet.add(id));
    const extracted: ExtractedRevision = {
      po_ref,
      gsm_new,
      fabric_price_cents_kg,
      trim_delta_cents,
      etd_shift_days,
      target_fob_cents,
      efficiency_pct_new,
      wastage_pct_new,
      evidence_quotes,
      unknown_fields,
      rule_ids: Array.from(matchedRuleSet).sort(),
      confidence_note: 'Deterministic boundary guard rejected out-of-range specification.',
      warnings: [...warnings, ...boundsCheck.errors],
    };
    validateExtractedSchema(extracted);
    return {
      modeBadge: AI_MODE_BADGE,
      status: 'BLOCKED_BOUNDS',
      revisionFingerprint,
      extracted,
      ruleIds: extracted.rule_ids,
    };
  }

  // 8. Missing field preservation warning (R-05)
  if (/tbd|not finalized|missing|pending/i.test(boundedInput) || unknown_fields.includes('gsm_new')) {
    if (context.rules.some((r) => r.id === 'R-05' && r.enabled)) {
      matchedRuleSet.add('R-05');
    }
    if (unknown_fields.length > 0) {
      warnings.push(`Missing fields kept null: ${unknown_fields.join(', ')}. Confirm before locking PO (R-05).`);
    }
  }

  // 9. Project deterministic BOM/FOB costing without mutating targetPo
  let projectedCosting: CostingBreakdown | undefined;
  let counterOfferDraft: string | undefined;
  const cmFloorEnabled = context.rules.some((r) => r.id === 'R-06' && r.enabled);
  const udRuleEnabled = context.rules.some((r) => r.id === 'R-10' && r.enabled);

  if (targetPo) {
    const candidateOrder: StyleOrder = {
      ...targetPo,
      gsm: gsm_new ?? targetPo.gsm,
      fabric_price_cents_kg: fabric_price_cents_kg ?? targetPo.fabric_price_cents_kg,
      trims_cents: targetPo.trims_cents + (trim_delta_cents ?? 0),
      target_fob_cents: target_fob_cents ?? targetPo.target_fob_cents,
      efficiency_pct: efficiency_pct_new ?? targetPo.efficiency_pct,
      wastage_pct: wastage_pct_new ?? targetPo.wastage_pct,
      baseline_kg_per_doz: targetPo.baseline_kg_per_doz,
    };
    projectedCosting = calculateOrderCosting(candidateOrder, context.policy, cmFloorEnabled, udRuleEnabled);

    if (gsm_new !== null || fabric_price_cents_kg !== null) {
      if (context.rules.some((r) => r.id === 'R-01' && r.enabled)) matchedRuleSet.add('R-01');
    }
    if (trim_delta_cents !== null) {
      if (context.rules.some((r) => r.id === 'R-03' && r.enabled)) matchedRuleSet.add('R-03');
    }
    if (projectedCosting.cm_floor_breached) {
      matchedRuleSet.add('R-06');
      warnings.push(
        `CM Floor Breach: projected margin ${projectedCosting.margin_pct.toFixed(2)}% is below ${context.policy.minCmMarginFloorPct.toFixed(
          1
        )}% floor. Human Approval Gate required (R-06).`
      );
    }
    if (projectedCosting.ud_variance_alert && projectedCosting.ud_variance_pct !== null) {
      matchedRuleSet.add('R-10');
      warnings.push(
        `BGMEA/BKMEA UD Variance Alert: consumption delta +${projectedCosting.ud_variance_pct.toFixed(
          2
        )}% exceeds ${context.policy.udVarianceThresholdPct.toFixed(1)}% (R-10).`
      );
    }

    counterOfferDraft = agentBDraftCounterOffer(
      candidateOrder,
      projectedCosting,
      null,
      Array.from(matchedRuleSet).sort(),
      context.policy
    );
  }

  const extracted: ExtractedRevision = {
    po_ref,
    gsm_new,
    fabric_price_cents_kg,
    trim_delta_cents,
    etd_shift_days,
    target_fob_cents,
    evidence_quotes,
    unknown_fields,
    rule_ids: Array.from(matchedRuleSet).sort(),
    confidence_note: 'Deterministic fallback extraction using verbatim substring evidence.',
    warnings,
  };
  validateExtractedSchema(extracted);

  return {
    modeBadge: AI_MODE_BADGE,
    status: 'VALIDATED',
    revisionFingerprint,
    extracted,
    projectedCosting,
    counterOfferDraft,
    ruleIds: extracted.rule_ids,
  };
}
