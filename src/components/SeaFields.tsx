"use client";
import { REGIONS, TIDE_STATIONS, seaConfig } from "@/lib/regions";

/** Configuração da seção "Marés e vento". */
export function SeaFields({ data, onChange }: { data: Record<string, string>; onChange: (d: Record<string, string>) => void }) {
  const cfg = seaConfig(data);
  const set = (k: string, v: string) => onChange({ ...data, [k]: v });
  return (
    <div className="space-y-4 rounded-xl bg-sand/60 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Região</label>
          <select className="input" value={data.region ?? REGIONS[0].key}
            onChange={(e) => onChange({ ...data, region: e.target.value, correction: "", lat: "", lon: "", wind_url: "", station: "" })}>
            {REGIONS.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col justify-end gap-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.tides} onChange={(e) => set("tides", e.target.checked ? "on" : "off")} /> Mostrar tábua de marés</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.wind} onChange={(e) => set("wind", e.target.checked ? "on" : "off")} /> Mostrar condições de vento</label>
        </div>
      </div>
      <details>
        <summary className="cursor-pointer text-xs font-semibold text-brand">Ajustes avançados para o local exato</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Estação de maré</label>
            <select className="input" value={cfg.station} onChange={(e) => set("station", e.target.value)}>
              {TIDE_STATIONS.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Correção (min)</label>
            <input className="input" type="number" min={-240} max={240} value={data.correction ?? ""} placeholder={String(cfg.correction)}
              onChange={(e) => set("correction", e.target.value)} />
          </div>
          <div>
            <label className="label">Link da previsão de vento</label>
            <input className="input" value={data.wind_url ?? ""} placeholder={cfg.windUrl} onChange={(e) => set("wind_url", e.target.value)} />
          </div>
          <div>
            <label className="label">Latitude</label>
            <input className="input" value={data.lat ?? ""} placeholder={String(cfg.lat)} onChange={(e) => set("lat", e.target.value)} />
          </div>
          <div>
            <label className="label">Longitude</label>
            <input className="input" value={data.lon ?? ""} placeholder={String(cfg.lon)} onChange={(e) => set("lon", e.target.value)} />
          </div>
        </div>
        <p className="mt-2 text-xs text-ink/50">
          A correção soma minutos à maré da estação de referência (positivo se a maré chega depois no seu local).
        </p>
      </details>
    </div>
  );
}
