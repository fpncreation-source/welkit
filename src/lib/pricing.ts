/** Plano anual por propriedade. Hoje há uma faixa só (R$ 39/ano cada), mas a estrutura aceita faixas. */
export interface PriceTier {
  from_qty: number;
  price_cents_year: number;
}

/** Espelho de welkit_price_tiers — usado se o banco não responder. */
export const DEFAULT_TIERS: PriceTier[] = [{ from_qty: 1, price_cents_year: 3900 }];

export interface Addon {
  key: string;
  name: string;
  description: string | null;
  price_cents: number;
}
/** Espelho de welkit_addons. */
export const DEFAULT_ADDONS: Addon[] = [
  { key: "setup", name: "Suporte para criar o primeiro guia", description: "Ajudamos a montar e revisar seu primeiro guia", price_cents: 6000 },
];

export const MAX_PROPERTIES = 1000;

export function sortTiers(tiers: PriceTier[]) {
  const t = (tiers?.length ? tiers : DEFAULT_TIERS).slice().sort((a, b) => a.from_qty - b.from_qty);
  return t;
}

export function unitPrice(tiers: PriceTier[], qty: number) {
  const t = sortTiers(tiers);
  let p = t[0].price_cents_year;
  for (const tier of t) if (qty >= tier.from_qty) p = tier.price_cents_year;
  return p;
}

export interface Quote {
  qty: number;
  unit: number;
  total: number;
  monthly: number;
  /** Quando subir até a próxima faixa sai mais barato que a quantidade pedida. */
  better: { qty: number; total: number } | null;
}

export function quote(tiers: PriceTier[], rawQty: number): Quote {
  const qty = Math.min(MAX_PROPERTIES, Math.max(1, Math.floor(rawQty || 1)));
  const unit = unitPrice(tiers, qty);
  const total = unit * qty;
  let better: Quote["better"] = null;
  for (const tier of sortTiers(tiers)) {
    if (tier.from_qty > qty) {
      const alt = tier.from_qty * tier.price_cents_year;
      if (alt <= total && (!better || alt < better.total)) better = { qty: tier.from_qty, total: alt };
    }
  }
  return { qty, unit, total, monthly: Math.round(total / 12), better };
}

export function tierLabel(tiers: PriceTier[], i: number) {
  const t = sortTiers(tiers);
  const from = t[i].from_qty;
  const next = t[i + 1]?.from_qty;
  if (!next) return `${from} ou mais`;
  if (next - 1 === from) return `${from}`;
  return `${from} a ${next - 1}`;
}
