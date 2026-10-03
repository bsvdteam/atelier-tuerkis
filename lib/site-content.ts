// Welche Seiten es gibt, welche Abschnitte sie haben und was man im Admin
// ändern kann (Bilder UND Texte). Website (getContent + txt/img) und Admin
// (/admin/seiten) lesen beide diese Liste. Die Standardtexte stehen NUR hier.

/**
 * Ein bearbeitbarer Platz.
 * kind "image": Bild(er), max = Anzahl. kind "text"/"longtext": Text mit Standardwert.
 */
export type Slot = {
  key: string;
  label: string;
  hint?: string;
  kind?: "image" | "text" | "longtext";
  max?: number;
  default?: string;
};
export type SectionDef = {
  label: string;
  description?: string;
  slots?: Slot[];
  /** Inhalte, die in einem anderen Admin-Bereich gepflegt werden. */
  manage?: { href: string; label: string };
};
export type PageDef = { key: string; label: string; path: string; emoji: string; sections: SectionDef[] };

const TITLE_HINT = "*Wort* = farbig unterstrichen · Enter = neue Zeile";
const t = (key: string, label: string, def: string, hint?: string): Slot => ({ key, label, kind: "text", default: def, hint });
const lt = (key: string, label: string, def: string, hint?: string): Slot => ({ key, label, kind: "longtext", default: def, hint });
const pic = (key: string, label: string, max = 1, hint?: string): Slot => ({ key, label, kind: "image", max, hint });
/** Seitenkopf: Überschrift + Einleitung. */
const head = (page: string, title: string, lead: string): SectionDef => ({
  label: "Kopf der Seite",
  slots: [t(`${page}.titel`, "Überschrift", title, TITLE_HINT), lt(`${page}.einleitung`, "Einleitung", lead)],
});

export const PAGES: PageDef[] = [
  {
    key: "home", label: "Startseite", path: "/", emoji: "🏠",
    sections: [
      {
        label: "Begrüssung ganz oben",
        slots: [
          t("home.hero.oben", "Kleine Zeile oben", "Kunst- & Kreativatelier · Degersheim"),
          t("home.hero.titel", "Überschrift", "Kreativität *erleben*,\nentdecken & gestalten.", TITLE_HINT),
          lt("home.hero.einleitung", "Einleitung", "Ein heller, ruhiger Ort für Kinder und Erwachsene. Hier zählt nicht die Perfektion, sondern die Freude am Gestalten."),
        ],
      },
      {
        label: "Willkommen",
        slots: [
          t("home.willkommen.titel", "Überschrift", "Ein Atelier, das Mut zum Gestalten macht."),
          lt("home.willkommen.text", "Text", "Wir glauben: Jeder Mensch kann kreativ sein. Bei uns findest du Raum zum Abschalten, zum Ausprobieren und zum Wachsen."),
        ],
      },
      {
        label: "Zahlen",
        description: "Vier Kennzahlen. Bitte nur echte Zahlen verwenden. Leer lassen = Zahl wird ausgeblendet.",
        slots: [
          t("home.zahl1.wert", "Zahl 1", "12"), t("home.zahl1.text", "Beschriftung 1", "Jahre Erfahrung"),
          t("home.zahl2.wert", "Zahl 2", "40+"), t("home.zahl2.text", "Beschriftung 2", "Kurse & Workshops"),
          t("home.zahl3.wert", "Zahl 3", "2000+"), t("home.zahl3.text", "Beschriftung 3", "Teilnehmende"),
          t("home.zahl4.wert", "Zahl 4", "4.9★"), t("home.zahl4.text", "Beschriftung 4", "auf Google"),
        ],
      },
      { label: "Diese Kurse starten bald", description: "Zeigt automatisch die nächsten 3 Kurse.", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
      { label: "Instagram", slots: [pic("home.instagram", "Instagram-Kacheln", 6, "Bis zu 6 Bilder, quadratisch wirkt am schönsten.")] },
    ],
  },
  {
    key: "atelier", label: "Über uns", path: "/atelier", emoji: "🎨",
    sections: [
      head("atelier", "Ein Ort zum *Aufatmen*\nund Gestalten.", "Wir sind ein kleines Kreativatelier mit einem grossen Glauben: Jeder Mensch kann gestalten. Bei uns findest du Ruhe, Material und Menschen, die dich begleiten, egal, ob du zum ersten Mal einen Pinsel hältst oder schon lange malst."),
      {
        label: "Unsere Geschichte",
        slots: [
          pic("atelier.geschichte", "Bild neben dem Text"),
          t("atelier.geschichte.titel", "Überschrift", "Aus Freude entstanden"),
          lt("atelier.geschichte.text1", "Erster Absatz", "Das Atelier Türkis begann als Idee an einem Küchentisch, mit dem Wunsch, einen Raum zu schaffen, in dem Kreativität nicht bewertet, sondern gefeiert wird."),
          lt("atelier.geschichte.text2", "Zweiter Absatz", "Heute ist es ein heller Ort, an dem Kinder ihre ersten Kunstwerke schaffen und Erwachsene neue Techniken entdecken. Was uns geblieben ist: die Überzeugung, dass Gestalten guttut, dem Kopf, dem Herzen und der Gemeinschaft."),
        ],
      },
      { label: "Die Räume", slots: [pic("atelier.raeume", "Bilder der Räume", 12, "Leer = es erscheinen die Galerie-Bilder der Kategorie «Atelier».")] },
      {
        label: "Das Team",
        description: "Fotos, Texte und WhatsApp-Nummern der Personen pflegst du unter Team.",
        manage: { href: "/admin/team", label: "Team bearbeiten" },
        slots: [
          t("atelier.team.titel", "Überschrift", "Wer dich begleitet"),
          lt("atelier.team.text", "Text", "Menschen, die ihr Handwerk lieben, und es mit Geduld und Freude weitergeben."),
        ],
      },
    ],
  },
  {
    key: "galerie", label: "Galerie", path: "/galerie", emoji: "🖼️",
    sections: [
      head("galerie", "Ein Blick *hinein*.", "Lachende Kinder, konzentrierte Hände, volle Farbpaletten und ruhige Momente. So fühlt sich das Atelier Türkis an."),
      { label: "Bilder", manage: { href: "/admin/gallery", label: "Galerie-Bilder verwalten" } },
    ],
  },
  {
    key: "angebot", label: "Angebot & Kurse", path: "/angebot", emoji: "📅",
    sections: [
      head("angebot", "Finde deinen *Kurs*.", "Alle Kurse und Termine auf einen Blick. Wähle, für wen du suchst, oder stöbere direkt in den nächsten Terminen."),
      {
        label: "Kacheln «Für wen?»",
        slots: [pic("angebot.erwachsene", "Erwachsene"), pic("angebot.jugendliche", "Jugendliche"), pic("angebot.kinder", "Kinder")],
      },
      { label: "Kurse & Termine", description: "Liste und Kalender entstehen automatisch aus den Kursen.", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
      {
        label: "Kacheln «Weitere Angebote»",
        slots: [pic("angebot.gruppen", "Gruppen"), pic("angebot.raeume", "Räume mieten"), pic("angebot.facherl", "Facherl"), pic("angebot.gutscheine", "Gutscheine")],
      },
    ],
  },
  {
    key: "erwachsene", label: "Kurse Erwachsene", path: "/angebot/erwachsene", emoji: "🧑‍🎨",
    sections: [
      head("erwachsene", "Zeit für *dich*.", "Ob Anfängerin oder Geübter, in unseren Erwachsenenkursen findest du Ruhe, gute Anleitung und Raum für deine eigene Handschrift. Kleine Gruppen, entspannte Atmosphäre."),
      { label: "Kurse", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
    ],
  },
  {
    key: "jugendliche", label: "Kurse Jugendliche", path: "/angebot/jugendliche", emoji: "✏️",
    sections: [
      head("jugendliche", "Deine Ideen, *dein* Stil.", "Kurse für Jugendliche von etwa 12 bis 16 Jahren: neue Techniken ausprobieren, eigene Projekte umsetzen und Dinge machen, die man wirklich brauchen kann. In kleinen Gruppen, ohne Leistungsdruck."),
      { label: "Kurse", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
    ],
  },
  {
    key: "kinder", label: "Kurse Kinder", path: "/angebot/kinder", emoji: "🖍️",
    sections: [
      head("kinder", "Hier wird *gematscht*,\ngebaut & gemalt! ✨", "Bei uns dürfen Kinder ausprobieren, staunen und stolz sein. Kein Richtig, kein Falsch, nur ganz viel Farbe, Kleber und gute Laune. Für Kinder von 4 bis 12 Jahren."),
      { label: "Kurse", manage: { href: "/admin/courses", label: "Kurse verwalten" } },
    ],
  },
  {
    key: "gruppen", label: "Gruppen", path: "/angebot/gruppen", emoji: "👥",
    sections: [
      head("gruppen", "Gemeinsam *gestalten*.", "Ob Firmenevent, Vereinsausflug, Freundesrunde oder Feier, ein kreativer Nachmittag im Atelier verbindet und bleibt in Erinnerung. Wir stimmen Thema und Technik auf euch ab."),
      { label: "Anfrage-Box", slots: [pic("gruppen.bild", "Bild")] },
    ],
  },
  {
    key: "raeume", label: "Räume mieten", path: "/angebot/raeume", emoji: "🏡",
    sections: [
      head("raeume", "Dein *Raum* für Kreatives.", "Du gibst selbst Kurse oder brauchst einen inspirierenden Ort für dein Projekt? Unsere hellen, gut ausgestatteten Räume kannst du stundenweise oder für ganze Tage mieten."),
      { label: "Einleitung", slots: [pic("raeume.hauptbild", "Hauptbild")] },
      { label: "Verfügbarkeit anfragen", slots: [pic("raeume.galerie", "Kleine Bilder", 6, "Am schönsten mit 4 Bildern.")] },
    ],
  },
  {
    key: "facherl", label: "Facherl", path: "/angebot/facherl", emoji: "🗄️",
    sections: [
      head("facherl", "Dein eigenes *Facherl*", "In unserem Atelier steht ein Regal voller kleiner Fächer, dein eigenes Schaufenster mitten im Atelier. Stell aus, verkaufe oder zeig einfach, was du gestaltest. Wir kümmern uns um den Ort, du um die Ideen."),
    ],
  },
  {
    key: "shop", label: "Shop", path: "/shop", emoji: "🛍️",
    sections: [
      head("shop", "Ein Stück Atelier *für dich*.", "Originale, handgemachte Kleinigkeiten und Kreativmaterial aus dem Atelier. Alles auf Anfrage erhältlich, ganz unkompliziert per Nachricht."),
      { label: "Produkte", manage: { href: "/admin/products", label: "Produkte verwalten" } },
    ],
  },
  {
    key: "gutscheine", label: "Gutscheine", path: "/gutscheine", emoji: "🎁",
    sections: [
      head("gutscheine", "Kreativität *verschenken*.", "Ein Gutschein vom Atelier Türkis ist mehr als ein Geschenk, er ist ein Nachmittag voller Farben, Ruhe und Freude. Für einen bestimmten Kurs oder als frei wählbarer Betrag."),
      { label: "So funktioniert's", slots: [pic("gutscheine.bild", "Bild")] },
    ],
  },
  {
    key: "kontakt", label: "Kontakt", path: "/kontakt", emoji: "✉️",
    sections: [
      head("kontakt", "Schreib uns *einfach*.", "Fragen zu einem Kurs, einem Werk oder einem Gutschein? Am schnellsten erreichst du uns per WhatsApp oder E-Mail. Für die Anmeldung genügt eine kurze Nachricht, wir melden uns rasch zurück."),
      { label: "Besuch uns", slots: [pic("kontakt.lageplan", "Lageplan / Bild vom Eingang")] },
    ],
  },
  {
    key: "faq", label: "Häufige Fragen", path: "/faq", emoji: "❓",
    sections: [head("faq", "Häufige *Fragen*", "Die wichtigsten Antworten auf einen Blick. Ist deine Frage nicht dabei? Schreib uns einfach.")],
  },
];

const ALL_SLOTS = PAGES.flatMap((p) => p.sections.flatMap((s) => s.slots ?? []));
export const findSlot = (key: string) => ALL_SLOTS.find((s) => s.key === key);
export const isTextSlot = (s: Slot) => s.kind === "text" || s.kind === "longtext";

export type SiteContent = Record<string, string[]>;
/** Erstes Bild eines Platzes (oder undefined). */
export const img = (c: SiteContent, key: string) => c[key]?.[0];
/** Gespeicherter Text, sonst der Standardtext aus dieser Liste. */
export const txt = (c: SiteContent, key: string) => c[key]?.[0] ?? findSlot(key)?.default ?? "";
