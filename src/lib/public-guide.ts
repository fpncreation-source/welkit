import "server-only";
import { createClient } from "./supabase/server";
import type { Company, Guide, SectionWithItems } from "./types";
import { loadTides } from "./tides";

/**
 * Carrega um guia pelo slug para o hóspede, pela função welkit_public_guide do banco
 * (só devolve se o guia estiver publicado e a empresa tiver plano anual válido ou estiver no teste).
 */
export async function loadPublicGuide(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("welkit_public_guide", { p_slug: slug });
  if (!data) return null;
  const d = data as { company: Company; guide: Guide; sections: SectionWithItems[] };
  return { ...d, tides: await loadTides(supabase, d.sections) };
}

export async function guideDefaultLocale(slug: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("welkit_guide_locale", { p_slug: slug });
  return (data as string | null) ?? null;
}
