/** Macht aus einem Titel einen URL-tauglichen Slug: "Engel basteln 12.12." → "engel-basteln-12-12". */
export function slugify(input: string | null | undefined): string {
  return (input ?? "")
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
