import type { BildRef } from "@/lib/bilder";

export type TechId = "buchbinden" | "papier" | "cyanotypie" | "kartonage" | "stempeln";
export type KursArt = "kurs" | "spezial" | "saison" | "werkstatt" | "event" | "gruppe";
export type Zielgruppe = "erw" | "jug" | "kin" | "fam" | "grp" | "all";
export type Sichtbarkeit = "on" | "draft";

export type Ablaufpunkt = { t: string; h: string; d: string };

export type Course = {
  id: string;
  slug: string;
  /** Frühere Slugs: alte Links leiten nach einer Umbenennung weiter. */
  oldSlugs: string[];
  kind: KursArt;
  tech: TechId | "";
  title: string;
  /** YYYY-MM-DD oder leer (Termin nach Wunsch) */
  date: string;
  t0: string;
  t1: string;
  aud: Zielgruppe[];
  total: number;
  booked: number;
  lead: number;
  desc: string;
  pK: string;
  pM: string;
  status: Sichtbarkeit;
  home: boolean;
  ablauf: Ablaufpunkt[];
  incl: string[];
  bring: string[];
  imgs: BildRef[];
  /** "Ähnliche Kurse" auf der Kursseite zeigen */
  similar: boolean;
};

export type ProduktKategorie = "kartonage" | "buchbinden" | "genaehtes";
export type Verfuegbarkeit = "frei" | "reserviert" | "verkauft";
export type BlockTyp = "desc" | "masse" | "material" | "artist" | "rahmen" | "pflege" | "versand" | "zitat" | "jahr";
export type Vorlage = "buch" | "objekt" | "bild" | "karte";
export type Darstellung = "paper" | "obj" | "plain";

export type ProduktBlock = { id: string; t: BlockTyp; text: string; b: string; h: string; tt: string; who: number };

export type Product = {
  id: string;
  slug: string;
  oldSlugs: string[];
  title: string;
  cat: ProduktKategorie;
  price: string;
  avail: Verfuegbarkeit;
  unikat: boolean;
  status: Sichtbarkeit;
  /** Seitenverhältnis "3 / 4" oder "auto" (aus den Massen) */
  ar: string;
  look: Darstellung;
  imgs: BildRef[];
  tpl: Vorlage;
  blocks: ProduktBlock[];
};

/** Ein Mittwoch der Kreativwerkstatt. schnupper: Gratis-Schnupperkurs, auf der Website hervorgehoben. */
export type Workshop = { id: string; date: string; theme: string; booked: number; total: number; on: boolean; schnupper: boolean };
export type WorkshopSettings = { t0: string; t1: string; age: string; max: string; price: string; price5: string; sib: string };

export type Season = { id: string; name: string; months: string; m: number[]; src: string; pos: string; alt: string; real: boolean };
export type Hero = { auto: boolean; fixed: string; seasons: Season[] };

export type PersonKey = "marianne" | "elena";
export type PersonKontakt = { tel: string; mail: string };
/** Kontakt der Website: Adresse, Instagram und je Atelierleiterin Nummer und E-Mail. Elenas Nummer gilt für alle WhatsApp-Knöpfe. */
export type Contact = { addr: string; insta: string; personen: Record<PersonKey, PersonKontakt> };

export type Store = {
  courses: Course[];
  products: Product[];
  workshops: Workshop[];
  workshopSettings: WorkshopSettings;
  hero: Hero;
  contact: Contact;
};
