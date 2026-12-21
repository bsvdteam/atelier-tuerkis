import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Ist die Datenbank eingerichtet? Ohne diese Werte läuft die Seite mit den Beispieldaten. */
export const supabaseDa = () => !!URL && !!ANON && process.env.DATEN !== "datei";

/** Lesen für die öffentliche Website: ohne Cookies, darum zwischenspeicherbar. */
export const oeffentlich = () => createClient(URL!, ANON!, { auth: { persistSession: false, autoRefreshToken: false } });

/** Mit der Anmeldung aus den Cookies: Schreiben nur, wenn die Datenbank (RLS) die Person als Admin kennt. */
export async function mitAnmeldung() {
  const cookieStore = await cookies();
  return createServerClient(URL!, ANON!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // In Server Components darf nicht gesetzt werden, das erledigt proxy.ts.
        }
      },
    },
  });
}

/**
 * Umgeht RLS. Nur lokal ohne Anmeldung (npm run dev, start:lokal) und für die Datenübernahme.
 * Auf dem öffentlichen Server ist der Schlüssel nicht nötig.
 */
export function ohneAnmeldung() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
