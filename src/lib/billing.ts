import "server-only";
import { createClient } from "@supabase/supabase-js";
import { buscarAssinatura, cancelarAssinatura, lerRef } from "./mercadopago";

/** Busca a assinatura no Mercado Pago e grava o estado na empresa (via função protegida por segredo). */
export async function syncPreapproval(id: string) {
  const sub = await buscarAssinatura(id);
  const ref = lerRef(sub.external_reference);
  if (!ref) return null;
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const { data: anterior, error } = await supabase.rpc("welkit_mp_sync", {
    p_segredo: process.env.WELKIT_SECRET,
    p_company: ref.company,
    p_preapproval: sub.id,
    p_status: sub.status,
    p_plan: ref.plan,
    p_modality: ref.modality,
    p_payer_email: sub.payer_email ?? null,
  });
  if (error) throw new Error(error.message);
  // Troca de plano: a assinatura nova foi autorizada, então cancela a antiga.
  if (sub.status === "authorized" && anterior && anterior !== sub.id) {
    await cancelarAssinatura(String(anterior)).catch((e) => console.error("[mp] cancelar anterior", e?.message));
  }
  return { sub, ref };
}
