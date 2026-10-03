// Reine Mapper DB-Zeile → öffentliche Typen. Ohne Server-Imports,
// damit auch die Admin-Vorschau (Client) sie nutzen kann.
import { normalizeCourseRow } from "@/lib/course-dates";
import { isAudience } from "@/lib/audiences";
import type { Artwork, Course, ExternalInstructor, Localised, TeamMember } from "@/types";

/* Mappt deutsche DB-Strings auf die Localised-Struktur der öffentlichen Komponenten. */
const L = (s: string | null | undefined): Localised => ({ de: s ?? "" });
const Lo = (s: string | null | undefined): Localised | undefined => (s ? { de: s } : undefined);
export const url = (s: unknown): string | undefined => (typeof s === "string" && s.trim() ? s : undefined);

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- DB-Zeilen sind untypisiert (kein generiertes Schema)
export type Row = Record<string, any>;

export function toCourse(r: Row): Course {
  const n = normalizeCourseRow(r);
  return {
    slug: r.slug,
    audience: isAudience(r.audience) ? r.audience : "erwachsene",
    title: L(r.title),
    category: L(r.category),
    teaser: L(r.teaser),
    description: L(r.description),
    takeaway: Lo(r.takeaway),
    price: r.price ?? "",
    priceNote: Lo(r.price_note),
    meta: n.meta.map((m) => ({ label: L(m.label), value: L(m.value) })),
    schedule: Lo(r.schedule),
    dates: Array.isArray(r.dates) ? [...r.dates].sort() : [],
    timeStart: n.timeStart || undefined,
    timeEnd: n.timeEnd || undefined,
    external: toExternal(r.instructor_external),
    start: Lo(r.start_label),
    availability: Lo(r.availability),
    isNew: r.is_new ?? false,
    instructor: r.instructor_slug ?? undefined,
    instructors: instructorList(r),
    image: url(r.image_url),
    images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
    faq: (r.faq ?? []).map((f: Row) => ({ q: L(f.q), a: L(f.a) })),
    color: r.color,
    ctaTo: r.cta_to ?? "detail",
  };
}

function toExternal(x: unknown): ExternalInstructor | undefined {
  if (!x || typeof x !== "object") return undefined;
  const e = x as Row;
  const name = typeof e.name === "string" ? e.name.trim() : "";
  return name ? { name, role: e.role || undefined, image: url(e.image) } : undefined;
}

/** Liest die Kursleitungs-Slugs, mit Fallback auf das alte Einzelfeld. */
function instructorList(r: Row): string[] {
  const many = Array.isArray(r.instructor_slugs) ? r.instructor_slugs.filter(Boolean) : [];
  if (many.length) return many;
  return r.instructor_slug ? [r.instructor_slug] : [];
}

export function toArtwork(r: Row): Artwork {
  return {
    slug: r.slug,
    title: L(r.title),
    category: L(r.category),
    group: r.group_name,
    price: r.price ?? "",
    shipping: typeof r.shipping === "string" && r.shipping.trim() ? r.shipping : undefined,
    teaser: L(r.teaser),
    description: Lo(r.description),
    story: Lo(r.story),
    specs: (r.specs ?? []).map((s: Row) => ({ label: L(s.label), value: L(s.value) })),
    availability: Lo(r.availability),
    instructor: r.instructor_slug ?? undefined,
    image: url(r.image_url),
    images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
    color: r.color,
  };
}

export function toTeam(r: Row): TeamMember {
  return { slug: r.slug, name: r.name, role: L(r.role), bio: L(r.bio), color: r.color, image: url(r.image_url) };
}
