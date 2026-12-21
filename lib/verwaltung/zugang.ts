import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mitAnmeldung, ohneAnmeldung, supabaseDa } from "@/lib/supabase/server";

/** Lokal (npm run dev, start:lokal) ist die Verwaltung ohne Anmeldung offen. Im Internet nie. */
export const ohneLogin = () => process.env.NODE_ENV === "development" || process.env.VERWALTUNG_OHNE_LOGIN === "ja";

export type Zugang = { email: string; db: SupabaseClient | null };

/**
 * Wer darf in die Verwaltung? Gibt die Datenbank-Verbindung zum Schreiben zurück, sonst null.
 * db: null heisst Beispieldaten aus der Datei (ohne Supabase).
 */
export async function zugang(): Promise<Zugang | null> {
  if (!supabaseDa()) return ohneLogin() ? { email: "", db: null } : null;
  if (ohneLogin()) {
    const db = ohneAnmeldung();
    if (db) return { email: "", db };
  }
  const db = await mitAnmeldung();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return data?.is_admin ? { email: user.email ?? "", db } : null;
}

/** Ist jemand angemeldet, aber ohne Admin-Recht? Dann zeigt die Anmeldeseite einen Hinweis. */
export async function angemeldetOhneRecht() {
  if (!supabaseDa()) return false;
  const {
    data: { user },
  } = await (await mitAnmeldung()).auth.getUser();
  return !!user && !(await zugang());
}
