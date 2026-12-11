import "server-only";
import type { Locale } from "./i18n";

type Payload = Record<string, Record<string, string>>; // id -> {campo: texto}

/**
 * Tradução automática pelo Google Tradutor.
 *
 * Padrão: serviço gratuito do Google Tradutor (o mesmo usado pelo widget do site Visit-amontada),
 * sem chave e sem conta no Google Cloud. Se um dia GOOGLE_TRANSLATE_API_KEY for configurada,
 * passa a usar a API oficial (Cloud Translation), com cota e SLA.
 */
export async function translateBatch(payload: Payload, from: Locale, to: Locale): Promise<Payload> {
  const refs: { id: string; field: string; text: string }[] = [];
  for (const [id, fields] of Object.entries(payload))
    for (const [field, text] of Object.entries(fields)) if (text && text.trim()) refs.push({ id, field, text });
  if (!refs.length) return {};

  const texts = process.env.GOOGLE_TRANSLATE_API_KEY
    ? await translateOfficial(refs.map((r) => r.text), from, to)
    : await mapLimit(refs, 4, (r) => translateFree(r.text, from, to));

  const out: Payload = {};
  refs.forEach((r, i) => {
    const t = texts[i];
    if (t != null) (out[r.id] ??= {})[r.field] = fixMarkdown(t);
  });
  return out;
}

// ---------------------------------------------------------------- gratuito (sem chave)

const FREE_URL = "https://translate.googleapis.com/translate_a/single";
const CHUNK = 4500;

async function translateFree(text: string, from: Locale, to: Locale): Promise<string> {
  const parts = splitText(text, CHUNK);
  const out: string[] = [];
  for (const part of parts) out.push(await freeRequest(part, from, to));
  return out.join("\n\n");
}

async function freeRequest(q: string, sl: string, tl: string, attempt = 0): Promise<string> {
  const url = `${FREE_URL}?client=gtx&sl=${sl}&tl=${tl}&dt=t`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: new URLSearchParams({ q }).toString(),
    cache: "no-store",
  });
  if ((res.status === 429 || res.status >= 500) && attempt < 3) {
    await sleep(800 * 2 ** attempt);
    return freeRequest(q, sl, tl, attempt + 1);
  }
  if (!res.ok) throw new Error(`Google Tradutor indisponível agora (${res.status}). Tente novamente em alguns minutos.`);
  const json = (await res.json()) as unknown;
  // Formato: [[["texto traduzido","original",...], ...], ...]
  const segs = Array.isArray(json) && Array.isArray(json[0]) ? (json[0] as unknown[]) : [];
  const translated = segs.map((s) => (Array.isArray(s) && typeof s[0] === "string" ? s[0] : "")).join("");
  if (!translated) throw new Error("Resposta inesperada do Google Tradutor.");
  return translated;
}

// ---------------------------------------------------------------- oficial (opcional, com chave)

async function translateOfficial(texts: string[], from: Locale, to: Locale): Promise<string[]> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY!;
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 100) {
    const batch = texts.slice(i, i + 100);
    const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: batch, source: from, target: to, format: "text" }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || `Google Translate respondeu ${res.status}`);
    out.push(...(json?.data?.translations ?? []).map((t: { translatedText: string }) => t.translatedText));
  }
  return out;
}

// ---------------------------------------------------------------- utilitários

/** Divide em pedaços por parágrafo, sem passar do limite. */
export function splitText(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const paras = text.split(/\n{2,}/);
  const out: string[] = [];
  let cur = "";
  for (const p of paras) {
    if (p.length > max) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max));
      continue;
    }
    if (cur && cur.length + 2 + p.length > max) {
      out.push(cur);
      cur = "";
    }
    cur = cur ? `${cur}\n\n${p}` : p;
  }
  if (cur) out.push(cur);
  return out;
}

/** O tradutor às vezes insere espaços dentro de **negrito** e antes de marcadores de lista. */
export function fixMarkdown(s: string) {
  return s
    .replace(/\*\*\s+([^*\n]+?)\s+\*\*/g, "**$1**")
    .replace(/\*\*\s+([^*\n]+?)\*\*/g, "**$1**")
    .replace(/\*\*([^*\n]+?)\s+\*\*/g, "**$1**")
    .replace(/^\s*-\s*(?=\S)/gm, "- ");
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
