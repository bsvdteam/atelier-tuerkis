import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOADS } from "@/lib/data/store";

const TYP: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Liefert hochgeladene Bilder aus data/uploads. Der Name hängt am Inhalt, darum für immer cachebar. */
export async function GET(_: Request, { params }: RouteContext<"/medien/[datei]">) {
  const { datei } = await params;
  const typ = /^[0-9a-f]{20}\.(jpg|png|webp)$/.exec(datei)?.[1];
  if (!typ) return new Response(null, { status: 404 });
  try {
    const daten = await fs.readFile(path.join(UPLOADS, datei));
    return new Response(new Uint8Array(daten), {
      headers: { "content-type": TYP[typ], "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
