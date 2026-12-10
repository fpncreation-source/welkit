import "server-only";
import crypto from "node:crypto";

/**
 * Assinaturas do Welkit pelo Mercado Pago (preapproval sem plano associado).
 * Variáveis na Vercel: MP_ACCESS_TOKEN (conta da plataforma que recebe as mensalidades),
 * MP_WEBHOOK_SECRET (assinatura das notificações) e WELKIT_SECRET (segredo do servidor; o banco guarda só o hash).
 */
const API = "https://api.mercadopago.com";

export class ErroMp extends Error {
  constructor(public status: number, msg: string) {
    super(msg);
  }
}

export interface Preapproval {
  id: string;
  status: "pending" | "authorized" | "paused" | "cancelled";
  init_point?: string;
  external_reference?: string;
  payer_email?: string;
  reason?: string;
}

async function mp<T>(path: string, init: { method?: string; body?: unknown; idem?: string } = {}): Promise<T> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new ErroMp(503, "Pagamento ainda não configurado (MP_ACCESS_TOKEN).");
  const headers: Record<string, string> = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  if (init.idem) headers["X-Idempotency-Key"] = init.idem;
  const r = await fetch(API + path, {
    method: init.method ?? "GET",
    headers,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new ErroMp(r.status >= 500 ? 502 : r.status, j?.message || `Mercado Pago respondeu ${r.status}.`);
  return j as T;
}

/** external_reference = "empresa|plano|modalidade" */
export function refAssinatura(companyId: string, plan: string, modality: "pdf" | "online") {
  return `${companyId}|${plan}|${modality}`;
}
export function lerRef(ref?: string) {
  const [company, plan, modality] = String(ref || "").split("|");
  if (!/^[0-9a-f-]{36}$/i.test(company || "") || !plan || (modality !== "pdf" && modality !== "online")) return null;
  return { company, plan, modality: modality as "pdf" | "online" };
}

export function criarAssinatura(p: {
  reason: string;
  ref: string;
  payerEmail: string;
  valor: number;
  backUrl: string;
}) {
  return mp<Preapproval>("/preapproval", {
    method: "POST",
    idem: `${p.ref}-${Math.floor(Date.now() / 600000)}`,
    body: {
      reason: p.reason.slice(0, 250),
      external_reference: p.ref,
      payer_email: p.payerEmail,
      back_url: p.backUrl,
      status: "pending",
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: p.valor, currency_id: "BRL" },
    },
  });
}

export const buscarAssinatura = (id: string) => mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`);

export const cancelarAssinatura = (id: string) =>
  mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`, { method: "PUT", body: { status: "cancelled" } });

/** Confere o cabeçalho x-signature das notificações (mesma regra do AppTour). */
export function assinaturaValida(segredo: string, a: { xSignature: string | null; xRequestId: string | null; dataId: string | null }) {
  if (!segredo) return true;
  if (!a.xSignature) return false;
  const partes = Object.fromEntries(a.xSignature.split(",").map((p) => p.trim().split("=").map((s) => s.trim())));
  if (!partes.ts || !partes.v1) return false;
  const id = /^[a-z0-9]+$/i.test(a.dataId || "") ? String(a.dataId).toLowerCase() : a.dataId;
  let manifesto = "";
  if (id) manifesto += `id:${id};`;
  if (a.xRequestId) manifesto += `request-id:${a.xRequestId};`;
  manifesto += `ts:${partes.ts};`;
  const esperado = crypto.createHmac("sha256", segredo).update(manifesto).digest("hex");
  return esperado.length === partes.v1.length && crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(partes.v1));
}
