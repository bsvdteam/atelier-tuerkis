import { Fragment } from "react";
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
            {c.naechster && <span className="date-l">{c.naechster}</span>}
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
          {c.rhythmus ? (
            <span className="r-rh">
              <Ico n="wiederholen" s={12} />
              {c.rhythmus}
            </span>
          ) : (
            <>
              <i className="dot" style={{ background: c.color }} />
              {c.techName}
            </>
          )}
          <i className="sep" />
          {c.time}
        </span>
        {/* Umbruch nur zwischen den Angaben, nie mitten in "CHF 25, inkl. Material" */}
        <span className="r-mob">
          {[c.aud, c.free, c.price].map((x, i) => (
            <Fragment key={i}>
              {i > 0 && "\u00a0· "}
              <span className="whitespace-nowrap">{x}</span>
            </Fragment>
          ))}
        </span>
      </span>
      <span className="c-aud">
        {c.audLang.map((a) => (
          <span className="pill pill-n" key={a}>
            {a}
          </span>
        ))}
      </span>
      <Plaetze c={c} />
      <span className="c-price">{c.price}</span>
      <span className="go">
        <Ico n="pfeil" s={14} />
      </span>
    </Link>
  );
}
