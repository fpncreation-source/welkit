"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, MessageCircle, Plus } from "lucide-react";
import { brl } from "@/lib/format";
import { planRequestLink } from "@/lib/contact-platform";
import { MAX_PROPERTIES, quote, sortTiers, tierLabel, type Addon, type PriceTier } from "@/lib/pricing";

const INCLUDED = [
  "Guia em 5 idiomas com tradução automática",
  "Link online + QR Code e PDF para imprimir",
  "Sua marca, cores, fotos e contato por unidade",
  "Extras da estadia com botão Pedir pelo WhatsApp",
  "Avaliação da estadia no Google, Tripadvisor e Airbnb",
];

export function PriceCalculator({
  tiers,
  addons = [],
  companyName = null,
  initialQty = 1,
  mode = "app",
  current = null,
}: {
  tiers: PriceTier[];
  addons?: Addon[];
  companyName?: string | null;
  initialQty?: number;
  mode?: "app" | "landing";
  current?: { qty: number; until: string | null } | null;
}) {
  const sorted = sortTiers(tiers);
  const [raw, setRaw] = useState(String(initialQty));
  const [picked, setPicked] = useState<string[]>([]);
  const q = quote(sorted, Number(raw));
  const set = (n: number) => setRaw(String(Math.min(MAX_PROPERTIES, Math.max(1, n))));
  const chosen = addons.filter((a) => picked.includes(a.key));
  const once = chosen.reduce((sum, a) => sum + a.price_cents, 0);
  const single = sorted.length === 1;
  const label =
    `${q.qty} ${q.qty === 1 ? "propriedade" : "propriedades"} · plano anual ${brl(q.total)}` +
    chosen.map((a) => ` + ${a.name} ${brl(a.price_cents)} (pagamento único)`).join("") +
    (once ? ` · total ${brl(q.total + once)}` : "");
  const link = planRequestLink(companyName, label);

  return (
    <div className="card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-[1.2fr_1fr]">
      <div className="p-6 sm:p-8">
        <p className="text-sm font-semibold text-brand">Plano anual Welkit</p>
        <h3 className="mt-1 font-display text-2xl font-semibold">Quantas propriedades você tem?</h3>
        <p className="mt-1 text-sm text-ink/60">Cada casa, apartamento ou hotel é uma propriedade com o seu próprio guia.</p>

        <div className="mt-6 flex items-center gap-3">
          <button type="button" aria-label="Menos" onClick={() => set(q.qty - 1)} className="btn-ghost size-11 p-0">
            <Minus className="size-4" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PROPERTIES}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            onBlur={() => set(Number(raw) || 1)}
            className="input w-24 text-center text-xl font-semibold"
            aria-label="Quantidade de propriedades"
          />
          <button type="button" aria-label="Mais" onClick={() => set(q.qty + 1)} className="btn-ghost size-11 p-0">
            <Plus className="size-4" />
          </button>
        </div>

        {single ? (
          <p className="mt-6 text-sm text-ink/70">
            <strong className="text-ink">{brl(sorted[0].price_cents_year)}</strong> por propriedade, por ano. Mesmo preço para cada propriedade adicional.
          </p>
        ) : (
        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
          {sorted.map((t, i) => {
            const on = q.unit === t.price_cents_year;
            return (
              <div key={t.from_qty} className={`rounded-xl px-2 py-3 ${on ? "bg-brand text-white" : "bg-sand text-ink/70"}`}>
                <p className="font-semibold">{tierLabel(sorted, i)}</p>
                <p className="mt-0.5">{brl(t.price_cents_year)}<span className="opacity-70">/ano cada</span></p>
              </div>
            );
          })}
        </div>
        )}

        {addons.length > 0 && (
          <div className="mt-6 space-y-2">
            {addons.map((a) => (
              <label key={a.key} className="flex cursor-pointer items-start gap-3 rounded-xl bg-sand px-3 py-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-[var(--color-brand)]"
                  checked={picked.includes(a.key)}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, a.key] : p.filter((k) => k !== a.key)))}
                />
                <span className="flex-1">
                  <span className="font-semibold">{a.name}</span>
                  {a.description && <span className="block text-xs text-ink/60">{a.description}</span>}
                </span>
                <span className="shrink-0 font-semibold">+ {brl(a.price_cents)}<span className="block text-right text-[11px] font-normal text-ink/55">único</span></span>
              </label>
            ))}
          </div>
        )}

        <ul className="mt-6 space-y-1.5 text-sm text-ink/70">
          {INCLUDED.map((t) => (
            <li key={t} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand" /> {t}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col justify-between gap-6 bg-sand/70 p-6 sm:p-8">
        <div>
          <p className="text-sm text-ink/60">
            {q.qty} × {brl(q.unit)}
          </p>
          <p className="mt-1 font-display text-4xl font-semibold">{brl(q.total)}<span className="text-base font-normal text-ink/60">/ano</span></p>
          <p className="mt-1 text-sm text-ink/60">equivale a {brl(q.monthly)}/mês · pagamento anual</p>
          {once > 0 && (
            <div className="mt-4 space-y-1 border-t border-ink/10 pt-3 text-sm">
              {chosen.map((a) => (
                <p key={a.key} className="flex justify-between gap-3 text-ink/70"><span>{a.name}</span><span>+ {brl(a.price_cents)}</span></p>
              ))}
              <p className="flex justify-between gap-3 font-semibold"><span>Total no primeiro pagamento</span><span>{brl(q.total + once)}</span></p>
            </div>
          )}
          {q.better && (
            <button
              type="button"
              onClick={() => set(q.better!.qty)}
              className="mt-4 w-full rounded-xl bg-coral/15 px-3 py-2 text-left text-sm text-ink ring-1 ring-coral/40"
            >
              Com <strong>{q.better.qty} propriedades</strong> você paga <strong>{brl(q.better.total)}</strong> — menos que {q.qty}. Usar {q.better.qty}?
            </button>
          )}
          {current && (
            <p className="mt-4 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-ink/10">
              Contratado hoje: <strong>{current.qty}</strong> {current.qty === 1 ? "propriedade" : "propriedades"}
              {current.until && <> · válido até <strong>{new Date(current.until + "T12:00:00").toLocaleDateString("pt-BR")}</strong></>}
            </p>
          )}
        </div>
        <div>
          {mode === "landing" ? (
            <Link href="/cadastro" className="btn-primary w-full py-3">Testar grátis por 24 horas</Link>
          ) : link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary w-full py-3">
              <MessageCircle className="size-4" /> {current ? "Alterar ou renovar" : "Contratar"}
            </a>
          ) : (
            <span className="block text-center text-sm text-ink/50">Contato em breve</span>
          )}
          <p className="mt-2 text-center text-xs text-ink/50">
            {mode === "landing"
              ? "Teste por 1 dia sem cartão. Depois, enviamos o link de pagamento pelo WhatsApp."
              : "Enviamos o link de pagamento pelo WhatsApp e ativamos o plano assim que for confirmado."}
          </p>
        </div>
      </div>
    </div>
  );
}
