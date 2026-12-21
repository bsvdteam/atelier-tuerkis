import { getTranslations } from "next-intl/server";
import { CookieKarte } from "@/components/shell/CookieKarte";
import { Effekte } from "@/components/shell/Effekte";
import { Footer } from "@/components/shell/Footer";
import { Header } from "@/components/shell/Header";
import { KontaktKontext } from "@/components/shell/KontaktKontext";
import { Uebergang } from "@/components/shell/Uebergang";
import { Texte } from "@/components/ui/Texte";
import { kontakt, kursKarten } from "@/lib/data/repo";
import { TECHNIKEN } from "@/lib/techniken";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Termine und "Als Nächstes" hängen am Datum, darum stündlich neu. Änderungen in der Verwaltung gelten sofort. */
export const revalidate = 3600;

export default async function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  const [t, karten, k] = await Promise.all([getTranslations("huelle"), kursKarten(), kontakt()]);
  const datiert = karten.filter((c) => c.dated);
  return (
    <Texte ns={["huelle"]}>
      <KontaktKontext wa={k.wa}>
        <div className="page" id="top">
          <a className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[600]" href="#inhalt">
            <span className="btn btn-tq btn-sm">{t("zumInhalt")}</span>
          </a>
          <Effekte />
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              {/* Aquarellrand für Farbflecken (CSS: filter: url(#wc)) */}
              <filter id="wc" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1500" height="1500">
                <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="4" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
          </svg>
          <Header
            techniken={TECHNIKEN.map((x) => ({
              href: `/techniken/${x.slug}`,
              name: x.name,
              farbe: x.farbe,
              datum: datiert.find((c) => c.tech === x.id)?.datumKurz ?? "",
            }))}
            naechster={datiert[0] ?? null}
            waHallo={buildWhatsAppUrl(k.wa, t("waHallo"))}
          />
          {children}
          <Footer />
        </div>
        <CookieKarte />
        <Uebergang />
      </KontaktKontext>
    </Texte>
  );
}
