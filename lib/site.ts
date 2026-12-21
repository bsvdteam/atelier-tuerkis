/**
 * Öffentliche Adresse der Website (für Canonical-Links, Sitemap, Teilen-Vorschau).
 * Ohne NEXT_PUBLIC_SITE_URL gilt im fertigen Build die Domain, beim Entwickeln localhost.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://atelier-tuerkis.ch" : "http://localhost:3010")).replace(/\/$/, "");
