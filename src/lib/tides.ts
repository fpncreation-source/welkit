import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { seaConfig } from "./regions";
import type { SectionWithItems } from "./types";

export interface TideEvent { time: string; kind: "alta" | "baixa"; height: number }
export interface TideDay { date: string; events: TideEvent[] }
export type TidesBySection = Record<string, TideDay[]>;

export function todayFortaleza() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(new Date());
}

/** Busca a tábua para cada seção "Marés e vento" com marés ligadas. */
export async function loadTides(supabase: SupabaseClient, sections: SectionWithItems[], days = 3): Promise<TidesBySection> {
  const out: TidesBySection = {};
  const from = todayFortaleza();
  await Promise.all(
    sections
      .filter((s) => s.kind === "sea" && s.visible)
      .map(async (s) => {
        const cfg = seaConfig(s.data);
        if (!cfg.tides) return;
        const { data } = await supabase.rpc("welkit_tides", {
          p_station: cfg.station, p_correction: cfg.correction, p_from: from, p_days: days,
        });
        const byDay = new Map<string, TideEvent[]>();
        for (const r of (data ?? []) as { dia: string; hora: string; tipo: "alta" | "baixa"; altura: number }[]) {
          if (!byDay.has(r.dia)) byDay.set(r.dia, []);
          byDay.get(r.dia)!.push({ time: r.hora, kind: r.tipo, height: Number(r.altura) });
        }
        out[s.id] = [...byDay.entries()].map(([date, events]) => ({ date, events }));
      }),
  );
  return out;
}
