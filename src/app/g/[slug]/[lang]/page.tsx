import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideView } from "@/components/guide/GuideView";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { loadPublicGuide } from "@/lib/public-guide";

type P = { params: Promise<{ slug: string; lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, lang } = await params;
  const data = await loadPublicGuide(slug);
  const locale: Locale = isLocale(lang) ? lang : "pt";
  return {
    title: data ? `${ui(locale).welcomeGuide} · ${data.guide.name}` : ui(locale).unavailableTitle,
    robots: { index: false, follow: false },
  };
}

export default async function PublicGuide({ params }: P) {
  const { slug, lang } = await params;
  if (!isLocale(lang)) notFound();
  const data = await loadPublicGuide(slug);
  if (!data) {
    const t = ui(lang);
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <div>
          <h1 className="font-display text-2xl font-semibold">{t.unavailableTitle}</h1>
          <p className="mt-2 text-sm text-ink/60">{t.unavailableText}</p>
        </div>
      </div>
    );
  }
  return <GuideView {...data} locale={lang} basePath={`/g/${slug}`} />;
}
