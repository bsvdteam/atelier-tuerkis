// Gemeinsame Formular-Logik für Werke/Produkte: Assistent (neu) und Seiten-Editor (bearbeiten).
import { toArtwork } from "@/lib/mappers";
import { stripChf, withChf } from "@/lib/price";
import { slugify } from "@/lib/slug";
import type { Lookups } from "@/components/admin/ResourceForm";
import type { TeamMember } from "@/types";

export const PRODUCT_COLORS = ["teal", "coral", "yellow", "violet", "green", "sky", "orange", "pink"];
export const GROUPS = [
  { value: "werke", label: "Werk (Original)", emoji: "🖼️" },
  { value: "produkte", label: "Handgemachtes", emoji: "🧵" },
  { value: "material", label: "Kreativmaterial", emoji: "🎨" },
];
export const SPEC_SUGGEST = ["Technik", "Masse", "Material", "Jahr", "Farbe"];
export const AVAILABILITY = ["Unikat", "Auf Bestellung", "Mehrere verfügbar", "Verkauft"];

type Row = { label: string; value: string };
export type PV = {
  title: string; slug: string; group_name: string; category: string;
  price: string; shipping: string; shipping_on: boolean;
  teaser: string; description: string; story: string;
  availability: string; instructor_slug: string; color: string;
  image_url: string; images: string[]; specs: Row[];
  is_published: boolean; sort_order: number;
};

export function initProduct(record: Record<string, unknown> | null): PV {
  const r = record ?? {};
  const arr = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  return {
    title: s(r.title), slug: s(r.slug), group_name: s(r.group_name) || "werke", category: s(r.category),
    price: stripChf(s(r.price)), shipping: stripChf(s(r.shipping)), shipping_on: Boolean(s(r.shipping)),
    teaser: s(r.teaser), description: s(r.description), story: s(r.story),
    availability: s(r.availability), instructor_slug: s(r.instructor_slug), color: s(r.color) || "teal",
    image_url: s(r.image_url), images: arr<string>(r.images),
    specs: arr<Row>(r.specs).filter((x) => x.label || x.value),
    is_published: record ? Boolean(r.is_published) : true, sort_order: Number(r.sort_order ?? 0),
  };
}

export function productRow(v: PV) {
  return {
    title: v.title.trim(), slug: v.slug, group_name: v.group_name, category: v.category.trim(),
    price: withChf(v.price), shipping: v.shipping_on ? withChf(v.shipping) || null : null,
    teaser: v.teaser, description: v.description, story: v.story,
    availability: v.availability, instructor_slug: v.instructor_slug || null, color: v.color,
    image_url: v.image_url, images: v.images, specs: v.specs.filter((x) => x.label.trim() || x.value.trim()),
    is_published: v.is_published, sort_order: v.sort_order,
  };
}

export const draftProduct = (v: PV) => toArtwork({ ...productRow(v), slug: v.slug || slugify(v.title) });

export function draftArtist(v: PV, lookups: Lookups): TeamMember | undefined {
  const t = lookups.team.find((x) => x.value === v.instructor_slug);
  return t && { slug: t.value, name: t.label, role: { de: t.role ?? "" }, bio: { de: "" }, color: (t.color ?? "teal") as TeamMember["color"], image: t.image };
}
