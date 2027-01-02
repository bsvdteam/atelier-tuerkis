import "server-only";
import { getTranslations } from "next-intl/server";
import { kontaktAnsicht } from "@/lib/kontakt";
import { hatDetailseite, kurseSortieren, kursKarte, werkstattTermin, type KursKarte } from "@/lib/kurse";
import { KATEGORIEN, werkDetail, werkKarte, type WerkKarte } from "@/lib/werke";
import { heute, istVorbei } from "@/lib/zeit";
import { readStore } from "./store";
import type { Course, Product, Season } from "./types";

/** Lesezugriff für die Website: nur Veröffentlichtes, vergangene Termine fallen weg. */
export async function kurse(): Promise<Course[]> {
  const { courses } = await readStore();
  return kurseSortieren(courses.filter((c) => c.status === "on" && (!c.date || !istVorbei(c.date, c.t1))));
}

export async function kursKarten(filter?: (c: Course) => boolean): Promise<KursKarte[]> {
  const t = await getTranslations("daten");
  return (await kurse()).filter(filter ?? (() => true)).map((c) => kursKarte(c, t));
}

/** Kursliste: die Kreativwerkstatt steht beim nächsten Mittwoch und bringt alle bestätigten Termine mit. */
export async function kursKartenMitWerkstatt(): Promise<KursKarte[]> {
  const [t, alle, { termine, einstellungen: e }] = await Promise.all([getTranslations("daten"), kurse(), werkstattTermine()]);
  const naechster = termine[0];
  const liste = alle.map((c) =>
    c.kind === "werkstatt" && naechster ? { ...c, date: naechster.date, t0: e.t0, t1: e.t1, total: naechster.total, booked: naechster.booked } : c,
  );
  return kurseSortieren(liste).map((c) =>
    c.kind === "werkstatt" && naechster ? { ...kursKarte(c, t), termine: termine.map(werkstattTermin), rhythmus: t("rhythmus"), naechster: termine.length > 1 ? t("naechster") : undefined } : kursKarte(c, t),
  );
}

/** Sucht nach aktuellem oder früherem Slug. Vergangene Kurse bleiben über ihren Link erreichbar. */
export async function kursVonSlug(slug: string): Promise<Course | undefined> {
  const { courses } = await readStore();
  const offen = courses.filter((c) => c.status === "on" && hatDetailseite(c));
  return offen.find((c) => c.slug === slug) ?? offen.find((c) => c.oldSlugs.includes(slug));
}

export async function produkte(): Promise<Product[]> {
  return (await readStore()).products.filter((p) => p.status === "on");
}

export async function werkKarten(filter?: (p: Product) => boolean): Promise<WerkKarte[]> {
  const t = await getTranslations("daten");
  return (await produkte()).filter(filter ?? (() => true)).map((p) => werkKarte(p, t));
}

export async function produktVonSlug(slug: string): Promise<Product | undefined> {
  const alle = await produkte();
  return alle.find((p) => p.slug === slug) ?? alle.find((p) => p.oldSlugs.includes(slug));
}

export async function werkstattTermine() {
  const { workshops, workshopSettings } = await readStore();
  return {
    termine: workshops.filter((w) => w.on && !istVorbei(w.date, workshopSettings.t1)).sort((a, b) => a.date.localeCompare(b.date)),
    einstellungen: workshopSettings,
  };
}

/** Startbild: automatisch nach Monat oder fest gewählt. */
export async function startbild(): Promise<Season> {
  const { hero } = await readStore();
  const monat = Number(heute().slice(5, 7)) - 1;
  const passend = hero.auto ? hero.seasons.find((s) => s.m.includes(monat)) : hero.seasons.find((s) => s.id === hero.fixed);
  return passend ?? hero.seasons[0];
}

export async function kontakt() {
  return kontaktAnsicht((await readStore()).contact);
}

/** Startseite: Kurse mit "Auf der Startseite zeigen" zuerst, dann die nächsten Termine. */
export async function startKurse(): Promise<KursKarte[]> {
  const datiert = (await kursKarten()).filter((c) => c.dated);
  const wahl = [...datiert.filter((c) => c.home), ...datiert.filter((c) => !c.home)].slice(0, 3);
  return wahl.sort((a, b) => a.date.localeCompare(b.date));
}

/** Startseite: vier verfügbare Stücke, abwechselnd aus den Kategorien. */
export async function startWerke(): Promise<WerkKarte[]> {
  const frei = await werkKarten((p) => p.avail === "frei" && p.imgs.length > 0);
  const reihen = KATEGORIEN.map((k) => frei.filter((w) => w.cat === k));
  const papier = reihen.slice(0, 2);
  const abwechselnd = [0, 1].flatMap((i) => papier.map((r) => r[i])).filter((w) => !!w);
  return [...abwechselnd, ...frei.filter((w) => !abwechselnd.includes(w))].slice(0, 4);
}

/** "Neu im Atelier": das neueste verfügbare Stück, bevorzugt mit Zitat. */
export async function neuesWerk() {
  const t = await getTranslations("daten");
  const frei = (await produkte()).filter((p) => p.avail === "frei" && p.imgs.length > 0);
  const p = frei.find((x) => x.blocks.some((b) => b.t === "zitat" && b.text)) ?? frei[0];
  if (!p) return null;
  const d = werkDetail(p, t);
  const karte = werkKarte(p, t);
  return { ...karte, meta: [karte.meta, d.jahr].filter(Boolean).join(" · "), zitat: d.zitat, von: d.person?.name ?? "" };
}
