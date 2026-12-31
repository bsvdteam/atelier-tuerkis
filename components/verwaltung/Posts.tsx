"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type DragEvent, type KeyboardEvent, type PointerEvent } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { bildAus, type BildKey, type BildRef } from "@/lib/bilder";
import {
  alsJpeg,
  bildLaden,
  farbenLesen,
  FORMATE,
  schriftenLaden,
  schriftenLesen,
  verschieben,
  VORLAGEN,
  ZOOM_MAX,
  zeichnen,
  type Ausschnitt,
  type Farben,
  type PostDaten,
  type PostFormat,
  type PostText,
  type PostVorlage,
  type Rect,
  type Schriften,
} from "@/lib/client/posts";
import type { Course, Store } from "@/lib/data/types";
import { chf, kursKarte, kurseSortieren } from "@/lib/kurse";
import { slugify } from "@/lib/slug";
import { technikVonId } from "@/lib/techniken";
import { datumsteile } from "@/lib/zeit";
import { Flaeche } from "./bausteine";
import { useVerwaltung } from "./Verwaltung";

/** Fotos aus dem Atelier, immer zur Auswahl. */
const ATELIER: BildKey[] = ["kreativ", "raum", "kw_farben", "kw_natur", "bb_buecher", "ps_tisch", "cy_blatt", "ka_trio", "st_schnitzen", "at_gruppe", "at_regal", "herz"];
const WERKSTATT: BildKey[] = ["kw_farben", "kw_rollen", "kw_natur", "kw_eier"];
const MINI = 0.2;

type Wahl = { id: string; src: string; start: Ausschnitt };
type Vorschlag = { text: PostText; bilder: BildRef[] };

const wahlAus = (ref: BildRef): Wahl | null => {
  const b = bildAus(ref);
  return b ? { id: ref.k ?? b.src, src: b.src, start: { x: b.x, y: b.y, zoom: b.zoom } } : null;
};
const zahl = (s: string) => parseFloat(s) || 0;
const ohneAbo = () => () => {};
/** Handys (und manche Computer) können Bilder direkt an WhatsApp oder Instagram geben. */
function kannTeilen() {
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([""], "post.jpg", { type: "image/jpeg" })] });
  } catch {
    return false;
  }
}

/** start = Kurs-ID oder "werkstatt". Gespeichert wird nichts: Posts werden heruntergeladen oder geteilt. */
export function Posts({ start }: { start?: string }) {
  const t = useTranslations("verwaltung.posts");
  const d = useTranslations("daten");
  const { store, heute, melden } = useVerwaltung();

  const kurse = useMemo(() => kurseSortieren(store.courses.filter((c) => c.id === start || ((!c.date || c.date >= heute) && c.kind !== "werkstatt"))), [store.courses, start, heute]);
  const anfang = start === "werkstatt" || kurse.some((c) => c.id === start) ? start! : "frei";

  const vorschlag = useCallback((quelle: string): Vorschlag => vorschlagAus(quelle, store, heute, t, d), [store, heute, t, d]);
  const [erster] = useState(() => vorschlag(anfang));

  const [quelle, setQuelle] = useState(anfang);
  const [format, setFormat] = useState<PostFormat>("story");
  const [vorlage, setVorlage] = useState<PostVorlage>("foto");
  const [text, setText] = useState<PostText>(erster.text);
  const [kursBilder, setKursBilder] = useState<BildRef[]>(erster.bilder);
  const [wahl, setWahl] = useState<Wahl | null>(() => wahlAus(erster.bilder[0] ?? { k: "kreativ" }));
  const [lokal, setLokal] = useState<string | null>(null);
  const [ausschnitt, setAusschnitt] = useState<Record<PostFormat, Ausschnitt>>(() => {
    const a = wahlAus(erster.bilder[0] ?? { k: "kreativ" })?.start ?? { x: 50, y: 50, zoom: 1 };
    return { story: a, post: a };
  });
  const [bild, setBild] = useState<HTMLImageElement | null>(null);
  const [stil, setStil] = useState<{ farben: Farben; schriften: Schriften } | null>(null);
  const teilbar = useSyncExternalStore(ohneAbo, kannTeilen, () => false);
  const [beschaeftigt, setBeschaeftigt] = useState(false);
  const [zieht, setZieht] = useState(false);

  const gross = useRef<HTMLCanvasElement>(null);
  const minis = useRef<Partial<Record<PostVorlage, HTMLCanvasElement | null>>>({});
  const finger = useRef<{ x: number; y: number } | null>(null);
  const rahmen = useRef<Rect>({ x: 0, y: 0, w: 1080, h: 1920 });

  const marke = useMemo(() => ({ atelier: t("marke.atelier"), tuerkis: t("marke.tuerkis"), web: t("marke.web") }), [t]);
  const daten = useCallback((v: PostVorlage = vorlage): PostDaten => ({ format, vorlage: v, text, bild, ausschnitt: ausschnitt[format], marke }), [format, vorlage, text, bild, ausschnitt, marke]);

  // Farben und Schriften der Website lesen.
  useEffect(() => {
    const schriften = schriftenLesen();
    let weg = false;
    schriftenLaden(schriften)
      .catch(() => undefined)
      .then(() => !weg && setStil({ farben: farbenLesen(), schriften }));
    return () => {
      weg = true;
    };
  }, []);

  useEffect(() => {
    if (!wahl) return;
    let weg = false;
    bildLaden(wahl.src).then(
      (img) => !weg && setBild(img),
      () => !weg && melden(t("bildFehler")),
    );
    return () => {
      weg = true;
    };
  }, [wahl, melden, t]);

  // Eigenes Foto bleibt nur im Browser. Die Adresse wieder freigeben, sobald ein anderes gewählt ist.
  useEffect(() => () => void (lokal && URL.revokeObjectURL(lokal)), [lokal]);

  // Neu zeichnen, gesammelt pro Bildschirmbild.
  useEffect(() => {
    if (!stil) return;
    const id = requestAnimationFrame(() => {
      const c = gross.current?.getContext("2d");
      if (c) rahmen.current = zeichnen(c, daten(), stil.farben, stil.schriften);
      for (const v of VORLAGEN) {
        const m = minis.current[v]?.getContext("2d");
        if (!m) continue;
        m.setTransform(MINI, 0, 0, MINI, 0, 0);
        zeichnen(m, daten(v), stil.farben, stil.schriften);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [stil, daten]);

  const waehlen = (w: Wahl | null) => {
    if (!w) return;
    setWahl(w);
    setAusschnitt({ story: w.start, post: w.start });
  };

  const quelleWechseln = (q: string) => {
    const v = vorschlag(q);
    setQuelle(q);
    setText(v.text);
    setKursBilder(v.bilder);
    if (v.bilder[0]) waehlen(wahlAus(v.bilder[0]));
  };

  const eigenesFoto = (datei: File | undefined) => {
    if (!datei || !datei.type.startsWith("image/")) return;
    const src = URL.createObjectURL(datei);
    setLokal(src);
    waehlen({ id: src, src, start: { x: 50, y: 50, zoom: 1 } });
  };

  const setzeAusschnitt = (f: (a: Ausschnitt) => Ausschnitt) => setAusschnitt((alt) => ({ ...alt, [format]: f(alt[format]) }));

  const fingerRunter = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    finger.current = { x: e.clientX, y: e.clientY };
    setZieht(true);
  };
  const fingerZiehen = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!finger.current || !bild) return;
    const massstab = FORMATE[format].w / e.currentTarget.getBoundingClientRect().width;
    const dx = (e.clientX - finger.current.x) * massstab;
    const dy = (e.clientY - finger.current.y) * massstab;
    finger.current = { x: e.clientX, y: e.clientY };
    const r = rahmen.current;
    setzeAusschnitt((a) => verschieben(a, dx, dy, bild, r));
  };
  const fingerHoch = () => {
    finger.current = null;
    setZieht(false);
  };
  const taste = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const schritt: Record<string, [number, number]> = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] };
    const grenze = (n: number) => Math.max(0, Math.min(100, n));
    if (schritt[e.key]) {
      e.preventDefault();
      const [x, y] = schritt[e.key];
      setzeAusschnitt((a) => ({ ...a, x: grenze(a.x + x), y: grenze(a.y + y) }));
    } else if (e.key === "+" || e.key === "-") {
      e.preventDefault();
      setzeAusschnitt((a) => ({ ...a, zoom: Math.max(1, Math.min(ZOOM_MAX, a.zoom + (e.key === "+" ? 0.1 : -0.1))) }));
    }
  };
  const fallenLassen = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    eigenesFoto(e.dataTransfer.files[0]);
  };

  const datei = async () => {
    if (!stil) throw new Error("stil");
    const blob = await alsJpeg(daten(), stil.farben, stil.schriften);
    const name = t("datei", { name: slugify(text.titel.replaceAll("*", "")) || "post", format });
    return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
  };
  const exportieren = async (art: "teilen" | "laden") => {
    if (beschaeftigt) return;
    setBeschaeftigt(true);
    try {
      const f = await datei();
      if (art === "teilen") {
        await navigator.share({ files: [f] }).catch((err: unknown) => {
          if (!(err instanceof DOMException && err.name === "AbortError")) throw err;
        });
      } else {
        const url = URL.createObjectURL(f);
        const a = document.createElement("a");
        a.href = url;
        a.download = f.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        melden(t("geladen"));
      }
    } catch {
      melden(t("fehler"));
    }
    setBeschaeftigt(false);
  };

  const { w, h } = FORMATE[format];
  const a = ausschnitt[format];
  const bilderLeiste = (liste: BildRef[]) => (
    <div className="pst-bilder">
      {liste.map((ref) => {
        const b = bildAus(ref);
        if (!b) return null;
        const id = ref.k ?? b.src;
        return (
          <button type="button" className={clsx("pst-bi", wahl?.id === id && "is-on")} aria-pressed={wahl?.id === id} aria-label={t("bildNehmen")} onClick={() => waehlen(wahlAus(ref))} key={id}>
            <span className="crop">
              <Bild bild={b} alt="" sizes="96px" />
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <Flaeche titel={t("titel")} text={t("text")}>
      <div className="pst">
        <section className="pst-buehne" aria-label={t("titel")}>
          <div className="pst-fmt" role="group" aria-label={t("format.wahl")}>
            {(["story", "post"] as const).map((f) => (
              <button type="button" className={clsx("pst-fb", format === f && "is-on")} aria-pressed={format === f} onClick={() => setFormat(f)} key={f}>
                <i className={`pst-fb-i pst-fb-${f}`} aria-hidden="true" />
                <span>
                  <b>{t(`format.${f}`)}</b>
                  <small>{t(`format.${f}Info`)}</small>
                </span>
              </button>
            ))}
          </div>
          <div className={clsx("pst-rahmen", `pst-${format}`)} onDragOver={(e) => e.preventDefault()} onDrop={fallenLassen}>
            <canvas
              ref={gross}
              className={clsx("pst-cv", zieht && "is-zieht")}
              width={w}
              height={h}
              role="img"
              aria-label={t("alt", { titel: text.titel.replaceAll("*", "") })}
              tabIndex={0}
              onPointerDown={fingerRunter}
              onPointerMove={fingerZiehen}
              onPointerUp={fingerHoch}
              onPointerCancel={fingerHoch}
              onKeyDown={taste}
            />
            {!stil && <span className="pst-laedt">{t("laedt")}</span>}
          </div>
          <p className="pst-tipp">
            <Ico n="fokus" s={14} />
            <span>{t("ziehen")}</span>
          </p>
          <div className="pst-aktion">
            {teilbar && (
              <button type="button" className="btn btn-tq btn-a" onClick={() => exportieren("teilen")} disabled={!stil} aria-busy={beschaeftigt}>
                <Ico n="pfeil" s={15} />
                <span>{t("teilen")}</span>
              </button>
            )}
            <button type="button" className={clsx("btn btn-a", teilbar ? "btn-ghost" : "btn-tq")} onClick={() => exportieren("laden")} disabled={!stil} aria-busy={beschaeftigt}>
              <Ico n="runter" s={15} />
              <span>{t("laden")}</span>
            </button>
          </div>
        </section>

        <div className="pst-seite">
          <section className="card">
            <div className="card-b pst-felder">
              <label className="f">
                <span>{t("quelle")}</span>
                <select className="in" value={quelle} onChange={(e) => quelleWechseln(e.target.value)}>
                  <option value="frei">{t("quelleFrei")}</option>
                  <option value="werkstatt">{t("quelleWerkstatt")}</option>
                  {kurse.length > 0 && (
                    <optgroup label={t("quelleKurse")}>
                      {kurse.map((c) => (
                        <option value={c.id} key={c.id}>
                          {kursName(c, t, d)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>
              {quelle !== "frei" && <p className="pst-hilfe">{t("quelleHilfe")}</p>}
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <h3>{t("vorlageTitel")}</h3>
            </div>
            <div className="card-b">
              <div className="pst-vl">
                {VORLAGEN.map((v) => (
                  <button type="button" className={clsx("pst-v", vorlage === v && "is-on")} aria-pressed={vorlage === v} onClick={() => setVorlage(v)} key={v}>
                    <canvas
                      ref={(el) => {
                        minis.current[v] = el;
                      }}
                      width={Math.round(w * MINI)}
                      height={Math.round(h * MINI)}
                      aria-hidden="true"
                    />
                    <span>{t(`vorlage.${v}`)}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <h3>{t("bildTitel")}</h3>
              <label className="btn btn-ghost btn-a btn-sm2">
                <Ico n="hochladen" s={14} />
                <span>{t("eigenes")}</span>
                <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => eigenesFoto(e.target.files?.[0])} />
              </label>
            </div>
            <div className="card-b pst-felder">
              {lokal && wahl?.id === lokal && (
                <div className="pst-bilder">
                  <span className="pst-bi is-on pst-lokal" style={{ backgroundImage: `url(${lokal})` }} role="img" aria-label={t("eigenes")} />
                </div>
              )}
              {kursBilder.length > 0 && (
                <div>
                  <small className="pst-gr">{t("ausKurs")}</small>
                  {bilderLeiste(kursBilder)}
                </div>
              )}
              <div>
                <small className="pst-gr">{t("ausAtelier")}</small>
                {bilderLeiste(ATELIER.filter((k) => !kursBilder.some((r) => r.k === k)).map((k) => ({ k })))}
              </div>
              <label className="pst-zoom">
                <span>{t("zoom")}</span>
                <input type="range" min={1} max={ZOOM_MAX} step={0.01} value={a.zoom} onChange={(e) => setzeAusschnitt((x) => ({ ...x, zoom: parseFloat(e.target.value) }))} />
              </label>
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <h3>{t("textTitel")}</h3>
            </div>
            <div className="card-b pst-felder">
              <label className="f">
                <span>{t("oben")}</span>
                <input className="in" type="text" maxLength={60} value={text.oben} placeholder={t("obenPh")} onChange={(e) => setText({ ...text, oben: e.target.value })} />
              </label>
              <label className="f">
                <span>{t("titelFeld")}</span>
                <textarea className="in" rows={2} maxLength={90} value={text.titel} placeholder={t("titelPh")} onChange={(e) => setText({ ...text, titel: e.target.value })} />
                <small className="pst-hilfe">{t("kursiv")}</small>
              </label>
              <label className="f">
                <span>{t("textFeld")}</span>
                <textarea className="in" rows={3} maxLength={180} value={text.text} placeholder={t("textPh")} onChange={(e) => setText({ ...text, text: e.target.value })} />
              </label>
            </div>
          </section>
        </div>
      </div>
    </Flaeche>
  );
}

type T = ReturnType<typeof useTranslations>;

function kursName(c: Course, t: T, d: T) {
  const k = kursKarte(c, d);
  const name = k.dated ? `${k.datumKurz} · ${k.title}` : k.title;
  return c.status === "on" ? name : t("entwurf", { titel: name });
}

/** Text und Bilder, mit denen ein Post für einen Kurs, die Kreativwerkstatt oder frei beginnt. */
function vorschlagAus(quelle: string, store: Store, heute: string, t: T, d: T): Vorschlag {
  if (quelle === "werkstatt") {
    const s = store.workshopSettings;
    const termine = store.workshops
      .filter((w) => w.on && w.date >= heute)
      .sort((x, y) => x.date.localeCompare(y.date))
      .slice(0, 3)
      .map((w) => {
        const dt = datumsteile(w.date)!;
        return `${dt.tag}. ${dt.monatKurz}`;
      });
    return {
      text: {
        oben: t("werkstattOben"),
        titel: t("werkstattTitel"),
        text: termine.length ? t("werkstattText", { termine: termine.join(", "), von: s.t0, bis: s.t1 }) : t("werkstattTextOhne", { von: s.t0, bis: s.t1 }),
      },
      bilder: WERKSTATT.map((k) => ({ k })),
    };
  }
  const c = store.courses.find((x) => x.id === quelle);
  if (!c) return { text: { oben: t("freiOben"), titel: t("freiTitel"), text: t("freiText") }, bilder: [] };
  const k = kursKarte(c, d);
  const dt = datumsteile(c.date);
  const worte = k.title.split(" ");
  const summe = zahl(c.pK) + zahl(c.pM);
  const preis = c.kind === "event" ? d("preis.gratis") : summe > 0 && c.kind !== "gruppe" ? chf(summe) : "";
  const technik = technikVonId(c.tech);
  return {
    text: {
      oben: dt ? t("datum", { wt: dt.wtLang, tag: dt.tag, monat: dt.monatLang }) : k.kindLabel,
      titel: worte.length > 1 ? `${worte.slice(0, -1).join(" ")} *${worte[worte.length - 1]}*` : `*${k.title}*`,
      text: [c.t0 ? d("vonBis", { von: c.t0, bis: c.t1 }) : "", preis, k.hasSeats && k.frei > 0 ? k.freeKlein : ""].filter(Boolean).join(" · "),
    },
    bilder: c.imgs.length ? c.imgs : technik?.bild ? [{ k: technik.bild }] : [],
  };
}
