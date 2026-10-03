"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAdminUser } from "@/lib/admin/auth";
import { RESOURCES, type ResourceKey } from "@/lib/admin/resources";
import { slugify } from "@/lib/slug";
import { findSlot, isTextSlot } from "@/lib/site-content";

/** Woraus der Slug (letzter Teil der Web-Adresse) automatisch entsteht. */
const SLUG_SOURCE: Partial<Record<ResourceKey, string>> = { courses: "title", products: "title", team: "name" };

export async function login(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "E-Mail oder Passwort ist falsch." };
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Datensatz anlegen oder aktualisieren. */
export async function saveRecord(resource: ResourceKey, id: string | null, values: Record<string, unknown>) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Nicht berechtigt." };

  const config = RESOURCES[resource];
  const supabase = await createClient();

  // Slug: bereinigen bzw. aus dem Titel erzeugen und eindeutig machen.
  // Team-Slugs bleiben nach dem Anlegen fix (Kurse verweisen darauf).
  const source = SLUG_SOURCE[resource];
  if (source && !(resource === "team" && id)) {
    const base = slugify(values.slug as string) || slugify(values[source] as string) || "eintrag";
    values = { ...values, slug: await uniqueSlug(supabase, config.table, base, id) };
  }

  const { error } = id
    ? await supabase.from(config.table).update(values).eq("id", id)
    : await supabase.from(config.table).insert(values);
  if (error) return { error: friendlyError(error.message) };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Technische DB-Fehler in verständliche Sätze übersetzen. */
function friendlyError(msg: string) {
  if (/schema cache|column .* does not exist|violates check constraint/i.test(msg))
    return "Die Datenbank ist noch nicht auf dem neusten Stand (Migration 0005 fehlt). Bitte beim Website-Support melden.";
  if (/duplicate key/i.test(msg)) return "Diese Web-Adresse gibt es schon. Bitte den Titel leicht ändern.";
  return msg;
}

async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: string,
  base: string,
  id: string | null,
) {
  const { data } = await supabase.from(table).select("id, slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).filter((r) => r.id !== id).map((r) => r.slug as string));
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export async function deleteRecord(resource: ResourceKey, id: string) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Nicht berechtigt." };
  const config = RESOURCES[resource];
  const supabase = await createClient();
  const { error } = await supabase.from(config.table).delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Bilder eines Seiten-Abschnitts speichern (site_content). */
export async function saveContent(key: string, urls: string[]) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Nicht berechtigt." };
  const slot = findSlot(key);
  if (!slot) return { error: "Unbekannter Bereich." };
  const value = isTextSlot(slot) ? [String(urls[0] ?? "")] : urls.filter(Boolean).slice(0, slot.max ?? 1);
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_content")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) {
    return {
      error: error.message.includes("site_content")
        ? "Die Datenbank ist noch nicht vorbereitet (Migration 0005 fehlt)."
        : error.message,
    };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Kurs kopieren (ohne Termine, versteckt) – z.B. für die nächste Kreativwerkstatt. */
export async function duplicateCourse(id: string) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Nicht berechtigt." };
  const supabase = await createClient();
  const { data: src } = await supabase.from("courses").select("*").eq("id", id).single();
  if (!src) return { error: "Kurs nicht gefunden." };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- id/Zeitstempel nicht mitkopieren
  const { id: _id, created_at, updated_at, ...rest } = src;
  const title = `${src.title} (Kopie)`;
  const slug = await uniqueSlug(supabase, "courses", slugify(title), null);
  const { data, error } = await supabase
    .from("courses")
    .insert({ ...rest, title, slug, dates: [], is_published: false })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true, id: data.id as string };
}

/** Seiten-Text auf den Standard zurücksetzen (gespeicherten Wert löschen). */
export async function resetContent(key: string) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Nicht berechtigt." };
  if (!findSlot(key)) return { error: "Unbekannter Bereich." };
  const supabase = await createClient();
  const { error } = await supabase.from("site_content").delete().eq("key", key);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}
