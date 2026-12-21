/** Strukturierte Daten für Suchmaschinen. */
export function JsonLd({ daten }: { daten: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...daten }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
