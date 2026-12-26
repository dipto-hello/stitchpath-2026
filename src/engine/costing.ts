import type { ConsumptionResult, CostingBreakdown, PolicyConfig, StyleOrder } from '../types/domain';

export function formatCents(cents: number, signed = false): string {
  const isNegative = cents < 0;
  const absDollars = Math.abs(cents) / 100;
  const formatted = absDollars.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (isNegative) return `-US$${formatted}`;
  if (signed && cents > 0) return `+US$${formatted}`;
  return `US$${formatted}`;
}

export function formatCentsShort(cents: number, signed = false): string {
  const sign = cents < 0 ? '-' : signed && cents > 0 ? '+' : '';
  return `${sign}${Math.abs(cents)}¢`;
}

export function calculateKnitConsumption(input: {
  body_len_cm: number;
  sleeve_len_cm: number;
  half_chest_cm: number;
  gsm: number;
  wastage_pct: number;
}): ConsumptionResult {
  const rawKgPerDozen =
    ((input.body_len_cm + input.sleeve_len_cm + 6) *
      (input.half_chest_cm + 4) *
      2 *
      input.gsm *
      12) /
    10_000_000;
  const kgPerDozen = rawKgPerDozen * (1 + input.wastage_pct / 100);
  const kgPerPiece = kgPerDozen / 12;

  return {
    kgPerDozen,
    kgPerPiece,
    kgPerDozenDisplay: kgPerDozen.toFixed(4),
    kgPerPieceDisplay: kgPerPiece.toFixed(4),
  };
}

export function calculateOrderCosting(
  order: StyleOrder,
  policy: PolicyConfig,
  cmFloorEnabled = true,
  udRuleEnabled = true
): CostingBreakdown {
  const consumption = calculateKnitConsumption({
    body_len_cm: order.body_len_cm,
    sleeve_len_cm: order.sleeve_len_cm,
    half_chest_cm: order.half_chest_cm,
    gsm: order.gsm,
    wastage_pct: order.wastage_pct,
  });

  const fabric_cents = Math.round(consumption.kgPerPiece * order.fabric_price_cents_kg);
  const cm_cents = Math.round((order.smv * order.cpm_cents) / (order.efficiency_pct / 100));
  const total_fob_cents =
    fabric_cents +
    order.trims_cents +
    order.wash_print_cents +
    cm_cents +
    order.commercial_lc_cents;
  const net_margin_cents = order.target_fob_cents - total_fob_cents;
  const margin_pct =
    order.target_fob_cents > 0
      ? Number(((net_margin_cents / order.target_fob_cents) * 100).toFixed(2))
      : 0;
  const order_margin_total_cents = net_margin_cents * order.order_qty;
  const cm_floor_breached = cmFloorEnabled && margin_pct < policy.minCmMarginFloorPct;

  let ud_variance_pct: number | null = null;
  let ud_variance_alert = false;
  if (typeof order.baseline_kg_per_doz === 'number' && order.baseline_kg_per_doz > 0) {
    ud_variance_pct = Number(
      (((consumption.kgPerDozen - order.baseline_kg_per_doz) / order.baseline_kg_per_doz) * 100).toFixed(2)
    );
    ud_variance_alert = udRuleEnabled && Math.abs(ud_variance_pct) > policy.udVarianceThresholdPct;
  }

  return {
    consumption,
    fabric_cents,
    trims_cents: order.trims_cents,
    wash_print_cents: order.wash_print_cents,
    cm_cents,
    commercial_lc_cents: order.commercial_lc_cents,
    total_fob_cents,
    target_fob_cents: order.target_fob_cents,
    net_margin_cents,
    margin_pct,
    order_margin_total_cents,
    cm_floor_breached,
    ud_variance_pct,
    ud_variance_alert,
  };
}

export function getRecommendedCounterFobCents(totalFobCents: number, minMarginFloorPct: number): number {
  const denom = 1 - Math.min(Math.max(minMarginFloorPct, 0), 50) / 100;
  return Math.ceil(totalFobCents / denom);
}
