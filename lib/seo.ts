import type { Metadata } from "next";

/** Einheitliche Metadaten: Titel, Beschreibung, eindeutige Adresse, Teilen-Vorschau. */
export function seo({ titel, beschreibung, pfad, bild, versteckt }: { titel: string; beschreibung: string; pfad: string; bild?: string; versteckt?: boolean }): Metadata {
  return {
    title: titel,
    description: beschreibung,
    alternates: { canonical: pfad },
    openGraph: { title: titel, description: beschreibung, url: pfad, siteName: "Atelier Türkis", locale: "de_CH", type: "website", images: [bild ?? "/bilder/raum.jpg"] },
    ...(versteckt && { robots: { index: false } }),
  };
}
