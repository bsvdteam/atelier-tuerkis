"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useAufklappen } from "@/components/ui/Auswahl";
import { Ico } from "@/components/ui/Ico";
import { KATEGORIEN, type WerkKarte } from "@/lib/werke";
import { ProduktKachel } from "./ProduktKachel";

const SORTIERUNG = ["neu", "unikat", "az"] as const;
type Sort = (typeof SORTIERUNG)[number];
type Filter = { kat: string; frei: boolean; sort: Sort };
const ALLES: Filter = { kat: "", frei: false, sort: "neu" };

/** Filter steht in der Adresse: /shop?kategorie=kartonage&verfuegbar=1&sortierung=az */
function lesen(q: URLSearchParams): Filter {
  const kat = q.get("kategorie") ?? "";
  const sort = q.get("sortierung") as Sort;
  return {
    kat: (KATEGORIEN as string[]).includes(kat) ? kat : "",
    frei: q.get("verfuegbar") === "1",
    sort: SORTIERUNG.includes(sort) ? sort : "neu",
  };
}
function schreiben(f: Filter) {
  const q = new URLSearchParams();
  if (f.kat) q.set("kategorie", f.kat);
  if (f.frei) q.set("verfuegbar", "1");
  if (f.sort !== "neu") q.set("sortierung", f.sort);
  window.history.replaceState(null, "", window.location.pathname + (q.size ? `?${q}` : ""));
}

export function SortimentMitFilter({ werke }: { werke: WerkKarte[] }) {
  return <Sortiment werke={werke} filter={lesen(useSearchParams())} />;
}

export function Sortiment({ werke, filter: f = ALLES }: { werke: WerkKarte[]; filter?: Filter }) {
  const t = useTranslations("shop");
  const { auf, setAuf, ref } = useAufklappen();
  const setzen = (neu: Partial<Filter>) => schreiben({ ...f, ...neu });
  const passt = (w: WerkKarte, kat: string) => (!kat || w.cat === kat) && (!f.frei || w.avail === "frei");
  const liste = werke.filter((w) => passt(w, f.kat));
  // Kategorien ohne Stücke (z.B. noch nichts Genähtes) erscheinen nicht als Filter
  const kategorien = KATEGORIEN.filter((k) => k === f.kat || werke.some((w) => w.cat === k));
  if (f.sort === "unikat") liste.sort((a, b) => Number(b.unikat) - Number(a.unikat));
  if (f.sort === "az") liste.sort((a, b) => a.title.localeCompare(b.title, "de"));

  return (
    <section className="coll" id="sortiment">
      <div className="wrap">
        <div className="tbar">
          <div className="chips">
            {["", ...kategorien].map((k) => (
              <button type="button" className={clsx("chip", f.kat === k && "is-on")} onClick={() => setzen({ kat: k })} aria-pressed={f.kat === k} key={k}>
                {t(`kat.${k || "alle"}`)}
                <sup>{werke.filter((w) => passt(w, k)).length}</sup>
              </button>
            ))}
          </div>
          <div className="tbar-r">
            <button type="button" className={clsx("tog", f.frei && "is-on")} onClick={() => setzen({ frei: !f.frei })} aria-pressed={f.frei}>
              <span className="tog-t" />
              <span>{t("nurVerfuegbare")}</span>
            </button>
            <div className={clsx("dd", auf && "is-open")} ref={ref}>
              <button type="button" className="dd-btn" onClick={() => setAuf(!auf)} aria-expanded={auf}>
                <Ico n="sortieren" s={14} />
                <span>{t(`sort.${f.sort}`)}</span>
                <Ico n="chevronUnten" s={13} />
              </button>
              <div className="dd-menu">
                {SORTIERUNG.map((s) => (
                  <button
                    type="button"
                    className={clsx("dd-i", s === f.sort && "is-on")}
                    onClick={() => {
                      setzen({ sort: s });
                      setAuf(false);
                    }}
                    key={s}
                  >
                    <span>{t(`sort.${s}`)}</span>
                    <span className="chk">
                      <Ico n="haken" s={14} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="pgrid">
          {liste.map((w) => (
            <ProduktKachel w={w} key={w.id} />
          ))}
        </div>
        {!liste.length && (
          <div className="emp">
            <span className="emp-art" aria-hidden="true">
              <span className="emp-halo" />
              <svg viewBox="0 0 160 120">
                <g className="emp-sway [transform-origin:80px_14px]">
                  <g className="emp-d">
                    <path pathLength="1" d="M80 16L50 46M80 16l30 30" />
                    <path pathLength="1" d="M44 46h72v56H44z" />
                    <path className="emp-dot" pathLength="1" d="M54 56h52v36H54z" />
                  </g>
                </g>
                <circle className="emp-pin" pathLength="1" cx="80" cy="14" r="2.6" />
              </svg>
            </span>
            <p className="serif emp-title">{t("hierHaengtGeradeNichts")}</p>
            <p className="emp-text">{t("inDieserAuswahlIst")}</p>
            <div className="emp-act">
              <button type="button" className="btn btn-ghost" onClick={() => setzen(ALLES)}>
                <span>{t("allesZeigen")}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
