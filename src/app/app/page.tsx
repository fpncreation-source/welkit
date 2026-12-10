import Link from "next/link";
import { Copy, ExternalLink, FileDown, Pencil, Plus } from "lucide-react";
import { requireCompany, getPlans } from "@/lib/data";
import { guideLimit, isActive, onlineEnabled } from "@/lib/entitlements";
import { createGuide, duplicateGuide } from "./actions";
import type { Guide } from "@/lib/types";

export const metadata = { title: "Guias" };

const ERRORS: Record<string, string> = {
  limite: "Você atingiu o limite de guias do seu plano. Faça upgrade para criar mais.",
  inativo: "Seu teste terminou. Escolha um plano para continuar criando guias.",
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const { supabase, company } = await requireCompany();
  const [{ data: guides }, plans] = await Promise.all([
    supabase.from("welkit_guides").select("*").eq("company_id", company.id).order("created_at"),
    getPlans(supabase),
  ]);
  const list = (guides ?? []) as Guide[];
  const limit = guideLimit(company, plans.find((p) => p.key === company.plan_key)?.max_guides);
  const active = isActive(company);
  const canCreate = active && list.length < limit;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink/55">{company.name}</p>
          <h1 className="font-display text-3xl font-semibold">Seus guias</h1>
          <p className="mt-1 text-sm text-ink/60">
            {list.length} de {limit} {limit === 1 ? "guia" : "guias"} usados
            {!onlineEnabled(company) && active && " · plano PDF (link online desativado)"}
          </p>
        </div>
        <form action={createGuide} className="flex gap-2">
          <input name="name" className="input w-56" placeholder="Nome da unidade (ex.: Casa Maré)" disabled={!canCreate} />
          <button className="btn-primary" disabled={!canCreate}><Plus className="size-4" /> Novo guia</button>
        </form>
      </div>

      {erro && ERRORS[erro] && (
        <div className="mt-5 rounded-xl bg-coral/10 px-4 py-3 text-sm text-coral">
          {ERRORS[erro]} <Link href="/app/planos" className="font-semibold underline">Ver planos</Link>
        </div>
      )}

      {list.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <h2 className="font-display text-xl font-semibold">Crie seu primeiro guia</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
            Cada casa, apartamento ou hotel tem seu próprio guia. Ele já vem com as seções mais comuns — é só preencher.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((g) => (
            <div key={g.id} className="card overflow-hidden">
              <div
                className="h-32 bg-brand bg-cover bg-center"
                style={g.cover_url ? { backgroundImage: `url(${g.cover_url})` } : { background: company.primary_color }}
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-semibold">{g.name}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${g.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-ink/5 text-ink/60"}`}>
                    {g.status === "published" ? "Publicado" : "Rascunho"}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-ink/50">{g.address || "Sem endereço"}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/app/guias/${g.id}`} className="btn-primary px-3 py-1.5 text-xs"><Pencil className="size-3.5" /> Editar</Link>
                  <a href={`/api/guides/${g.id}/pdf?lang=${g.default_locale}`} className="btn-ghost px-3 py-1.5 text-xs"><FileDown className="size-3.5" /> PDF</a>
                  {onlineEnabled(company) && g.status === "published" && (
                    <a href={`/g/${g.slug}`} target="_blank" className="btn-ghost px-3 py-1.5 text-xs"><ExternalLink className="size-3.5" /> Online</a>
                  )}
                  <form action={duplicateGuide}>
                    <input type="hidden" name="id" value={g.id} />
                    <button className="btn-ghost px-3 py-1.5 text-xs" disabled={!canCreate} title="Duplicar para outra unidade">
                      <Copy className="size-3.5" /> Duplicar
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
