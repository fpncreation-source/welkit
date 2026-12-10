import { Check, MessageCircle } from "lucide-react";
import { requireCompany, getPlans } from "@/lib/data";
import { hasPaidPlan, inTrial, trialRemaining } from "@/lib/entitlements";
import { brl } from "@/lib/format";
import { planRequestLink } from "@/lib/contact-platform";

export const metadata = { title: "Plano" };

export default async function PlansPage() {
  const { supabase, company } = await requireCompany();
  const plans = await getPlans(supabase);
  const paid = hasPaidPlan(company);
  const current = plans.find((p) => p.key === company.plan_key);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Plano</h1>
      <p className="mt-1 text-sm text-ink/60">
        {paid && current ? (
          <>Plano atual: <strong>{current.name} · {company.modality === "online" ? "Online + PDF" : "PDF"}</strong></>
        ) : inTrial(company) ? (
          <>Você está no teste grátis — restam <strong>{trialRemaining(company)}</strong>.</>
        ) : (
          "Seu teste terminou. Escolha um plano para continuar."
        )}
      </p>
      <p className="mt-3 max-w-2xl rounded-xl bg-white px-4 py-3 text-sm text-ink/70 ring-1 ring-ink/10">
        Para contratar, fale com a nossa equipe pelo botão do plano escolhido. A ativação é feita na hora, sem perder nada do que você já criou.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const isCurrent = paid && p.key === company.plan_key;
          return (
            <div key={p.key} className={`card flex flex-col p-6 ${isCurrent ? "ring-2 ring-brand" : ""}`}>
              <p className="text-sm font-semibold text-brand">{p.name}</p>
              <p className="mt-1 text-sm text-ink/60">
                Até <strong className="text-ink">{p.max_guides}</strong> {p.max_guides === 1 ? "guia" : "guias"}
              </p>
              <div className="mt-5 space-y-3">
                {(["pdf", "online"] as const).map((m) => {
                  const active = isCurrent && company.modality === m;
                  const label = `${p.name} · ${m === "pdf" ? "PDF" : "Online + PDF"}`;
                  const link = planRequestLink(company.name, label);
                  return (
                    <div key={m} className="rounded-xl bg-sand p-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold">{m === "pdf" ? "PDF" : "Online + PDF"}</span>
                        <span className="text-sm"><strong>{brl(m === "pdf" ? p.price_pdf_cents : p.price_online_cents)}</strong>/mês</span>
                      </div>
                      <p className="mt-1 text-xs text-ink/55">{m === "pdf" ? "Exportação em PDF nos 5 idiomas" : "Link online, QR Code e PDF"}</p>
                      {active ? (
                        <span className="btn-ghost mt-3 w-full py-2 text-xs"><Check className="size-3.5" /> Plano atual</span>
                      ) : link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary mt-3 w-full py-2 text-xs">
                          <MessageCircle className="size-3.5" /> {paid ? "Trocar para este" : "Contratar"}
                        </a>
                      ) : (
                        <span className="mt-3 block text-center text-xs text-ink/50">Contato em breve</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
