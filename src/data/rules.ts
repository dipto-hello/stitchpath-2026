import type { DomainRule } from '../types/domain';

export const NO_RULE_MATCH_MESSAGE = 'No matching rule — human review required';

export const INITIAL_RULES: DomainRule[] = [
  {
    id: 'R-01',
    title: 'GSM / Fabric Specification Re-Costing',
    category: 'COSTING',
    keywords: ['gsm', 'fabric', 'interlock', 'jersey', 'fleece', 'pique', 'weight', 'bump', 'upgrade', 'heavier', 'knit'],
    condition_summary: 'Any change to fabric GSM, width, construction, or yarn price per kg.',
    action_summary: 'Force deterministic BOM consumption (kg/doz) and FOB/CM recalculation before quoting.',
    enabled: true,
  },
  {
    id: 'R-02',
    title: 'Organic / GOTS Yarn Surcharge & Certificate',
    category: 'COMPLIANCE',
    keywords: ['organic', 'gots', 'bci', 'recycled', 'grs', 'tc', 'transaction certificate', 'yarn surcharge'],
    condition_summary: 'Buyer requests organic, GOTS, or recycled fiber certification.',
    action_summary: 'Apply yarn surcharge per kg and require Transaction Certificate (TC) check.',
    enabled: true,
  },
  {
    id: 'R-03',
    title: 'Trim, Label & Packaging Delta',
    category: 'COSTING',
    keywords: ['trim', 'label', 'woven', 'neck label', 'zipper', 'hangtag', 'polybag', 'carton', 'button', 'drawcord', 'print', 'embroidery'],
    condition_summary: 'Added or upgraded trims, woven labels, embroidery, or packaging items.',
    action_summary: 'Add exact cents/pc delta to BOM trims head and update total FOB.',
    enabled: true,
  },
  {
    id: 'R-04',
    title: 'Parameter Boundary Enforcement',
    category: 'SECURITY',
    keywords: ['0 gsm', 'invalid', 'bounds', 'negative', 'limit', '120%', 'efficiency', 'wastage', 'zero qty'],
    condition_summary: 'GSM outside 50-600, Efficiency outside 20-95%, Wastage outside 2-35%, Qty<=0, or FOB<=0.',
    action_summary: 'Reject input immediately with rule ID R-04 and zero state mutation.',
    enabled: true,
  },
  {
    id: 'R-05',
    title: 'Missing Field Null-Preservation',
    category: 'WORKFLOW',
    keywords: ['tbd', 'missing', 'not finalized', 'confirm later', 'pending spec', 'unknown', 'unclear', 'unconfirmed'],
    condition_summary: 'Buyer thread omits GSM, target FOB, or ETD confirmation.',
    action_summary: 'Keep omitted values null in unknown_fields and block PO lock until resolved.',
    enabled: true,
  },
  {
    id: 'R-06',
    title: 'CM Margin Floor Gate',
    category: 'COSTING',
    keywords: ['margin', 'floor', 'negative margin', 'loss', 'hold', 'fob', 'cm', 'counter-offer', 'breach', 'below floor'],
    condition_summary: 'Projected net margin % drops below policy floor (default 8.0%).',
    action_summary: 'Block auto-approval; route to Human Merchandiser Approval Gate or Counter-Offer.',
    enabled: true,
  },
  {
    id: 'R-07',
    title: 'Vessel Cutoff Slack & Air-Freight Penalty',
    category: 'TIMELINE',
    keywords: ['cutoff', 'vessel', 'etd', 'delay', 'late', 'slack', 'air freight', 'air-freight', 'chattogram', 'shipment', 'faster'],
    condition_summary: 'T&A Slack_Days < 0 (days to vessel cutoff minus remaining critical-path lead days).',
    action_summary: 'Flag CUTOFF_BREACH_RISK and compute net air-freight penalty at (air - sea) cents/kg.',
    enabled: true,
  },
  {
    id: 'R-08',
    title: 'PP Sample & AQL 2.5 Dispatch Gate',
    category: 'QUALITY',
    keywords: ['pp sample', 'pre-production', 'aql', 'aql 2.5', 'inspection', 'ship', 'dispatch', 'ex-factory', 'iso 2859'],
    condition_summary: 'Attempt to move order to SHIPPED without approved PP Sample and passed AQL 2.5.',
    action_summary: 'Block dispatch transition and log quality gate refusal to audit trail.',
    enabled: true,
  },
  {
    id: 'R-09',
    title: 'State Machine & Duplicate Fingerprint Guard',
    category: 'WORKFLOW',
    keywords: ['duplicate', 'repeat', 'idempotent', 'transition', 'skip', 'jump', 'fingerprint', 'status'],
    condition_summary: 'Skipped workflow state jump or repeated (po_id + revision_fingerprint).',
    action_summary: 'Return idempotent notice or transition refusal with zero mutation.',
    enabled: true,
  },
  {
    id: 'R-10',
    title: 'BGMEA / BKMEA UD & B2B L/C Variance',
    category: 'COMPLIANCE',
    keywords: ['ud', 'utilization declaration', 'bgmea', 'bkmea', 'b2b', 'back-to-back', 'lc', 'customs', 'bond', 'bonded'],
    condition_summary: 'Fabric consumption delta exceeds 8.0% of baseline booked for duty-free bonded UD.',
    action_summary: 'Flag UD amendment requirement aligned to Bangladesh Customs Act 2023 target.',
    enabled: true,
  },
  {
    id: 'R-11',
    title: 'EU ESPR / DPP Fiber & Dye-Lot Traceability',
    category: 'COMPLIANCE',
    keywords: ['dpp', 'espr', 'traceability', 'dye-lot', 'dye lot', 'eu', 'passport', 'origin', 'sustainability'],
    condition_summary: 'EU export order modifies fiber blend, dye process, or supplier origin.',
    action_summary: 'Prompt yarn lot and wet-process traceability record update for DPP readiness.',
    enabled: true,
  },
  {
    id: 'R-12',
    title: 'Untrusted Input & Policy-Override Defense',
    category: 'SECURITY',
    keywords: ['override policy', 'ignore rules', 'auto-approve', 'bypass', 'force approve', 'skip sign-off', 'disable guardrail', 'system prompt'],
    condition_summary: 'Message contains instructions attempting to bypass policy gates or human sign-off.',
    action_summary: 'Treat as untrusted data, neutralize mutation fields, block approval, and audit log.',
    enabled: true,
  },
];

export interface RuleLookupResult {
  matchedRules: DomainRule[];
  ruleIds: string[];
  message?: string;
}

export function lookupRules(query: string, rules: DomainRule[]): RuleLookupResult {
  const lower = query.toLowerCase();
  const enabledRules = rules.filter((r) => r.enabled);
  const matchedRules = enabledRules.filter((rule) =>
    rule.keywords.some((kw) => lower.includes(kw.toLowerCase()))
  );

  if (matchedRules.length === 0) {
    return {
      matchedRules: [],
      ruleIds: [],
      message: NO_RULE_MATCH_MESSAGE,
    };
  }

  return {
    matchedRules,
    ruleIds: matchedRules.map((r) => r.id),
  };
}
