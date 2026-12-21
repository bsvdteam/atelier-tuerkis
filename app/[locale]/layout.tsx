import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { dmSans, fraunces } from "@/app/fonts";
import { InlineSkript } from "@/components/ui/InlineSkript";
import { routing } from "@/i18n/routing";
import { INTRO_SKRIPT } from "@/lib/client/intro";
import { SITE_URL } from "@/lib/site";
import "@/app/globals.css";

type Props = LayoutProps<"/[locale]">;

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#C4EEE6", viewportFit: "cover" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "huelle.seo" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("titel"), template: t("vorlage") },
    description: t("beschreibung"),
    openGraph: { type: "website", siteName: "Atelier Türkis", locale: "de_CH", images: ["/bilder/raum.jpg"] },
    formatDetection: { telephone: false },
  };
}

// Vor dem ersten Bild: gespeicherten Look setzen, damit nichts aufblitzt. Standard ist Türkis, die Verwaltung ist immer Papier.
const LOOK_SKRIPT = `try{if(location.pathname.startsWith("/verwaltung")||localStorage.getItem("at-look")==="papier")delete document.documentElement.dataset.theme}catch(e){}`;

export default async function WurzelLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return (
    <html
      lang="de-CH"
      data-theme="tuerkis"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <InlineSkript html={LOOK_SKRIPT + INTRO_SKRIPT} />
      </head>
      <body>{children}</body>
    </html>
  );
}
