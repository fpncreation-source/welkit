"use client";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/format";
import { formatDays, hhmm, isOpen } from "@/lib/hours";

interface Labels {
  talkToUs: string; serviceHours: string; everyDay: string; onlineNow: string; offlineUntil: string; offline: string;
  waGreeting: string; days: string;
}

export function FloatingWhatsApp({
  phone, guideName, start, end, days, t, raised,
}: {
  phone: string; guideName: string; start?: string; end?: string; days?: string; t: Labels; raised?: boolean;
}) {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const tick = () => setOpen(isOpen(start, end, days));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [start, end, days]);

  const s = hhmm(start), e = hhmm(end);
  const hours = s && e ? `${s.label}–${e.label}` : null;
  const dayText = formatDays(days, t.days.split(","), t.everyDay);
  const href = `${waLink(phone)}?text=${encodeURIComponent(t.waGreeting.replace("{n}", guideName))}`;

  return (
    <div className={`fixed right-3 z-40 flex flex-col items-end gap-1.5 ${raised ? "bottom-[76px]" : "bottom-4"}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.talkToUs}
        className="flex items-center gap-2 rounded-full bg-[#25D366] py-3 pr-4 pl-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition active:scale-95"
      >
        <svg viewBox="0 0 32 32" className="size-6" fill="currentColor" aria-hidden>
          <path d="M16.004 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16.004 3Zm0 23.6c-1.98 0-3.92-.53-5.62-1.54l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.58 10.58 0 0 1 5.4 16c0-5.85 4.76-10.6 10.6-10.6 5.85 0 10.6 4.75 10.6 10.6 0 5.85-4.75 10.6-10.6 10.6Zm5.82-7.94c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
        </svg>
        {t.talkToUs}
      </a>
      {hours && (
        <div className="max-w-[16rem] rounded-2xl bg-white/95 px-3 py-1.5 text-right text-[11px] leading-snug text-ink shadow-md backdrop-blur">
          <p className="font-semibold">
            {t.serviceHours}: {hours} · {dayText}
          </p>
          {open !== null && (
            <p className={`flex items-center justify-end gap-1 ${open ? "text-emerald-700" : "text-ink/60"}`}>
              <span className={`inline-block size-1.5 rounded-full ${open ? "bg-emerald-500" : "bg-ink/30"}`} />
              {open ? t.onlineNow : s ? t.offlineUntil.replace("{t}", s.label) : t.offline}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
