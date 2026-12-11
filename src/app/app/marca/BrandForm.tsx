"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ImageField } from "@/components/ImageField";
import { HoursFields } from "@/components/HoursFields";
import { PRESET_PALETTES } from "@/lib/theme";
import type { Company, Contact } from "@/lib/types";

export function BrandForm({ company, canEdit }: { company: Company; canEdit: boolean }) {
  const router = useRouter();
  const [c, setC] = useState(company);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  const set = (patch: Partial<Company>) => { setC((x) => ({ ...x, ...patch })); setState("idle"); };
  const setContact = (k: keyof Contact, v: string) => set({ contact: { ...c.contact, [k]: v } });

  async function save() {
    setState("saving");
    setError(null);
    const { error } = await createClient()
      .from("welkit_companies")
      .update({
        name: c.name, logo_url: c.logo_url, primary_color: c.primary_color, secondary_color: c.secondary_color,
        accent_color: c.accent_color, contact: c.contact,
      })
      .eq("id", c.id);
    if (error) { setError(error.message); setState("idle"); return; }
    setState("saved");
    router.refresh();
  }

  return (
    <fieldset disabled={!canEdit} className="mt-6 space-y-6">
      <div className="card grid gap-5 p-5 sm:grid-cols-[180px_1fr]">
        <ImageField companyId={c.id} label="Logotipo" value={c.logo_url} onChange={(url) => set({ logo_url: url })} aspect="aspect-square" maxSize={800} />
        <div className="space-y-3">
          <div>
            <label className="label">Nome da empresa</label>
            <input className="input" value={c.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <p className="text-xs text-ink/55">Dica: PNG com fundo transparente fica melhor sobre a foto de capa.</p>
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <h3 className="font-semibold">Paleta de cores</h3>
        <div className="flex flex-wrap gap-2">
          {PRESET_PALETTES.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => set({ primary_color: p.primary, secondary_color: p.secondary, accent_color: p.accent })}
              className="flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1 pr-3 pl-1 text-xs font-semibold"
            >
              <span className="flex">{[p.primary, p.secondary, p.accent].map((x) => <span key={x} className="-mr-1 size-5 rounded-full ring-2 ring-white" style={{ background: x }} />)}</span>
              <span className="ml-1">{p.name}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {([["primary_color", "Principal"], ["secondary_color", "Fundo"], ["accent_color", "Destaque"]] as const).map(([k, label]) => (
            <div key={k}>
              <span className="label">{label}</span>
              <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-white p-1.5">
                <input type="color" value={c[k]} onChange={(e) => set({ [k]: e.target.value })} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent" />
                <input value={c[k]} onChange={(e) => set({ [k]: e.target.value })} className="w-full bg-transparent font-mono text-sm outline-none" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex h-16 overflow-hidden rounded-xl">
          <div className="flex flex-1 items-center px-4 text-sm font-semibold text-white" style={{ background: c.primary_color }}>Capa</div>
          <div className="flex flex-1 items-center px-4 text-sm" style={{ background: c.secondary_color }}>Fundo</div>
          <div className="flex w-28 items-center justify-center text-sm font-semibold text-white" style={{ background: c.accent_color }}>Botão</div>
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <h3 className="font-semibold">Contato padrão</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["name", "Responsável"], ["whatsapp", "WhatsApp"], ["phone", "Telefone"],
            ["email", "E-mail"], ["website", "Site"], ["instagram", "Instagram"],
          ] as [keyof Contact, string][]).map(([k, label]) => (
            <div key={k}>
              <label className="label">{label}</label>
              <input className="input" value={c.contact?.[k] ?? ""} onChange={(e) => setContact(k, e.target.value)} />
            </div>
          ))}
        </div>
        <div className="border-t border-ink/10 pt-4">
          <h4 className="mb-3 text-sm font-semibold">Horário de atendimento do WhatsApp (padrão)</h4>
          <HoursFields value={c.contact ?? {}} onChange={(p) => set({ contact: { ...c.contact, ...p } })} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" className="btn-primary" onClick={save} disabled={state === "saving"}>
          {state === "saving" ? <Loader2 className="size-4 animate-spin" /> : state === "saved" ? <Check className="size-4" /> : null}
          {state === "saved" ? "Salvo" : "Salvar"}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </fieldset>
  );
}
