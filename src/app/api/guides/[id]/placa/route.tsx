import { NextResponse, type NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { loadGuideTree } from "@/lib/data";
import { isActive, onlineEnabled } from "@/lib/entitlements";
import { resolveTheme } from "@/lib/theme";
import { resolveContact } from "@/lib/contact";
import { appUrl, slugify } from "@/lib/format";
import { SignPdf, type SignFormat } from "@/lib/pdf/SignPdf";
import type { Company } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/entrar", request.url));

  const tree = await loadGuideTree(supabase, id);
  if (!tree) return new NextResponse("Guia não encontrado", { status: 404 });
  const { data: company } = await supabase.from("welkit_companies").select("*").eq("id", tree.guide.company_id).single<Company>();
  if (!company) return new NextResponse("Empresa não encontrada", { status: 404 });
  if (!isActive(company) || !onlineEnabled(company)) return NextResponse.redirect(new URL("/app/planos", request.url));

  const sp = request.nextUrl.searchParams;
  const format: SignFormat = sp.get("formato") === "a5" ? "a5" : "a4";
  const withWifi = sp.get("wifi") !== "0";

  // /g/slug detecta o idioma do celular do hóspede
  const url = `${appUrl()}/g/${tree.guide.slug}`;
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 900, errorCorrectionLevel: "M", color: { dark: "#1b1b1f", light: "#ffffff" } });
  const wifiSec = tree.sections.find((s) => s.kind === "wifi" && s.visible);
  const contact = resolveContact(company, tree.guide);

  const buffer = await renderToBuffer(
    <SignPdf
      format={format}
      theme={resolveTheme(company, tree.guide)}
      companyName={company.name}
      guideName={tree.guide.name}
      logoUrl={tree.guide.show_logo !== false ? company.logo_url : null}
      qr={qr}
      typedUrl={url.replace(/^https?:\/\//, "")}
      defaultLocale={tree.guide.default_locale}
      wifi={withWifi && wifiSec ? { network: wifiSec.data?.network, password: wifiSec.data?.password } : null}
      whatsapp={contact.whatsapp || null}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${sp.get("download") ? "attachment" : "inline"}; filename="placa-${slugify(tree.guide.name) || "guia"}-${format}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
