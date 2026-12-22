import type { BlockTyp, Course, Product } from "@/lib/data/types";
import { BRAUCHT_DATUM, blockVoll } from "./vorlagen";

/**
 * Was noch fehlt, damit die Website einen Kurs oder ein Produkt vollständig zeigt.
 * Leere Felder blendet die Website aus. Die Übersicht der Verwaltung listet sie zum Ergänzen.
 */
export type KursLuecke = "desc" | "imgs" | "preis" | "zeit";
export type ProduktLuecke = "imgs" | "preis" | BlockTyp;

export function kursLuecken(c: Course): KursLuecke[] {
  const mitDatum = BRAUCHT_DATUM.includes(c.kind);
  return [
    !c.desc.trim() && "desc",
    c.imgs.length === 0 && "imgs",
    // Events (z.B. Schnuppern) dürfen gratis sein
    mitDatum && c.kind !== "event" && !(parseFloat(c.pK) > 0) && "preis",
    mitDatum && (!c.t0 || !c.t1) && "zeit",
  ].filter((x): x is KursLuecke => !!x);
}

/** Bilder, Preis und jeder leere Block. Braucht ein Produkt einen Block nicht, wird er im Produkt entfernt. */
export function produktLuecken(p: Product): ProduktLuecke[] {
  return [
    p.imgs.length === 0 && ("imgs" as const),
    !(parseFloat(p.price) > 0) && ("preis" as const),
    ...p.blocks.filter((b) => !blockVoll(b)).map((b) => b.t),
  ].filter((x): x is ProduktLuecke => !!x);
}
