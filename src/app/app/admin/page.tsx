import { notFound } from "next/navigation";
import { requireCompany, getPlans } from "@/lib/data";
import { adminExtendTrial, adminSetPlan } from "../actions";

export const metadata = { title: "Administração" };

interface Row {
  id: string;
  name: string;
  created_at: string;
  trial_ends_at: string;
  plan_key: string | null;
  modality: "pdf" | "online" | null;
  subscription_status: string | null;
  guides: number;
  published: number;
  owner_email: string | null;
  contact: { phone?: string; whatsapp?: string };
}

const dt = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza" });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const sp = await searchParams;
  const { supabase } = await requireCompany();
  const { data, error } = await supabase.rpc("welkit_admin_companies");
  if (error) notFound(); // só administradores da plataforma (app_admins)
  const rows = (data ?? []) as Row[];
  const plans = await getPlans(supabase);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Administração</h1>
      <p className="mt-1 text-sm text-ink/60">{rows.length} empresas cadastradas. Ative planos e estenda testes manualmente.</p>
      {sp.ok && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Salvo.</p>}
      {sp.erro && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{sp.erro}</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand/60 text-left text-xs tracking-wide text-ink/60 uppercase">
            <tr>
              <th className="px-4 py-3">Empresa</th>
              <th className="px-4 py-3">Guias</th>
              <th className="px-4 py-3">Teste até</th>
              <th className="px-4 py-3">Plano</th>
              <th className="px-4 py-3">Estender teste</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {rows.map((r) => {
              const trialOn = new Date(r.trial_ends_at) > new Date();
              const current = r.plan_key && r.subscription_status === "active" ? `${r.plan_key}:${r.modality}` : "";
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
                    <form action={adminSetPlan} className="flex gap-2">
                      <input type="hidden" name="company" value={r.id} />
                      <select name="choice" defaultValue={current} className="input w-52 py-1.5">
                        <option value="">Sem plano</option>
                        {plans.map((p) => (
                          <optgroup key={p.key} label={`${p.name} (${p.max_guides})`}>
                            <option value={`${p.key}:pdf`}>{p.name} · PDF</option>
                            <option value={`${p.key}:online`}>{p.name} · Online</option>
                          </optgroup>
                        ))}
                      </select>
                      <button className="btn-primary px-3 py-1.5 text-xs">Salvar</button>
                    </form>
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
