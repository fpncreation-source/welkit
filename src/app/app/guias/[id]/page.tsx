import { notFound } from "next/navigation";
import { requireCompany, loadGuideTree } from "@/lib/data";
import { isActive, onlineEnabled } from "@/lib/entitlements";
import { appUrl } from "@/lib/format";
import { GuideEditor } from "./GuideEditor";

export const metadata = { title: "Editar guia" };

export default async function EditGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, company } = await requireCompany();
  const tree = await loadGuideTree(supabase, id);
  if (!tree) notFound();
  return (
    <GuideEditor
      company={company}
      initial={tree}
      canEdit={isActive(company)}
      online={onlineEnabled(company)}
      publicBase={`${appUrl()}/g/${tree.guide.slug}`}
      aiEnabled={!!process.env.GOOGLE_TRANSLATE_API_KEY}
    />
  );
}
