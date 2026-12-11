import { notFound } from "next/navigation";
import { requireCompany, getPriceTiers } from "@/lib/data";
import { adminExtendTrial, adminSetAnnual } from "../actions";
import { quote } from "@/lib/pricing";
import { brl } from "@/lib/format";

export const metadata = { title: "Administração" };

interface Row {
  id: string;
  name: string;
  created_at: string;
  trial_ends_at: string;
  plan_key: string | null;
  modality: "pdf" | "online" | null;
  subscription_status: string | null;
  properties: number | null;
  paid_until: string | null;
  guides: number;
  published: number;
  owner_email: string | null;
  contact: { phone?: string; whatsapp?: string };
}

const dt = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza" });

function fortalezaDates() {
  const now = new Date(Date.now() - 3 * 3_600_000);
  const next = new Date(now);
  next.setUTCFullYear(now.getUTCFullYear() + 1);
  return { today: now.toISOString().slice(0, 10), nextYear: next.toISOString().slice(0, 10) };
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  const { supabase } = await requireCompany();
  const { data, error } = await supabase.rpc("welkit_admin_companies");
  if (error) notFound(); // só administradores da plataforma (app_admins)
  const rows = (data ?? []) as Row[];
  const tiers = await getPriceTiers(supabase);
  const { today, nextYear } = fortalezaDates();

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Administração</h1>
      <p className="mt-1 text-sm text-ink/60">{rows.length} empresas cadastradas. Ative o plano anual (quantidade de propriedades e validade) e estenda testes.</p>
      {sp.ok && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Salvo.</p>}
      {sp.erro && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{sp.erro}</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand/60 text-left text-xs tracking-wide text-ink/60 uppercase">
            <tr>
              <th className="px-4 py-3">Empresa</th>
              <th className="px-4 py-3">Guias</th>
              <th className="px-4 py-3">Teste até</th>
              <th className="px-4 py-3">Plano anual (propriedades · válido até)</th>
              <th className="px-4 py-3">Estender teste</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {rows.map((r) => {
              const trialOn = new Date(r.trial_ends_at) > new Date();
              return (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-ink/55">{r.owner_email}</p>
                    {(r.contact?.whatsapp || r.contact?.phone) && <p className="text-xs text-ink/55">{r.contact.whatsapp || r.contact.phone}</p>}
                    <p className="text-[11px] text-ink/40">desde {dt(r.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">{r.guides} <span className="text-xs text-ink/50">({r.published} publ.)</span></td>
                  <td className={`px-4 py-3 ${trialOn ? "" : "text-ink/40"}`}>{dt(r.trial_ends_at)}</td>
                  <td className="px-4 py-3">
                    <form action={adminSetAnnual} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="company" value={r.id} />
                      <input name="properties" type="number" min={0} max={1000} defaultValue={r.properties ?? ""} placeholder="0" className="input w-20 py-1.5" title="0 ou vazio remove o plano" />
                      <input name="paid_until" type="date" defaultValue={r.paid_until ?? nextYear} className="input w-40 py-1.5" />
                      <button className="btn-primary px-3 py-1.5 text-xs">Salvar</button>
                    </form>
                    {r.properties ? (
                      <p className={`mt-1 text-xs ${r.paid_until && r.paid_until < today ? "text-red-600" : "text-ink/55"}`}>
                        {r.paid_until && r.paid_until < today ? "Vencido · " : ""}tabela: {brl(quote(tiers, r.properties).total)}/ano
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-ink/40">Sem plano</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <form action={adminExtendTrial} className="flex gap-2">
                      <input type="hidden" name="company" value={r.id} />
                      <select name="days" defaultValue="7" className="input w-24 py-1.5">
                        {[1, 3, 7, 15, 30].map((d) => <option key={d} value={d}>+{d} d</option>)}
                      </select>
                      <button className="btn-ghost px-3 py-1.5 text-xs">Aplicar</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
