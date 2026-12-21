"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeStore } from "@/lib/data/store";
import { mitAnmeldung, supabaseDa } from "@/lib/supabase/server";
import { anwenden, type Befehl } from "./befehle";
import { BEFEHL } from "./schema";
import { zugang } from "./zugang";

/** Einziger Schreibweg der Verwaltung: prüfen, speichern, Website sofort neu aufbauen lassen. */
export async function ausfuehren(befehl: Befehl): Promise<{ ok: boolean }> {
  const z = await zugang();
  if (!z) return { ok: false };
  const geprueft = BEFEHL.safeParse(befehl);
  if (!geprueft.success) {
    console.error("Verwaltung: ungültige Daten", geprueft.error.issues);
    return { ok: false };
  }
  try {
    await writeStore(z.db, (store) => anwenden(store, geprueft.data));
  } catch (e) {
    console.error("Verwaltung:", e);
    return { ok: false };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Anmelden mit E-Mail und Passwort (dieselben Zugänge wie bisher). */
export async function anmelden(_vorher: unknown, form: FormData): Promise<{ fehler: "falsch" | "aus"; email: string } | null> {
  const email = String(form.get("email") ?? "").trim();
  if (!supabaseDa()) return { fehler: "aus", email };
  const passwort = String(form.get("passwort") ?? "");
  const db = await mitAnmeldung();
  const { error } = await db.auth.signInWithPassword({ email, password: passwort });
  if (error) return { fehler: error.status === 400 ? "falsch" : "aus", email };
  redirect("/verwaltung");
}

export async function abmelden() {
  if (supabaseDa()) await (await mitAnmeldung()).auth.signOut();
  redirect("/verwaltung/anmelden");
}
