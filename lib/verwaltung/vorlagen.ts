import type { IcoName } from "@/components/ui/Ico";
import type { BlockTyp, Course, Darstellung, KursArt, Product, ProduktBlock, ProduktKategorie, Vorlage, Zielgruppe } from "@/lib/data/types";

export const neueId = (art: "n" | "p" | "b" | "w") => `${art}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Kursarten, die zum Veröffentlichen ein Datum brauchen. */
export const BRAUCHT_DATUM: KursArt[] = ["kurs", "saison", "spezial", "event"];

/** "Für alle" schliesst die anderen Zielgruppen aus. */
export function zielgruppeUmschalten(aud: Zielgruppe[], a: Zielgruppe): Zielgruppe[] {
  if (aud.includes(a)) return aud.filter((x) => x !== a);
  return a === "all" ? ["all"] : [...aud.filter((x) => x !== "all"), a];
}


export const leererKurs = (): Course => ({
  id: neueId("n"),
  slug: "",
  oldSlugs: [],
  kind: "kurs",
  tech: "",
  title: "",
  date: "",
  t0: "18:30",
  t1: "21:00",
  aud: ["erw"],
  total: 8,
  booked: 0,
  lead: 1,
  desc: "",
  pK: "",
  pM: "",
  status: "draft",
  home: false,
  ablauf: [],
  incl: [],
  bring: [],
  imgs: [],
  similar: true,
});

type Feld = { k: "text" | "b" | "h" | "tt"; art: "in" | "area" | "zahl" };
export const BLOCK: Record<BlockTyp, { ico: IcoName; felder: Feld[] }> = {
  desc: { ico: "text", felder: [{ k: "text", art: "area" }] },
  masse: {
    ico: "lineal",
    felder: [
      { k: "b", art: "zahl" },
      { k: "h", art: "zahl" },
      { k: "tt", art: "zahl" },
    ],
  },
  material: { ico: "palette", felder: [{ k: "text", art: "in" }] },
  artist: { ico: "personen", felder: [] },
  rahmen: { ico: "rahmen", felder: [{ k: "text", art: "in" }] },
  pflege: { ico: "tropfen", felder: [{ k: "text", art: "area" }] },
  versand: { ico: "lieferung", felder: [{ k: "text", art: "in" }] },
  zitat: { ico: "herz", felder: [{ k: "text", art: "area" }] },
  jahr: { ico: "kalender", felder: [{ k: "text", art: "in" }] },
};
export const BLOCK_TYPEN = Object.keys(BLOCK) as BlockTyp[];

export const VORLAGE: Record<Vorlage, BlockTyp[]> = {
  buch: ["desc", "masse", "material", "artist", "versand"],
  objekt: ["desc", "masse", "material", "pflege", "versand"],
  bild: ["desc", "masse", "material", "artist", "rahmen", "versand"],
  karte: ["desc", "material", "versand"],
};
export const VORLAGEN = Object.keys(VORLAGE) as Vorlage[];
export const VORLAGE_ZU: Record<ProduktKategorie, Vorlage> = { buecher: "buch", schachteln: "objekt", bilder: "bild", karten: "karte", kleines: "karte" };
export const WIRKUNG_ZU: Record<ProduktKategorie, Darstellung> = { buecher: "paper", schachteln: "obj", bilder: "plain", karten: "paper", kleines: "obj" };

export const neuerBlock = (t: BlockTyp): ProduktBlock => ({ id: neueId("b"), t, text: "", b: "", h: "", tt: "", who: 1 });
export const blockVoll = (b: ProduktBlock) => b.t === "artist" || !!(b.text.trim() || b.b || b.h || b.tt);

/** Vorlage wechseln: Ausgefüllte Blöcke bleiben erhalten, auch wenn die Vorlage sie nicht vorsieht. */
export function mitVorlage(p: Product, tpl: Vorlage): Product {
  const da = new Map(p.blocks.map((b) => [b.t, b]));
  const extra = p.blocks.filter((b) => !VORLAGE[tpl].includes(b.t) && blockVoll(b) && b.t !== "artist");
  return { ...p, tpl, blocks: [...VORLAGE[tpl].map((t) => da.get(t) ?? neuerBlock(t)), ...extra] };
}

export const leeresProdukt = (): Product => ({
  id: neueId("p"),
  slug: "",
  oldSlugs: [],
  title: "",
  cat: "bilder",
  price: "",
  avail: "frei",
  unikat: true,
  status: "on",
  ar: "auto",
  look: "plain",
  imgs: [],
  tpl: "bild",
  blocks: VORLAGE.bild.map(neuerBlock),
});

/** Eintrag i um d Plätze verschieben. */
export function schieben<E>(liste: E[], von: number, nach: number): E[] {
  if (nach < 0 || nach >= liste.length || von === nach) return liste;
  const neu = [...liste];
  neu.splice(nach, 0, ...neu.splice(von, 1));
  return neu;
}
