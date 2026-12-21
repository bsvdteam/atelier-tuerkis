import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";
import type { KursKarte } from "@/lib/kurse";
import { Plaetze } from "./Plaetze";

/** Kurs als Karte mit Bild (Startseite, Techniken, ähnliche Kurse). */
export function KursKachel({ c }: { c: KursKarte }) {
  return (
    <Link className="ccard rv" href={c.href}>
      {c.bild ? (
        <figure className="crop">
          <Bild bild={c.bild} alt={c.bild.alt} sizes="(max-width: 720px) 92vw, (max-width: 1080px) 46vw, 410px" />
        </figure>
      ) : (
        <figure className="tart" style={{ "--c": c.color }}>
          <svg viewBox="0 0 600 420" aria-hidden="true">
            <g filter="url(#wc)">
              <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
            </g>
          </svg>
        </figure>
      )}
      {c.dated && (
        <span className="ccard-date">
          <b>{c.day}</b>
          <span>{c.mon}</span>
        </span>
      )}
      {c.tech && c.kind !== "kurs" && <span className="ccard-kind">{c.kindLabel}</span>}
      <span className="ccard-b">
        <span className="ccard-m">
          <i className="dot" style={{ background: c.color }} />
          {c.techName}
          <i className="sep" />
          {c.aud}
        </span>
        <span className="ccard-t">{c.title}</span>
        <span className="ccard-m">
          <Ico n="uhr" s={13} />
          {c.wd ? `${c.wd}, ${c.time}` : c.time}
        </span>
        <span className="ccard-f">
          <Plaetze c={c} />
          <span>{c.price}</span>
          <span className="go">
            <Ico n="pfeil" s={14} />
          </span>
        </span>
      </span>
    </Link>
  );
}
