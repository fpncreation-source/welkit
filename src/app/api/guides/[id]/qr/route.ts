import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { appUrl, slugify } from "@/lib/format";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: guide } = await supabase.from("welkit_guides").select("slug, name").eq("id", id).maybeSingle();
  if (!guide) return new NextResponse("Não encontrado", { status: 404 });
  const png = await QRCode.toBuffer(`${appUrl()}/g/${guide.slug}`, { width: 1024, margin: 2 });
  const headers: Record<string, string> = { "Content-Type": "image/png", "Cache-Control": "private, max-age=3600" };
  if (request.nextUrl.searchParams.get("download"))
    headers["Content-Disposition"] = `attachment; filename="qrcode-${slugify(guide.name)}.png"`;
  return new NextResponse(new Uint8Array(png), { headers });
}
