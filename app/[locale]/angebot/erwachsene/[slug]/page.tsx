import { permanentRedirect } from "next/navigation";

/** Alte Kurs-Adresse → einheitliche Kursseite /angebot/kurse/[slug]. */
export default async function LegacyCoursePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  permanentRedirect(`${locale === "de" ? "" : `/${locale}`}/angebot/kurse/${slug}`);
}
