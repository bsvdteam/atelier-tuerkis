import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/** Nur hier braucht es die Anmeldung. Die übrige Website bleibt ohne Cookies und Datenbank-Abfrage. */
const MIT_ANMELDUNG = /^\/(en\/)?(verwaltung|vorschau)(\/|$)/;

export default async function proxy(request: NextRequest) {
  const response = intl(request);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon || !MIT_ANMELDUNG.test(request.nextUrl.pathname)) return response;
  // Abgelaufene Anmeldung erneuern und die neuen Cookies mitschicken (Server Components dürfen das nicht).
  const db = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (liste) => liste.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
    },
  });
  await db.auth.getUser();
  return response;
}

export const config = {
  // Alles ausser Next-Interna, Bildern und Dateien, die es wirklich gibt. Auch Adressen mit Endung
  // (/alt.php, /index.html) laufen hier durch und landen so auf der gestalteten 404.
  matcher: ["/((?!api/|medien(?:/|$)|_next/|_vercel/|bilder/|favicon\\.ico|icon\\.svg|apple-icon|robots\\.txt|sitemap\\.xml).*)"],
};
