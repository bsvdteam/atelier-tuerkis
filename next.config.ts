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
  ["/angebot/kinder", "/kreativwerkstatt"],
  ["/angebot/jugendliche", "/kurse?fuer=jugendliche"],
  ["/angebot/gruppen", "/anfrage"],
  ["/angebot/facherl", "/shop"],
  ["/angebot/raeume", "/raeume"],
  // Kurse der bisherigen Website (unter erwachsene, kinder oder kurse): gleicher Slug wie neu.
  // Die Kreativwerkstatt-Termine haben neu eine gemeinsame Seite, die Kindergeburtstage stehen dort unten.
  ["/angebot/:bereich(erwachsene|kinder|kurse)/:slug(kreativwerkstatt.*)", "/kreativwerkstatt"],
  ["/angebot/:bereich(erwachsene|kinder|kurse)/kindergeburtstage", "/kreativwerkstatt#geburtstage"],
  ["/angebot/:bereich(erwachsene|kinder|kurse)/:slug", "/kurse/:slug"],
  ["/angebot/:rest*", "/kurse"],
  ["/galerie/:rest*", "/shop"],
  ["/kunst/:rest*", "/shop"],
  ["/kontakt", "/atelier"],
  ["/faq", "/atelier"],
  ["/admin/:rest*", "/verwaltung"],
  // Neu «Für Teams» statt «Für Firmen» (22.12.2026)
  ["/firmen", "/teams"],
  // Der Gratis-Schnupperkurs war ein Event, neu ist er ein markierter Mittwoch der Kreativwerkstatt (31.12.2026)
  ["/kurse/gratisschnupperkurs-kreativwerkstatt", "/kreativwerkstatt"],
  // Kalender-Download der bisherigen Kursseiten: neu steht der Kalender-Knopf auf der Kursseite
  ["/api/kalender/:slug", "/kurse/:slug"],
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
