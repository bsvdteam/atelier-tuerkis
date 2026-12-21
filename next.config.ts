import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/** Adressen der bisherigen Website, damit alte Links und Google-Treffer weiter funktionieren. */
const ALTE_ADRESSEN: [string, string][] = [
  ["/angebot", "/kurse"],
  ["/angebot/erwachsene", "/kurse?fuer=erwachsene"],
  ["/angebot/erwachsene/buchbinden-schachteln", "/techniken/buchbinden"],
  ["/angebot/erwachsene/cyanotypie-workshop", "/techniken/cyanotypie"],
  ["/angebot/erwachsene/stempel-selber-machen", "/techniken/stempeln"],
  ["/angebot/erwachsene/naehen-fuer-einsteiger", "/kurse?art=spezial"],
  ["/angebot/erwachsene/:slug", "/kurse/:slug"],
  ["/angebot/kinder", "/kreativwerkstatt"],
  // Kurse der bisherigen Website: gleiche Adresse (Slug), die Kreativwerkstatt hat eine eigene Seite
  ["/angebot/kinder/:slug(kreativwerkstatt.*)", "/kreativwerkstatt"],
  ["/angebot/kinder/kindergeburtstage", "/anfrage?kurs=kindergeburtstage"],
  ["/angebot/kinder/:slug", "/kurse/:slug"],
  ["/angebot/jugendliche", "/kurse?fuer=jugendliche"],
  ["/angebot/gruppen", "/anfrage"],
  ["/angebot/facherl", "/shop"],
  ["/angebot/raeume", "/raeume"],
  ["/angebot/kurse/:slug", "/kurse/:slug"],
  ["/angebot/:rest*", "/kurse"],
  ["/galerie/:rest*", "/shop"],
  ["/kunst/:rest*", "/shop"],
  ["/kontakt", "/atelier"],
  ["/faq", "/atelier"],
  ["/admin/:rest*", "/verwaltung"],
];

const nextConfig: NextConfig = {
  images: {
    // Nur WebP: AVIF wäre etwas kleiner, aber der erste Besucher wartet beim Umwandeln bis fünfmal länger.
    formats: ["image/webp"],
    localPatterns: [{ pathname: "/bilder/**" }, { pathname: "/medien/**" }],
    qualities: [75, 82],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    // Besuchte Seiten bleiben im Browser bereit: Zurück und Hin-und-her ohne Wartezeit.
    staleTimes: { dynamic: 60, static: 300 },
  },
  async redirects() {
    return [
      ...ALTE_ADRESSEN.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Ältere Browser fragen ohne Nachsehen nach /favicon.ico; das Symbol liegt als SVG vor.
      { source: "/favicon.ico", destination: "/icon.svg", permanent: true },
      { source: "/en", destination: "/", permanent: false },
      { source: "/en/:rest*", destination: "/:rest*", permanent: false },
    ];
  },
};

export default withNextIntl(nextConfig);
