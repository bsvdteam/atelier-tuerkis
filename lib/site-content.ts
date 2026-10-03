// Welche Seiten es gibt, welche Abschnitte sie haben und wo man im Admin
// Bilder austauschen kann. Website (lib/db getContent) und Admin
// (/admin/seiten) lesen beide diese Liste.

/** Ein Bild-Platz. max = 1 → Einzelbild, sonst Bilderreihe. */
export type Slot = { key: string; label: string; hint?: string; max: number };
export type SectionDef = {
  label: string;
  description?: string;
  slots?: Slot[];
  /** Inhalte, die in einem anderen Admin-Bereich gepflegt werden. */
  manage?: { href: string; label: string };
};
export type PageDef = { key: string; label: string; path: string; emoji: string; sections: SectionDef[] };

export const PAGES: PageDef[] = [
  {
    key: "home", label: "Startseite", path: "/", emoji: "🏠",
    sections: [
      { label: "Diese Kurse starten bald", description: "Zeigt automatisch die nächsten 4 Kurse.", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
      { label: "Instagram", slots: [{ key: "home.instagram", label: "Instagram-Kacheln", hint: "Bis zu 6 Bilder, quadratisch wirkt am schönsten.", max: 6 }] },
    ],
  },
  {
    key: "atelier", label: "Über uns", path: "/atelier", emoji: "🎨",
    sections: [
      { label: "Unsere Geschichte", slots: [{ key: "atelier.geschichte", label: "Bild neben dem Text", max: 1 }] },
      { label: "Die Räume", slots: [{ key: "atelier.raeume", label: "Bilder der Räume", hint: "Leer = es erscheinen die Galerie-Bilder der Kategorie «Atelier».", max: 12 }] },
      { label: "Das Team", description: "Fotos, Texte und WhatsApp-Nummern der Personen.", manage: { href: "/admin/team", label: "Team bearbeiten" } },
    ],
  },
  {
    key: "galerie", label: "Galerie", path: "/galerie", emoji: "🖼️",
    sections: [{ label: "Bilder", manage: { href: "/admin/gallery", label: "Galerie-Bilder verwalten" } }],
  },
  {
    key: "angebot", label: "Angebot & Kurse", path: "/angebot", emoji: "📅",
    sections: [
      {
        label: "Kacheln «Für wen?»",
        slots: [
          { key: "angebot.erwachsene", label: "Erwachsene", max: 1 },
          { key: "angebot.jugendliche", label: "Jugendliche", max: 1 },
          { key: "angebot.kinder", label: "Kinder", max: 1 },
        ],
      },
      {
        label: "Kacheln «Weitere Angebote»",
        slots: [
          { key: "angebot.gruppen", label: "Gruppen", max: 1 },
          { key: "angebot.raeume", label: "Räume mieten", max: 1 },
          { key: "angebot.facherl", label: "Facherl", max: 1 },
          { key: "angebot.gutscheine", label: "Gutscheine", max: 1 },
        ],
      },
      { label: "Kurse & Termine", description: "Liste und Kalender entstehen automatisch aus den Kursen.", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
    ],
  },
  {
    key: "gruppen", label: "Gruppen", path: "/angebot/gruppen", emoji: "👥",
    sections: [{ label: "Anfrage-Box", slots: [{ key: "gruppen.bild", label: "Bild", max: 1 }] }],
  },
  {
    key: "raeume", label: "Räume mieten", path: "/angebot/raeume", emoji: "🏡",
    sections: [
      { label: "Einleitung", slots: [{ key: "raeume.hauptbild", label: "Hauptbild", max: 1 }] },
      { label: "Verfügbarkeit anfragen", slots: [{ key: "raeume.galerie", label: "Kleine Bilder", hint: "Am schönsten mit 4 Bildern.", max: 6 }] },
    ],
  },
  {
    key: "shop", label: "Shop", path: "/shop", emoji: "🛍️",
    sections: [{ label: "Produkte", manage: { href: "/admin/products", label: "Produkte verwalten" } }],
  },
  {
    key: "gutscheine", label: "Gutscheine", path: "/gutscheine", emoji: "🎁",
    sections: [{ label: "So funktioniert's", slots: [{ key: "gutscheine.bild", label: "Bild", max: 1 }] }],
  },
  {
    key: "kontakt", label: "Kontakt", path: "/kontakt", emoji: "✉️",
    sections: [{ label: "Besuch uns", slots: [{ key: "kontakt.lageplan", label: "Lageplan / Bild vom Eingang", max: 1 }] }],
  },
];

export const SLOT_KEYS = new Set(PAGES.flatMap((p) => p.sections.flatMap((s) => s.slots ?? []).map((s) => s.key)));
export const findSlot = (key: string) =>
  PAGES.flatMap((p) => p.sections.flatMap((s) => s.slots ?? [])).find((s) => s.key === key);

export type SiteContent = Record<string, string[]>;
/** Erstes Bild eines Platzes (oder undefined). */
export const img = (c: SiteContent, key: string) => c[key]?.[0];
