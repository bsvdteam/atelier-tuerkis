import type { Contact, Course, Product, Sichtbarkeit, Store, Verfuegbarkeit, Workshop, WorkshopSettings } from "@/lib/data/types";
import { eindeutigerSlug, slugify } from "@/lib/slug";
import { heute } from "@/lib/zeit";

/** Alles, was die Verwaltung ändern kann. Beim Umzug auf Supabase wird daraus je ein Update. */
export type Befehl =
  | { art: "kurs.speichern"; kurs: Course }
  | { art: "kurs.plaetze"; id: string; plus: 1 | -1 }
  | { art: "kurs.status"; id: string; status: Sichtbarkeit }
  | { art: "kurs.loeschen"; id: string }
  | { art: "produkt.speichern"; produkt: Product; stelle?: number }
  | { art: "produkt.stand"; id: string; avail: Verfuegbarkeit }
  | { art: "produkt.loeschen"; id: string }
  | { art: "mittwoch.speichern"; termin: Workshop }
  | { art: "mittwoch.plaetze"; id: string; plus: 1 | -1 }
  | { art: "mittwoch.loeschen"; id: string }
  | { art: "werkstatt.angaben"; angaben: WorkshopSettings }
  | { art: "startbild.modus"; auto: boolean; fixed: string }
  | { art: "startbild.bild"; id: string; pos: string; src?: string; alt?: string }
  | { art: "kontakt.speichern"; kontakt: Contact };

type MitSlug = { id: string; slug: string; oldSlugs: string[]; title: string; status: Sichtbarkeit };

/** Adresse aus dem Titel. Ändert sich der Titel, leitet die alte Adresse weiter. */
function mitSlug<E extends MitSlug>(neu: E, alle: E[], ersatz: string): E {
  const vorher = alle.find((x) => x.id === neu.id);
  const belegt = alle.filter((x) => x.id !== neu.id).flatMap((x) => [x.slug, ...x.oldSlugs]);
  const basis = slugify(neu.title) || ersatz;
  const passt = (s?: string) => !!s && (s === basis || (s.startsWith(`${basis}-`) && /^\d+$/.test(s.slice(basis.length + 1)))) && !belegt.includes(s);
  const slug =
    vorher && vorher.title === neu.title ? vorher.slug : ([vorher?.slug, neu.slug].find(passt) ?? eindeutigerSlug(neu.title, belegt, ersatz));
  const alte = vorher ? vorher.oldSlugs : neu.oldSlugs;
  const umbenannt = vorher?.status === "on" ? [...alte, vorher.slug] : alte;
  return { ...neu, slug, oldSlugs: [...new Set(umbenannt)].filter((s) => s !== slug) };
}

const ersetzen = <E extends { id: string }>(liste: E[], id: string, f: (x: E) => E) => liste.map((x) => (x.id === id ? f(x) : x));
const ohne = <E extends { id: string }>(liste: E[], id: string) => liste.filter((x) => x.id !== id);
const platz = <E extends { booked: number; total: number }>(x: E, plus: number): E => ({ ...x, booked: Math.max(0, Math.min(x.total, x.booked + plus)) });

/**
 * Wendet einen Befehl an und gibt den neuen Stand zurück. Läuft im Browser (sofort sichtbar)
 * und auf dem Server (gespeichert), darum kann beides nie auseinanderlaufen.
 */
export function anwenden(s: Store, b: Befehl): Store {
  switch (b.art) {
    case "kurs.speichern": {
      const kurs = mitSlug(b.kurs, s.courses, "kurs");
      const da = s.courses.some((c) => c.id === kurs.id);
      return { ...s, courses: da ? ersetzen(s.courses, kurs.id, () => kurs) : [...s.courses, kurs] };
    }
    case "kurs.plaetze":
      return { ...s, courses: ersetzen(s.courses, b.id, (c) => platz(c, b.plus)) };
    case "kurs.status":
      return { ...s, courses: ersetzen(s.courses, b.id, (c) => ({ ...c, status: b.status })) };
    case "kurs.loeschen":
      return { ...s, courses: ohne(s.courses, b.id) };
    case "produkt.speichern": {
      const produkt = mitSlug(b.produkt, s.products, "werk");
      if (s.products.some((p) => p.id === produkt.id)) return { ...s, products: ersetzen(s.products, produkt.id, () => produkt) };
      // Neues steht im Shop zuoberst, Wiederhergestelltes an seinem alten Platz
      return { ...s, products: s.products.toSpliced(b.stelle ?? 0, 0, produkt) };
    }
    case "produkt.stand":
      return { ...s, products: ersetzen(s.products, b.id, (p) => ({ ...p, avail: b.avail })) };
    case "produkt.loeschen":
      return { ...s, products: ohne(s.products, b.id) };
    case "mittwoch.speichern": {
      const da = s.workshops.some((w) => w.id === b.termin.id);
      return { ...s, workshops: da ? ersetzen(s.workshops, b.termin.id, () => b.termin) : [...s.workshops, b.termin] };
    }
    case "mittwoch.plaetze":
      return { ...s, workshops: ersetzen(s.workshops, b.id, (w) => platz(w, b.plus)) };
    case "mittwoch.loeschen":
      return { ...s, workshops: ohne(s.workshops, b.id) };
    case "werkstatt.angaben": {
      const plaetze = parseInt(b.angaben.max, 10);
      const ab = heute();
      // "Gilt für alle Mittwoche": neue Platzzahl auch auf die kommenden Termine anwenden
      const workshops =
        plaetze > 0 && b.angaben.max !== s.workshopSettings.max
          ? s.workshops.map((w) => (w.date >= ab ? { ...w, total: Math.max(plaetze, w.booked) } : w))
          : s.workshops;
      return { ...s, workshopSettings: b.angaben, workshops };
    }
    case "startbild.modus":
      return { ...s, hero: { ...s.hero, auto: b.auto, fixed: b.fixed } };
    case "startbild.bild":
      return {
        ...s,
        hero: {
          ...s.hero,
          seasons: ersetzen(s.hero.seasons, b.id, (x) => ({ ...x, pos: b.pos, ...(b.src && { src: b.src, alt: b.alt ?? "", real: true }) })),
        },
      };
    case "kontakt.speichern":
      return { ...s, contact: b.kontakt };
  }
}
