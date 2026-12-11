import { notFound } from "next/navigation";
import { GuideView } from "@/components/guide/GuideView";
import { requireCompany, loadGuideTree } from "@/lib/data";
import { isLocale } from "@/lib/i18n";
import { loadTides } from "@/lib/tides";

export const metadata = { title: "Pré-visualização", robots: { index: false } };

export default async function Preview({ params }: { params: Promise<{ id: string; lang: string }> }) {
  const { id, lang } = await params;
  if (!isLocale(lang)) notFound();
  const { supabase, company } = await requireCompany();
  const tree = await loadGuideTree(supabase, id);
  if (!tree) notFound();
  const tides = await loadTides(supabase, tree.sections);
  return <GuideView company={company} {...tree} tides={tides} locale={lang} basePath={`/preview/${id}`} embedded />;
}
