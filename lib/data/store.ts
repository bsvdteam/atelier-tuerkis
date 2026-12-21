import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import seed from "@/data/seed.json";
import { oeffentlich, supabaseDa } from "@/lib/supabase/server";
import type { Store } from "./types";

/**
 * Speicher der Website. Mit Supabase: je Teil eine Zeile in site_content ("website.courses" …),
 * der Inhalt als JSON. Ohne Supabase (oder DATEN=datei): data/store.json, sonst data/seed.json.
 */
const TEILE = ["courses", "products", "workshops", "workshopSettings", "hero", "contact"] as const satisfies readonly (keyof Store)[];
type Teil = (typeof TEILE)[number];
export const PRAEFIX = "website.";

const DATEI = path.join(process.cwd(), "data", "store.json");
export const UPLOADS = path.join(process.cwd(), "data", "uploads");

async function ausDatei(): Promise<Store> {
  try {
    return JSON.parse(await fs.readFile(/* turbopackIgnore: true */ DATEI, "utf8")) as Store;
  } catch (e) {
    // Nur "Datei gibt es noch nicht" heisst Beispieldaten. Bei allem anderen lieber abbrechen als überschreiben.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return seed as unknown as Store;
  }
}

/** Liest alle Teile samt Stand (updated_at), damit beim Speichern nichts Fremdes überschrieben wird. */
async function ausDb(db: SupabaseClient): Promise<{ store: Store; stand: Map<Teil, string> }> {
  const { data, error } = await db
    .from("site_content")
    .select("key, value, updated_at")
    .in(
      "key",
      TEILE.map((t) => PRAEFIX + t),
    );
  if (error) throw new Error(`Website-Daten nicht lesbar: ${error.message}`);
  const zeilen = new Map(data.map((z) => [z.key.slice(PRAEFIX.length) as Teil, z]));
  const fehlt = TEILE.filter((t) => !zeilen.has(t));
  // Lieber eine Fehlerseite als Beispieldaten auf der echten Website.
  if (fehlt.length) throw new Error(`Website-Daten fehlen in der Datenbank: ${fehlt.join(", ")}`);
  const store = Object.fromEntries(TEILE.map((t) => [t, zeilen.get(t)!.value])) as Store;
  return { store, stand: new Map(TEILE.map((t) => [t, zeilen.get(t)!.updated_at as string])) };
}

/** Pro Request nur einmal lesen. */
export const readStore = cache(async (): Promise<Store> => (supabaseDa() ? (await ausDb(oeffentlich())).store : ausDatei()));

// Dateispeicher: Schreibzugriffe nacheinander, damit sich zwei schnelle Klicks nicht überschreiben.
let kette: Promise<unknown> = Promise.resolve();

function inDatei(aendern: (store: Store) => Store): Promise<Store> {
  const lauf = kette.then(async () => {
    const store = aendern(await ausDatei());
    await fs.mkdir(path.dirname(DATEI), { recursive: true });
    const tmp = `${DATEI}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2));
    await fs.rename(tmp, DATEI);
    return store;
  });
  kette = lauf.catch(() => undefined);
  return lauf;
}

/**
 * Ändern und speichern. Nur geänderte Teile werden geschrieben, jeweils nur, wenn sie seit dem
 * Lesen niemand anders gespeichert hat. Sonst neu lesen und die Änderung nochmals anwenden.
 */
export async function writeStore(db: SupabaseClient | null, aendern: (store: Store) => Store): Promise<Store> {
  if (!db) return inDatei(aendern);
  for (let versuch = 0; versuch < 5; versuch++) {
    const { store, stand } = await ausDb(db);
    const neu = aendern(store);
    let frisch = true;
    for (const t of TEILE.filter((x) => neu[x] !== store[x])) {
      const { data, error } = await db
        .from("site_content")
        .update({ value: neu[t], updated_at: new Date().toISOString() })
        .eq("key", PRAEFIX + t)
        .eq("updated_at", stand.get(t)!)
        .select("key");
      if (error) throw new Error(`Speichern fehlgeschlagen: ${error.message}`);
      if (data.length === 0) {
        frisch = false;
        break;
      }
    }
    if (frisch) return neu;
  }
  throw new Error("Speichern fehlgeschlagen: gleichzeitig an anderer Stelle geändert");
}
