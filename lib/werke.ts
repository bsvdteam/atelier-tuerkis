import { bildAus, type Bildausschnitt } from "./bilder";
import type { BlockTyp, Darstellung, Product, ProduktKategorie, TechId, Verfuegbarkeit } from "./data/types";
import { chf, type T } from "./kurse";
import { personVonId } from "./techniken";

export const KATEGORIEN: ProduktKategorie[] = ["kartonage", "buchbinden", "genaehtes"];

const FORM: Record<ProduktKategorie, [string, string]> = {
  kartonage: ["4 / 3", "is-obj"],
  buchbinden: ["3 / 4", "is-paper"],
  genaehtes: ["1 / 1", "is-obj"],
};
/** Passende Technik für "Selbst ausprobieren". Fürs Nähen gibt es keine Technik-Seite. */
const TECHNIK: Record<ProduktKategorie, TechId | null> = { kartonage: "kartonage", buchbinden: "buchbinden", genaehtes: null };
const LOOK: Record<Darstellung, string> = { paper: "is-paper", obj: "is-obj", plain: "" };
export const STAND_FARBE: Record<Verfuegbarkeit, string> = {
  frei: "var(--color-werkstatt)",
  reserviert: "var(--color-kartonage)",
  verkauft: "var(--color-saison)",
};

const blockText = (p: Product, typ: BlockTyp) => p.blocks.find((b) => b.t === typ)?.text.trim() ?? "";
function masse(p: Product) {
  const b = p.blocks.find((x) => x.t === "masse");
  const w = parseFloat(b?.b ?? "");
  const h = parseFloat(b?.h ?? "");
  const teile = b ? [b.b, b.h, b.tt].map((x) => x.trim()).filter(Boolean) : [];
  return { w: w > 0 ? w : 0, h: h > 0 ? h : 0, text: teile.length ? `${teile.join(" × ")} cm` : "" };
}

/** "A5" liest sich auf der Karte besser als "14.8 × 21 cm". Kleine Abweichungen gelten noch als Format. */
function formatText(w: number, h: number) {
  const [kurz, lang] = [Math.min(w, h), Math.max(w, h)];
  const din = ([["A3", 29.7, 42], ["A4", 21, 29.7], ["A5", 14.8, 21], ["A6", 10.5, 14.8]] as const).find(([, a, b]) => Math.abs(kurz - a) < 0.3 && Math.abs(lang - b) < 0.3);
  return din ? din[0] : `${w} × ${h} cm`;
}

export type WerkKarte = {
  id: string;
  title: string;
  href: string;
  cat: ProduktKategorie;
  catName: string;
  meta: string;
  avail: Verfuegbarkeit;
  availLabel: string;
  dotc: string;
  unikat: boolean;
  isRes: boolean;
  bild: Bildausschnitt | null;
  shape: string;
  ar: string;
  bw: number;
  blob: string;
  preis: string;
};

export function werkKarte(p: Product, t: T): WerkKarte {
  const m = masse(p);
  const [arStandard, form] = FORM[p.cat];
  const flach = p.tpl === "bild" || p.cat === "buchbinden";
  const auto = m.w && m.h && flach ? `${m.w} / ${m.h}` : arStandard;
  const ar = p.ar && p.ar !== "auto" ? p.ar : auto;
  const [a, b] = ar.split("/").map(parseFloat);
  const r = a / b;
  return {
    id: p.id,
    title: p.title.trim() || t("produktTitelFehlt"),
    href: `/shop/${p.slug}`,
    cat: p.cat,
    catName: t(`kategorie.${p.cat}`),
    meta: [blockText(p, "material"), m.w && m.h ? formatText(m.w, m.h) : ""].filter(Boolean).join(" · "),
    avail: p.avail,
    availLabel: t(`stand.${p.avail}`),
    dotc: STAND_FARBE[p.avail],
    unikat: p.unikat,
    isRes: p.avail !== "frei",
    bild: bildAus(p.imgs[0], p.title),
    shape: p.look ? LOOK[p.look] : form,
    ar,
    bw: Math.round((r > 1.05 ? 74 : r > 0.95 ? 62 : 74 * r) * 10) / 10,
    blob: p.cat === "kartonage" ? "var(--wc-b2)" : flach ? "var(--wc-b1)" : "var(--wc-b3)",
    preis: parseFloat(p.price) > 0 ? chf(parseFloat(p.price)) : t("preis.folgt"),
  };
}

/** Alles, was die Produktseite zeigt. Wird auch in der Verwaltungs-Vorschau benutzt. */
export function werkDetail(p: Product, t: T) {
  const karte = werkKarte(p, t);
  const m = masse(p);
  // Vorlage "Bild" (Drucke, Cyanotypien): mit Ansicht "An der Wand"
  const bild = p.tpl === "bild";
  const bilder = p.imgs.map((x) => bildAus(x, p.title)).filter((x): x is Bildausschnitt => !!x);
  const form = p.tpl === "karte" ? "is-paper" : bild ? "" : "is-obj";
  const r = m.w && m.h ? m.w / m.h : 0;
  const buehne =
    r && p.cat !== "kartonage"
      ? { ar: `${m.w} / ${m.h}`, w: r > 1.05 ? 72 : r > 0.95 ? 60 : Math.round(72 * r), form }
      : { ar: "1 / 1", w: 58, form };
  const artist = p.blocks.find((b) => b.t === "artist");
  const person = artist ? personVonId(artist.who) : null;
  const specs = [
    [t("angabe.technik"), blockText(p, "material")],
    [t("angabe.format"), m.text],
    [t("angabe.rahmen"), blockText(p, "rahmen")],
    [t("angabe.entstanden"), blockText(p, "jahr")],
  ].filter(([, dd]) => dd) as [string, string][];
  return {
    id: p.id,
    slug: p.slug,
    title: karte.title,
    cat: p.cat,
    catName: karte.catName,
    bild,
    label: [p.unikat ? t("unikat") : karte.catName, blockText(p, "jahr")].filter(Boolean).join(" · "),
    bilder,
    buehne,
    masse: { w: m.w, h: m.h },
    /** Ansicht "An der Wand": Breite im Raum in Prozent (Wand = 2 m breit) */
    wandBreite: m.w ? Math.min(60, (m.w / 200) * 66) : 26,
    zitat: blockText(p, "zitat"),
    jahr: blockText(p, "jahr"),
    person: person ? { key: person.key, name: person.name, photo: person.photo } : null,
    specs: specs.map(([dt, dd]) => ({ dt, dd })),
    preis: karte.preis,
    avail: p.avail,
    availLabel: karte.availLabel,
    availCls: p.avail === "frei" ? "" : p.avail === "reserviert" ? "is-res" : "is-sold",
    unikat: p.unikat,
    kurzbeschrieb: [blockText(p, "material"), m.text].filter(Boolean).join(", "),
    akkordeon: [
      { q: t(bild ? "ueberWerk" : "ueberStueck"), a: blockText(p, "desc") },
      { q: t("pflege"), a: blockText(p, "pflege") },
      { q: t("versand"), a: blockText(p, "versand") },
    ].filter((x) => x.a),
    technik: TECHNIK[p.cat],
  };
}
export type WerkDetail = ReturnType<typeof werkDetail>;

/** "Weitere Werke": gleiche Kategorie zuerst, dann der Rest. */
export function weitereWerke(p: Product, alle: Product[]): Product[] {
  const andere = alle.filter((x) => x.id !== p.id && x.avail !== "verkauft");
  return [...andere.filter((x) => x.cat === p.cat), ...andere.filter((x) => x.cat !== p.cat)].slice(0, 4);
}
