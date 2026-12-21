"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { bildAus } from "@/lib/bilder";
import type { Product, ProduktKategorie, Verfuegbarkeit } from "@/lib/data/types";
import { chf } from "@/lib/kurse";
import { KATEGORIEN } from "@/lib/werke";
import { Flaeche, Leer } from "./bausteine";
import { useLoeschen } from "./useLoeschen";
import { useVerwaltung } from "./Verwaltung";

const REIHE: Verfuegbarkeit[] = ["frei", "reserviert", "verkauft"];
const STAND_CLS: Record<Verfuegbarkeit, string> = { frei: "on", reserviert: "draft", verkauft: "off" };
type Auswahl = "alle" | ProduktKategorie | "entwuerfe";

export function ProduktListe() {
  const t = useTranslations("verwaltung.produkte");
  const k = useTranslations("verwaltung.kurse");
  const d = useTranslations("daten");
  const { store, tun, melden, q, setQ } = useVerwaltung();
  const loeschen = useLoeschen();
  const pfad = usePathname();
  const arten: Auswahl[] = ["alle", ...KATEGORIEN, ...(store.products.some((p) => p.status !== "on") ? (["entwuerfe"] as const) : [])];
  const gewaehlt = useSearchParams().get("kategorie") as Auswahl | null;
  const auswahl = gewaehlt && arten.includes(gewaehlt) ? gewaehlt : "alle";
  const waehlen = (a: Auswahl) => window.history.replaceState(null, "", pfad + (a === "alle" ? "" : `?kategorie=${a}`));

  const passt = (p: Product, a: Auswahl) => a === "alle" || (a === "entwuerfe" ? p.status !== "on" : p.cat === a);
  const suche = q.trim().toLowerCase();
  const liste = store.products.filter((p) => passt(p, auswahl) && (!suche || p.title.toLowerCase().includes(suche)));
  const beimAnderen = suche ? store.courses.filter((x) => x.title.toLowerCase().includes(suche)).length : 0;

  const wechseln = async (p: Product) => {
    const avail = REIHE[(REIHE.indexOf(p.avail) + 1) % 3];
    if (await tun({ art: "produkt.stand", id: p.id, avail })) melden(t("standNeu", { titel: p.title, stand: d(`stand.${avail}`) }));
  };

  return (
    <Flaeche
      titel={t("titel")}
      text={t("text")}
      aktion={
        <Link className="btn btn-tq btn-a" href="/verwaltung/produkte/neu">
          <Ico n="plus" s={15} />
          <span>{t("neu")}</span>
        </Link>
      }
    >
      <div className="fl">
        <div className="chips">
          {arten.map((a) => (
            <button type="button" className={clsx("chip", auswahl === a && "is-on")} aria-pressed={auswahl === a} onClick={() => waehlen(a)} key={a}>
              {a === "alle" || a === "entwuerfe" ? t(a) : d(`kategorie.${a}`)}
              <sup>{store.products.filter((p) => passt(p, a)).length}</sup>
            </button>
          ))}
        </div>
        {beimAnderen > 0 && (
          <Link className="lnk" href="/verwaltung/kurse">
            <span>{t("beimAnderen", { n: beimAnderen })}</span>
            <Ico n="pfeil" s={13} />
          </Link>
        )}
      </div>
      <div className="pg">
        <Link className="pr2-new" href="/verwaltung/produkte/neu">
          <Ico n="plus" s={22} />
          <span>{t("neu")}</span>
        </Link>
        {liste.map((p) => {
          const bild = bildAus(p.imgs[0]);
          const preis = parseFloat(p.price);
          return (
            <div className={clsx("pr2", p.status !== "on" && "is-entwurf")} key={p.id}>
              <Link className="pr2-m" href={`/verwaltung/produkte/${p.id}`} tabIndex={-1} aria-hidden="true">
                {bild ? (
                  <span className="crop">
                    <Bild bild={bild} alt="" sizes="(max-width: 900px) 50vw, 280px" />
                  </span>
                ) : (
                  <span className="pr2-ph" />
                )}
                {p.status !== "on" && <span className="pc2-tag">{t("entwurf")}</span>}
              </Link>
              <div className="pr2-b">
                <Link href={`/verwaltung/produkte/${p.id}`}>
                  <b>{p.title}</b>
                </Link>
                <small>{`${d(`kategorie.${p.cat}`)} · ${preis > 0 ? chf(preis) : t("preisFehlt")}`}</small>
                <div className="pr2-f">
                  <button type="button" className={clsx("st", STAND_CLS[p.avail])} onClick={() => wechseln(p)} title={t("wechseln")}>
                    <i />
                    {d(`stand.${p.avail}`)}
                  </button>
                  <span className="td-act">
                    <Link className="ibtn" href={`/verwaltung/produkte/${p.id}`} aria-label={k("bearbeiten")} title={k("bearbeiten")}>
                      <Ico n="stift" s={15} />
                    </Link>
                    <button type="button" className="ibtn danger" onClick={() => loeschen({ typ: "produkt", produkt: p })} aria-label={k("loeschen")} title={k("loeschen")}>
                      <Ico n="papierkorb" s={15} />
                    </button>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {liste.length === 0 && (
        <div className="es-wrap">
          <Leer bild="etikett" titel={suche ? k("nichtsGefunden", { q }) : t("leer")} text={suche ? k("nichtsGefundenText") : t("leerText")}>
            <button
              type="button"
              className="btn btn-ghost btn-a"
              onClick={() => {
                setQ("");
                waehlen("alle");
              }}
            >
              <span>{k("allesZeigen")}</span>
            </button>
            <Link className="btn btn-tq btn-a" href="/verwaltung/produkte/neu">
              <span>{t("neu")}</span>
            </Link>
          </Leer>
        </div>
      )}
    </Flaeche>
  );
}
