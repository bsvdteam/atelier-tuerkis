import type { KursKarte } from "./kurse";
import { PERSONEN, TECHNIKEN } from "./techniken";
import type { Zielgruppe } from "./data/types";

/**
 * Filter der Kursübersicht. Jeder Filter steht in der Adresse und lässt sich teilen:
 * /kurse?art=kurse&technik=buchbinden&fuer=kinder&monat=2027-01&mit=marianne&frei=1
 */
export const FILTER_ARTEN = ["kurse", "saisonal", "kreativwerkstatt", "events"] as const;
export const FILTER_GRUPPEN = { erwachsene: "erw", jugendliche: "jug", kinder: "kin", familien: "fam", gruppen: "grp" } as const satisfies Record<string, Zielgruppe>;

export type KursFilter = { art: string; technik: string; fuer: string; monat: string; mit: string; frei: boolean };
export const KEIN_FILTER: KursFilter = { art: "", technik: "", fuer: "", monat: "", mit: "", frei: false };

const ART: Record<string, KursKarte["kind"][]> = {
  kurse: ["kurs", "spezial", "gruppe"],
  spezial: ["spezial"],
  saisonal: ["saison"],
  kreativwerkstatt: ["werkstatt"],
  events: ["event"],
};

export function filterLesen(q: { get(name: string): string | null }): KursFilter {
  const art = q.get("art") ?? "";
  const technik = q.get("technik") ?? "";
  const fuer = q.get("fuer") ?? "";
  return {
    art: art in ART ? art : "",
    technik: technik === "ohne" || TECHNIKEN.some((t) => t.slug === technik) ? technik : "",
    fuer: fuer in FILTER_GRUPPEN ? fuer : "",
    monat: /^(\d{4}-\d{2}|mittwoch|wunsch)$/.test(q.get("monat") ?? "") ? q.get("monat")! : "",
    mit: PERSONEN.find((p) => p.key === q.get("mit"))?.key ?? "",
    frei: q.get("frei") === "1",
  };
}

export function filterAdresse(f: KursFilter): string {
  const q = new URLSearchParams();
  if (f.art) q.set("art", f.art);
  if (f.technik) q.set("technik", f.technik);
  if (f.fuer) q.set("fuer", f.fuer);
  if (f.monat) q.set("monat", f.monat);
  if (f.mit) q.set("mit", f.mit);
  if (f.frei) q.set("frei", "1");
  return q.size ? `?${q}` : "";
}

/** Monatsgruppe einer Karte. Die Kreativwerkstatt erscheint im gefilterten Monat, wenn sie dort einen Termin hat. */
export const monatVon = (c: KursKarte, monat: string) => (monat && c.termine?.some((w) => w.monat === monat) ? monat : c.monat);

/** Alle Monate der Liste in zeitlicher Reihenfolge, Mittwoch und Wunschtermin am Schluss. */
export function monateVon(karten: KursKarte[]): [string, string][] {
  const alle = new Map(karten.flatMap((c) => [[c.monat, c.monatName] as [string, string], ...(c.termine ?? []).map((w) => [w.monat, w.monatName] as [string, string])]));
  // Zeichenweise vergleichen: "~" steht nach den Ziffern, die Monate ohne Datum rutschen ans Ende
  const schluessel = (m: string) => (/^\d/.test(m) ? m : `~${m}`);
  return [...alle].sort(([a], [b]) => (schluessel(a) < schluessel(b) ? -1 : 1));
}

export function passt(c: KursKarte, f: KursFilter): boolean {
  const techId = TECHNIKEN.find((t) => t.slug === f.technik)?.id;
  return (
    (!f.art || ART[f.art].includes(c.kind)) &&
    (!f.technik || (f.technik === "ohne" ? !c.tech : c.tech === techId)) &&
    (!f.fuer || c.zielgruppen.includes("all") || c.zielgruppen.includes(FILTER_GRUPPEN[f.fuer as keyof typeof FILTER_GRUPPEN])) &&
    (!f.monat || monatVon(c, f.monat) === f.monat) &&
    (!f.mit || c.leitung === f.mit) &&
    (!f.frei || !c.hasSeats || c.frei > 0)
  );
}
