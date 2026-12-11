import { Globe, Home, LayoutGrid, Mail, MapPin, MessageCircle, Navigation, Phone, Star } from "lucide-react";
import { SectionIcon } from "@/components/Icon";
import { RichText } from "./RichText";
import { CopyButton } from "./CopyButton";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { SeaSection } from "./SeaSection";
import type { TidesBySection } from "@/lib/tides";
import { LOCALES, LOCALE_LABELS, tr, ui, type Locale } from "@/lib/i18n";
import { SECTION_BY_KIND } from "@/lib/sections";
import { resolveTheme } from "@/lib/theme";
import { resolveContact } from "@/lib/contact";
import { routeLinks, waLink } from "@/lib/format";
import { formatDays } from "@/lib/hours";
import type { Company, Contact, Guide, SectionWithItems } from "@/lib/types";

interface Props {
  company: Company;
  guide: Guide;
  sections: SectionWithItems[];
  locale: Locale;
  /** Base para os links de idioma, ex.: "/g/casa-mare" → "/g/casa-mare/en" */
  basePath: string;
  embedded?: boolean;
  tides?: TidesBySection;
}

export function GuideView({ company, guide, sections, locale, basePath, embedded, tides }: Props) {
  const t = ui(locale);
  const theme = resolveTheme(company, guide);
  const contact = resolveContact(company, guide);
  const visible = sections.filter((s) => s.visible);
  const route = routeLinks(guide.address, guide.maps_url);
  const title = (s: SectionWithItems) => tr(s.content, locale, "title", guide.default_locale) || SECTION_BY_KIND[s.kind]?.titles[locale] || "";
  const navSections = visible.filter((s) => SECTION_BY_KIND[s.kind]?.inBottomNav).slice(0, 3);
  const hasCover = guide.show_cover_photo && guide.cover_url;

  return (
    <div
      className="min-h-screen pb-44"
      style={{ background: theme.secondary, ["--p" as string]: theme.primary, ["--a" as string]: theme.accent }}
      lang={locale}
    >
      <div className="mx-auto max-w-xl">
        {/* Capa */}
        <header id="inicio" className="relative overflow-hidden" style={{ background: theme.primary, color: theme.onPrimary }}>
          {hasCover && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={guide.cover_url!} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/70" />
            </>
          )}
          <div className={`relative flex flex-col px-6 pt-5 pb-8 ${hasCover ? "min-h-[22rem] text-white" : "min-h-[15rem]"}`}>
            <div className="flex items-start justify-between gap-3">
              {guide.show_logo && company.logo_url ? (
                <div className="rounded-2xl bg-white p-2 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={company.logo_url} alt={company.name} className="h-10 w-auto max-w-[140px] object-contain" />
                </div>
              ) : (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">{company.name}</span>
              )}
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">
                  <Globe className="size-3.5" /> {LOCALE_LABELS[locale].flag} {LOCALE_LABELS[locale].short}
                </summary>
                <div className="absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-xl bg-white text-sm text-ink shadow-xl">
                  {LOCALES.map((l) => (
                    <a
                      key={l}
                      href={`${basePath}/${l}`}
                      className={`flex items-center gap-2 px-3 py-2 hover:bg-black/5 ${l === locale ? "font-semibold" : ""}`}
                    >
                      <span>{LOCALE_LABELS[l].flag}</span> {LOCALE_LABELS[l].name}
                    </a>
                  ))}
                </div>
              </details>
            </div>
            <div className="mt-auto pt-10">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">{t.welcomeGuide}</p>
              <h1 className="mt-1 font-display text-4xl leading-tight font-semibold">{guide.name}</h1>
              {tr(guide.content, locale, "subtitle", guide.default_locale) && (
                <p className="mt-2 max-w-sm text-sm opacity-90">{tr(guide.content, locale, "subtitle", guide.default_locale)}</p>
              )}
            </div>
          </div>
        </header>

        {/* Atalhos */}
        <nav id="secoes" aria-label={t.sections} className="grid grid-cols-3 gap-2.5 px-4 pt-5">
          {visible.map((s) => (
            <a
              key={s.id}
              href={`#s-${s.id}`}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-2 py-3.5 text-center text-[12px] leading-tight font-semibold shadow-sm"
            >
              <span className="flex size-9 items-center justify-center rounded-full" style={{ background: `${theme.primary}14`, color: theme.primary }}>
                <SectionIcon name={s.icon || SECTION_BY_KIND[s.kind]?.icon} className="size-[18px]" />
              </span>
              {title(s)}
            </a>
          ))}
        </nav>

        {/* Seções */}
        <div className="space-y-4 px-4 pt-6">
          {visible.map((s) => (
            <section key={s.id} id={`s-${s.id}`} className="scroll-mt-4 overflow-hidden rounded-3xl bg-white shadow-sm">
              {s.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img loading="lazy" decoding="async" src={s.image_url} alt="" className="aspect-[16/9] w-full object-cover" />
              )}
              <div className="p-5">
                <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold" style={{ color: theme.primary }}>
                  <SectionIcon name={s.icon || SECTION_BY_KIND[s.kind]?.icon} className="size-5" />
                  {title(s)}
                </h2>
                {s.kind === "review" && (
                  <RichText text={tr(s.content, locale, "body", guide.default_locale)} className="mt-3 text-[15px] text-ink/85" />
                )}
                {s.kind === "sea" ? (
                  <SeaSection data={s.data} tides={tides?.[s.id]} locale={locale} accent={theme.accent} />
                ) : (
                  <SectionExtras s={s} locale={locale} guide={guide} contact={contact} route={route} accent={theme.accent} />
                )}
                {s.kind !== "review" && (
                  <RichText text={tr(s.content, locale, "body", guide.default_locale)} className="mt-3 text-[15px] text-ink/85" />
                )}
                {s.items.length > 0 && <Items s={s} locale={locale} fallback={guide.default_locale} accent={theme.accent} whatsapp={contact.whatsapp} guideName={guide.name} />}
              </div>
            </section>
          ))}
        </div>

        <footer className="px-6 pt-8 pb-4 text-center text-xs text-ink/45">
          {company.name} · {t.madeWith}
        </footer>
      </div>

      {contact.whatsapp && (
        <FloatingWhatsApp
          phone={contact.whatsapp}
          guideName={guide.name}
          start={contact.hours_start}
          end={contact.hours_end}
          days={contact.hours_days}
          raised
          t={{
            talkToUs: t.talkToUs, serviceHours: t.serviceHours, everyDay: t.everyDay, onlineNow: t.onlineNow,
            offlineUntil: t.offlineUntil, offline: t.offline, waGreeting: t.waGreeting, days: t.days,
          }}
        />
      )}

      {/* Navegação inferior */}
      <nav
        className={`${embedded ? "sticky" : "fixed"} inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 backdrop-blur`}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex max-w-xl justify-around px-2 py-1.5 text-[11px] font-semibold">
          <a href="#inicio" className="flex flex-1 flex-col items-center gap-0.5 py-1" style={{ color: theme.primary }}>
            <Home className="size-5" /> {t.home}
          </a>
          {navSections.map((s) => (
            <a key={s.id} href={`#s-${s.id}`} className="flex flex-1 flex-col items-center gap-0.5 py-1 text-ink/70">
              <SectionIcon name={s.icon || SECTION_BY_KIND[s.kind]?.icon} className="size-5" />
              <span className="max-w-[5.5rem] truncate">{title(s)}</span>
            </a>
          ))}
          <a href="#secoes" className="flex flex-1 flex-col items-center gap-0.5 py-1 text-ink/70">
            <LayoutGrid className="size-5" /> {t.more}
          </a>
        </div>
      </nav>
    </div>
  );
}

const REVIEW_SITES = [
  { key: "google_url", name: "Google" },
  { key: "tripadvisor_url", name: "Tripadvisor" },
  { key: "airbnb_url", name: "Airbnb" },
  { key: "booking_url", name: "Booking" },
];

function SectionExtras({
  s, locale, guide, contact, route, accent,
}: {
  s: SectionWithItems;
  locale: Locale;
  guide: Guide;
  contact: Contact;
  route: ReturnType<typeof routeLinks>;
  accent: string;
}) {
  const t = ui(locale);
  const d = s.data || {};

  if (s.kind === "wifi" && (d.network || d.password))
    return (
      <div className="mt-4 space-y-2 rounded-2xl bg-black/[0.03] p-4">
        {d.network && (
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-[11px] tracking-wide text-ink/50 uppercase">{t.network}</p><p className="font-mono text-base font-semibold">{d.network}</p></div>
            <CopyButton value={d.network} label={t.copy} done={t.copied} />
          </div>
        )}
        {d.password && (
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-[11px] tracking-wide text-ink/50 uppercase">{t.password}</p><p className="font-mono text-base font-semibold break-all">{d.password}</p></div>
            <CopyButton value={d.password} label={t.copy} done={t.copied} />
          </div>
        )}
      </div>
    );

  if ((s.kind === "checkin" || s.kind === "checkout") && d.time)
    return <p className="mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: accent }}>{d.time}</p>;

  if (s.kind === "how_to_arrive" && route)
    return (
      <div className="mt-4 space-y-3">
        {guide.address && (
          <p className="flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0" /> {guide.address}</p>
        )}
        {route.embed && (
          <iframe
            src={route.embed}
            title={t.viewOnMap}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl border-0"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <a href={route.google} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: accent }}>
            <Navigation className="size-4" /> {t.openRoute}
          </a>
          <a href={route.waze} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold">
            {t.openWaze}
          </a>
        </div>
      </div>
    );

  if (s.kind === "review") {
    const links = REVIEW_SITES.filter((r) => d[r.key]);
    if (!links.length) return null;
    return (
      <div className="mt-4 flex flex-col gap-2">
        {links.map((r, i) => (
          <a
            key={r.key}
            href={d[r.key]}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${i === 0 ? "text-white" : "bg-black/5"}`}
            style={i === 0 ? { background: accent } : undefined}
          >
            <Star className="size-4" /> {t.reviewOn.replace("{p}", r.name)}
          </a>
        ))}
      </div>
    );
  }

  if (s.kind === "host") return <ContactButtons contact={contact} locale={locale} accent={accent} />;
  return null;
}

export function ContactButtons({ contact, locale, accent }: { contact: Contact; locale: Locale; accent: string }) {
  const t = ui(locale);
  return (
    <div className="mt-4 space-y-3">
      {contact.name && <p className="font-semibold">{contact.name}</p>}
      {contact.hours_start && contact.hours_end && (
        <p className="text-sm text-ink/60">
          {t.serviceHours}: {contact.hours_start}–{contact.hours_end} · {formatDays(contact.hours_days, t.days.split(","), t.everyDay)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {contact.whatsapp && (
          <a href={waLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: "#25D366" }}>
            <MessageCircle className="size-4" /> {t.whatsapp}
          </a>
        )}
        {contact.phone && (
          <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: accent }}>
            <Phone className="size-4" /> {t.call}
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold">
            <Mail className="size-4" /> {t.email}
          </a>
        )}
        {contact.website && (
          <a href={contact.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold">
            <Globe className="size-4" /> {t.website}
          </a>
        )}
      </div>
    </div>
  );
}

function Items({
  s, locale, fallback, accent, whatsapp, guideName,
}: { s: SectionWithItems; locale: Locale; fallback: Locale; accent: string; whatsapp?: string; guideName: string }) {
  const t = ui(locale);
  const mode = SECTION_BY_KIND[s.kind]?.items ?? "place";

  if (mode === "extra")
    return (
      <div className="mt-4 space-y-3">
        {s.items.map((it) => {
          const name = tr(it.content, locale, "title", fallback);
          const href = whatsapp
            ? `${waLink(whatsapp)}?text=${encodeURIComponent(t.waOrder.replace("{n}", guideName).replace("{i}", name + (it.price ? ` (${it.price})` : "")))}`
            : null;
          return (
            <article key={it.id} className="flex gap-3 overflow-hidden rounded-2xl border border-black/5 p-3">
              {it.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img loading="lazy" decoding="async" src={it.image_url} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{name}</h3>
                  {it.price && <span className="shrink-0 text-sm font-semibold" style={{ color: accent }}>{it.price}</span>}
                </div>
                <RichText text={tr(it.content, locale, "description", fallback)} className="mt-0.5 text-sm text-ink/70" />
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white"
                    style={{ background: "#25D366" }}
                  >
                    <MessageCircle className="size-4" /> {t.order}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );

  if (mode === "phone")
    return (
      <ul className="mt-3 divide-y divide-black/5">
        {s.items.map((it) => (
          <li key={it.id} className="flex items-center justify-between gap-3 py-2.5">
            <div>
              <p className="font-semibold">{tr(it.content, locale, "title", fallback)}</p>
              {tr(it.content, locale, "description", fallback) && <p className="text-xs text-ink/55">{tr(it.content, locale, "description", fallback)}</p>}
            </div>
            {it.phone && (
              <a href={`tel:${it.phone.replace(/[^\d+]/g, "")}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-white" style={{ background: accent }}>
                <Phone className="size-3.5" /> {it.phone}
              </a>
            )}
          </li>
        ))}
      </ul>
    );

  return (
    <div className="mt-4 space-y-3">
      {s.items.map((it) => (
        <article key={it.id} className="overflow-hidden rounded-2xl border border-black/5">
          {it.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img loading="lazy" decoding="async" src={it.image_url} alt="" className={`w-full object-cover ${mode === "equipment" ? "aspect-[4/3] bg-white object-contain" : "aspect-[16/9]"}`} />
          )}
          <div className="p-4">
            <h3 className="font-semibold">{tr(it.content, locale, "title", fallback)}</h3>
            <RichText text={tr(it.content, locale, "description", fallback)} className="mt-1 text-sm text-ink/75" />
            {(it.address || it.url || it.phone) && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                {it.address && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(it.address)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1.5">
                    <MapPin className="size-3.5" /> {t.viewOnMap}
                  </a>
                )}
                {it.url && (
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1.5">
                    <Globe className="size-3.5" /> {t.website}
                  </a>
                )}
                {it.phone && (
                  <a href={`tel:${it.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1.5">
                    <Phone className="size-3.5" /> {it.phone}
                  </a>
                )}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
