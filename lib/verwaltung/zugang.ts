import "server-only";

/**
 * Die Verwaltung hat noch keinen Login (kommt mit Supabase). Darum ist sie nur lokal offen:
 * mit "npm run dev" oder "npm run start:lokal". Auf einem öffentlichen Server gibt es sie nicht.
 */
export const verwaltungOffen = () => process.env.NODE_ENV === "development" || process.env.VERWALTUNG_OHNE_LOGIN === "ja";
