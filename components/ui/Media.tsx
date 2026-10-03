/** Echtes Bild, falls vorhanden – sonst der farbige Platzhalter. */
export function Media({ src, color, alt = "" }: { src?: string; color: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} loading="lazy" /> : <div className={`ph ph--${color}`} />;
}
