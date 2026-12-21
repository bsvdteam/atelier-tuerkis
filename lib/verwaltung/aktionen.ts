"use server";

import { revalidatePath } from "next/cache";
import { writeStore } from "@/lib/data/store";
import { anwenden, type Befehl } from "./befehle";
import { BEFEHL } from "./schema";
import { verwaltungOffen } from "./zugang";

/** Einziger Schreibweg der Verwaltung: prüfen, speichern, Website sofort neu aufbauen lassen. */
export async function ausfuehren(befehl: Befehl): Promise<{ ok: boolean }> {
  if (!verwaltungOffen()) return { ok: false };
  const geprueft = BEFEHL.safeParse(befehl);
  if (!geprueft.success) {
    console.error("Verwaltung: ungültige Daten", geprueft.error.issues);
    return { ok: false };
  }
  await writeStore((store) => anwenden(store, geprueft.data));
  revalidatePath("/", "layout");
  return { ok: true };
}
