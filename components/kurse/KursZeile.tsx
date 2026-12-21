import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";
import type { KursKarte } from "@/lib/kurse";
import { Plaetze } from "./Plaetze";

/** Kurs als Zeile in der Terminliste. */
export function KursZeile({ c }: { c: KursKarte }) {
  return (
    <Link className="row" href={c.href}>
      <span className="r-th">
        {c.bild ? (
          <span className="crop">
            <Bild bild={c.bild} alt="" sizes="64px" />
          </span>
        ) : (
          <span className="r-blob" style={{ background: c.color }} />
        )}
      </span>
      <span className="date">
        {c.dated ? (
          <>
            <b className="serif">{c.day}</b>
            <span className="date-s">
              <span>{c.wd}</span>
              <span>{c.mon}</span>
            </span>
          </>
        ) : (
          <span className="date-req">
            <Ico n="kalender" s={18} />
          </span>
        )}
      </span>
      <span className="r-main">
        <span className="r-title">
          {c.title}
          {c.tech && c.kind !== "kurs" && (
            <span className="kpill" style={{ "--k": c.color }}>
              {c.kindLabel}
            </span>
          )}
        </span>
        <span className="r-meta">
          <i className="dot" style={{ background: c.color }} />
          {c.techName}
          <i className="sep" />
          {c.time}
        </span>
        <span className="r-mob">{[c.aud, c.free, c.price].join(" · ")}</span>
      </span>
      <span className="c-aud">
        <span className="pill pill-n">{c.audLong}</span>
      </span>
      <Plaetze c={c} />
      <span className="c-price">{c.price}</span>
      <span className="go">
        <Ico n="pfeil" s={14} />
      </span>
    </Link>
  );
}
