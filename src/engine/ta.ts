import type { PolicyConfig, StyleOrder, TAMilestone, TASlackResult } from '../types/domain';

/**
 * Deterministic anchor date for synthetic T&A calculations so cutoff slack
 * remains reproducible across dates and time zones.
 */
export const DEMO_ANCHOR_DATE = '2026-12-26';

const MS_PER_DAY = 86_400_000;

export function parseUtcDate(isoDate: string): number {
  const parts = isoDate.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return Date.parse(`${DEMO_ANCHOR_DATE}T00:00:00Z`);
  }
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function calculateTASlack(
  order: StyleOrder,
  milestones: TAMilestone[],
  policy: PolicyConfig,
  referenceDate: string = DEMO_ANCHOR_DATE,
  ruleEnabled = true
): TASlackResult {
  const daysToCutoff = Math.round(
    (parseUtcDate(order.vessel_cutoff_date) - parseUtcDate(referenceDate)) / MS_PER_DAY
  );

  const remainingCriticalLeadDays = milestones
    .filter((m) => m.po_id === order.id && m.critical_path && !m.completed)
    .reduce((sum, m) => sum + m.lead_days, 0);

  const slackDays = daysToCutoff - remainingCriticalLeadDays;
  const cutoffBreachRisk = ruleEnabled && slackDays < 0;
  const totalWeightKg = Number(((order.order_qty * order.unit_weight_g) / 1000).toFixed(2));
  const airPenaltyCents = cutoffBreachRisk
    ? Math.round(totalWeightKg * policy.netAirPenaltyCentsPerKg)
    : 0;

  let flagLabel: TASlackResult['flagLabel'] = 'ON_TRACK';
  if (slackDays < 0) {
    flagLabel = 'CUTOFF_BREACH_RISK';
  } else if (slackDays <= 3) {
    flagLabel = 'TIGHT_BUFFER';
  }

  return {
    referenceDate,
    daysToCutoff,
    remainingCriticalLeadDays,
    slackDays,
    cutoffBreachRisk,
    totalWeightKg,
    airPenaltyCents,
    flagLabel,
  };
}
