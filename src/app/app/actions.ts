"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireCompany, loadGuideTree, getPlans } from "@/lib/data";
import { DEFAULT_SECTION_KINDS, SECTION_BY_KIND, defaultSectionContent } from "@/lib/sections";
import { randomSuffix, slugify, appUrl } from "@/lib/format";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n";
import { translateBatch } from "@/lib/translate";
import { cancelarAssinatura, criarAssinatura, refAssinatura } from "@/lib/mercadopago";
import { syncPreapproval } from "@/lib/billing";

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

export async function startCheckout(formData: FormData) {
  const { company, user, supabase } = await requireCompany();
  const [planKey, mod] = String(formData.get("choice") || "").split(":");
  const modality = mod === "online" ? "online" : "pdf";
  const payerEmail = String(formData.get("payer_email") || user.email || "").trim();
  const plans = await getPlans(supabase);
  const plan = plans.find((p) => p.key === planKey);
  if (!plan) redirect("/app/planos?erro=plano");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payerEmail)) redirect("/app/planos?erro=email");

  let url: string | undefined;
  try {
    const cents = modality === "online" ? plan.price_online_cents : plan.price_pdf_cents;
    const sub = await criarAssinatura({
      reason: `Welkit ${plan.name} · ${modality === "online" ? "Online + PDF" : "PDF"} — ${company.name}`,
      ref: refAssinatura(company.id, plan.key, modality),
      payerEmail,
      valor: cents / 100,
      backUrl: `${appUrl()}/app/planos?ok=1`,
    });
    url = sub.init_point;
  } catch (e) {
    console.error("[mp] criar assinatura", e instanceof Error ? e.message : e);
    redirect(`/app/planos?erro=mp&msg=${encodeURIComponent(e instanceof Error ? e.message : "")}`);
  }
  if (!url) redirect("/app/planos?erro=mp");
  redirect(url);
}

export async function cancelSubscription() {
  const { company } = await requireCompany();
  if (!company.mp_preapproval_id) redirect("/app/planos");
  try {
    await cancelarAssinatura(company.mp_preapproval_id);
    await syncPreapproval(company.mp_preapproval_id);
  } catch (e) {
    redirect(`/app/planos?erro=mp&msg=${encodeURIComponent(e instanceof Error ? e.message : "")}`);
  }
  revalidatePath("/app/planos");
  redirect("/app/planos?cancelado=1");
}
