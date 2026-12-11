import { DEFAULT_ADDONS, DEFAULT_TIERS, type Addon, type PriceTier } from "./pricing";
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Company, Guide, Item, Plan, SectionWithItems } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  return { supabase, user };
}

export async function requireCompany() {
  const { supabase, user } = await requireUser();
  // Cria a empresa no primeiro acesso (o login é compartilhado com outros apps, então não há gatilho no cadastro)
  const { data: companyId, error } = await supabase.rpc("welkit_my_company");
  if (error || !companyId) redirect("/entrar?erro=sem-empresa");
  const { data: company } = await supabase.from("welkit_companies").select("*").eq("id", companyId).single();
  if (!company) redirect("/entrar?erro=sem-empresa");
  return { supabase, user, company: company as Company };
}

export async function getPlans(supabase: SupabaseClient): Promise<Plan[]> {
  const { data } = await supabase.from("welkit_plans").select("*").order("sort");
  return (data ?? []) as Plan[];
}

export async function getPriceTiers(supabase: SupabaseClient): Promise<PriceTier[]> {
  const { data } = await supabase.from("welkit_price_tiers").select("from_qty, price_cents_year").order("from_qty");
  return data?.length ? (data as PriceTier[]) : DEFAULT_TIERS;
}

export async function getAddons(supabase: SupabaseClient): Promise<Addon[]> {
  const { data, error } = await supabase.from("welkit_addons").select("key, name, description, price_cents").order("sort");
  return !error && data?.length ? (data as Addon[]) : DEFAULT_ADDONS;
}

export async function loadGuideTree(supabase: SupabaseClient, guideId: string) {
  const { data: guide } = await supabase.from("welkit_guides").select("*").eq("id", guideId).maybeSingle();
  if (!guide) return null;
  const { data: sections } = await supabase
    .from("welkit_guide_sections")
    .select("*")
    .eq("guide_id", guideId)
    .order("position");
  const ids = (sections ?? []).map((s) => s.id);
  const { data: items } = ids.length
    ? await supabase.from("welkit_section_items").select("*").in("section_id", ids).order("position")
    : { data: [] as Item[] };
  const tree: SectionWithItems[] = (sections ?? []).map((s) => ({
    ...s,
    items: (items ?? []).filter((i) => i.section_id === s.id),
  }));
  return { guide: guide as Guide, sections: tree };
}
