import { NextResponse, type NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { loadGuideTree } from "@/lib/data";
import { isActive, onlineEnabled } from "@/lib/entitlements";
import { isLocale } from "@/lib/i18n";
import { resolveTheme } from "@/lib/theme";
import { resolveContact } from "@/lib/contact";
import { appUrl, routeLinks, slugify } from "@/lib/format";
import { GuidePdf } from "@/lib/pdf/GuidePdf";
import type { Company } from "@/lib/types";
import { loadTides } from "@/lib/tides";
import { seaConfig } from "@/lib/regions";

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
  if (!isActive(company)) return NextResponse.redirect(new URL("/app/planos", request.url));

  const langParam = request.nextUrl.searchParams.get("lang");
  const locale = isLocale(langParam) ? langParam : tree.guide.default_locale;
  const route = routeLinks(tree.guide.address, tree.guide.maps_url);
  const qrOpts = { margin: 1, width: 300, color: { dark: "#1b1b1f", light: "#ffffff" } };
  const onlineUrl = onlineEnabled(company) && tree.guide.status === "published" ? `${appUrl()}/g/${tree.guide.slug}/${locale}` : null;

  const tides = await loadTides(supabase, tree.sections, 7);
  const windQr: Record<string, string> = {};
  for (const sec of tree.sections.filter((x) => x.kind === "sea" && x.visible)) {
    const cfg = seaConfig(sec.data);
    if (cfg.wind) windQr[sec.id] = await QRCode.toDataURL(cfg.windUrl, qrOpts);
  }

  const buffer = await renderToBuffer(
    <GuidePdf
      company={company}
      guide={tree.guide}
      sections={tree.sections}
      locale={locale}
      theme={resolveTheme(company, tree.guide)}
      contact={resolveContact(company, tree.guide)}
      routeQr={route ? await QRCode.toDataURL(route.google, qrOpts) : null}
      onlineQr={onlineUrl ? await QRCode.toDataURL(onlineUrl, qrOpts) : null}
      onlineUrl={onlineUrl}
      tides={tides}
      windQr={windQr}
    />,
  );

  const filename = `guia-${slugify(tree.guide.name) || "hospede"}-${locale}.pdf`;
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
