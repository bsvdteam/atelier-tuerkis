import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOADS } from "@/lib/data/store";
import { BUCKET, ORDNER } from "@/lib/supabase/speicher";
import { zugang } from "@/lib/verwaltung/zugang";

const MAX = 12 * 1024 * 1024;
const TYP = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

/** Dateityp an den ersten Bytes erkennen, nicht am Namen. */
function endung(b: Buffer): keyof typeof TYP | null {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

/**
 * Bild aus der Verwaltung speichern: in Supabase Storage, ohne Datenbank in data/uploads.
 * Der Name kommt vom Inhalt: gleiches Bild, gleiche Datei.
 */
export async function POST(req: Request) {
  const herkunft = req.headers.get("origin");
  if (!herkunft || new URL(herkunft).host !== req.headers.get("host")) return new Response(null, { status: 404 });
  const z = await zugang();
  if (!z) return new Response(null, { status: 404 });
  if (Number(req.headers.get("content-length")) > MAX) return new Response(null, { status: 413 });
  const daten = Buffer.from(await req.arrayBuffer());
  const typ = endung(daten);
  if (!typ) return new Response(null, { status: 415 });
  if (daten.length > MAX) return new Response(null, { status: 413 });
  const name = `${createHash("sha256").update(daten).digest("hex").slice(0, 20)}.${typ}`;
  if (!z.db) {
    await fs.mkdir(UPLOADS, { recursive: true });
    await fs.writeFile(path.join(UPLOADS, name), daten);
    return Response.json({ src: `/medien/${name}` });
  }
  const { error } = await z.db.storage.from(BUCKET).upload(`${ORDNER}/${name}`, daten, { contentType: TYP[typ], cacheControl: "31536000", upsert: true });
  if (error) {
    console.error("Bild hochladen:", error.message);
    return new Response(null, { status: 500 });
  }
  return Response.json({ src: `/medien/${name}` });
}
