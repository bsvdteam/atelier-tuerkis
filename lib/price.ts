/** "90" → "CHF 90", "CHF 90" bleibt, "auf Anfrage" bleibt. */
export function withChf(input: string | null | undefined): string {
  const v = (input ?? "").trim();
  if (!v) return "";
  if (/^chf\b/i.test(v)) return v.replace(/^chf\s*/i, "CHF ");
  return /^\d/.test(v) ? `CHF ${v}` : v;
}

/** Für das Eingabefeld mit festem "CHF"-Präfix: "CHF 90" → "90". */
export const stripChf = (input: string | null | undefined) => (input ?? "").replace(/^\s*chf\s*/i, "");
