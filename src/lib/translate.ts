import "server-only";
import type { Locale } from "./i18n";

type Payload = Record<string, Record<string, string>>; // id -> {campo: texto}

const ENDPOINT = "https://translation.googleapis.com/language/translate/v2";
const MAX_SEGMENTS = 100; // limite do Google: 128 textos por chamada
const MAX_CHARS = 25_000;

/**
 * Traduz um lote de textos com o Google Cloud Translation (v2, chave de API em GOOGLE_TRANSLATE_API_KEY).
 * Devolve as mesmas chaves e campos. Textos vazios não são enviados.
 */
export async function translateBatch(payload: Payload, from: Locale, to: Locale): Promise<Payload> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!key) throw new Error("GOOGLE_TRANSLATE_API_KEY não configurada");

  const refs: { id: string; field: string; text: string }[] = [];
  for (const [id, fields] of Object.entries(payload))
    for (const [field, text] of Object.entries(fields)) if (text && text.trim()) refs.push({ id, field, text });
  if (!refs.length) return {};

  // Agrupa em lotes que respeitam os limites da API
  const batches: (typeof refs)[] = [];
  let cur: typeof refs = [];
  let chars = 0;
  for (const r of refs) {
    if (cur.length && (cur.length >= MAX_SEGMENTS || chars + r.text.length > MAX_CHARS)) {
      batches.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(r);
    chars += r.text.length;
  }
  if (cur.length) batches.push(cur);

  const out: Payload = {};
  for (const batch of batches) {
    const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: batch.map((b) => b.text), source: from, target: to, format: "text" }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || `Google Translate respondeu ${res.status}`);
    const translations: { translatedText: string }[] = json?.data?.translations ?? [];
    batch.forEach((b, i) => {
      const t = translations[i]?.translatedText;
      if (t == null) return;
      (out[b.id] ??= {})[b.field] = t;
    });
  }
  return out;
}
