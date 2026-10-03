/**
 * Zentrale Stammdaten des Ateliers.
 * Kontaktinfos NIE verstreut hartkodieren, hier zentral.
 */
export const SITE = {
  name: "Atelier Türkis",
  tagline: {
    de: "Ein heller, ruhiger Ort für Kunst und Kreativität, für Kinder und Erwachsene.",
    en: "A bright, calm place for art and creativity, for children and adults.",
  },
  address: {
    street: "Wolfensbergstrasse 9",
    city: "9113 Degersheim",
  },
  parking: "Parkplätze direkt beim Atelier",
  phone: "+41 79 656 11 26",
  whatsapp: "41796561126", // nur Ziffern, für wa.me
  email: "kreativ@atelier-tuerkis.ch",
  instagram: {
    handle: "@atelier.tuerkis",
    url: "https://instagram.com/atelier.tuerkis",
  },
  url: "https://atelier-tuerkis.ch",
} as const;
