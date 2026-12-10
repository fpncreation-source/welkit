import type { Company, Contact, Guide } from "./types";

export function resolveContact(company: Company, guide: Guide): Contact {
  const out: Contact = { ...(company.contact || {}) };
  for (const [k, v] of Object.entries(guide.contact || {})) {
    if (typeof v === "string" && v.trim()) out[k as keyof Contact] = v;
  }
  return out;
}
