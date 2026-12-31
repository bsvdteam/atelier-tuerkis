import type { BildKey } from "./bilder";
import type { KursArt, TechId } from "./data/types";
import type { IcoName } from "@/components/ui/Ico";

/** Die fünf Techniken. Slug = URL unter /techniken/… */
export const TECHNIKEN: { id: TechId; slug: string; name: string; farbe: string; bild: BildKey | null }[] = [
  { id: "buchbinden", slug: "buchbinden", name: "Buchbinden", farbe: "var(--color-buchbinden)", bild: "bb_buecher" },
  { id: "papier", slug: "papierschoepfen", name: "Papierschöpfen", farbe: "var(--color-papier)", bild: "ps_trocknen" },
  { id: "cyanotypie", slug: "cyanotypie", name: "Cyanotypie", farbe: "var(--color-cyanotypie)", bild: "cy_blatt" },
  { id: "kartonage", slug: "kartonage", name: "Kartonage", farbe: "var(--color-kartonage)", bild: "ka_tee" },
  { id: "stempeln", slug: "stempeln", name: "Stempeln", farbe: "var(--color-stempeln)", bild: "st_schnitzen" },
];

export const technikVonId = (id: string) => TECHNIKEN.find((t) => t.id === id);
export const technikVonSlug = (slug: string) => TECHNIKEN.find((t) => t.slug === slug);
export const technikHref = (id: string) => {
  const t = technikVonId(id);
  return t ? `/techniken/${t.slug}` : "/techniken";
};

export const ART_FARBE: Record<KursArt, string> = {
  kurs: "var(--color-event)",
  spezial: "var(--color-spezial)",
  saison: "var(--color-saison)",
  werkstatt: "var(--color-werkstatt)",
  event: "var(--color-event)",
  gruppe: "var(--color-kartonage)",
};

/** Die beiden Atelierleiterinnen (Kursleitung, Künstlerinnen). */
export const PERSONEN = [
  { id: 1, key: "marianne", name: "Marianne Holenstein", ini: "MH", photo: "/bilder/marianne-portraet.jpg" },
  { id: 2, key: "elena", name: "Elena Borlini", ini: "EB", photo: "/bilder/elena-portraet.jpg" },
] as const;

export const personVonId = (id: number) => PERSONEN.find((p) => p.id === id) ?? PERSONEN[0];

/** Bilder und Symbole der Technik-Seiten. Texte: messages → techniken.seite.<id> */
export const TECHNIK_SEITE: Record<TechId, { gross?: BildKey; klein?: BildKey; galerie: BildKey[]; schritte: IcoName[] }> = {
  buchbinden: { gross: "bb_buecher", klein: "bb_pressen", galerie: ["bb_pink", "bb_blau", "bb_bilder"], schritte: ["ebenen", "lineal", "rahmen", "funkeln"] },
  papier: { gross: "ps_tisch", klein: "ps_arbeit", galerie: ["ps_blatt", "ps_buette", "ps_trocknen"], schritte: ["tropfen", "raster", "blatt", "ebenen"] },
  cyanotypie: { gross: "cy_blatt", klein: "cy_auslegen", galerie: ["cy_feder", "cy_hefte", "cy_kind1"], schritte: ["blatt", "sonneGross", "tropfen", "rahmen"] },
  kartonage: { gross: "ka_tee", klein: "ka_blau", galerie: ["ka_trio", "ka_faecher", "ka_kiste"], schritte: ["lineal", "raster", "ebenen", "rahmen"] },
  // Vom Stempeln gibt es erst ein Foto: Galerie bleibt Platzhalter mit Bildidee
  stempeln: { gross: "st_schnitzen", klein: "st_buchstaben", galerie: [], schritte: ["pinsel", "tauschen", "funkeln", "etikett"] },
};
