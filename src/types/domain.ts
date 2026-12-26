export type OrderStatus =
  | 'INQUIRY_DRAFT'
  | 'COSTED'
  | 'PENDING_MERCHANDISER_APPROVAL'
  | 'APPROVED_FOR_PO'
  | 'IN_PRODUCTION'
  | 'EX_FACTORY_READY'
  | 'SHIPPED'
  | 'COUNTER_OFFER_SENT';

export type RuleCategory =
  | 'COSTING'
  | 'QUALITY'
  | 'TIMELINE'
  | 'COMPLIANCE'
  | 'SECURITY'
  | 'WORKFLOW';

export interface StyleOrder {
  id: string;
  po_number: string;
  buyer_code: string;
  style_name: string;
  order_qty: number;
  body_len_cm: number;
  sleeve_len_cm: number;
  half_chest_cm: number;
  gsm: number;
  wastage_pct: number;
  fabric_price_cents_kg: number;
  trims_cents: number;
  wash_print_cents: number;
  smv: number;
  cpm_cents: number;
  efficiency_pct: number;
  commercial_lc_cents: number;
  target_fob_cents: number;
  unit_weight_g: number;
  vessel_cutoff_date: string;
  pp_sample_approved: boolean;
  aql_passed: boolean;
  status: OrderStatus;
  updated_at: string;
  baseline_kg_per_doz?: number;
  notes?: string;
  organic_certified?: boolean;
}

export interface ExtractedRevision {
  po_ref: string | null;
  gsm_new: number | null;
  fabric_price_cents_kg: number | null;
  trim_delta_cents: number | null;
  etd_shift_days: number | null;
  target_fob_cents: number | null;
  efficiency_pct_new?: number | null;
  wastage_pct_new?: number | null;
  evidence_quotes: string[];
  unknown_fields: string[];
  rule_ids: string[];
  confidence_note: string;
  warnings: string[];
}

export interface RevisionThread {
  id: string;
  po_id: string | null;
  channel: 'WhatsApp' | 'Email' | 'WeChat';
  label: string;
  raw_message: string;
  revision_fingerprint: string;
  extracted_json: ExtractedRevision | null;
  unknown_fields: string[];
  matched_rule_ids: string[];
  decision_status: 'PENDING' | 'VALIDATED' | 'BLOCKED_DUPLICATE' | 'BLOCKED_BOUNDS' | 'NEUTRALIZED_OVERRIDE' | 'NEEDS_REVIEW';
  reviewer_note: string;
  created_at: string;
}

export interface TAMilestone {
  id: string;
  po_id: string;
  milestone_code: string;
  owner_role: string;
  lead_days: number;
  planned_date: string;
  completed: boolean;
  critical_path: boolean;
}

export interface DomainRule {
  id: string;
  title: string;
  category: RuleCategory;
  keywords: string[];
  condition_summary: string;
  action_summary: string;
  enabled: boolean;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor_role: string;
  action: string;
  po_id: string | null;
  rule_ids: string[];
  input_summary: string;
  decision: string;
  outcome: 'ALLOWED' | 'BLOCKED' | 'FLAGGED' | 'LOGGED' | 'UPDATED';
}

export interface PolicyConfig {
  minCmMarginFloorPct: number;
  defaultWastagePct: number;
  netAirPenaltyCentsPerKg: number;
  udVarianceThresholdPct: number;
}

export interface ConsumptionResult {
  kgPerDozen: number;
  kgPerPiece: number;
  kgPerDozenDisplay: string;
  kgPerPieceDisplay: string;
}

export interface CostingBreakdown {
  consumption: ConsumptionResult;
  fabric_cents: number;
  trims_cents: number;
  wash_print_cents: number;
  cm_cents: number;
  commercial_lc_cents: number;
  total_fob_cents: number;
  target_fob_cents: number;
  net_margin_cents: number;
  margin_pct: number;
  order_margin_total_cents: number;
  cm_floor_breached: boolean;
  ud_variance_pct: number | null;
  ud_variance_alert: boolean;
}

export interface TASlackResult {
  referenceDate: string;
  daysToCutoff: number;
  remainingCriticalLeadDays: number;
  slackDays: number;
  cutoffBreachRisk: boolean;
  totalWeightKg: number;
  airPenaltyCents: number;
  flagLabel: 'ON_TRACK' | 'TIGHT_BUFFER' | 'CUTOFF_BREACH_RISK';
}

export interface GuardResult {
  valid: boolean;
  ruleIds: string[];
  errors: string[];
}

export interface HarnessParseResult {
  modeBadge: string;
  status: 'VALIDATED' | 'BLOCKED_BOUNDS' | 'BLOCKED_DUPLICATE' | 'NEUTRALIZED_OVERRIDE' | 'NO_RULE_MATCH';
  revisionFingerprint: string;
  extracted: ExtractedRevision;
  noRuleMatchMessage?: string;
  projectedCosting?: CostingBreakdown;
  counterOfferDraft?: string;
  ruleIds: string[];
}

export interface EvalCaseResult {
  id: string;
  name: string;
  expected: string;
  actual: string;
  ruleIds: string[];
  passed: boolean;
  durationMs: number;
}

export interface FeatureClaim {
  id: string;
  title: string;
  where: string;
  to: string;
  doText: string;
  seeText: string;
  status: 'Built' | 'Not built';
}
