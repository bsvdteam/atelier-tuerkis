"use client";

/**
 * Skript, das vor dem ersten Bild läuft (Look, Intro). Nach der Next-16-Anleitung «Preventing flash before
 * hydration»: auf dem Server ausführbar, im Browser nur Text. Sonst warnt React, sobald es das Layout im
 * Browser neu zeichnet (z.B. auf der 404-Seite), und das Skript liefe dort ohnehin nicht.
 */
export function InlineSkript({ html }: { html: string }) {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
