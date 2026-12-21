import { Ico, type IcoName } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";

export type Weg = { href: string; ico: IcoName; titel: string; text: string };

/** Die wichtigsten Ziele als Karten, wie im Menü. Unten optional ein Satz mit WhatsApp-Link. */
export function Wege({ titel, wege, whatsapp }: { titel: string; wege: Weg[]; whatsapp?: { href: string; text: string; link: string } }) {
  return (
    <nav className="zs-wege" aria-label={titel}>
      <span className="label">{titel}</span>
      <div className="mbigs">
        {wege.map((w) => (
          <Link className="mbig" href={w.href} key={w.href}>
            <span className="mbig-i">
              <Ico n={w.ico} s={20} />
            </span>
            <span>
              <b>{w.titel}</b>
              <span>{w.text}</span>
            </span>
            <Ico n="pfeil" s={14} />
          </Link>
        ))}
      </div>
      {whatsapp && (
        <p className="zs-wa">
          <span>{whatsapp.text}</span>
          <a className="tl" href={whatsapp.href} target="_blank" rel="noopener">
            <Ico n="whatsapp" s={14} />
            <span>{whatsapp.link}</span>
          </a>
        </p>
      )}
    </nav>
  );
}
