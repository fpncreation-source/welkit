"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireCompany, loadGuideTree } from "@/lib/data";
import { DEFAULT_SECTION_KINDS, SECTION_BY_KIND, defaultSectionContent } from "@/lib/sections";
import { randomSuffix, slugify } from "@/lib/format";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n";
import { translateBatch } from "@/lib/translate";

const DEFAULT_SUBTITLE = {
  pt: { subtitle: "Tudo o que você precisa para uma ótima estadia." },
  en: { subtitle: "Everything you need for a great stay." },
  es: { subtitle: "Todo lo que necesitas para una gran estancia." },
  fr: { subtitle: "Tout ce qu'il vous faut pour un excellent séjour." },
  it: { subtitle: "Tutto ciò che ti serve per un ottimo soggiorno." },
};

export async function createGuide(formData: FormData) {
  const { supabase, company } = await requireCompany();
  const name = String(formData.get("name") || "").trim() || "Nova unidade";
  const { data: guide, error } = await supabase
    .from("welkit_guides")
    .insert({
      company_id: company.id,
      name,
      slug: `${slugify(name) || "guia"}-${randomSuffix()}`,
      content: DEFAULT_SUBTITLE,
    })
    .select("id")
    .single();
  if (error || !guide) {
    if (error?.message?.includes("GUIDE_LIMIT_REACHED")) redirect("/app?erro=limite");
    redirect("/app?erro=inativo");
  }
  await supabase.from("welkit_guide_sections").insert(
    DEFAULT_SECTION_KINDS.map((kind, i) => ({
      guide_id: guide.id,
      kind,
      position: i,
      icon: SECTION_BY_KIND[kind].icon,
      content: defaultSectionContent(kind),
    })),
  );
  redirect(`/app/guias/${guide.id}`);
}

export async function duplicateGuide(formData: FormData) {
  const { supabase, company } = await requireCompany();
  const id = String(formData.get("id"));
  const tree = await loadGuideTree(supabase, id);
  if (!tree) redirect("/app");
  const { guide, sections } = tree;
  const name = `${guide.name} (cópia)`;
  /* eslint-disable @typescript-eslint/no-unused-vars */
  const { id: _id, created_at, updated_at, slug, ...rest } = guide;
  const { data: copy, error } = await supabase
    .from("welkit_guides")
    .insert({ ...rest, company_id: company.id, name, status: "draft", slug: `${slugify(guide.name)}-${randomSuffix()}` })
    .select("id")
    .single();
  if (error || !copy) {
    if (error?.message?.includes("GUIDE_LIMIT_REACHED")) redirect("/app?erro=limite");
    redirect("/app?erro=inativo");
  }
  for (const s of sections) {
    const { id: _sid, items, guide_id, ...srest } = s;
    const { data: ns } = await supabase
      .from("welkit_guide_sections")
      .insert({ ...srest, guide_id: copy.id })
      .select("id")
      .single();
    if (ns && items.length) {
      await supabase
        .from("welkit_section_items")
        .insert(items.map(({ id: _iid, section_id, ...irest }) => ({ ...irest, section_id: ns.id })));
    }
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
  revalidatePath("/app");
  redirect(`/app/guias/${copy.id}`);
}

export async function deleteGuide(formData: FormData) {
  const { supabase } = await requireCompany();
  await supabase.from("welkit_guides").delete().eq("id", String(formData.get("id")));
  revalidatePath("/app");
  redirect("/app");
}

/**
 * Traduz o guia do idioma padrão para os outros 4.
 * Textos marcados como "manual" em um idioma não são sobrescritos (a menos que overwrite=true).
 */
export async function translateGuide(guideId: string, opts: { overwriteManual?: boolean; only?: Locale[] } = {}) {
  const { supabase } = await requireCompany();
  const tree = await loadGuideTree(supabase, guideId);
  if (!tree) return { ok: false, error: "Guia não encontrado" };
  const { guide, sections } = tree;
  const from: Locale = isLocale(guide.default_locale) ? guide.default_locale : "pt";
  const targets = (opts.only ?? LOCALES.filter((l) => l !== from)).filter((l) => l !== from);

  try {
    for (const to of targets) {
      const payload: Record<string, Record<string, string>> = {};
      const canWrite = (meta: Record<string, string> | null | undefined) =>
        opts.overwriteManual || meta?.[to] !== "manual";

      if (canWrite(guide.translation_meta)) payload[`g:${guide.id}`] = { subtitle: guide.content?.[from]?.subtitle ?? "" };
      for (const s of sections) {
        if (canWrite(s.translation_meta))
          payload[`s:${s.id}`] = { title: s.content?.[from]?.title ?? "", body: s.content?.[from]?.body ?? "" };
        for (const it of s.items)
          if (canWrite(it.translation_meta))
            payload[`i:${it.id}`] = {
              title: it.content?.[from]?.title ?? "",
              description: it.content?.[from]?.description ?? "",
            };
      }

      const out = await translateBatch(payload, from, to);

      const writes: PromiseLike<unknown>[] = [];
      for (const [key, fields] of Object.entries(out)) {
        const [type, id] = [key.slice(0, 1), key.slice(2)];
        if (type === "g" && id === guide.id) {
          guide.content = { ...guide.content, [to]: { ...guide.content?.[to], ...fields } };
          guide.translation_meta = { ...guide.translation_meta, [to]: "auto" };
          writes.push(
            supabase
              .from("welkit_guides")
              .update({ content: guide.content, translation_meta: guide.translation_meta })
              .eq("id", id),
          );
        } else if (type === "s") {
          const s = sections.find((x) => x.id === id);
          if (!s) continue;
          s.content = { ...s.content, [to]: { ...s.content?.[to], ...fields } };
          s.translation_meta = { ...s.translation_meta, [to]: "auto" };
          writes.push(
            supabase.from("welkit_guide_sections").update({ content: s.content, translation_meta: s.translation_meta }).eq("id", id),
          );
        } else if (type === "i") {
          const it = sections.flatMap((x) => x.items).find((x) => x.id === id);
          if (!it) continue;
          it.content = { ...it.content, [to]: { ...it.content?.[to], ...fields } };
          it.translation_meta = { ...it.translation_meta, [to]: "auto" };
          writes.push(
            supabase.from("welkit_section_items").update({ content: it.content, translation_meta: it.translation_meta }).eq("id", id),
          );
        }
      }
      await Promise.all(writes);
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Falha na tradução" };
  }
  revalidatePath(`/app/guias/${guideId}`);
  return { ok: true as const, translated: targets };
}

// ---------- Administração da plataforma (sem pagamento online nesta fase) ----------

export async function adminSetPlan(formData: FormData) {
  const { supabase } = await requireCompany();
  const company = String(formData.get("company"));
  const choice = String(formData.get("choice") || "");
  const [plan, modality] = choice ? choice.split(":") : [null, null];
  const { error } = await supabase.rpc("welkit_admin_set_plan", {
    p_company: company,
    p_plan: plan || null,
    p_modality: modality || null,
    p_status: plan ? "active" : null,
  });
  if (error) redirect(`/app/admin?erro=${encodeURIComponent(error.message)}`);
  revalidatePath("/app/admin");
  redirect("/app/admin?ok=1");
}

export async function adminExtendTrial(formData: FormData) {
  const { supabase } = await requireCompany();
  const { error } = await supabase.rpc("welkit_admin_extend_trial", {
    p_company: String(formData.get("company")),
    p_days: Number(formData.get("days") || 7),
  });
  if (error) redirect(`/app/admin?erro=${encodeURIComponent(error.message)}`);
  revalidatePath("/app/admin");
  redirect("/app/admin?ok=1");
}
