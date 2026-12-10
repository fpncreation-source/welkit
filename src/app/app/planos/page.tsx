import { Check } from "lucide-react";
import { requireCompany, getPlans } from "@/lib/data";
import { hasPaidPlan, inTrial, trialRemaining } from "@/lib/entitlements";
import { brl } from "@/lib/format";
import { syncPreapproval } from "@/lib/billing";
import { startCheckout, cancelSubscription } from "../actions";

export const metadata = { title: "Plano" };

const STATUS: Record<string, string> = { active: "ativa", pending: "aguardando pagamento", past_due: "pausada", canceled: "cancelada" };
const ERROS: Record<string, string> = {
  email: "Informe o e-mail da conta Mercado Pago que vai pagar a assinatura.",
  plano: "Plano inválido.",
  mp: "Não foi possível falar com o Mercado Pago agora.",
};

type SP = { ok?: string; erro?: string; msg?: string; cancelado?: string; preapproval_id?: string };

export default async function PlansPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  let { supabase, company, user } = await requireCompany();

  // Volta do checkout: o Mercado Pago acrescenta ?preapproval_id=… — sincroniza na hora, sem esperar o webhook.
  if (sp.preapproval_id) {
    try {
      await syncPreapproval(sp.preapproval_id);
      ({ supabase, company, user } = await requireCompany());
    } catch (e) {
      console.error("[mp] sync retorno", e instanceof Error ? e.message : e);
    }
  }

  const plans = await getPlans(supabase);
  const paid = hasPaidPlan(company);
  const current = plans.find((p) => p.key === company.plan_key);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Plano</h1>
      <p className="mt-1 text-sm text-ink/60">
        {paid && current ? (
          <>
            Plano atual: <strong>{current.name} · {company.modality === "online" ? "Online + PDF" : "PDF"}</strong> — assinatura{" "}
            {STATUS[company.subscription_status ?? ""] ?? company.subscription_status}
          </>
        ) : inTrial(company) ? (
          <>Você está no teste grátis — restam <strong>{trialRemaining(company)}</strong>.</>
        ) : (
          "Seu teste terminou. Escolha um plano para continuar."
        )}
      </p>
      {sp.ok && !paid && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Recebemos sua assinatura. Assim que o Mercado Pago confirmar o pagamento, o plano é ativado automaticamente.
        </p>
      )}
      {sp.ok && paid && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Plano ativo. Obrigado!</p>}
      {sp.cancelado && <p className="mt-4 rounded-xl bg-ink/5 px-4 py-3 text-sm">Assinatura cancelada.</p>}
      {sp.erro && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {ERROS[sp.erro] ?? "Algo deu errado."} {sp.msg && <span className="opacity-70">({sp.msg})</span>}
        </p>
      )}

      <form action={startCheckout}>
        <div className="mt-6 max-w-md">
          <label className="label" htmlFor="payer_email">E-mail da sua conta Mercado Pago</label>
          <input
            id="payer_email"
            name="payer_email"
            type="email"
            required
            className="input"
            defaultValue={company.mp_payer_email || user.email || ""}
          />
          <p className="mt-1 text-xs text-ink/50">O Mercado Pago exige que seja o mesmo e-mail da conta usada para pagar.</p>
        </div>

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
                    return (
                      <div key={m} className="rounded-xl bg-sand p-3">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-semibold">{m === "pdf" ? "PDF" : "Online + PDF"}</span>
                          <span className="text-sm">
                            <strong>{brl(m === "pdf" ? p.price_pdf_cents : p.price_online_cents)}</strong>/mês
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink/55">{m === "pdf" ? "Exportação em PDF nos 5 idiomas" : "Link online, QR Code e PDF"}</p>
                        <button
                          name="choice"
                          value={`${p.key}:${m}`}
                          className={`mt-3 w-full ${active ? "btn-ghost" : "btn-primary"} py-2 text-xs`}
                          disabled={active}
                        >
                          {active ? <><Check className="size-3.5" /> Plano atual</> : paid ? "Trocar para este" : "Assinar com Mercado Pago"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </form>

      {paid && company.mp_preapproval_id && (
        <form action={cancelSubscription} className="mt-8">
          <button className="btn-ghost">Cancelar assinatura</button>
          <p className="mt-2 text-xs text-ink/50">
            Ao trocar de plano, a assinatura anterior é cancelada automaticamente quando a nova for aprovada.
          </p>
        </form>
      )}
    </div>
  );
}
