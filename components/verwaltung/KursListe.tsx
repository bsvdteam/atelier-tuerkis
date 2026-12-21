"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Ico } from "@/components/ui/Ico";
import type { Course } from "@/lib/data/types";
import { kursKarte } from "@/lib/kurse";
import { BRAUCHT_DATUM } from "@/lib/verwaltung/vorlagen";
import { Flaeche, Leer, Zaehler } from "./bausteine";
import { useLoeschen } from "./useLoeschen";
import { useVerwaltung } from "./Verwaltung";

const AUSWAHL = ["alle", "kurs", "saison", "event", "werkstatt", "entwurf", "vorbei"] as const;
type Auswahl = (typeof AUSWAHL)[number];

export function KursListe() {
  const t = useTranslations("verwaltung.kurse");
  const p = useTranslations("verwaltung.plaetze");
  const d = useTranslations("daten");
  const { store, heute, tun, melden, q, setQ } = useVerwaltung();
  const loeschen = useLoeschen();
  const pfad = usePathname();
  const gewaehlt = useSearchParams().get("auswahl") as Auswahl | null;
  const auswahl = gewaehlt && AUSWAHL.includes(gewaehlt) ? gewaehlt : "alle";
  const waehlen = (a: Auswahl) => window.history.replaceState(null, "", pfad + (a === "alle" ? "" : `?auswahl=${a}`));

  const vorbei = (c: Course) => c.status === "on" && !!c.date && c.date < heute;
  const passt = (c: Course, a: Auswahl) => {
    if (a === "vorbei") return vorbei(c);
    if (a === "entwurf") return c.status !== "on";
    if (vorbei(c)) return false;
    if (a === "kurs") return ["kurs", "spezial", "gruppe"].includes(c.kind);
    return a === "alle" || c.kind === a;
  };
  const anzahl = (a: Auswahl) => store.courses.filter((c) => passt(c, a)).length;
  const suche = q.trim().toLowerCase();
  // Wer sucht, sucht überall, auch in Vergangenem.
  const liste = store.courses
    .filter((c) => (suche ? c.title.toLowerCase().includes(suche) && (auswahl === "alle" || passt(c, auswahl)) : passt(c, auswahl)))
    .sort((a, b) => (auswahl === "vorbei" ? b.date.localeCompare(a.date) : `${a.date || "9999"}${a.t0}`.localeCompare(`${b.date || "9999"}${b.t0}`)));
  const beimAnderen = suche ? store.products.filter((x) => x.title.toLowerCase().includes(suche)).length : 0;

  const wechseln = async (c: Course) => {
    if (c.status !== "on" && !c.date && BRAUCHT_DATUM.includes(c.kind)) return melden(t("datumFehlt", { titel: c.title }));
    const status = c.status === "on" ? "draft" : "on";
    if (await tun({ art: "kurs.status", id: c.id, status })) melden(t(status === "on" ? "jetztOnline" : "jetztEntwurf", { titel: c.title }));
  };

  return (
    <Flaeche
      titel={t("titel")}
      text={t("text")}
      aktion={
        <Link className="btn btn-tq btn-a" href="/verwaltung/kurse/neu">
          <Ico n="plus" s={15} />
          <span>{t("neu")}</span>
        </Link>
      }
    >
      <div className="fl">
        <div className="chips">
          {AUSWAHL.filter((a) => a !== "vorbei" || anzahl(a) > 0).map((a) => (
            <button type="button" className={clsx("chip", auswahl === a && "is-on")} aria-pressed={auswahl === a} onClick={() => waehlen(a)} key={a}>
              {t(`auswahl.${a}`)}
              <sup>{anzahl(a)}</sup>
            </button>
          ))}
        </div>
        {beimAnderen > 0 && (
          <Link className="lnk" href="/verwaltung/produkte">
            <span>{t("beimAnderen", { n: beimAnderen })}</span>
            <Ico n="pfeil" s={13} />
          </Link>
        )}
      </div>
      <div className="tbl">
        <div className="tr th">
          {["datum", "kurs", "fuer", "plaetze", "status"].map((s) => (
            <span key={s}>{t(`spalte.${s}`)}</span>
          ))}
          <span />
        </div>
        {liste.map((c) => {
          const k = kursKarte(c, d);
          const alt = vorbei(c);
          return (
            <div className={clsx("tr", alt && "is-alt")} key={c.id}>
              <span className="td-date">
                {k.dated ? (
                  <>
                    <b>{k.day}</b>
                    <small>
                      <span>{k.mon}</span>
                      <span>{k.wd}</span>
                    </small>
                  </>
                ) : (
                  <small>
                    <span>{t(c.kind === "werkstatt" ? "jedenMi" : "nachWunsch")}</span>
                  </small>
                )}
              </span>
              <Link className="td-t" href={`/verwaltung/kurse/${c.id}`}>
                <b>{k.title}</b>
                <small>
                  <i className="dot" style={{ background: k.color }} />
                  {k.techName}
                  <i className="sep" />
                  {k.time}
                </small>
              </Link>
              <span className="td-a td-fuer">{k.aud}</span>
              <span className="td-pl">
                {c.total > 0 ? (
                  <Zaehler
                    anzeige={`${c.booked} / ${c.total}`}
                    minus={c.booked > 0 ? () => tun({ art: "kurs.plaetze", id: c.id, plus: -1 }) : null}
                    plus={c.booked < c.total ? () => tun({ art: "kurs.plaetze", id: c.id, plus: 1 }) : null}
                    textMinus={p("frei")}
                    textPlus={p("vergeben")}
                  />
                ) : (
                  <span className="td-a">{t("ohneAnmeldung")}</span>
                )}
              </span>
              <span className="td-st">
                <button type="button" className={clsx("st", alt ? "" : c.status === "on" ? "on" : "draft")} onClick={() => wechseln(c)} title={t("statusWechseln")}>
                  <i />
                  {t(alt ? "vorbei" : c.status === "on" ? "online" : "entwurf")}
                </button>
              </span>
              <span className="td-act">
                <Link className="ibtn" href={`/verwaltung/kurse/${c.id}`} aria-label={t("bearbeiten")} title={t("bearbeiten")}>
                  <Ico n="stift" s={15} />
                </Link>
                <Link className="ibtn" href={`/verwaltung/kurse/neu?kopie=${c.id}`} aria-label={t("duplizieren")} title={t("duplizieren")}>
                  <Ico n="kopieren" s={15} />
                </Link>
                <button type="button" className="ibtn danger" onClick={() => loeschen({ typ: "kurs", kurs: c })} aria-label={t("loeschen")} title={t("loeschen")}>
                  <Ico n="papierkorb" s={15} />
                </button>
              </span>
            </div>
          );
        })}
        {liste.length === 0 && (
          <div className="es-wrap">
            <Leer bild="liste" titel={suche ? t("nichtsGefunden", { q }) : t("leer")} text={t(suche ? "nichtsGefundenText" : "leerText")}>
              <button
                type="button"
                className="btn btn-ghost btn-a"
                onClick={() => {
                  setQ("");
                  waehlen("alle");
                }}
              >
                <span>{t("allesZeigen")}</span>
              </button>
              <Link className="btn btn-tq btn-a" href="/verwaltung/kurse/neu">
                <span>{t("neu")}</span>
              </Link>
            </Leer>
          </div>
        )}
      </div>
    </Flaeche>
  );
}
