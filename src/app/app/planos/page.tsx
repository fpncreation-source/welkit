import { requireCompany, getAddons, getPriceTiers } from "@/lib/data";
import { hasPaidPlan, inTrial, planExpired, trialRemaining } from "@/lib/entitlements";
import { PriceCalculator } from "@/components/PriceCalculator";

export const metadata = { title: "Plano" };

export default async function PlansPage() {
  const { supabase, company } = await requireCompany();
  const [tiers, addons, { count }] = await Promise.all([
    getPriceTiers(supabase),
    getAddons(supabase),
    supabase.from("welkit_guides").select("id", { count: "exact", head: true }).eq("company_id", company.id),
  ]);
  const paid = hasPaidPlan(company);
  const initialQty = Math.max(1, company.properties ?? 0, count ?? 0);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Plano</h1>
      <p className="mt-1 text-sm text-ink/60">
        {paid ? (
          <>Plano anual ativo para <strong>{company.properties} {company.properties === 1 ? "propriedade" : "propriedades"}</strong>.</>
        ) : planExpired(company) ? (
          "Seu plano anual venceu. Renove para manter os guias no ar."
        ) : inTrial(company) ? (
          <>Você está no teste grátis — restam <strong>{trialRemaining(company)}</strong>.</>
        ) : (
          "Seu teste terminou. Contrate o plano anual para continuar."
        )}
      </p>
      <div className="mt-8">
        <PriceCalculator
          tiers={tiers}
          addons={addons}
          companyName={company.name}
          initialQty={initialQty}
          current={paid && company.properties ? { qty: company.properties, until: company.paid_until } : null}
        />
      </div>
    </div>
  );
}
