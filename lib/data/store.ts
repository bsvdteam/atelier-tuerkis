import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import seed from "@/data/seed.json";
import type { Store } from "./types";

/**
 * Dummy-Speicher für die lokale Phase: eine JSON-Datei. Ohne data/store.json gelten die
 * Beispieldaten aus data/seed.json (Datei löschen = alles zurücksetzen).
 * Beim Umzug auf Supabase werden nur readStore/writeStore ersetzt, der Rest bleibt.
 */
const DATEI = path.join(process.cwd(), "data", "store.json");
export const UPLOADS = path.join(process.cwd(), "data", "uploads");

async function lesen(): Promise<Store> {
  try {
    return JSON.parse(await fs.readFile(/* turbopackIgnore: true */ DATEI, "utf8")) as Store;
  } catch (e) {
    // Nur "Datei gibt es noch nicht" heisst Beispieldaten. Bei allem anderen lieber abbrechen als überschreiben.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return seed as unknown as Store;
  }
}

/** Pro Request nur einmal lesen. */
export const readStore = cache(lesen);

// Schreibzugriffe nacheinander, damit sich zwei schnelle Klicks nicht überschreiben.
let kette: Promise<unknown> = Promise.resolve();

export function writeStore(aendern: (store: Store) => Store): Promise<Store> {
  const lauf = kette.then(async () => {
    const store = aendern(await lesen());
    await fs.mkdir(path.dirname(DATEI), { recursive: true });
    const tmp = `${DATEI}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2));
    await fs.rename(tmp, DATEI);
    return store;
  });
  kette = lauf.catch(() => undefined);
  return lauf;
}
