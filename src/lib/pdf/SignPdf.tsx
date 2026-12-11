import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { LOCALES, type Locale } from "@/lib/i18n";
import type { Theme } from "@/lib/theme";

/** Placa para imprimir: QR Code + link para digitar + instruções em 5 idiomas. */
const SIGN: Record<Locale, { title: string; scan: string; type: string; wifi: string; password: string }> = {
  pt: { title: "Guia do hóspede", scan: "Aponte a câmera do celular para o código", type: "Sem câmera? Digite no navegador", wifi: "Wi-Fi", password: "Senha" },
  en: { title: "Guest guide", scan: "Point your phone camera at the code", type: "No camera? Type in your browser", wifi: "Wi-Fi", password: "Password" },
  es: { title: "Guía del huésped", scan: "Apunta la cámara del móvil al código", type: "¿Sin cámara? Escribe en el navegador", wifi: "Wi-Fi", password: "Contraseña" },
  fr: { title: "Livret d'accueil", scan: "Visez le code avec l'appareil photo", type: "Pas de caméra ? Tapez dans le navigateur", wifi: "Wi-Fi", password: "Mot de passe" },
  it: { title: "Guida per gli ospiti", scan: "Inquadra il codice con la fotocamera", type: "Niente fotocamera? Digita nel browser", wifi: "Wi-Fi", password: "Password" },
};

export type SignFormat = "a4" | "a5";

export interface SignProps {
  format: SignFormat;
  theme: Theme;
  companyName: string;
  guideName: string;
  logoUrl: string | null;
  qr: string; // data URL
  typedUrl: string; // sem https://
  defaultLocale: Locale;
  wifi: { network?: string; password?: string } | null;
  whatsapp: string | null;
}

export function SignPdf(p: SignProps) {
  const k = p.format === "a4" ? 1 : 0.72; // escala do conteúdo
  const order = [p.defaultLocale, ...LOCALES.filter((l) => l !== p.defaultLocale)];
  const first = SIGN[order[0]];
  const pageW = p.format === "a4" ? 595 : 420;
  const avail = pageW - 2 * 40 * k - 2 * 14 * k - 8;
  // Courier: cada caractere ocupa 0,6 do corpo → cabe numa linha só
  const urlSize = Math.max(8, Math.min(24 * k, avail / (p.typedUrl.length * 0.6)));
  const qrSize = (p.format === "a4" ? 270 : 230) * k;

  return (
    <Document title={`Placa — ${p.guideName}`} author={p.companyName}>
      <Page size={p.format === "a4" ? "A4" : "A5"} style={{ fontFamily: "Helvetica", color: "#1b1b1f", backgroundColor: "#ffffff" }}>
        {/* Faixa da marca */}
        <View style={{ backgroundColor: p.theme.primary, paddingVertical: 26 * k, paddingHorizontal: 36 * k, alignItems: "center" }}>
          {p.logoUrl ? (
            <View style={{ backgroundColor: "#ffffff", borderRadius: 10 * k, padding: 6 * k, marginBottom: 10 * k }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={p.logoUrl} style={{ height: 44 * k, maxWidth: 160 * k, objectFit: "contain" }} />
            </View>
          ) : (
            <Text style={{ color: p.theme.onPrimary, fontFamily: "Helvetica-Bold", fontSize: 11 * k, letterSpacing: 1, marginBottom: 6 * k }}>
              {p.companyName.toUpperCase()}
            </Text>
          )}
          <Text style={{ color: p.theme.onPrimary, fontFamily: "Times-Bold", fontSize: 30 * k, textAlign: "center" }}>{p.guideName}</Text>
          <Text style={{ color: p.theme.onPrimary, fontSize: 11.5 * k, marginTop: 6 * k, textAlign: "center", opacity: 0.9 }}>
            {order.map((l) => SIGN[l].title).join("  ·  ")}
          </Text>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 40 * k, paddingTop: 22 * k, paddingBottom: 18 * k, alignItems: "center" }}>
          {/* QR */}
          <View style={{ borderWidth: 4 * k, borderColor: p.theme.accent, borderRadius: 18 * k, padding: 10 * k, backgroundColor: "#ffffff" }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={p.qr} style={{ width: qrSize, height: qrSize }} />
          </View>

          {/* Instruções */}
          <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 15 * k, marginTop: 16 * k, textAlign: "center" }}>{first.scan}</Text>
          <View style={{ marginTop: 5 * k, alignItems: "center" }}>
            {order.slice(1).map((l) => (
              <Text key={l} style={{ fontSize: 10.5 * k, color: "#55555c", marginTop: 2 * k, textAlign: "center" }}>
                {l.toUpperCase()} · {SIGN[l].scan}
              </Text>
            ))}
          </View>

          {/* Link para digitar */}
          <View style={{ marginTop: 16 * k, width: "100%", backgroundColor: "#f4efe8", borderRadius: 14 * k, paddingVertical: 12 * k, paddingHorizontal: 14 * k, alignItems: "center" }}>
            <Text style={{ fontSize: 10 * k, color: "#55555c", textAlign: "center" }}>
              {order.map((l) => SIGN[l].type).join("  /  ")}
            </Text>
            <Text style={{ fontFamily: "Courier-Bold", fontSize: urlSize, marginTop: 6 * k, color: p.theme.primary, textAlign: "center" }}>{p.typedUrl}</Text>
          </View>

          {/* Wi-Fi e contato */}
          {p.wifi && (p.wifi.network || p.wifi.password) ? (
            <View style={{ marginTop: 12 * k, flexDirection: "row", justifyContent: "center" }}>
              {p.wifi.network ? (
                <Text style={{ fontSize: 12 * k, marginHorizontal: 8 * k }}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>Wi-Fi: </Text>{p.wifi.network}
                </Text>
              ) : null}
              {p.wifi.password ? (
                <Text style={{ fontSize: 12 * k, marginHorizontal: 8 * k }}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>{order.map((l) => SIGN[l].password).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(" / ")}: </Text>
                  <Text style={{ fontFamily: "Courier-Bold" }}>{p.wifi.password}</Text>
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={{ flex: 1 }} />
          {p.whatsapp ? <Text style={{ fontSize: 10 * k, color: "#55555c" }}>WhatsApp: {p.whatsapp}</Text> : null}
          <Text style={{ fontSize: 8 * k, color: "#9a9aa0", marginTop: 4 * k }}>{p.companyName} · Welkit</Text>
        </View>
      </Page>
    </Document>
  );
}
