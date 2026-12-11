"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, useTransition } from "react";
import {
  ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, Copy, Eye, EyeOff, FileDown, Languages, Loader2,
  Plus, RefreshCw, Trash2, Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ImageField } from "@/components/ImageField";
import { HoursFields } from "@/components/HoursFields";
import { SeaFields } from "@/components/SeaFields";
import { ICON_NAMES, SectionIcon } from "@/components/Icon";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { SECTION_BY_KIND, SECTION_DEFS, defaultSectionContent, type SectionKind } from "@/lib/sections";
import { PRESET_PALETTES } from "@/lib/theme";
import type { Company, Contact, Guide, Item, SectionWithItems } from "@/lib/types";
import { deleteGuide, translateGuide } from "../../actions";

type Tree = { guide: Guide; sections: SectionWithItems[] };
type Table = "guides" | "guide_sections" | "section_items";
type Tab = "content" | "look" | "place" | "publish";

export function GuideEditor({
  company, initial, canEdit, online, publicBase,
}: {
  company: Company;
  initial: Tree;
  canEdit: boolean;
  online: boolean;
  publicBase: string;
}) {
  const router = useRouter();
  const supabase = useRef(createClient()).current;
  const [guide, setGuide] = useState(initial.guide);
  const [sections, setSections] = useState(initial.sections);
  const [loc, setLoc] = useState<Locale>(initial.guide.default_locale);
  const [tab, setTab] = useState<Tab>("content");
  const [open, setOpen] = useState<string | null>(initial.sections[0]?.id ?? null);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState(0);

  // Recarrega o estado quando o servidor devolve dados novos (ex.: após traduzir)
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setGuide(initial.guide);
    setSections(initial.sections);
    setPreviewKey((k) => k + 1);
  }

  // ---------- gravação com debounce ----------
  const timers = useRef(new Map<string, { t: ReturnType<typeof setTimeout>; patch: Record<string, unknown> }>());
  const persist = useCallback(
    (table: Table, id: string, patch: Record<string, unknown>, delay = 600) => {
      if (!canEdit) return;
      const key = `${table}:${id}`;
      const prev = timers.current.get(key);
      if (prev) clearTimeout(prev.t);
      else setPending((n) => n + 1);
      const merged = { ...(prev?.patch ?? {}), ...patch };
      const t = setTimeout(async () => {
        timers.current.delete(key);
        const { error } = await supabase.from(table).update(merged).eq("id", id);
        setPending((n) => n - 1);
        if (error) setError(error.message);
        else setPreviewKey((k) => k + 1);
      }, delay);
      timers.current.set(key, { t, patch: merged });
    },
    [canEdit, supabase],
  );

  // ---------- guia ----------
  function patchGuide(patch: Partial<Guide>, delay?: number) {
    setGuide((g) => ({ ...g, ...patch }));
    persist("guides", guide.id, patch as Record<string, unknown>, delay);
  }
  function setGuideContact(field: keyof Contact, value: string) {
    patchGuide({ contact: { ...guide.contact, [field]: value } });
  }

  // ---------- seções ----------
  function updateSection(id: string, fn: (s: SectionWithItems) => Partial<SectionWithItems>, delay?: number) {
    const s = sections.find((x) => x.id === id)!;
    const patch = fn(s);
    setSections((all) => all.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { items, ...dbPatch } = patch;
    persist("guide_sections", id, dbPatch, delay);
  }
  function setSectionText(id: string, field: "title" | "body", value: string) {
    updateSection(id, (s) => ({
      content: { ...s.content, [loc]: { ...s.content?.[loc], [field]: value } },
      translation_meta: loc === guide.default_locale ? s.translation_meta : { ...s.translation_meta, [loc]: "manual" },
    }));
  }
  async function addSection(kind: SectionKind) {
    if (!canEdit) return;
    const def = SECTION_BY_KIND[kind];
    const { data, error } = await supabase
      .from("welkit_guide_sections")
      .insert({
        guide_id: guide.id,
        kind,
        icon: def.icon,
        position: (sections.at(-1)?.position ?? -1) + 1,
        content: defaultSectionContent(kind),
      })
      .select("*")
      .single();
    if (error) return setError(error.message);
    setSections((all) => [...all, { ...data, items: [] }]);
    setOpen(data.id);
    setPreviewKey((k) => k + 1);
  }
  async function removeSection(id: string) {
    if (!confirm("Excluir esta seção e todo o seu conteúdo?")) return;
    const { error } = await supabase.from("welkit_guide_sections").delete().eq("id", id);
    if (error) return setError(error.message);
    setSections((all) => all.filter((s) => s.id !== id));
    setPreviewKey((k) => k + 1);
  }
  async function moveSection(id: string, dir: -1 | 1) {
    const i = sections.findIndex((s) => s.id === id);
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[i], next[j]] = [next[j], next[i]];
    const renumbered = next.map((s, idx) => ({ ...s, position: idx }));
    setSections(renumbered);
    await Promise.all(
      [renumbered[i], renumbered[j]].map((s) => supabase.from("welkit_guide_sections").update({ position: s.position }).eq("id", s.id)),
    );
    setPreviewKey((k) => k + 1);
  }

  // ---------- itens ----------
  function updateItem(sectionId: string, itemId: string, patch: Partial<Item>) {
    setSections((all) =>
      all.map((s) => (s.id === sectionId ? { ...s, items: s.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) } : s)),
    );
    persist("section_items", itemId, patch as Record<string, unknown>);
  }
  function setItemText(sectionId: string, it: Item, field: "title" | "description", value: string) {
    updateItem(sectionId, it.id, {
      content: { ...it.content, [loc]: { ...it.content?.[loc], [field]: value } },
      translation_meta: loc === guide.default_locale ? it.translation_meta : { ...it.translation_meta, [loc]: "manual" },
    });
  }
  async function addItem(sectionId: string) {
    if (!canEdit) return;
    const s = sections.find((x) => x.id === sectionId)!;
    const { data, error } = await supabase
      .from("welkit_section_items")
      .insert({ section_id: sectionId, position: (s.items.at(-1)?.position ?? -1) + 1, content: {} })
      .select("*")
      .single();
    if (error) return setError(error.message);
    setSections((all) => all.map((x) => (x.id === sectionId ? { ...x, items: [...x.items, data] } : x)));
  }
  async function removeItem(sectionId: string, itemId: string) {
    const { error } = await supabase.from("welkit_section_items").delete().eq("id", itemId);
    if (error) return setError(error.message);
    setSections((all) => all.map((x) => (x.id === sectionId ? { ...x, items: x.items.filter((i) => i.id !== itemId) } : x)));
    setPreviewKey((k) => k + 1);
  }
  async function moveItem(sectionId: string, itemId: string, dir: -1 | 1) {
    const s = sections.find((x) => x.id === sectionId)!;
    const i = s.items.findIndex((x) => x.id === itemId);
    const j = i + dir;
    if (j < 0 || j >= s.items.length) return;
    const items = [...s.items];
    [items[i], items[j]] = [items[j], items[i]];
    const renumbered = items.map((it, idx) => ({ ...it, position: idx }));
    setSections((all) => all.map((x) => (x.id === sectionId ? { ...x, items: renumbered } : x)));
    await Promise.all(
      [renumbered[i], renumbered[j]].map((it) => supabase.from("welkit_section_items").update({ position: it.position }).eq("id", it.id)),
    );
    setPreviewKey((k) => k + 1);
  }

  const isDefault = loc === guide.default_locale;
  const tabs: [Tab, string][] = [
    ["content", "Conteúdo"],
    ["look", "Capa e cores"],
    ["place", "Local e contato"],
    ["publish", "Publicar e exportar"],
  ];

  return (
    <div>
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/app" className="rounded-full p-2 hover:bg-white" aria-label="Voltar"><ArrowLeft className="size-5" /></Link>
        <input
          className="min-w-0 flex-1 bg-transparent font-display text-2xl font-semibold outline-none sm:text-3xl"
          value={guide.name}
          onChange={(e) => patchGuide({ name: e.target.value })}
          disabled={!canEdit}
          aria-label="Nome da unidade"
        />
        <span className="flex items-center gap-1.5 text-xs text-ink/55">
          {pending > 0 ? <><Loader2 className="size-3.5 animate-spin" /> Salvando…</> : <><Check className="size-3.5" /> Salvo</>}
        </span>
      </div>
      {!canEdit && (
        <p className="mt-3 rounded-xl bg-coral/10 px-4 py-2 text-sm text-coral">
          Edição pausada: escolha um plano para continuar editando. <Link href="/app/planos" className="font-semibold underline">Ver planos</Link>
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">
          {error} <button className="ml-2 underline" onClick={() => setError(null)}>fechar</button>
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-1 border-b border-ink/10">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === k ? "border-brand text-brand" : "border-transparent text-ink/55 hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0">
          {tab === "content" && (
            <div>
              <LocaleTabs loc={loc} setLoc={setLoc} defaultLocale={guide.default_locale} />
              {!isDefault && (
                <p className="mt-3 rounded-xl bg-white px-4 py-2.5 text-xs text-ink/60">
                  Editando a versão em <strong>{LOCALE_LABELS[loc].name}</strong>. O que você alterar aqui fica marcado como revisado e não é
                  sobrescrito pela tradução automática. Campos vazios mostram o texto do idioma padrão.
                </p>
              )}
              <div className="mt-4 space-y-3">
                {sections.map((s, idx) => (
                  <SectionCard
                    key={s.id}
                    s={s}
                    idx={idx}
                    total={sections.length}
                    loc={loc}
                    defaultLocale={guide.default_locale}
                    companyId={company.id}
                    open={open === s.id}
                    canEdit={canEdit}
                    onToggle={() => setOpen(open === s.id ? null : s.id)}
                    onText={(f, v) => setSectionText(s.id, f, v)}
                    onPatch={(p, d) => updateSection(s.id, () => p, d)}
                    onMove={(d) => moveSection(s.id, d)}
                    onRemove={() => removeSection(s.id)}
                    onAddItem={() => addItem(s.id)}
                    onItemText={(it, f, v) => setItemText(s.id, it, f, v)}
                    onItemPatch={(it, p) => updateItem(s.id, it.id, p)}
                    onItemMove={(it, d) => moveItem(s.id, it.id, d)}
                    onItemRemove={(it) => removeItem(s.id, it.id)}
                  />
                ))}
              </div>
              <AddSection onAdd={addSection} disabled={!canEdit} existing={sections.map((s) => s.kind)} />
            </div>
          )}

          {tab === "look" && (
            <div className="space-y-6">
              <div className="card p-5">
                <h3 className="font-semibold">Capa</h3>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <ImageField
                    companyId={company.id}
                    label="Foto de capa (opcional)"
                    value={guide.cover_url}
                    onChange={(url) => patchGuide({ cover_url: url }, 0)}
                    aspect="aspect-[4/3]"
                    maxSize={2000}
                  />
                  <div className="space-y-3">
                    <Toggle label="Mostrar foto na capa" checked={guide.show_cover_photo} onChange={(v) => patchGuide({ show_cover_photo: v }, 0)} />
                    <Toggle
                      label="Mostrar logotipo da empresa"
                      checked={guide.show_logo}
                      onChange={(v) => patchGuide({ show_logo: v }, 0)}
                      hint={company.logo_url ? undefined : "Envie o logotipo em Marca e contato."}
                    />
                    <div>
                      <label className="label">Subtítulo da capa ({LOCALE_LABELS[loc].short})</label>
                      <input
                        className="input"
                        value={guide.content?.[loc]?.subtitle ?? ""}
                        onChange={(e) =>
                          patchGuide({
                            content: { ...guide.content, [loc]: { ...guide.content?.[loc], subtitle: e.target.value } },
                            translation_meta: loc === guide.default_locale ? guide.translation_meta : { ...guide.translation_meta, [loc]: "manual" },
                          })
                        }
                      />
                      <div className="mt-2"><LocaleTabs loc={loc} setLoc={setLoc} defaultLocale={guide.default_locale} small /></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-semibold">Cores</h3>
                <Toggle
                  label="Usar a paleta da empresa"
                  checked={guide.use_company_colors}
                  onChange={(v) => patchGuide({ use_company_colors: v }, 0)}
                  hint="Desligue para dar cores próprias a esta unidade."
                />
                {!guide.use_company_colors && (
                  <div className="mt-4 space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {PRESET_PALETTES.map((p) => (
                        <button
                          key={p.name}
                          onClick={() => patchGuide({ primary_color: p.primary, secondary_color: p.secondary, accent_color: p.accent }, 0)}
                          className="flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1 pr-3 pl-1 text-xs font-semibold"
                        >
                          <span className="flex">
                            {[p.primary, p.secondary, p.accent].map((c) => <span key={c} className="-mr-1 size-5 rounded-full ring-2 ring-white" style={{ background: c }} />)}
                          </span>
                          <span className="ml-1">{p.name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <ColorInput label="Principal" value={guide.primary_color || company.primary_color} onChange={(v) => patchGuide({ primary_color: v })} />
                      <ColorInput label="Fundo" value={guide.secondary_color || company.secondary_color} onChange={(v) => patchGuide({ secondary_color: v })} />
                      <ColorInput label="Destaque" value={guide.accent_color || company.accent_color} onChange={(v) => patchGuide({ accent_color: v })} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "place" && (
            <div className="space-y-6">
              <div className="card space-y-4 p-5">
                <h3 className="font-semibold">Localização</h3>
                <div>
                  <label className="label">Endereço completo</label>
                  <input className="input" value={guide.address ?? ""} onChange={(e) => patchGuide({ address: e.target.value })} placeholder="Rua das Dunas, 120 — Jericoacoara, CE" />
                  <p className="mt-1 text-xs text-ink/50">Gera o mapa e os botões de rota (Google Maps e Waze) na seção “Como chegar”.</p>
                </div>
                <div>
                  <label className="label">Link do Google Maps (opcional)</label>
                  <input className="input" value={guide.maps_url ?? ""} onChange={(e) => patchGuide({ maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/…" />
                  <p className="mt-1 text-xs text-ink/50">Use se o endereço não cair no ponto exato (ex.: condomínio, entrada lateral).</p>
                </div>
                <p className="text-xs text-ink/55">O roteiro escrito fica na seção <strong>Como chegar</strong>, na aba Conteúdo.</p>
              </div>
              <div className="card space-y-4 p-5">
                <div>
                  <h3 className="font-semibold">Contato desta unidade</h3>
                  <p className="text-xs text-ink/55">Deixe em branco para usar o contato da empresa ({company.contact?.phone || company.contact?.email || "não definido"}).</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ["name", "Responsável", "Ana — recepção"],
                    ["whatsapp", "WhatsApp", "+55 88 99999-0000"],
                    ["phone", "Telefone", "+55 88 3333-0000"],
                    ["email", "E-mail", "contato@…"],
                    ["website", "Site", "https://…"],
                  ] as [keyof Contact, string, string][]).map(([k, label, ph]) => (
                    <div key={k}>
                      <label className="label">{label}</label>
                      <input className="input" value={guide.contact?.[k] ?? ""} placeholder={ph} onChange={(e) => setGuideContact(k, e.target.value)} />
                    </div>
                  ))}
                </div>
                <div className="border-t border-ink/10 pt-4">
                  <h4 className="mb-3 text-sm font-semibold">Horário de atendimento do WhatsApp</h4>
                  <HoursFields
                    value={guide.contact ?? {}}
                    inherited={company.contact}
                    onChange={(p) => patchGuide({ contact: { ...guide.contact, ...p } })}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "publish" && (
            <PublishPanel
              guide={guide}
              online={online}
              publicBase={publicBase}
              canEdit={canEdit}
              onStatus={(st) => patchGuide({ status: st }, 0)}
              onDefaultLocale={(l) => patchGuide({ default_locale: l }, 0)}
              onTranslated={() => router.refresh()}
            />
          )}
        </div>

        {/* Pré-visualização */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <div className="mb-2 flex items-center justify-between text-xs text-ink/55">
              <span>Pré-visualização · {LOCALE_LABELS[loc].name}</span>
              <button onClick={() => setPreviewKey((k) => k + 1)} className="inline-flex items-center gap-1 hover:text-ink"><RefreshCw className="size-3.5" /> Atualizar</button>
            </div>
            <div className="overflow-hidden rounded-[2.2rem] border-[10px] border-ink bg-white shadow-xl">
              <iframe key={previewKey} src={`/preview/${guide.id}/${loc}`} className="h-[720px] w-full" title="Pré-visualização" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

// =====================================================================

function LocaleTabs({ loc, setLoc, defaultLocale, small }: { loc: Locale; setLoc: (l: Locale) => void; defaultLocale: Locale; small?: boolean }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full bg-white p-1 ring-1 ring-ink/10">
      {LOCALES.map((l) => (
        <button
          key={l}
          onClick={() => setLoc(l)}
          className={`rounded-full ${small ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs"} font-semibold ${loc === l ? "bg-brand text-white" : "text-ink/60 hover:text-ink"}`}
          title={LOCALE_LABELS[l].name}
        >
          {LOCALE_LABELS[l].flag} {LOCALE_LABELS[l].short}
          {l === defaultLocale && !small && <span className="ml-1 opacity-60">· padrão</span>}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-ink/20"}`}
      >
        <span className={`absolute top-0.5 size-4 rounded-full bg-white transition ${checked ? "left-[18px]" : "left-0.5"}`} />
      </button>
      <span className="text-sm">
        {label}
        {hint && <span className="block text-xs text-ink/50">{hint}</span>}
      </span>
    </label>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-white p-1.5">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent font-mono text-sm outline-none" />
      </div>
    </div>
  );
}

function SectionCard(props: {
  s: SectionWithItems;
  idx: number;
  total: number;
  loc: Locale;
  defaultLocale: Locale;
  companyId: string;
  open: boolean;
  canEdit: boolean;
  onToggle: () => void;
  onText: (f: "title" | "body", v: string) => void;
  onPatch: (p: Partial<SectionWithItems>, delay?: number) => void;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
  onAddItem: () => void;
  onItemText: (it: Item, f: "title" | "description", v: string) => void;
  onItemPatch: (it: Item, p: Partial<Item>) => void;
  onItemMove: (it: Item, d: -1 | 1) => void;
  onItemRemove: (it: Item) => void;
}) {
  const { s, loc, defaultLocale, open } = props;
  const def = SECTION_BY_KIND[s.kind] ?? SECTION_BY_KIND.custom;
  const title = s.content?.[loc]?.title ?? "";
  const fallbackTitle = s.content?.[defaultLocale]?.title || def.titles[loc];
  const meta = s.translation_meta?.[loc];

  return (
    <div className={`card ${s.visible ? "" : "opacity-60"}`}>
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={props.onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <SectionIcon name={s.icon || def.icon} className="size-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold">{title || fallbackTitle}</span>
            <span className="block truncate text-xs text-ink/50">
              {def.hint}
              {loc !== defaultLocale && meta && <> · {meta === "auto" ? "tradução automática" : "revisado"}</>}
            </span>
          </span>
          <ChevronDown className={`ml-auto size-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
        </button>
        <div className="flex shrink-0 items-center gap-0.5 text-ink/50">
          <IconBtn label={s.visible ? "Ocultar" : "Mostrar"} onClick={() => props.onPatch({ visible: !s.visible }, 0)}>
            {s.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </IconBtn>
          <IconBtn label="Subir" onClick={() => props.onMove(-1)} disabled={props.idx === 0}><ArrowUp className="size-4" /></IconBtn>
          <IconBtn label="Descer" onClick={() => props.onMove(1)} disabled={props.idx === props.total - 1}><ArrowDown className="size-4" /></IconBtn>
          <IconBtn label="Excluir" onClick={props.onRemove}><Trash2 className="size-4" /></IconBtn>
        </div>
      </div>

      {open && (
        <fieldset disabled={!props.canEdit} className="space-y-4 border-t border-ink/10 px-4 py-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label className="label">Título ({LOCALE_LABELS[loc].short})</label>
              <input className="input" value={title} placeholder={fallbackTitle} onChange={(e) => props.onText("title", e.target.value)} />
            </div>
            {s.kind === "custom" && (
              <div>
                <label className="label">Ícone</label>
                <select className="input" value={s.icon ?? "Sparkles"} onChange={(e) => props.onPatch({ icon: e.target.value }, 0)}>
                  {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            )}
          </div>

          {s.kind === "sea" && <SeaFields data={s.data ?? {}} onChange={(d) => props.onPatch({ data: d }, 300)} />}

          {def.dataFields && (
            <div className="grid gap-3 sm:grid-cols-2">
              {def.dataFields.map((f) => (
                <div key={f.key}>
                  <label className="label">{f.label} <span className="normal-case opacity-60">(todos os idiomas)</span></label>
                  <input
                    className="input"
                    value={s.data?.[f.key] ?? ""}
                    placeholder={f.placeholder}
                    onChange={(e) => props.onPatch({ data: { ...s.data, [f.key]: e.target.value } })}
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="label">Texto ({LOCALE_LABELS[loc].short})</label>
            <textarea
              className="input min-h-36 leading-relaxed"
              value={s.content?.[loc]?.body ?? ""}
              placeholder={loc === defaultLocale ? "Escreva aqui. Use “- ” no início da linha para listas e **texto** para negrito." : s.content?.[defaultLocale]?.body || ""}
              onChange={(e) => props.onText("body", e.target.value)}
            />
          </div>

          <div className="max-w-xs">
            <ImageField
              companyId={props.companyId}
              label="Imagem de apoio (opcional)"
              value={s.image_url}
              onChange={(url) => props.onPatch({ image_url: url }, 0)}
            />
          </div>

          {def.items !== "none" && (
            <div className="space-y-3">
              <p className="label">
                {def.items === "equipment" ? "Equipamentos" : def.items === "phone" ? "Telefones" : def.items === "extra" ? "Extras (o botão Pedir usa o WhatsApp da unidade)" : "Lugares"}
              </p>
              {s.items.map((it, i) => (
                <ItemRow
                  key={it.id}
                  it={it}
                  mode={def.items as "equipment" | "place" | "phone" | "extra"}
                  loc={loc}
                  defaultLocale={defaultLocale}
                  companyId={props.companyId}
                  first={i === 0}
                  last={i === s.items.length - 1}
                  onText={(f, v) => props.onItemText(it, f, v)}
                  onPatch={(p) => props.onItemPatch(it, p)}
                  onMove={(d) => props.onItemMove(it, d)}
                  onRemove={() => props.onItemRemove(it)}
                />
              ))}
              <button type="button" onClick={props.onAddItem} className="btn-ghost px-3 py-1.5 text-xs">
                <Plus className="size-3.5" />
                {def.items === "equipment" ? "Adicionar equipamento" : def.items === "phone" ? "Adicionar telefone" : def.items === "extra" ? "Adicionar extra" : "Adicionar lugar"}
              </button>
            </div>
          )}
        </fieldset>
      )}
    </div>
  );
}

function ItemRow({
  it, mode, loc, defaultLocale, companyId, first, last, onText, onPatch, onMove, onRemove,
}: {
  it: Item;
  mode: "equipment" | "place" | "phone" | "extra";
  loc: Locale;
  defaultLocale: Locale;
  companyId: string;
  first: boolean;
  last: boolean;
  onText: (f: "title" | "description", v: string) => void;
  onPatch: (p: Partial<Item>) => void;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
}) {
  const ph = (f: "title" | "description") => (loc !== defaultLocale ? it.content?.[defaultLocale]?.[f] ?? "" : "");
  return (
    <div className="flex gap-3 rounded-xl bg-sand/60 p-3">
      {mode !== "phone" && (
        <ImageField companyId={companyId} label="" value={it.image_url} onChange={(url) => onPatch({ image_url: url })} compact />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex gap-2">
          <input
            className="input"
            value={it.content?.[loc]?.title ?? ""}
            placeholder={ph("title") || (mode === "equipment" ? "Ex.: Máquina de lavar" : mode === "phone" ? "Ex.: Farmácia 24h" : mode === "extra" ? "Ex.: Café da manhã na varanda" : "Ex.: Restaurante Dona Maria")}
            onChange={(e) => onText("title", e.target.value)}
          />
          {mode === "phone" && (
            <input className="input w-44" value={it.phone ?? ""} placeholder="+55 …" onChange={(e) => onPatch({ phone: e.target.value })} />
          )}
          {mode === "extra" && (
            <input className="input w-40" value={it.price ?? ""} placeholder="Preço: R$ 60" title="Preço (igual em todos os idiomas)" onChange={(e) => onPatch({ price: e.target.value })} />
          )}
        </div>
        <textarea
          className="input min-h-16 text-sm"
          value={it.content?.[loc]?.description ?? ""}
          placeholder={ph("description") || (mode === "equipment" ? "Como usar, passo a passo…" : mode === "extra" ? "O que inclui, horário, como funciona" : "Descrição curta")}
          onChange={(e) => onText("description", e.target.value)}
        />
        {mode === "place" && (
          <div className="grid gap-2 sm:grid-cols-3">
            <input className="input" value={it.address ?? ""} placeholder="Endereço" onChange={(e) => onPatch({ address: e.target.value })} />
            <input className="input" value={it.url ?? ""} placeholder="Site / Instagram" onChange={(e) => onPatch({ url: e.target.value })} />
            <input className="input" value={it.phone ?? ""} placeholder="Telefone" onChange={(e) => onPatch({ phone: e.target.value })} />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-0.5 text-ink/50">
        <IconBtn label="Subir" onClick={() => onMove(-1)} disabled={first}><ArrowUp className="size-3.5" /></IconBtn>
        <IconBtn label="Descer" onClick={() => onMove(1)} disabled={last}><ArrowDown className="size-3.5" /></IconBtn>
        <IconBtn label="Excluir" onClick={onRemove}><Trash2 className="size-3.5" /></IconBtn>
      </div>
    </div>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="rounded-lg p-1.5 hover:bg-ink/5 hover:text-ink disabled:opacity-30">
      {children}
    </button>
  );
}

function AddSection({ onAdd, disabled, existing }: { onAdd: (k: SectionKind) => void; disabled: boolean; existing: SectionKind[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4">
      <button className="btn-ghost" onClick={() => setOpen(!open)} disabled={disabled}><Plus className="size-4" /> Adicionar seção</button>
      {open && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {SECTION_DEFS.map((d) => (
            <button
              key={d.kind}
              onClick={() => { onAdd(d.kind); setOpen(false); }}
              className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-3 py-2 text-left text-sm hover:border-brand"
            >
              <SectionIcon name={d.icon} className="size-4 text-brand" />
              <span className="flex-1">{d.titles.pt}</span>
              {existing.includes(d.kind) && d.kind !== "custom" && <span className="text-[10px] text-ink/40">já existe</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PublishPanel({
  guide, online, publicBase, canEdit, onStatus, onDefaultLocale, onTranslated,
}: {
  guide: Guide;
  online: boolean;
  publicBase: string;
  canEdit: boolean;
  onStatus: (s: "draft" | "published") => void;
  onDefaultLocale: (l: Locale) => void;
  onTranslated: () => void;
}) {
  const [overwrite, setOverwrite] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const published = guide.status === "published";

  // Um idioma por chamada: cada requisição fica curta e o progresso aparece na tela.
  function translate() {
    setMsg(null);
    start(async () => {
      const targets = LOCALES.filter((l) => l !== guide.default_locale);
      const done: Locale[] = [];
      for (const l of targets) {
        setMsg(`Traduzindo para ${LOCALE_LABELS[l].name}… (${done.length + 1}/${targets.length})`);
        const res = await translateGuide(guide.id, { overwriteManual: overwrite, only: [l] });
        if (!res.ok) {
          setMsg(`${"error" in res ? res.error : "Falha na tradução"}${done.length ? ` — já traduzido: ${done.map((d) => LOCALE_LABELS[d].name).join(", ")}` : ""}`);
          if (done.length) onTranslated();
          return;
        }
        done.push(l);
      }
      setMsg(`Pronto! Traduzido para ${done.map((l) => LOCALE_LABELS[l].name).join(", ")}. Revise cada idioma na aba Conteúdo.`);
      onTranslated();
    });
  }

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="flex items-center gap-2 font-semibold"><Languages className="size-4" /> Tradução automática (Google)</h3>
        <p className="mt-1 text-sm text-ink/60">
          Traduz o conteúdo do idioma padrão para os outros 4 idiomas. Senhas, horários, telefones e endereços ficam em campos à parte e não são traduzidos. Revise nomes próprios depois.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div>
            <label className="label">Idioma padrão</label>
            <select className="input w-48" value={guide.default_locale} onChange={(e) => onDefaultLocale(e.target.value as Locale)} disabled={!canEdit}>
              {LOCALES.map((l) => <option key={l} value={l}>{LOCALE_LABELS[l].flag} {LOCALE_LABELS[l].name}</option>)}
            </select>
          </div>
          <Toggle label="Sobrescrever textos revisados manualmente" checked={overwrite} onChange={setOverwrite} />
        </div>
        <button className="btn-primary mt-4" onClick={translate} disabled={!canEdit || isPending}>
          {isPending ? <><Loader2 className="size-4 animate-spin" /> Traduzindo…</> : <><Languages className="size-4" /> Traduzir para os outros idiomas</>}
        </button>
        {msg && <p className="mt-3 text-sm text-ink/70">{msg}</p>}
      </div>

      <div className="card p-5">
        <h3 className="flex items-center gap-2 font-semibold"><FileDown className="size-4" /> Exportar PDF</h3>
        <p className="mt-1 text-sm text-ink/60">Um arquivo por idioma, pronto para imprimir ou enviar.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {LOCALES.map((l) => (
            <a key={l} href={`/api/guides/${guide.id}/pdf?lang=${l}`} className="btn-ghost px-3 py-1.5 text-xs">
              {LOCALE_LABELS[l].flag} {LOCALE_LABELS[l].name}
            </a>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold">Link online para o hóspede</h3>
        {!online ? (
          <p className="mt-2 text-sm text-ink/60">
            O link online e o QR Code fazem parte do plano <strong>Online</strong>.{" "}
            <Link href="/app/planos" className="font-semibold text-brand underline">Fazer upgrade</Link>
          </p>
        ) : (
          <div className="mt-3 space-y-4">
            <Toggle
              label={published ? "Publicado — o link está no ar" : "Rascunho — o link ainda não está acessível"}
              checked={published}
              onChange={(v) => onStatus(v ? "published" : "draft")}
            />
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-xl bg-sand px-3 py-2 text-sm">{publicBase}</code>
              <button
                className="btn-ghost px-3 py-2 text-xs"
                onClick={() => { navigator.clipboard.writeText(publicBase); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copiado" : "Copiar"}
              </button>
              {published && <a href={publicBase} target="_blank" className="btn-ghost px-3 py-2 text-xs"><Eye className="size-3.5" /> Abrir</a>}
            </div>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/guides/${guide.id}/qr`} alt="QR Code do guia" className="size-32 rounded-xl bg-white p-2 ring-1 ring-ink/10" />
              <div className="text-sm text-ink/60">
                <p>O QR Code abre o guia no idioma do celular do hóspede.</p>
                <a href={`/api/guides/${guide.id}/qr?download=1`} className="mt-2 inline-block font-semibold text-brand underline">Baixar QR Code (PNG)</a>
              </div>
            </div>
            <SignBlock guideId={guide.id} published={published} />
          </div>
        )}
      </div>

      <div className="card border-red-200 p-5">
        <h3 className="font-semibold text-red-700">Excluir guia</h3>
        <p className="mt-1 text-sm text-ink/60">Remove o guia, suas seções e o link online. Não pode ser desfeito.</p>
        <form action={deleteGuide} onSubmit={(e) => { if (!confirm(`Excluir “${guide.name}” definitivamente?`)) e.preventDefault(); }}>
          <input type="hidden" name="id" value={guide.id} />
          <button className="btn mt-3 bg-red-600 text-white hover:bg-red-700">Excluir guia</button>
        </form>
      </div>
    </div>
  );
}

function SignBlock({ guideId, published }: { guideId: string; published: boolean }) {
  const [wifi, setWifi] = useState(true);
  const q = (f: "a4" | "a5") => `/api/guides/${guideId}/placa?formato=${f}&wifi=${wifi ? 1 : 0}`;
  return (
    <div className="rounded-2xl bg-sand/70 p-4">
      <p className="font-semibold">Placa para imprimir</p>
      <p className="mt-1 text-sm text-ink/60">
        QR Code grande, o link para digitar (para quem não usa QR Code) e instruções nos 5 idiomas, com a sua marca.
        Ideal para porta da geladeira, recepção ou mesa de cabeceira.
      </p>
      {!published && <p className="mt-2 text-sm font-semibold text-coral">Publique o guia para o QR Code e o link funcionarem.</p>}
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={wifi} onChange={(e) => setWifi(e.target.checked)} className="size-4" />
        Incluir rede e senha do Wi-Fi
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={q("a4")} target="_blank" rel="noopener noreferrer" className="btn-primary px-3 py-2 text-xs"><Printer className="size-3.5" /> Placa A4</a>
        <a href={q("a5")} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-2 text-xs"><Printer className="size-3.5" /> Placa A5 (mesa)</a>
      </div>
    </div>
  );
}
