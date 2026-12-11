"use client";
import type { Contact } from "@/lib/types";

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** Horário de atendimento do WhatsApp (mostrado no botão flutuante do guia). */
export function HoursFields({
  value, onChange, inherited,
}: {
  value: Contact;
  onChange: (patch: Partial<Contact>) => void;
  inherited?: Contact; // padrão da empresa (placeholder)
}) {
  const days = value.hours_days ?? inherited?.hours_days ?? "0123456";
  const toggle = (d: number) => {
    const set = new Set(days.split(""));
    if (set.has(String(d))) set.delete(String(d));
    else set.add(String(d));
    onChange({ hours_days: [...set].sort().join("") });
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Atendimento das</label>
          <input type="time" className="input" value={value.hours_start ?? ""} placeholder={inherited?.hours_start}
            onChange={(e) => onChange({ hours_start: e.target.value })} />
        </div>
        <div>
          <label className="label">Até</label>
          <input type="time" className="input" value={value.hours_end ?? ""} placeholder={inherited?.hours_end}
            onChange={(e) => onChange({ hours_end: e.target.value })} />
        </div>
      </div>
      <div>
        <span className="label">Dias</span>
        <div className="flex flex-wrap gap-1.5">
          {DAYS.map((d, i) => {
            const on = days.includes(String(i));
            return (
              <button key={d} type="button" onClick={() => toggle(i)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${on ? "bg-brand text-white ring-brand" : "bg-white text-ink/60 ring-ink/15"}`}>
                {d}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-xs text-ink/50">
        Aparece abaixo do botão flutuante do WhatsApp no guia, com o aviso “online agora” ou “fora do horário” (horário de Fortaleza).
        {inherited && " Deixe em branco para usar o horário da empresa."}
      </p>
    </div>
  );
}
