import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { LOCALES, LOCALE_LABELS, type Locale } from "./i18n";

type Payload = Record<string, Record<string, string>>; // id -> {field: text}

/**
 * Traduz um lote de textos do idioma de origem para o idioma alvo.
 * Mantém as mesmas chaves; não traduz nomes próprios, endereços, senhas ou números.
 */
export async function translateBatch(payload: Payload, from: Locale, to: Locale): Promise<Payload> {
  const entries = Object.entries(payload).filter(([, fields]) =>
    Object.values(fields).some((v) => v && v.trim()),
  );
  if (!entries.length) return {};
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY não configurada");

  const client = new Anthropic();
  const input = Object.fromEntries(entries);
  const msg = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
    max_tokens: 16000,
    system:
      "You translate hospitality guest-guide content for vacation rentals and hotels. " +
      "Return ONLY a JSON object with exactly the same keys and nested field names as the input. " +
      "Translate naturally and warmly for tourists. Keep line breaks and simple markdown. " +
      "Do NOT translate: proper names of businesses, street names, addresses, Wi-Fi names, passwords, codes, phone numbers, URLs, prices.",
    messages: [
      {
        role: "user",
        content: `Translate from ${LOCALE_LABELS[from].name} to ${LOCALE_LABELS[to].name}.\n\n${JSON.stringify(input)}`,
      },
    ],
  });
  const text = msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("Resposta de tradução inválida");
  return JSON.parse(text.slice(start, end + 1)) as Payload;
}

export function targetLocales(from: Locale) {
  return LOCALES.filter((l) => l !== from);
}
