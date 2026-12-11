/** Utilitários do horário de atendimento (America/Fortaleza). */
export function formatDays(days: string | undefined, names: string[], everyDay: string) {
  const set = [...new Set((days ?? "").replace(/\D/g, "").split("").map(Number))].filter((d) => d >= 0 && d <= 6).sort();
  if (!set.length || set.length === 7) return everyDay;
  // agrupa sequências (seg–sex)
  const parts: string[] = [];
  let i = 0;
  while (i < set.length) {
    let j = i;
    while (j + 1 < set.length && set[j + 1] === set[j] + 1) j++;
    parts.push(j - i >= 2 ? `${names[set[i]]}–${names[set[j]]}` : set.slice(i, j + 1).map((d) => names[d]).join(", "));
    i = j + 1;
  }
  return parts.join(", ");
}

export function hhmm(v?: string) {
  const m = /^(\d{1,2}):?(\d{2})?$/.exec((v ?? "").trim());
  if (!m) return null;
  const h = Math.min(23, Number(m[1])), mi = Math.min(59, Number(m[2] ?? 0));
  return { h, mi, min: h * 60 + mi, label: `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}` };
}

export function nowFortaleza(d = new Date()) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Fortaleza", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const parts = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  return { weekday: wd, min: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** true/false se está dentro do horário; null se não há horário configurado. */
export function isOpen(start?: string, end?: string, days?: string, d = new Date()) {
  const s = hhmm(start), e = hhmm(end);
  if (!s || !e) return null;
  const n = nowFortaleza(d);
  const daySet = (days ?? "").replace(/\D/g, "");
  const dayOk = (wd: number) => !daySet || daySet.includes(String(wd));
  if (s.min <= e.min) return dayOk(n.weekday) && n.min >= s.min && n.min < e.min;
  // atravessa a meia-noite (ex.: 18:00–02:00)
  return (dayOk(n.weekday) && n.min >= s.min) || (dayOk((n.weekday + 6) % 7) && n.min < e.min);
}
