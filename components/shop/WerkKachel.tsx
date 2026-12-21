import { Bild } from "@/components/ui/Bild";
import { Link } from "@/i18n/navigation";
import type { WerkKarte } from "@/lib/werke";

/** Produkt als schlichte Karte (Startseite, "Weitere Werke"). */
export function WerkKachel({ w }: { w: WerkKarte }) {
  return (
    <Link className="wcard rv" href={w.href}>
      <figure className="crop aspect-4/5">
        {w.bild ? (
          <Bild bild={w.bild} sizes="(max-width: 720px) 92vw, (max-width: 1080px) 46vw, 300px" />
        ) : (
          <span className="pc-ph absolute inset-0" style={{ "--blob": w.blob }} />
        )}
      </figure>
      <span className="wc-b">
        <span className="wc-t serif">{w.title}</span>
        <span className="wc-m">{w.meta}</span>
        <span className="wc-f">
          <span>{w.preis}</span>
          <span className="wc-av">
            <i className="dot" style={{ background: w.dotc }} />
            {w.availLabel}
          </span>
        </span>
      </span>
    </Link>
  );
}
