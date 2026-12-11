import { Document, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { tr, ui, type Locale } from "@/lib/i18n";
import { SECTION_BY_KIND } from "@/lib/sections";
import type { Company, Contact, Guide, SectionWithItems } from "@/lib/types";
import type { Theme } from "@/lib/theme";
import { parseBlocks } from "@/components/guide/RichText";
import type { TidesBySection } from "@/lib/tides";
import { seaConfig } from "@/lib/regions";
import { formatDays } from "@/lib/hours";

export interface PdfProps {
  company: Company;
  guide: Guide;
  sections: SectionWithItems[];
  locale: Locale;
  theme: Theme;
  contact: Contact;
  routeQr: string | null; // data URL
  onlineQr: string | null; // data URL
  onlineUrl: string | null;
  tides?: TidesBySection;
  windQr?: Record<string, string>; // section id -> QR data URL
}

function stripBold(s: string) {
  return s.replace(/\*\*([^*]+)\*\*/g, "$1");
}

function Body({ text, size = 10.5 }: { text?: string; size?: number }) {
  return (
    <>
      {parseBlocks(text).map((b, i) =>
        b.type === "ul" ? (
          <View key={i} style={{ marginBottom: 6 }}>
            {b.lines.map((l, j) => (
              <View key={j} style={{ flexDirection: "row", marginBottom: 2 }}>
                <Text style={{ width: 10, fontSize: size }}>•</Text>
                <Text style={{ flex: 1, fontSize: size, lineHeight: 1.45 }}>{stripBold(l)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text key={i} style={{ fontSize: size, lineHeight: 1.5, marginBottom: 6 }}>
            {stripBold(b.lines.join("\n"))}
          </Text>
        ),
      )}
    </>
  );
}

export function GuidePdf({ company, guide, sections, locale, theme, contact, routeQr, onlineQr, onlineUrl, tides, windQr }: PdfProps) {
  const t = ui(locale);
  const fb = guide.default_locale;
  const s = StyleSheet.create({
    page: { fontFamily: "Helvetica", color: "#1b1b1f", backgroundColor: "#ffffff", paddingTop: 48, paddingBottom: 56, paddingHorizontal: 48 },
    h2: { fontFamily: "Helvetica-Bold", fontSize: 16, color: theme.primary, marginBottom: 8 },
    small: { fontSize: 8.5, color: "#6b6b73" },
    chip: { alignSelf: "flex-start", backgroundColor: theme.accent, color: "#fff", fontSize: 10, fontFamily: "Helvetica-Bold", paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8, marginBottom: 8 },
    box: { backgroundColor: theme.secondary, borderRadius: 8, padding: 10, marginBottom: 8 },
  });
  const visible = sections.filter((x) => x.visible);
  const hasCover = guide.show_cover_photo && !!guide.cover_url;
  const title = (x: SectionWithItems) => tr(x.content, locale, "title", fb) || SECTION_BY_KIND[x.kind]?.titles[locale] || "";

  return (
    <Document title={`${t.welcomeGuide} — ${guide.name}`} author={company.name} language={locale}>
      {/* Capa */}
      <Page size="A4" style={{ backgroundColor: theme.primary, position: "relative" }}>
        {hasCover && (
          <>
            { }
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={guide.cover_url!} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </View>
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#000", opacity: 0.35 }} />
          </>
        )}
        <View style={{ position: "absolute", top: 48, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between" }}>
          {guide.show_logo && company.logo_url ? (
            <View style={{ backgroundColor: "#fff", borderRadius: 10, padding: 8 }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={company.logo_url} style={{ height: 44, maxWidth: 160, objectFit: "contain" }} />
            </View>
          ) : (
            <Text style={{ color: hasCover ? "#fff" : theme.onPrimary, fontFamily: "Helvetica-Bold", fontSize: 12 }}>{company.name}</Text>
          )}
        </View>
        <View style={{ position: "absolute", left: 48, right: 48, bottom: 64 }}>
          <Text style={{ color: hasCover ? "#fff" : theme.onPrimary, fontSize: 11, letterSpacing: 3, textTransform: "uppercase", opacity: 0.85 }}>
            {t.welcomeGuide}
          </Text>
          <Text style={{ color: hasCover ? "#fff" : theme.onPrimary, fontFamily: "Times-Bold", fontSize: 40, marginTop: 6 }}>{guide.name}</Text>
          {tr(guide.content, locale, "subtitle", fb) ? (
            <Text style={{ color: hasCover ? "#fff" : theme.onPrimary, fontSize: 13, marginTop: 8, opacity: 0.9 }}>
              {tr(guide.content, locale, "subtitle", fb)}
            </Text>
          ) : null}
          {onlineQr && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 28 }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={onlineQr} style={{ width: 70, height: 70, backgroundColor: "#fff", padding: 4, borderRadius: 6 }} />
              <Text style={{ color: hasCover ? "#fff" : theme.onPrimary, fontSize: 10, marginLeft: 12, maxWidth: 220 }}>{t.scanOnline}</Text>
            </View>
          )}
        </View>
      </Page>

      {/* Conteúdo */}
      <Page size="A4" style={s.page}>
        <View fixed style={{ position: "absolute", top: 20, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={s.small}>{guide.name}</Text>
          <Text style={s.small}>{company.name}</Text>
        </View>

        {visible.map((x) => {
          const d = x.data || {};
          const mode = SECTION_BY_KIND[x.kind]?.items ?? "none";
          return (
            <View key={x.id} style={{ marginBottom: 18 }} wrap>
              <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                <View style={{ width: 4, height: 16, backgroundColor: theme.accent, marginRight: 8, borderRadius: 2 }} />
                <Text style={[s.h2, { marginBottom: 0 }]}>{title(x)}</Text>
              </View>
              <View style={{ height: 6 }} />

              {x.kind === "wifi" && (d.network || d.password) ? (
                <View style={s.box} wrap={false}>
                  {d.network ? <Text style={{ fontSize: 11 }}>{t.network}: <Text style={{ fontFamily: "Courier-Bold" }}>{d.network}</Text></Text> : null}
                  {d.password ? <Text style={{ fontSize: 11, marginTop: 3 }}>{t.password}: <Text style={{ fontFamily: "Courier-Bold" }}>{d.password}</Text></Text> : null}
                </View>
              ) : null}

              {(x.kind === "checkin" || x.kind === "checkout") && d.time ? <Text style={s.chip}>{d.time}</Text> : null}

              {x.kind === "how_to_arrive" && (guide.address || routeQr) ? (
                <View style={[s.box, { flexDirection: "row", alignItems: "center" }]} wrap={false}>
                  {/* eslint-disable-next-line jsx-a11y/alt-text */}
                  {routeQr && <Image src={routeQr} style={{ width: 64, height: 64, marginRight: 10 }} />}
                  <View style={{ flex: 1 }}>
                    {guide.address ? <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Bold" }}>{guide.address}</Text> : null}
                    <Text style={[s.small, { marginTop: 3 }]}>{t.scanRoute}</Text>
                  </View>
                </View>
              ) : null}

              {x.kind === "host" ? (
                <View style={s.box} wrap={false}>
                  {contact.name ? <Text style={{ fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 2 }}>{contact.name}</Text> : null}
                  {contact.hours_start && contact.hours_end ? (
                    <Text style={[s.small, { marginBottom: 3 }]}>
                      {t.serviceHours}: {contact.hours_start}–{contact.hours_end} · {formatDays(contact.hours_days, t.days.split(","), t.everyDay)}
                    </Text>
                  ) : null}
                  {contact.whatsapp ? <Text style={{ fontSize: 10.5 }}>WhatsApp: {contact.whatsapp}</Text> : null}
                  {contact.phone ? <Text style={{ fontSize: 10.5 }}>{t.call}: {contact.phone}</Text> : null}
                  {contact.email ? <Text style={{ fontSize: 10.5 }}>{t.email}: {contact.email}</Text> : null}
                  {contact.website ? <Text style={{ fontSize: 10.5 }}>{t.website}: {contact.website}</Text> : null}
                </View>
              ) : null}

              {x.kind === "sea" ? (() => {
                const cfg = seaConfig(x.data);
                const days = tides?.[x.id] ?? [];
                return (
                  <View>
                    {cfg.tides && days.length > 0 ? (
                      <View style={[s.box, { marginBottom: 6 }]} wrap={false}>
                        <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Bold", marginBottom: 4 }}>
                          {t.tides}{"   "}
                          <Text style={{ fontSize: 8.5, color: theme.primary }}>{t.highTide}</Text>
                          <Text style={{ fontSize: 8.5, fontFamily: "Helvetica", color: "#8a8a92" }}>{"  ·  "}{t.lowTide}</Text>
                        </Text>
                        {days.map((d) => (
                          <View key={d.date} style={{ flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#ddd", paddingVertical: 2.5 }}>
                            <Text style={{ width: 70, fontSize: 9, fontFamily: "Helvetica-Bold" }}>
                              {d.date.slice(8, 10)}/{d.date.slice(5, 7)}
                            </Text>
                            {d.events.map((e, i) => (
                              <Text key={i} style={{ width: 88, fontSize: 9, color: e.kind === "alta" ? theme.primary : "#8a8a92", fontFamily: e.kind === "alta" ? "Helvetica-Bold" : "Helvetica" }}>
                                {e.time} · {e.height.toFixed(1)} m
                              </Text>
                            ))}
                          </View>
                        ))}
                        <Text style={[s.small, { marginTop: 4 }]}>{t.tideNote.replace("{r}", cfg.regionName).replace("{s}", cfg.stationName)}</Text>
                      </View>
                    ) : null}
                    {cfg.wind ? (
                      <View style={[s.box, { flexDirection: "row", alignItems: "center" }]} wrap={false}>
                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                        {windQr?.[x.id] ? <Image src={windQr[x.id]} style={{ width: 56, height: 56, marginRight: 10 }} /> : null}
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Bold" }}>{t.windForecast}</Text>
                          <Link src={cfg.windUrl} style={[s.small, { color: theme.primary }]}>{cfg.windUrl.replace(/^https?:\/\//, "")}</Link>
                        </View>
                      </View>
                    ) : null}
                  </View>
                );
              })() : null}

              {x.image_url ? (
                // eslint-disable-next-line jsx-a11y/alt-text
                <Image src={x.image_url} style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 8, marginBottom: 8 }} />
              ) : null}

              <Body text={tr(x.content, locale, "body", fb)} />

              {mode === "phone" &&
                x.items.map((it) => (
                  <View key={it.id} wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 0.5, borderBottomColor: "#ddd", paddingVertical: 4 }}>
                    <Text style={{ fontSize: 10.5 }}>{tr(it.content, locale, "title", fb)}</Text>
                    <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Bold" }}>{it.phone}</Text>
                  </View>
                ))}

              {x.kind === "review"
                ? [["google_url", "Google"], ["tripadvisor_url", "Tripadvisor"], ["airbnb_url", "Airbnb"], ["booking_url", "Booking"]]
                    .filter(([k]) => d[k])
                    .map(([k, n]) => (
                      <Link key={k} src={d[k]} style={[s.small, { color: theme.primary, marginTop: 3 }]}>
                        {`${ui(locale).reviewOn.replace("{p}", n)}: ${String(d[k]).replace(/^https?:\/\//, "")}`}
                      </Link>
                    ))
                : null}

              {mode === "extra" &&
                x.items.map((it) => (
                  <View key={it.id} wrap={false} style={{ flexDirection: "row", marginBottom: 6, padding: 8, borderWidth: 0.5, borderColor: "#e3e3e3", borderRadius: 8 }}>
                    {it.image_url ? (
                      // eslint-disable-next-line jsx-a11y/alt-text
                      <Image src={it.image_url} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6, marginRight: 10 }} />
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 3, flex: 1 }}>{tr(it.content, locale, "title", fb)}</Text>
                        {it.price ? <Text style={{ fontSize: 11, fontFamily: "Helvetica-Bold", color: theme.accent }}>{it.price}</Text> : null}
                      </View>
                      <Body text={tr(it.content, locale, "description", fb)} size={9.5} />
                    </View>
                  </View>
                ))}
              {mode === "extra" && x.items.length > 0 && contact.whatsapp ? (
                <Text style={[s.small, { marginTop: 2 }]}>{`${ui(locale).ordersVia}: ${contact.whatsapp}`}</Text>
              ) : null}

              {(mode === "equipment" || mode === "place") &&
                x.items.map((it) => (
                  <View key={it.id} wrap={false} style={{ flexDirection: "row", marginBottom: 8, padding: 8, borderWidth: 0.5, borderColor: "#e3e3e3", borderRadius: 8 }}>
                    {it.image_url ? (
                      // eslint-disable-next-line jsx-a11y/alt-text
                      <Image src={it.image_url} style={{ width: 92, height: 70, objectFit: mode === "equipment" ? "contain" : "cover", borderRadius: 6, marginRight: 10 }} />
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 3 }}>{tr(it.content, locale, "title", fb)}</Text>
                      <Body text={tr(it.content, locale, "description", fb)} size={9.5} />
                      {it.address ? <Text style={s.small}>{it.address}</Text> : null}
                      {it.phone ? <Text style={s.small}>{it.phone}</Text> : null}
                      {it.url ? <Link src={it.url} style={[s.small, { color: theme.primary }]}>{it.url.replace(/^https?:\/\//, "")}</Link> : null}
                    </View>
                  </View>
                ))}
            </View>
          );
        })}

        {onlineUrl ? (
          <View wrap={false} style={[s.box, { marginTop: 10, flexDirection: "row", alignItems: "center" }]}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            {onlineQr && <Image src={onlineQr} style={{ width: 60, height: 60, marginRight: 10 }} />}
            <View>
              <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Bold" }}>{t.scanOnline}</Text>
              <Link src={onlineUrl} style={[s.small, { color: theme.primary }]}>{onlineUrl.replace(/^https?:\/\//, "")}</Link>
            </View>
          </View>
        ) : null}

        <Text
          fixed
          style={[s.small, { position: "absolute", bottom: 24, left: 48, right: 48, textAlign: "center" }]}
          render={({ pageNumber, totalPages }) => `${t.page} ${pageNumber - 1} / ${totalPages - 1}`}
        />
      </Page>
    </Document>
  );
}
