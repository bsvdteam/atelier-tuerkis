import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Alles ausser Next-Interna, Bildern und Dateien, die es wirklich gibt. Auch Adressen mit Endung
  // (/alt.php, /index.html) laufen hier durch und landen so auf der gestalteten 404.
  matcher: ["/((?!api/|medien/|_next/|_vercel/|bilder/|favicon\\.ico|icon\\.svg|apple-icon|robots\\.txt|sitemap\\.xml).*)"],
};
