import { createClient as createAnonClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { toWaNumber, type WhatsAppContact } from "@/lib/whatsapp";
import { toArtwork, toCourse, toTeam, url } from "@/lib/mappers";
import { isPast, sortByDate, todayIso } from "@/lib/course-dates";
import type { SiteContent } from "@/lib/site-content";
import type { Artwork, Audience, Course, GalleryImage, TeamMember } from "@/types";

// ---------------------------------------------------------------- Kurse
/**
 * Öffentliche Kurse: veröffentlicht, nicht vorbei, nach nächstem Termin sortiert.
 * Mit Zielgruppe gefiltert erscheinen "Für alle"-Kurse überall mit.
 */
export async function getCourses(audience?: Audience, opts: { includePast?: boolean } = {}): Promise<Course[]> {
  const supabase = await createClient();
  let q = supabase.from("courses").select("*").eq("is_published", true).order("sort_order");
  if (audience && audience !== "alle") q = q.in("audience", [audience, "alle"]);
  else if (audience === "alle") q = q.eq("audience", "alle");
  const { data } = await q;
  const today = todayIso();
  const list = (data ?? []).map(toCourse).filter((c) => opts.includePast || !isPast(c, today));
  return sortByDate(list, today);
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("courses").select("*").eq("slug", slug).maybeSingle();
  return data ? toCourse(data) : null;
}

// ---------------------------------------------------------------- Shop
export async function getProducts(): Promise<Artwork[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("is_published", true).order("sort_order");
  return (data ?? []).map(toArtwork);
}

export async function getProduct(slug: string): Promise<Artwork | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
  return data ? toArtwork(data) : null;
}

// ---------------------------------------------------------------- Team
export async function getTeam(): Promise<TeamMember[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").eq("is_published", true).order("sort_order");
  return (data ?? []).map(toTeam);
}

export async function getTeamMember(slug?: string): Promise<TeamMember | undefined> {
  if (!slug) return undefined;
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").eq("slug", slug).maybeSingle();
  return data ? toTeam(data) : undefined;
}

/** Mehrere Team-Mitglieder in der übergebenen Reihenfolge. */
export async function getTeamMembers(slugs?: string[]): Promise<TeamMember[]> {
  const list = (slugs ?? []).filter(Boolean);
  if (!list.length) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").in("slug", list);
  const bySlug = new Map((data ?? []).map((r) => [r.slug as string, toTeam(r)]));
  return list.map((s) => bySlug.get(s)).filter(Boolean) as TeamMember[];
}

// ---------------------------------------------------------------- Galerie
export async function getGalleryImages(category?: string): Promise<GalleryImage[]> {
  const supabase = await createClient();
  let q = supabase.from("gallery_images").select("*").eq("is_published", true)
    .order("sort_order").order("created_at", { ascending: false });
  if (category) q = q.eq("category", category);
  const { data } = await q;
  return (data ?? [])
    .filter((r) => url(r.image_url))
    .map((r) => ({ id: r.id, src: r.image_url, alt: r.alt ?? "", category: r.category }));
}

// ---------------------------------------------------------------- Seiten-Bilder
/** Alle Seiten-Bilder (site_content). Fehlt die Tabelle noch, gibt's einfach keine. */
export async function getContent(): Promise<SiteContent> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_content").select("key, value");
  if (error) return {};
  const out: SiteContent = {};
  for (const r of data ?? []) {
    // Leerer Text ("") bleibt erhalten = bewusst ausgeblendet; Bilder ohne URL fallen weg.
    const v = Array.isArray(r.value) ? r.value.filter((x): x is string => typeof x === "string") : [];
    if (v.length) out[r.key as string] = v;
  }
  return out;
}

// ---------------------------------------------------------------- WhatsApp
/**
 * Team-Mitglieder mit hinterlegter WhatsApp-Nummer (für das Personen-Modal).
 * Läuft ohne Cookies (öffentliche Daten), damit das Layout statisch bleiben kann.
 */
export async function getWhatsAppContacts(): Promise<WhatsAppContact[]> {
  const supabase = createAnonClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const { data } = await supabase.from("team_members").select("*").eq("is_published", true).order("sort_order");
  return (data ?? [])
    .map((r) => ({
      name: r.name as string,
      role: (r.role as string) ?? "",
      phone: toWaNumber(r.whatsapp as string | undefined),
      color: (r.color as string) ?? "teal",
      image: url(r.image_url),
    }))
    .filter((c) => c.phone);
}

/** Alle im Admin verwendbaren Optionen (Team + bestehende Kategorien). */
export async function getAdminLookups(): Promise<{
  team: { value: string; label: string; color: string; role: string; image?: string }[];
  courseCategories: string[];
  productCategories: string[];
}> {
  const supabase = await createClient();
  const [team, courses, products] = await Promise.all([
    supabase.from("team_members").select("slug, name, color, role, image_url").order("sort_order"),
    supabase.from("courses").select("category"),
    supabase.from("products").select("category"),
  ]);
  const uniq = (rows: { category: string | null }[] | null) =>
    Array.from(new Set((rows ?? []).map((r) => r.category).filter((c): c is string => Boolean(c)))).sort();
  return {
    team: (team.data ?? []).map((t) => ({
      value: t.slug, label: t.name, color: t.color, role: t.role ?? "", image: url(t.image_url),
    })),
    courseCategories: uniq(courses.data),
    productCategories: uniq(products.data),
  };
}
