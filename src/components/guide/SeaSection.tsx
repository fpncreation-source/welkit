import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import { seaConfig, windyEmbed, windyLink } from "@/lib/regions";
import type { TideDay } from "@/lib/tides";

const BCP: Record<Locale, string> = { pt: "pt-BR", en: "en-GB", es: "es-ES", fr: "fr-FR", it: "it-IT" };

function dayLabel(date: string, idx: number, locale: Locale) {
  const t = ui(locale);
  if (idx === 0) return t.today;
  if (idx === 1) return t.tomorrow;
  const d = new Date(`${date}T12:00:00-03:00`);
  const txt = new Intl.DateTimeFormat(BCP[locale], { weekday: "short", day: "numeric", month: "short", timeZone: "America/Fortaleza" }).format(d);
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

function nextIndex(days: TideDay[]) {
  const now = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Fortaleza", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  const first = days[0];
  if (!first) return -1;
  return first.events.findIndex((e) => e.time >= now);
}

export function SeaSection({ data, tides, locale, accent }: { data: Record<string, string>; tides?: TideDay[]; locale: Locale; accent: string }) {
  const t = ui(locale);
  const cfg = seaConfig(data);
  const next = tides ? nextIndex(tides) : -1;

  return (
    <div className="mt-4 space-y-5">
      {cfg.tides && tides && tides.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold tracking-wide text-ink/60 uppercase">{t.tides}</h3>
          <div className="divide-y divide-black/5 rounded-2xl bg-black/[0.03]">
            {tides.map((d, di) => (
              <div key={d.date} className="flex items-start gap-3 px-3 py-2.5">
                <p className="w-16 shrink-0 pt-1 text-xs leading-tight font-semibold">{dayLabel(d.date, di, locale)}</p>
                <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                  {d.events.map((e, ei) => {
                    const isNext = di === 0 && ei === next;
                    const high = e.kind === "alta";
                    return (
                      <span
                        key={ei}
                        title={high ? t.highTide : t.lowTide}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs tabular-nums ${isNext ? "text-white" : high ? "bg-white font-semibold" : "bg-white/60 text-ink/60"}`}
                        style={isNext ? { background: accent } : undefined}
                      >
                        {high ? <ArrowUp className="size-3.5" style={isNext ? undefined : { color: accent }} /> : <ArrowDown className="size-3.5" />}
                        {e.time}
                        <span className={isNext ? "opacity-80" : "text-ink/45"}>{e.height.toFixed(1)}m</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink/55">
            <span className="inline-flex items-center gap-1"><ArrowUp className="size-3" style={{ color: accent }} />{t.highTide}</span>
            <span className="inline-flex items-center gap-1"><ArrowDown className="size-3" />{t.lowTide}</span>
            {next >= 0 && <span className="inline-flex items-center gap-1"><span className="inline-block size-2 rounded-full" style={{ background: accent }} />{t.nextTide}</span>}
          </p>
          <p className="mt-2 text-[11px] text-ink/50">{t.tideNote.replace("{r}", cfg.regionName).replace("{s}", cfg.stationName)}</p>
        </div>
      )}

      {cfg.wind && (
        <div>
          <h3 className="mb-2 text-sm font-semibold tracking-wide text-ink/60 uppercase">{t.wind}</h3>
          <iframe
            src={windyEmbed(cfg.lat, cfg.lon)}
            title={t.windForecast}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl border-0 bg-black/5"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <a href={cfg.windUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: accent }}>
              <ExternalLink className="size-4" /> {t.windForecast}{cfg.windName ? ` · ${cfg.windName}` : ""}
            </a>
            <a href={windyLink(cfg.lat, cfg.lon)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold">
              {t.openWindy}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
