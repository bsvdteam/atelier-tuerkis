// Gemeinsame Formular-Logik für Kurse: Kurs-Assistent (neu) und
// Seiten-Editor (bearbeiten) lesen und schreiben exakt dieselben Felder.
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/audiences";
import { normalizeCourseRow } from "@/lib/course-dates";
import { toCourse } from "@/lib/mappers";
import { stripChf, withChf } from "@/lib/price";
import { slugify } from "@/lib/slug";
import type { Lookups } from "@/components/admin/ResourceForm";
import type { Audience, TeamMember } from "@/types";

export const COLORS = ["teal", "coral", "yellow", "violet", "green", "sky", "orange", "pink"];
export const CATEGORIES = ["Nähen", "Buchbinden", "Malen", "Zeichnen", "Filzen", "Papier", "Basteln", "Drucken", "Cyanotypie", "Ferienkurs", "Werkstatt", "Feiern"];
export const META_SUGGEST = ["Alter", "Dauer", "Gruppengrösse", "Material", "Mitbringen", "Level"];
export const PRICE_NOTES = ["pro Person", "pro Kind", "pro Mal", "inkl. Material"];
export const SPOTS = ["Noch Plätze frei", "Wenige Plätze", "Ausgebucht"];

type Row = { label: string; value: string };
export type Qa = { q: string; a: string };
export type External = { name: string; role: string; image: string };
export type V = {
  title: string; slug: string; audience: Audience; category: string;
  teaser: string; description: string; takeaway: string;
  dates: string[]; time_start: string; time_end: string;
  image_url: string; images: string[];
  price: string; price_note: string; availability: string;
  instructor_slugs: string[]; external_on: boolean; external: External;
  meta: Row[]; faq: Qa[];
  color: string; is_new: boolean; is_published: boolean; sort_order: number;
};


export function initCourse(record: Record<string, unknown> | null): V {
  const r = record ?? {};
  const arr = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  const n = normalizeCourseRow(r);
  const ext = (r.instructor_external ?? {}) as Partial<External>;
  const audience = (AUDIENCE_KEYS as string[]).includes(s(r.audience)) ? (r.audience as Audience) : "erwachsene";
  return {
    title: s(r.title), slug: s(r.slug), audience, category: s(r.category),
    teaser: s(r.teaser), description: s(r.description), takeaway: s(r.takeaway),
    dates: arr<string>(r.dates).slice().sort(), time_start: n.timeStart, time_end: n.timeEnd,
    image_url: s(r.image_url), images: arr<string>(r.images),
    price: stripChf(s(r.price)), price_note: s(r.price_note), availability: s(r.availability),
    instructor_slugs: arr<string>(r.instructor_slugs).length ? arr<string>(r.instructor_slugs) : r.instructor_slug ? [s(r.instructor_slug)] : [],
    external_on: Boolean(ext.name), external: { name: ext.name ?? "", role: ext.role ?? "", image: ext.image ?? "" },
    meta: n.meta, faq: arr<Qa>(r.faq),
    color: s(r.color) || AUDIENCES[audience].color, is_new: Boolean(r.is_new),
    is_published: record ? Boolean(r.is_published) : true, sort_order: Number(r.sort_order ?? 0),
  };
}

/** DB-Zeile aus dem Formular. Altfelder (schedule, start_label) werden geleert. */
export function toRow(v: V) {
  return {
    title: v.title.trim(), slug: v.slug, audience: v.audience, category: v.category.trim(),
    teaser: v.teaser, description: v.description, takeaway: v.takeaway,
    dates: v.dates, time_start: v.time_start || null, time_end: v.time_end || null,
    image_url: v.image_url, images: v.images,
    price: withChf(v.price), price_note: v.price_note, availability: v.availability,
    instructor_slugs: v.instructor_slugs, instructor_slug: v.instructor_slugs[0] ?? null,
    instructor_external: v.external_on && v.external.name.trim()
      ? { name: v.external.name.trim(), role: v.external.role.trim(), image: v.external.image } : null,
    meta: v.meta.filter((m) => m.label.trim() || m.value.trim()),
    faq: v.faq.filter((f) => f.q.trim() || f.a.trim()),
    color: v.color, is_new: v.is_new, is_published: v.is_published, sort_order: v.sort_order,
    schedule: "", start_label: "",
  };
}


/** Entwurf als öffentlicher Kurs (für die Vorschau). */
export const draftCourse = (v: V) => toCourse({ ...toRow(v), slug: v.slug || slugify(v.title) });

/** Gewählte Team-Mitglieder als TeamMember (für die Vorschau). */
export const draftTeam = (v: V, lookups: Lookups): TeamMember[] =>
  lookups.team
    .filter((t) => v.instructor_slugs.includes(t.value))
    .map((t) => ({ slug: t.value, name: t.label, role: { de: t.role ?? "" }, bio: { de: "" }, color: (t.color ?? "teal") as TeamMember["color"], image: t.image }));

/** Kategorie-Vorschläge ohne Altlasten wie "4–7 Jahre". */
export const categoryOptions = (lookups: Lookups) =>
  Array.from(new Set([...CATEGORIES, ...lookups.courseCategories.filter((c) => !/jahr|\d/i.test(c))]));
