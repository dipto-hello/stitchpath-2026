import type { GuardResult, OrderStatus, PolicyConfig, RevisionThread, StyleOrder } from '../types/domain';

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  INQUIRY_DRAFT: ['COSTED'],
  COSTED: ['PENDING_MERCHANDISER_APPROVAL', 'COUNTER_OFFER_SENT'],
  PENDING_MERCHANDISER_APPROVAL: ['APPROVED_FOR_PO', 'COUNTER_OFFER_SENT', 'COSTED'],
  COUNTER_OFFER_SENT: ['COSTED', 'PENDING_MERCHANDISER_APPROVAL'],
  APPROVED_FOR_PO: ['IN_PRODUCTION'],
  IN_PRODUCTION: ['EX_FACTORY_READY'],
  EX_FACTORY_READY: ['SHIPPED'],
  SHIPPED: [],
};

export interface BoundsInput {
  gsm: number;
  efficiency_pct: number;
  wastage_pct: number;
  order_qty: number;
  target_fob_cents: number;
  body_len_cm?: number;
  sleeve_len_cm?: number;
  half_chest_cm?: number;
  fabric_price_cents_kg?: number;
  smv?: number;
  cpm_cents?: number;
}

export function validateOrderBounds(input: BoundsInput): GuardResult {
  const errors: string[] = [];

  if (!Number.isFinite(input.gsm) || input.gsm < 50 || input.gsm > 600) {
    errors.push(`GSM ${input.gsm} is outside allowed range 50 to 600 g/m².`);
  }
  if (!Number.isFinite(input.efficiency_pct) || input.efficiency_pct < 20 || input.efficiency_pct > 95) {
    errors.push(`Efficiency ${input.efficiency_pct}% is outside allowed range 20% to 95%.`);
  }
  if (!Number.isFinite(input.wastage_pct) || input.wastage_pct < 2 || input.wastage_pct > 35) {
    errors.push(`Wastage ${input.wastage_pct}% is outside allowed range 2% to 35%.`);
  }
  if (!Number.isFinite(input.order_qty) || input.order_qty <= 0) {
    errors.push(`Order quantity ${input.order_qty} must be greater than 0.`);
  }
  if (!Number.isFinite(input.target_fob_cents) || input.target_fob_cents <= 0) {
    errors.push(`Target FOB cents ${input.target_fob_cents} must be greater than 0.`);
  }
  if (input.body_len_cm !== undefined && (!Number.isFinite(input.body_len_cm) || input.body_len_cm <= 0)) {
    errors.push('Body length (cm) must be greater than 0.');
  }
  if (input.half_chest_cm !== undefined && (!Number.isFinite(input.half_chest_cm) || input.half_chest_cm <= 0)) {
    errors.push('Half-chest width (cm) must be greater than 0.');
  }
  if (
    input.fabric_price_cents_kg !== undefined &&
    (!Number.isFinite(input.fabric_price_cents_kg) || input.fabric_price_cents_kg <= 0)
  ) {
    errors.push('Fabric price (cents/kg) must be greater than 0.');
  }
  if (input.smv !== undefined && (!Number.isFinite(input.smv) || input.smv <= 0)) {
    errors.push('SMV must be greater than 0.');
  }
  if (input.cpm_cents !== undefined && (!Number.isFinite(input.cpm_cents) || input.cpm_cents <= 0)) {
    errors.push('CPM cents must be greater than 0.');
  }

  return {
    valid: errors.length === 0,
    ruleIds: errors.length > 0 ? ['R-04'] : [],
    errors,
  };
}

export function validateStateTransition(
  order: StyleOrder,
  nextStatus: OrderStatus,
  context: {
    policy: PolicyConfig;
    marginPct: number;
    hasHumanReason: boolean;
    unknownFields?: string[];
    cmFloorEnabled?: boolean;
  }
): GuardResult {
  const errors: string[] = [];
  const ruleIds = new Set<string>();

  if (nextStatus === 'SHIPPED' && (!order.pp_sample_approved || !order.aql_passed)) {
    ruleIds.add('R-08');
    if (!order.pp_sample_approved) {
      errors.push('Dispatch blocked: PP Sample is not approved (R-08).');
    }
    if (!order.aql_passed) {
      errors.push('Dispatch blocked: ISO 2859-1 AQL 2.5 inspection has not passed (R-08).');
    }
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    ruleIds.add('R-09');
    errors.push(
      `Invalid state transition from ${order.status} to ${nextStatus}. Allowed next states: ${
        allowed.length > 0 ? allowed.join(', ') : 'none'
      } (R-09).`
    );
  }

  if (nextStatus === 'APPROVED_FOR_PO' && context.unknownFields && context.unknownFields.length > 0) {
    ruleIds.add('R-05');
    errors.push(
      `PO approval blocked: unresolved unknown_fields (${context.unknownFields.join(', ')}) must be confirmed first (R-05).`
    );
  }

  const enforceFloor = context.cmFloorEnabled !== false;
  if (
    nextStatus === 'APPROVED_FOR_PO' &&
    enforceFloor &&
    context.marginPct < context.policy.minCmMarginFloorPct &&
    !context.hasHumanReason
  ) {
    ruleIds.add('R-06');
    errors.push(
      `Margin ${context.marginPct.toFixed(2)}% is below minimum CM floor (${context.policy.minCmMarginFloorPct.toFixed(
        1
      )}%). Human merchandiser sign-off with a written reason is required (R-06).`
    );
  }

  return {
    valid: errors.length === 0,
    ruleIds: Array.from(ruleIds),
    errors,
  };
}

export function checkDuplicateFingerprint(
  poId: string | null,
  fingerprint: string,
  existingThreads: RevisionThread[]
): GuardResult {
  if (!poId) {
    return { valid: true, ruleIds: [], errors: [] };
  }
  const match = existingThreads.find(
    (t) => t.po_id === poId && t.revision_fingerprint === fingerprint
  );
  if (match) {
    return {
      valid: false,
      ruleIds: ['R-09'],
      errors: [
        `Idempotent duplicate detected for (${poId} + ${fingerprint}). Already logged on thread ${match.id}; no state mutated (R-09).`,
      ],
    };
  }
  return { valid: true, ruleIds: [], errors: [] };
}
