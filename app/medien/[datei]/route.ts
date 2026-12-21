import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOADS } from "@/lib/data/store";
import { oeffentlich, supabaseDa } from "@/lib/supabase/server";
import { BUCKET, ORDNER } from "@/lib/supabase/speicher";

const TYP: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const FUER_IMMER = "public, max-age=31536000, s-maxage=31536000, immutable";

/**
 * Hochgeladene Bilder. Mit Supabase aus Storage durchgereicht (gleiche Adresse für die Bildoptimierung),
 * sonst aus data/uploads. Der Name hängt am Inhalt, darum für immer cachebar.
 */
export async function GET(_: Request, { params }: RouteContext<"/medien/[datei]">) {
  const { datei } = await params;
  const typ = /^[0-9a-f]{20}\.(jpg|png|webp)$/.exec(datei)?.[1];
  if (!typ) return new Response(null, { status: 404 });
  const kopf = { "content-type": TYP[typ], "cache-control": FUER_IMMER, "x-content-type-options": "nosniff" };
  if (supabaseDa()) {
    const quelle = await fetch(oeffentlich().storage.from(BUCKET).getPublicUrl(`${ORDNER}/${datei}`).data.publicUrl);
    if (!quelle.ok || !quelle.body) return new Response(null, { status: 404 });
    return new Response(quelle.body, { headers: kopf });
  }
  try {
    return new Response(new Uint8Array(await fs.readFile(path.join(UPLOADS, datei))), { headers: kopf });
  } catch {
    return new Response(null, { status: 404 });
  }
}
