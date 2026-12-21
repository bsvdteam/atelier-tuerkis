/** "Papierschöpfen für Grosse!" → "papierschoepfen-fuer-grosse" */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 70)
    .replace(/^-+|-+$/g, "");
}

/** Eindeutiger Slug: hängt -2, -3 … an, falls der Titel schon vergeben ist. */
export function eindeutigerSlug(titel: string, belegt: Iterable<string>, ersatz: string): string {
  const basis = slugify(titel) || ersatz;
  const set = new Set(belegt);
  let slug = basis;
  for (let n = 2; set.has(slug); n++) slug = `${basis}-${n}`;
  return slug;
}
