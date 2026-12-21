import type { Contact, PersonKey } from "@/lib/data/types";
import { PERSONEN } from "@/lib/techniken";

/** Reihenfolge überall, wo der Kontakt steht: Elena zuerst, ihre Nummer ist der WhatsApp-Standard. */
export const KONTAKT_REIHENFOLGE: readonly PersonKey[] = ["elena", "marianne"];
export const WA_STANDARD: PersonKey = "elena";

export type KontaktPerson = { key: PersonKey; name: string; tel: string; mail: string };
export type Kontakt = {
  addr: string;
  insta: string;
  /** Nummer für alle WhatsApp-Knöpfe: Elena, falls leer die nächste vorhandene. */
  wa: string;
  /** Nur Personen mit Nummer oder E-Mail. */
  personen: KontaktPerson[];
  /** Alle E-Mail-Adressen, für «E-Mail schreiben» an beide. */
  mails: string[];
};

export function kontaktAnsicht(c: Contact): Kontakt {
  const alle = KONTAKT_REIHENFOLGE.map((key) => ({
    key,
    name: PERSONEN.find((p) => p.key === key)!.name,
    tel: c.personen[key].tel.trim(),
    mail: c.personen[key].mail.trim(),
  }));
  const personen = alle.filter((p) => p.tel || p.mail);
  const wa = c.personen[WA_STANDARD].tel.trim() || alle.find((p) => p.tel)?.tel || "";
  return { addr: c.addr, insta: c.insta, wa, personen, mails: personen.map((p) => p.mail).filter(Boolean) };
}
