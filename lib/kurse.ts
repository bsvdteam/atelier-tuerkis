import { bildAus, type Bildausschnitt } from "./bilder";
import type { Course, KursArt, Workshop, Zielgruppe } from "./data/types";
import { ART_FARBE, personVonId, technikHref, technikVonId } from "./techniken";
import { datumKurz, datumLang, datumsteile, minuten, monatJahr, istVorbei } from "./zeit";

/** Übersetzer für den Namensraum "daten" (aus useTranslations oder getTranslations). */
export type T = (key: string, values?: Record<string, string | number>) => string;

export const ZIELGRUPPEN: Zielgruppe[] = ["erw", "jug", "kin", "fam", "grp", "all"];
export const KURSARTEN: KursArt[] = ["kurs", "spezial", "saison", "werkstatt", "event", "gruppe"];

const zahl = (x: string) => {
  const n = parseFloat(x);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
/** 50 → "CHF 50", 12.5 → "CHF 12.50" */
export const chf = (n: number) => `CHF\u00a0${n.toFixed(2).replace(".00", "")}`;

export function kursHref(c: Pick<Course, "kind" | "slug">): string {
  if (c.kind === "werkstatt") return "/kreativwerkstatt";
  if (c.kind === "gruppe" && c.slug === "kindergeburtstage") return "/kreativwerkstatt#geburtstage";
  if (c.kind === "gruppe") return `/anfrage?kurs=${c.slug}`;
  return `/kurse/${c.slug}`;
}

/** Nur diese Kursarten haben eine eigene Detailseite. */
export const hatDetailseite = (c: Pick<Course, "kind">) => c.kind !== "werkstatt" && c.kind !== "gruppe";

/** Ein Mittwoch der Kreativwerkstatt, aufbereitet für die Auswahl. */
export type WerkstattTermin = {
  id: string;
  /** "2027-01-13" */
  datum: string;
  day: string;
  /** "13. Jan", für die Zeitleiste */
  kurz: string;
  wd: string;
  mon: string;
  /** "Januar" */
  monLang: string;
  /** "2027-01", für den Monatsfilter der Kursliste */
  monat: string;
  monatName: string;
  title: string;
  seats: boolean[];
  frei: number;
  /** Gratis-Schnupperkurs, wird hervorgehoben */
  gratis: boolean;
};

export function werkstattTermin(w: Workshop): WerkstattTermin {
  const d = datumsteile(w.date)!;
  return {
    id: w.id,
    datum: w.date,
    day: d.tag2,
    kurz: `${d.tag}. ${d.monatMittel}`,
    wd: d.wtKurz,
    mon: d.monatKurz,
    monLang: d.monatLang,
    monat: w.date.slice(0, 7),
    monatName: monatJahr(d),
    title: w.theme,
    seats: Array.from({ length: w.total }, (_, i) => i < w.booked),
    frei: Math.max(0, w.total - w.booked),
    gratis: w.schnupper,
  };
}

/** Gewählte Mittwoche als Zeilen für die WhatsApp-Nachricht: "• Mi 13. Jan: Thema (Gratis-Schnupperkurs)" */
export const terminZeilen = (liste: WerkstattTermin[], gratis: string) =>
  liste.map((d) => `• ${d.wd} ${d.day}. ${d.mon}${d.title ? `: ${d.title}` : ""}${d.gratis ? ` (${gratis})` : ""}`).join("\n");

/** Abstand zweier Mittwoche in Wochen, für die Zeitleiste (2 = der normale Rhythmus). */
export const wochenZwischen = (von: string, bis: string) => Math.max(1, Math.round((Date.parse(bis) - Date.parse(von)) / 6048e5));

/** Höchstens so viele Kinder, wie an jedem gewählten Mittwoch Platz haben. */
export const kinderMax = (liste: WerkstattTermin[]) => Math.max(1, Math.min(6, ...liste.map((d) => d.frei)));

export type KursKarte = {
  id: string;
  kind: KursArt;
  tech: string;
  title: string;
  desc: string;
  href: string;
  bild: Bildausschnitt | null;
  color: string;
  techName: string;
  kindLabel: string;
  date: string;
  /** Monatsgruppe für Liste und Filter: "2027-01", "mittwoch" oder "wunsch" */
  monat: string;
  monatName: string;
  dated: boolean;
  day: string;
  wd: string;
  mon: string;
  /** "Sa 16. Jan" */
  datumKurz: string;
  t0: string;
  time: string;
  zielgruppen: Zielgruppe[];
  aud: string;
  /** Je Zielgruppe ein Etikett: "Kinder 5 bis 11", "Gruppen ab 6" */
  audLang: string[];
  total: number;
  frei: number;
  hasSeats: boolean;
  /** Plätze als Punkte: true = belegt */
  seats: boolean[];
  free: string;
  /** Derselbe Text mitten im Satz: "noch 3 Plätze" */
  freeKlein: string;
  seatCls: string;
  price: string;
  home: boolean;
  /** Wer den Kurs leitet: "marianne" oder "elena" */
  leitung: string;
  /** Nur Kreativwerkstatt in der Kursliste: alle bestätigten Mittwoche */
  termine?: WerkstattTermin[];
  /** Nur Kreativwerkstatt in der Kursliste: "Jeden zweiten Mittwoch" statt der Technik */
  rhythmus?: string;
  /** Nur Kreativwerkstatt in der Kursliste: «Nächster» über dem Datum, es gibt weitere Termine */
  naechster?: string;
};

export function kursKarte(c: Course, t: T): KursKarte {
  const tech = technikVonId(c.tech);
  const d = datumsteile(c.date);
  const frei = Math.max(0, c.total - c.booked);
  const platz = c.total > 0;
  let free = frei === 0 ? t("plaetze.ausgebucht") : t("plaetze.noch", { n: frei });
  if (!platz) free = t(c.kind === "gruppe" ? "plaetze.anfrage" : c.kind === "werkstatt" ? "plaetze.jederzeit" : "plaetze.ohne");
  const summe = zahl(c.pK) + zahl(c.pM);
  let price = summe ? t("preis.inkl", { preis: chf(summe) }) : t("preis.folgt");
  if (c.kind === "event") price = t("preis.gratis");
  if (c.kind === "gruppe") price = t("preis.anfrage");
  const monat = d ? c.date.slice(0, 7) : c.kind === "werkstatt" ? "mittwoch" : "wunsch";
  return {
    id: c.id,
    kind: c.kind,
    tech: c.tech,
    title: c.title.trim() || t("titelFehlt"),
    desc: c.desc,
    href: kursHref(c),
    bild: bildAus(c.imgs[0], c.title),
    color: tech ? tech.farbe : ART_FARBE[c.kind],
    techName: tech ? tech.name : t(`art.${c.kind}`),
    kindLabel: t(`art.${c.kind}`),
    date: c.date,
    monat,
    monatName: d ? monatJahr(d) : t(`monat.${monat}`),
    dated: !!d,
    day: d?.tag2 ?? "",
    wd: d?.wtKurz ?? "",
    mon: d?.monatKurz ?? "",
    datumKurz: d ? `${d.wtKurz} ${d.tag}. ${d.monatKurz}` : t("nachWunsch"),
    t0: c.t0,
    time: c.t0 ? t("vonBis", { von: c.t0, bis: c.t1 }) : t("terminNachWunsch"),
    zielgruppen: c.aud,
    aud: c.aud.map((a) => t(`zielgruppe.${a}`)).join(", "),
    audLang: c.aud.map((a) => t(`zielgruppeLang.${a}`)),
    total: c.total,
    frei,
    hasSeats: platz,
    seats: Array.from({ length: c.total }, (_, i) => i < c.booked),
    free,
    freeKlein: free[0].toLowerCase() + free.slice(1),
    seatCls: platz ? (frei === 0 ? "is-full" : frei <= 2 ? "is-low" : "") : "",
    price,
    home: c.home,
    leitung: personVonId(c.lead).key,
  };
}

/** Alles, was die Kursseite zeigt. Wird auf der Website und in der Verwaltungs-Vorschau benutzt. */
export function kursDetail(c: Course, t: T) {
  const tech = technikVonId(c.tech);
  const d = datumsteile(c.date);
  const title = c.title.trim() || t("titelFehlt");
  const worte = title.split(" ");
  const frei = Math.max(0, c.total - c.booked);
  const event = c.kind === "event";
  const vorbei = !!d && istVorbei(c.date, c.t1);
  const von = minuten(c.t0);
  const bis = minuten(c.t1);
  const dauer = von !== null && bis !== null && bis > von ? Math.round(((bis - von) / 60) * 10) / 10 : null;
  const kurs = zahl(c.pK);
  const material = zahl(c.pM);
  const stunde = von === null ? null : Math.floor(von / 60);
  const person = personVonId(c.lead);
  return {
    id: c.id,
    slug: c.slug,
    kind: c.kind,
    title,
    titelAnfang: worte.slice(0, -1).join(" "),
    titelEnde: worte[worte.length - 1],
    technik: tech ? { name: tech.name, href: technikHref(tech.id) } : null,
    color: tech ? tech.farbe : ART_FARBE[c.kind],
    bilder: c.imgs.map((m) => bildAus(m, title)).filter((x): x is Bildausschnitt => !!x),
    pills: [
      { name: tech ? tech.name : t(`art.${c.kind}`), dot: true },
      ...c.aud.map((a) => ({ name: t(`zielgruppe.${a}`), dot: false })),
    ],
    desc: c.desc,
    date: c.date,
    t0: c.t0,
    t1: c.t1,
    dated: !!d,
    vorbei,
    datumKurz: d ? datumKurz(d) : t("nachWunsch"),
    zeit: c.t0 ? t("vonBis", { von: c.t0, bis: c.t1 }) : t("zeitVereinbaren"),
    dauer: dauer ? t("stunden", { n: dauer, text: String(dauer).replace(".", ",") }) : t("nachAbsprache"),
    beginn: c.t0 ? t("beginn", { zeit: c.t0 }) : t("mitPausen"),
    gruppe: c.total > 0 ? t("maxPersonen", { n: c.total }) : t("plaetze.ohne"),
    freiText: vorbei ? t("plaetze.vorbei") : c.total > 0 ? (frei === 0 ? t("plaetze.ausgebuchtKlein") : t("plaetze.frei", { n: frei })) : t("plaetze.vorbeikommen"),
    ablauf: c.ablauf.filter((r) => r.h || r.d),
    ablaufTitel: t(stunde === null ? "ablauf.kurs" : stunde >= 17 ? "ablauf.abend" : stunde >= 12 ? "ablauf.nachmittag" : "ablauf.morgen"),
    incl: c.incl.filter((x) => x.trim()),
    bring: c.bring.filter((x) => x.trim()),
    person: { key: person.key, name: person.name, photo: person.photo },
    wochentag: d ? d.wtLang : t("termin"),
    datumLang: d ? datumLang(d) : t("nachWunsch"),
    total: c.total,
    frei,
    seats: Array.from({ length: c.total }, (_, i) => i < c.booked),
    preisKurs: event ? t("preis.gratis") : kurs ? chf(kurs) : t("preis.folgt"),
    preisMaterial: event ? t("preis.gratis") : material ? chf(material) : kurs ? t("preis.inklusive") : t("preis.folgt"),
    preisTotal: event ? t("preis.gratis") : kurs + material ? chf(kurs + material) : t("preis.folgt"),
    knopf: t(vorbei ? "knopf.vorbei" : event ? "knopf.event" : frei === 0 && c.total > 0 ? "knopf.warteliste" : "knopf.anmelden"),
    wann: d ? `${d.wtKurz} ${datumLang(d)}${c.t0 ? `, ${c.t0}` : ""}` : t("nachWunsch"),
    freiKurz: vorbei ? t("plaetze.vorbei") : c.total > 0 ? (frei === 0 ? t("plaetze.ausgebuchtKlein") : t("plaetze.freiKurz", { n: frei })) : t("plaetze.ohneKlein"),
  };
}
export type KursDetail = ReturnType<typeof kursDetail>;

/** Reihenfolge auf der Website: nach Datum, der Mittwoch nach dem ersten Monat, Gruppen zuletzt. */
export function kurseSortieren(list: Course[]): Course[] {
  const datiert = list.filter((c) => c.date).sort((a, b) => `${a.date}${a.t0}`.localeCompare(`${b.date}${b.t0}`));
  const mittwoch = list.filter((c) => !c.date && c.kind === "werkstatt");
  const rest = list.filter((c) => !c.date && c.kind !== "werkstatt");
  const ersterMonat = datiert[0]?.date.slice(0, 7);
  const i = datiert.findIndex((c) => c.date.slice(0, 7) !== ersterMonat);
  const n = i < 0 ? datiert.length : i;
  return [...datiert.slice(0, n), ...mittwoch, ...datiert.slice(n), ...rest];
}

/** Techniken, die zusammenpassen: Buch und Schachtel entstehen beide aus Karton und Leinen. */
const VERWANDT: Record<string, string> = { buchbinden: "kartonage", kartonage: "buchbinden", papier: "stempeln", stempeln: "papier" };

/** Ähnliche Kurse: gleiche Technik zuerst, dann verwandte Technik, dann gleiche Kursart. Höchstens drei, immer mit passender Zielgruppe. */
export function aehnlicheKurse(c: Course, alle: Course[]): Course[] {
  const rang = (x: Course) => {
    if (c.tech && x.tech === c.tech) return 0;
    if (!x.aud.some((a) => c.aud.includes(a))) return 9;
    if (c.tech && x.tech === VERWANDT[c.tech]) return 1;
    return x.kind === c.kind ? 2 : 3;
  };
  const liste = alle
    .filter((x) => x.id !== c.id && x.date && hatDetailseite(x) && rang(x) < 9)
    .sort((a, b) => rang(a) - rang(b) || a.date.localeCompare(b.date));
  // Abwechslung: zuerst die gleiche Technik, dann eine verwandte, dann der Rest der Rangliste
  const verwandt = liste.findIndex((x) => rang(x) === 1);
  if (verwandt > 1) liste.splice(1, 0, ...liste.splice(verwandt, 1));
  return liste.slice(0, 3);
}
