import "../globals.css";
import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";
import { fraunces, nunito, fredoka } from "../fonts";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Intro } from "@/components/layout/Intro";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { PaintCursor } from "@/components/experience/PaintCursor";
import { GrainOverlay } from "@/components/experience/GrainOverlay";
import { SmoothScroll } from "@/components/experience/SmoothScroll";
import { ScrollFX } from "@/components/experience/ScrollFX";
import { JsonLd } from "@/components/seo/JsonLd";
import { WhatsAppProvider } from "@/components/whatsapp/WhatsAppProvider";
import { BASE_URL, localBusinessLd } from "@/lib/seo";
import { getWhatsAppContacts } from "@/lib/db";

// Inhalte kommen live aus Supabase (Admin) → immer frisch rendern.
export const dynamic = "force-dynamic";

const DEFAULT_DESCRIPTION =
  "Kreativkurse und Workshops für Kinder und Erwachsene in Degersheim: Aquarell, Lettering, Nähen, Cyanotypie und mehr. Kleine Gruppen, persönliche Begleitung.";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Atelier Türkis · Kreativkurse & Workshops in Degersheim",
    template: "%s · Atelier Türkis",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Atelier Türkis",
  openGraph: {
    type: "website",
    siteName: "Atelier Türkis",
    locale: "de_CH",
    alternateLocale: "en_US",
    title: "Atelier Türkis · Kreativkurse & Workshops in Degersheim",
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Atelier Türkis · Kreativkurse & Workshops in Degersheim",
    description: DEFAULT_DESCRIPTION,
  },
};

// Setzt vor dem Paint die 'js'- und ggf. 'intro-seen'-Klasse (wie im Prototyp)
const bootScript = `document.documentElement.classList.add('js');try{if(localStorage.getItem('at_intro_seen')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.documentElement.classList.add('intro-seen');}catch(e){}`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const contacts = await getWhatsAppContacts();

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${nunito.variable} ${fredoka.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <JsonLd data={localBusinessLd()} />
        <NextIntlClientProvider>
          <WhatsAppProvider contacts={contacts}>
            <Intro />
            <Header />
            <main>{children}</main>
            <Footer />
            <SmoothScroll />
            <ScrollFX />
            <RevealObserver />
            <GrainOverlay />
            <PaintCursor />
            <CookieBanner />
            <Toaster position="top-center" richColors />
          </WhatsAppProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
