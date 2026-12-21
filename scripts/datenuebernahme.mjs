#!/usr/bin/env node
/**
 * Übernimmt Kurse und Produkte der bisherigen Website (Tabellen courses, products) in die neue
 * Website (site_content: website.courses, website.products, …). Bilder werden nach
 * Storage atelier/website/<inhalt>.jpg kopiert und als /medien/… eingetragen.
 *
 *   node scripts/datenuebernahme.mjs --trocken          nur anzeigen, nichts schreiben
 *   node scripts/datenuebernahme.mjs                    schreiben (nur wenn noch nichts da ist)
 *   node scripts/datenuebernahme.mjs --ueberschreiben   bestehende Daten der neuen Website ersetzen
 *
 * Braucht in .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const TROCKEN = process.argv.includes("--trocken");
const UEBERSCHREIBEN = process.argv.includes("--ueberschreiben");
const PRAEFIX = "website.";
const BUCKET = "atelier";
const ORDNER = "website";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((z) => z.includes("=") && !z.trimStart().startsWith("#"))
    .map((z) => [z.slice(0, z.indexOf("=")).trim(), z.slice(z.indexOf("=") + 1).trim()]),
);
if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY in .env.local nötig");
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const seed = JSON.parse(readFileSync(new URL("../data/seed.json", import.meta.url), "utf8"));

// ---------- Hilfen -------------------------------------------------------------------------------

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

const sauber = (s) => (s ?? "").replace(/\s+/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
const kuerzen = (s, max) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

/**
 * Ganze Sätze bis max Zeichen. Passt schon der erste Satz nicht, bleibt das Feld leer und wird in der
 * Verwaltung ergänzt: nichts wird abgeschnitten oder in fremde Felder verschoben. Der volle Text bleibt
 * in der alten Tabelle stehen.
 */
function saetze(text, max) {
  const teile = sauber(text).match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((x) => x.trim()) ?? [];
  let vorne = "";
  for (const s of teile) {
    const mit = vorne ? `${vorne} ${s}` : s;
    if (mit.length > max) break;
    vorne = mit;
  }
  return vorne;
}

/** Ein kurzer Listenpunkt (ein Satz, max Zeichen), sonst nichts. */
const punkt = (s, max = 80) => {
  const x = sauber(s).replace(/\.$/, "");
  return x && x.length <= max && !/[.!?]\s/.test(x) ? x : "";
};

const uhr = (h, m = "00") => `${String(h).padStart(2, "0")}:${String(m ?? "00").padStart(2, "0")}`;
const gueltig = (z) => /^\d{2}:\d{2}$/.test(z ?? "");
const metaWert = (meta, re) => (meta ?? []).find((m) => re.test(m.label ?? ""))?.value?.trim() ?? "";

/** Zeiten aus den Feldern, sonst aus "14 bis 17 Uhr", "Start 18.30" + "Dauer 3 Stunden". */
function zeiten(c) {
  if (gueltig(c.time_start)) return [c.time_start, gueltig(c.time_end) ? c.time_end : ""];
  const spanne = /(\d{1,2})(?:[.:](\d{2}))?\s*(?:bis|–|-)\s*(\d{1,2})(?:[.:](\d{2}))?/.exec([c.schedule, metaWert(c.meta, /wann|zeit/i)].join(" "));
  if (spanne) return [uhr(spanne[1], spanne[2]), uhr(spanne[3], spanne[4])];
  const start = /(\d{1,2})(?:[.:](\d{2}))?/.exec(metaWert(c.meta, /start/i));
  if (!start) return ["", ""];
  const dauer = /(\d+(?:[.,]\d+)?)\s*(?:stunden?|h)\b/i.exec(metaWert(c.meta, /dauer/i));
  if (!dauer) return [uhr(start[1], start[2]), ""];
  const minuten = Number(start[1]) * 60 + Number(start[2] ?? 0) + Math.round(parseFloat(dauer[1].replace(",", ".")) * 60);
  return [uhr(start[1], start[2]), uhr(Math.floor(minuten / 60), minuten % 60)];
}

const person = (slug) => (slug?.startsWith("elena") ? 2 : 1);
const betrag = (preis) => /(\d+(?:[.,]\d{1,2})?)/.exec(preis ?? "")?.[1].replace(",", ".").replace(/\.0+$/, "") ?? "";

// ---------- Bilder -------------------------------------------------------------------------------

const kopiert = new Map();
function endung(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 4).toString("latin1") === "\x89PNG") return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

/** Bild in die Ablage der neuen Website kopieren. Gibt { src: "/medien/…" } zurück oder null. */
async function bild(url) {
  if (!url) return null;
  if (kopiert.has(url)) return kopiert.get(url);
  const antwort = await fetch(url);
  if (!antwort.ok) {
    console.warn(`  Bild nicht ladbar (${antwort.status}): ${url}`);
    kopiert.set(url, null);
    return null;
  }
  const daten = Buffer.from(await antwort.arrayBuffer());
  const typ = endung(daten);
  if (!typ) {
    console.warn(`  Bildformat unbekannt: ${url}`);
    kopiert.set(url, null);
    return null;
  }
  const name = `${createHash("sha256").update(daten).digest("hex").slice(0, 20)}.${typ}`;
  if (!TROCKEN) {
    const { error } = await db.storage.from(BUCKET).upload(`${ORDNER}/${name}`, daten, { contentType: `image/${typ === "jpg" ? "jpeg" : typ}`, cacheControl: "31536000", upsert: true });
    if (error) throw new Error(`Bild hochladen: ${error.message}`);
  }
  const ref = { src: `/medien/${name}` };
  kopiert.set(url, ref);
  return ref;
}
const bilder = async (urls) => (await Promise.all([...new Set(urls.filter(Boolean))].map(bild))).filter(Boolean).slice(0, 30);

// ---------- Kurse --------------------------------------------------------------------------------

const TECHNIK = [
  [/buchbind/i, "buchbinden"],
  [/cyanotyp/i, "cyanotypie"],
  [/kartonage/i, "kartonage"],
  [/papier\s*sch[öo]pf|papiersch[öo]pf/i, "papier"],
  [/stempel/i, "stempeln"],
];
const istWerkstatt = (c) => c.audience === "kinder" && /^kreativwerkstatt\b/i.test(c.title.trim());

function art(c) {
  if (/geburtstag/i.test(c.title)) return "gruppe";
  if (betrag(c.price) === "0" || /gratis/i.test(c.title)) return "event";
  if (c.audience === "kinder" || /special|spezial/i.test(c.category ?? "")) return "spezial";
  return "kurs";
}

async function kurs(c, belegt) {
  const kind = art(c);
  const [t0, t1] = zeiten(c);
  const desc = saetze(c.description || c.teaser, 220);
  const gruppe = /(\d+)\D*$/.exec(metaWert(c.meta, /^\s*gruppe/i));
  const material = metaWert(c.meta, /material/i);
  const mitbringen = [metaWert(c.meta, /mitbringen/i), /mitbring/i.test(material) ? material : ""].filter(Boolean);
  const slug = c.slug || slugify(c.title);
  let eindeutig = slug;
  for (let n = 2; belegt.has(eindeutig); n++) eindeutig = `${slug}-${n}`;
  belegt.add(eindeutig);
  return {
    id: c.id,
    slug: eindeutig,
    oldSlugs: [],
    kind,
    tech: TECHNIK.find(([re]) => re.test(c.title))?.[1] ?? "",
    title: kuerzen(sauber(c.title), 60),
    date: [...(c.dates ?? [])].sort()[0] ?? "",
    t0,
    t1,
    aud: kind === "gruppe" ? ["kin", "grp"] : [c.audience === "kinder" ? "kin" : "erw"],
    total: kind === "gruppe" ? 0 : Math.min(500, Number(gruppe?.[1] ?? 8)),
    booked: 0,
    lead: person(c.instructor_slugs?.[0] ?? c.instructor_slug),
    desc,
    pK: kind === "event" ? "" : betrag(c.price),
    pM: "",
    status: c.is_published ? "on" : "draft",
    home: false,
    ablauf: [],
    // Inklusive: was man mitnimmt und ob Material dabei ist. Längere Texte gehören nicht in die Liste.
    incl: [punkt(c.takeaway), /vorhanden|inklusive/i.test(material) ? "Material" : ""].filter(Boolean),
    bring: mitbringen.map((x) => punkt(x, 160)).filter(Boolean),
    imgs: await bilder([c.image_url, ...(c.images ?? [])]),
    similar: true,
  };
}

// ---------- Produkte -----------------------------------------------------------------------------

const VORLAGE = { buch: ["desc", "masse", "material", "artist", "versand"], bild: ["desc", "masse", "material", "artist", "rahmen", "versand"], objekt: ["desc", "masse", "material", "pflege", "versand"], karte: ["desc", "material", "versand"] };
const VORLAGE_ZU = { buecher: "buch", schachteln: "objekt", bilder: "bild", karten: "karte", kleines: "karte" };
const WIRKUNG_ZU = { buecher: "paper", schachteln: "obj", bilder: "plain", karten: "paper", kleines: "obj" };

function kategorie(p) {
  const t = `${p.title} ${p.category ?? ""}`;
  if (/schachtel|box|kartonage/i.test(t)) return "schachteln";
  if (/buch|büch|notiz/i.test(t)) return "buecher";
  if (/karte/i.test(t)) return "karten";
  if (/bild|druck|aquarell/i.test(t)) return "bilder";
  return "kleines";
}

async function produkt(p) {
  const cat = kategorie(p);
  const tpl = VORLAGE_ZU[cat];
  const specs = (p.specs ?? []).filter((s) => sauber(s.label) || sauber(s.value));
  const masse = specs.map((s) => /(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×]\s*(\d+(?:[.,]\d+)?))?/i.exec(`${s.label} ${s.value}`)).find(Boolean);
  const technik = specs.find((s) => /technik|material/i.test(s.label))?.value?.trim() ?? "";
  const zusatz = specs
    .filter((s) => !/technik|material|masse|grösse|groesse|preis|jahr/i.test(s.label))
    .map((s) => sauber(`${s.label} ${s.value}`))
    .concat(specs.filter((s) => /grösse|groesse/i.test(s.label)).map((s) => sauber(`${s.label} ${s.value}`).replace(/^gr(ö|oe)sse\s*[\d.,x× ]+(cm)?\s*/i, "")))
    .filter(Boolean);
  const text = [sauber(p.teaser), sauber(p.description), sauber(p.story), ...zusatz].filter(Boolean).join(" ");
  const inhalt = {
    desc: { text: kuerzen(text, 2000) },
    masse: masse ? { b: masse[1].replace(",", "."), h: masse[2].replace(",", "."), tt: (masse[3] ?? "").replace(",", ".") } : {},
    material: { text: kuerzen(technik, 2000) },
    versand: { text: kuerzen(sauber(p.shipping), 2000) },
  };
  const who = person(p.instructor_slug);
  const verfuegbar = p.availability ?? "";
  return {
    id: p.id,
    slug: p.slug || slugify(p.title),
    oldSlugs: [],
    title: kuerzen(sauber(p.title), 80),
    cat,
    price: betrag(p.price),
    avail: /verkauft/i.test(verfuegbar) ? "verkauft" : /reserviert/i.test(verfuegbar) ? "reserviert" : "frei",
    unikat: /unikat/i.test(verfuegbar),
    status: p.is_published ? "on" : "draft",
    ar: "3 / 4",
    look: WIRKUNG_ZU[cat],
    imgs: await bilder([p.image_url, ...(p.images ?? [])]),
    tpl,
    blocks: (VORLAGE[tpl] ?? VORLAGE.objekt).map((t) => ({ id: `${p.id}-${t}`, t, text: "", b: "", h: "", tt: "", who, ...inhalt[t] })),
  };
}

// ---------- Ablauf -------------------------------------------------------------------------------

const { data: da, error: e0 } = await db.from("site_content").select("key").like("key", `${PRAEFIX}%`);
if (e0) throw e0;
if (da.length && !UEBERSCHREIBEN && !TROCKEN) {
  console.error(`Die neue Website hat schon Daten (${da.map((z) => z.key).join(", ")}). Abbruch. Ersetzen nur mit --ueberschreiben.`);
  process.exit(1);
}

const [{ data: alteKurse, error: e1 }, { data: alteProdukte, error: e2 }] = await Promise.all([
  db.from("courses").select("*").order("sort_order"),
  db.from("products").select("*").order("sort_order"),
]);
if (e1 || e2) throw e1 ?? e2;

const belegt = new Set();
const courses = [];
const workshops = [];
for (const c of alteKurse) {
  if (istWerkstatt(c)) {
    // Kreativwerkstatt-Termine werden Mittwoche der Kreativwerkstatt-Seite
    const date = [...(c.dates ?? [])].sort()[0];
    if (c.is_published && date) workshops.push({ id: c.id, date, theme: "", booked: 0, total: 8, on: true });
    continue;
  }
  courses.push(await kurs(c, belegt));
}
// Feste Angebote der neuen Website (ohne Datum): Kreativwerkstatt in der Kursliste, Kurs für Gruppen
for (const s of seed.courses.filter((x) => x.slug === "kreativwerkstatt-fuer-kinder" || x.slug === "kurs-fuer-eure-gruppe")) {
  courses.push(s.kind === "werkstatt" ? { ...s, t0: "14:00", t1: "17:00" } : s);
}
const products = [];
for (const p of alteProdukte) products.push(await produkt(p));

const store = {
  courses,
  products,
  workshops: workshops.sort((a, b) => a.date.localeCompare(b.date)),
  workshopSettings: { ...seed.workshopSettings, t0: "14:00", t1: "17:00", age: "5 bis 11 Jahre", max: "8", price: "25", price5: "90" },
  hero: seed.hero,
  contact: seed.contact,
};

console.log(`Kurse: ${courses.length} (davon kommend: ${courses.filter((c) => !c.date || c.date >= new Date().toISOString().slice(0, 10)).length})`);
console.log(`Kreativwerkstatt-Mittwoche: ${workshops.length}`);
console.log(`Produkte: ${products.length}`);
console.log(`Bilder kopiert: ${[...kopiert.values()].filter(Boolean).length}`);

if (TROCKEN) {
  console.log(JSON.stringify(store, null, 2));
  process.exit(0);
}
const jetzt = new Date().toISOString();
const { error: e3 } = await db.from("site_content").upsert(Object.entries(store).map(([k, value]) => ({ key: PRAEFIX + k, value, updated_at: jetzt })));
if (e3) throw e3;
console.log("Gespeichert.");
