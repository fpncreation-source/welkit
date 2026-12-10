import type { Company } from "./types";

export const TRIAL_GUIDE_LIMIT = 3;
const PAID = ["active", "trialing", "past_due"];

export function hasPaidPlan(c: Company) {
  return !!c.plan_key && !!c.subscription_status && PAID.includes(c.subscription_status);
}
export function inTrial(c: Company) {
  return new Date(c.trial_ends_at).getTime() > Date.now();
}
export function isActive(c: Company) {
  return inTrial(c) || hasPaidPlan(c);
}
export function onlineEnabled(c: Company) {
  return inTrial(c) || (hasPaidPlan(c) && c.modality === "online");
}
export function guideLimit(c: Company, planMax?: number) {
  if (hasPaidPlan(c)) return planMax ?? 0;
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
