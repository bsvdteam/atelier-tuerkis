import Image from "next/image";
import { BILDER, type BildKey, type Bildausschnitt } from "@/lib/bilder";

type Props = {
  /** Bild aus der Bibliothek … */
  k?: BildKey;
  /** … oder direkt (hochgeladen, aus den Daten) */
  bild?: Partial<Bildausschnitt> & { src: string };
  alt?: string;
  /** Anzeigebreite fürs responsive Laden, z.B. "(max-width: 720px) 100vw, 33vw" */
  sizes: string;
  /** Im ersten Bildschirm sichtbar: sofort laden */
  sofort?: boolean;
  className?: string;
  /** Blickpunkt folgt der Maus (--zx/--zy), siehe .zoomable */
  lupe?: boolean;
};

/** Ausschnitte sind vergrössert, also muss auch entsprechend grösser geladen werden. */
const skalieren = (sizes: string, zoom: number) =>
  zoom <= 1 ? sizes : sizes.replace(/([\d.]+)(vw|px)(?=\s*(,|$))/g, (_, n, e) => `${Math.round(Number(n) * zoom)}${e}`);

/**
 * Füllt den umgebenden Rahmen (.crop, .hero-frame …). Blickpunkt und Vergrösserung sind
 * Bilddaten, darum hier als Style statt als Klasse.
 */
export function Bild({ k, bild, alt, sizes, sofort, className, lupe }: Props) {
  const b = k ? BILDER[k] : bild;
  if (!b) return null;
  const { x = 50, y = 50, zoom = 1 } = b;
  const mitAusschnitt = "x" in b && b.x !== undefined;
  return (
    <Image
      src={b.src}
      alt={alt ?? b.alt ?? ""}
      fill
      sizes={skalieren(sizes, zoom)}
      preload={sofort}
      className={className}
      style={lupe ? { objectPosition: `${x}% ${y}%`, "--zx": `${x}%`, "--zy": `${y}%`, "--s0": zoom } : mitAusschnitt ? { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, "--s": zoom } : undefined}
    />
  );
}
