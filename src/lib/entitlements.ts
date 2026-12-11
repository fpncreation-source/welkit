import type { Company } from "./types";

export const TRIAL_GUIDE_LIMIT = 3;
const PAID = ["active", "trialing", "past_due"];

function todayFortaleza() {
  return new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
}
export function hasPaidPlan(c: Company) {
  if (!c.plan_key || !c.subscription_status || !PAID.includes(c.subscription_status)) return false;
  return !c.paid_until || c.paid_until >= todayFortaleza();
}
/** Plano vencido (passou de paid_until). */
export function planExpired(c: Company) {
  return !!c.plan_key && !!c.paid_until && c.paid_until < todayFortaleza();
}
export function inTrial(c: Company) {
  return new Date(c.trial_ends_at).getTime() > Date.now();
}
export function isActive(c: Company) {
  return inTrial(c) || hasPaidPlan(c);
}
export function onlineEnabled(c: Company) {
  // plano anual inclui link online + PDF
  return inTrial(c) || hasPaidPlan(c);
}
export function guideLimit(c: Company, planMax?: number) {
  if (hasPaidPlan(c)) return c.properties ?? planMax ?? 0;
  if (inTrial(c)) return TRIAL_GUIDE_LIMIT;
  return 0;
}
export function trialRemaining(c: Company) {
  const ms = new Date(c.trial_ends_at).getTime() - Date.now();
  if (ms <= 0) return null;
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}min`;
}
