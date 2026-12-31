import "server-only";
import { z } from "zod";
import { BILDER } from "@/lib/bilder";
import type { Befehl } from "./befehle";

const id = z.string().regex(/^[\w-]{1,60}$/);
const text = (max: number) => z.string().max(max);
const datum = z.union([z.literal(""), z.iso.date()]);
const zeit = z.union([z.literal(""), z.string().regex(/^\d{2}:\d{2}$/)]);
const betrag = z.string().regex(/^\d{0,5}(\.\d{0,2})?$/);
const slug = z.string().regex(/^[a-z0-9-]{0,90}$/);
const plus = z.union([z.literal(1), z.literal(-1)]);
const status = z.enum(["on", "draft"]);
const avail = z.enum(["frei", "reserviert", "verkauft"]);
const anzahl = z.number().int().min(0).max(500);
const person = z.union([z.literal(1), z.literal(2)]);
const quelle = z.string().regex(/^\/(medien|bilder)\/[\w.-]+$/);
const bild = z.union([
  z.strictObject({ k: z.string().refine((k) => k in BILDER) }),
  z.strictObject({ src: quelle }),
]);

const kurs = z.strictObject({
  id,
  slug,
  oldSlugs: z.array(slug).max(50),
  kind: z.enum(["kurs", "spezial", "saison", "werkstatt", "event", "gruppe"]),
  tech: z.enum(["buchbinden", "papier", "cyanotypie", "kartonage", "stempeln", ""]),
  title: text(60).refine((x) => x.trim() !== ""),
  date: datum,
  t0: zeit,
  t1: zeit,
  aud: z.array(z.enum(["erw", "jug", "kin", "fam", "grp", "all"])),
  total: anzahl,
  booked: anzahl,
  lead: person,
  desc: text(220),
  pK: betrag,
  pM: betrag,
  status,
  home: z.boolean(),
  ablauf: z.array(z.strictObject({ t: zeit, h: text(120), d: text(400) })).max(30),
  incl: z.array(text(160)).max(30),
  bring: z.array(text(160)).max(30),
  imgs: z.array(bild).max(30),
  similar: z.boolean(),
});

const produkt = z.strictObject({
  id,
  slug,
  oldSlugs: z.array(slug).max(50),
  title: text(80).refine((x) => x.trim() !== ""),
  cat: z.enum(["kartonage", "buchbinden", "genaehtes"]),
  price: betrag,
  avail,
  unikat: z.boolean(),
  status,
  ar: z.string().regex(/^(auto|\d+(\.\d+)? \/ \d+(\.\d+)?)$/),
  look: z.enum(["paper", "obj", "plain"]),
  imgs: z.array(bild).max(30),
  tpl: z.enum(["buch", "objekt", "bild", "karte"]),
  blocks: z
    .array(
      z.strictObject({
        id,
        t: z.enum(["desc", "masse", "material", "artist", "rahmen", "pflege", "versand", "zitat", "jahr"]),
        text: text(2000),
        b: text(12),
        h: text(12),
        tt: text(12),
        who: person,
      }),
    )
    .max(30),
});

const personKontakt = z.strictObject({ tel: text(40), mail: z.union([z.literal(""), z.email().max(120)]) });
const termin = z.strictObject({ id, date: z.iso.date(), theme: text(80), booked: anzahl, total: anzahl, on: z.boolean(), schnupper: z.boolean() });
const pos = z.string().regex(/^\d{1,3}% \d{1,3}%$/);

/** Der Server nimmt nur an, was genau so aussieht. */
export const BEFEHL: z.ZodType<Befehl> = z.discriminatedUnion("art", [
  z.strictObject({ art: z.literal("kurs.speichern"), kurs }),
  z.strictObject({ art: z.literal("kurs.plaetze"), id, plus }),
  z.strictObject({ art: z.literal("kurs.status"), id, status }),
  z.strictObject({ art: z.literal("kurs.loeschen"), id }),
  z.strictObject({ art: z.literal("produkt.speichern"), produkt, stelle: anzahl.optional() }),
  z.strictObject({ art: z.literal("produkt.stand"), id, avail }),
  z.strictObject({ art: z.literal("produkt.loeschen"), id }),
  z.strictObject({ art: z.literal("mittwoch.speichern"), termin }),
  z.strictObject({ art: z.literal("mittwoch.plaetze"), id, plus }),
  z.strictObject({ art: z.literal("mittwoch.loeschen"), id }),
  z.strictObject({
    art: z.literal("werkstatt.angaben"),
    angaben: z.strictObject({ t0: zeit, t1: zeit, age: text(40), max: z.string().regex(/^\d{0,3}$/), price: betrag, price5: betrag, sib: betrag }),
  }),
  z.strictObject({ art: z.literal("startbild.modus"), auto: z.boolean(), fixed: id }),
  z.strictObject({ art: z.literal("startbild.bild"), id, pos, src: quelle.optional(), alt: text(200).optional() }),
  z.strictObject({
    art: z.literal("kontakt.speichern"),
    kontakt: z.strictObject({
      addr: text(160),
      insta: text(120),
      personen: z.strictObject({ marianne: personKontakt, elena: personKontakt }),
    }),
  }),
]) as z.ZodType<Befehl>;
