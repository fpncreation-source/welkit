import { NextResponse, type NextRequest } from "next/server";
import { assinaturaValida } from "@/lib/mercadopago";
import { syncPreapproval } from "@/lib/billing";

export const runtime = "nodejs";

/** Notificações do Mercado Pago (tópico subscription_preapproval). */
async function handle(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
  const type = body?.type || q.get("type") || q.get("topic");
  const dataId = body?.data?.id || q.get("data.id") || q.get("id");

  const ok = assinaturaValida(process.env.MP_WEBHOOK_SECRET || "", {
    xSignature: request.headers.get("x-signature"),
    xRequestId: request.headers.get("x-request-id"),
    dataId: q.get("data.id") || dataId,
  });
  if (!ok) return new NextResponse("assinatura inválida", { status: 401 });
  if (!dataId || !["subscription_preapproval", "preapproval"].includes(String(type))) return NextResponse.json({ ignorado: true });

  try {
    await syncPreapproval(String(dataId));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[mp] webhook", e instanceof Error ? e.message : e);
    return new NextResponse("erro", { status: 500 }); // o Mercado Pago tenta de novo
  }
}

export const POST = handle;
export const GET = handle;
