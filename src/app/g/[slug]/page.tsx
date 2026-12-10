import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { guideDefaultLocale } from "@/lib/public-guide";
import { LOCALES, isLocale } from "@/lib/i18n";

/** Abre no idioma do navegador do hóspede (se existir), senão no idioma padrão do guia. */
export default async function GuideRoot({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = await guideDefaultLocale(slug);
  const accept = (await headers()).get("accept-language") || "";
  const browser = accept
    .split(",")
    .map((p) => p.trim().slice(0, 2).toLowerCase())
    .find((l) => (LOCALES as readonly string[]).includes(l));
  const lang = browser || (isLocale(def) ? def : "pt");
  redirect(`/g/${slug}/${lang}`);
}
