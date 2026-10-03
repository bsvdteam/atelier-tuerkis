import { Link } from "@/i18n/navigation";
import { Media } from "@/components/ui/Media";

/** Kachel mit Bild für die Angebot-Übersicht. */
export function AudTile({
  href, title, text, emoji, color, image, foot, className,
}: {
  href: string; title: string; text: string; emoji: string; color: string;
  image?: string; foot: string; className?: string;
}) {
  return (
    <Link href={href} className={`aud-tile ${className ?? ""}`}>
      <span className="aud-tile__media">
        <Media src={image} color={color} />
      </span>
      <span className="aud-tile__body">
        <span className="aud-tile__emoji" aria-hidden="true">{emoji}</span>
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="aud-tile__count">{foot} <span className="arr">→</span></span>
      </span>
    </Link>
  );
}
