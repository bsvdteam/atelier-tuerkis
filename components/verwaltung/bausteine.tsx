"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { PERSONEN } from "@/lib/techniken";
import { schieben } from "@/lib/verwaltung/vorlagen";

/** Inhaltsfläche einer Seite (scrollt unter der Kopfzeile). */
export function Flaeche({ titel, text, aktion, children }: { titel: string; text: string; aktion?: ReactNode; children: ReactNode }) {
  return (
    <main className="ct">
      <div className="ct-in">
        <div className="hd">
          <div>
            <h1>{titel}</h1>
            <p>{text}</p>
          </div>
          {aktion && <div className="actions">{aktion}</div>}
        </div>
        {children}
      </div>
    </main>
  );
}

/** Minus, Zahl, Plus. */
export function Zaehler({ anzeige, minus, plus, textMinus, textPlus }: { anzeige: string | number; minus: (() => void) | null; plus: (() => void) | null; textMinus: string; textPlus: string }) {
  return (
    <span className="stp2">
      <button type="button" onClick={minus ?? undefined} disabled={!minus} aria-label={textMinus}>
        <Ico n="minus" s={12} />
      </button>
      <output>{anzeige}</output>
      <button type="button" onClick={plus ?? undefined} disabled={!plus} aria-label={textPlus}>
        <Ico n="plus" s={12} />
      </button>
    </span>
  );
}

export function Schalter({ an, onWechsel, titel }: { an: boolean; onWechsel: () => void; titel: string }) {
  return (
    <button type="button" className={clsx("tog", an && "is-on")} role="switch" aria-checked={an} aria-label={titel} onClick={onWechsel}>
      <span className="tog-t" />
    </button>
  );
}

export function SchalterZeile({ an, onWechsel, titel, text, cls }: { an: boolean; onWechsel: () => void; titel: string; text: string; cls?: string }) {
  return (
    <div className={clsx("trow", cls)}>
      <span>
        <b>{titel}</b>
        <small>{text}</small>
      </span>
      <Schalter an={an} onWechsel={onWechsel} titel={titel} />
    </div>
  );
}

/** Nummerierter Abschnitt im Editor. "zonen" hebt die passende Stelle in der Vorschau hervor. */
export function Abschnitt({ id, nr, zonen, titel, text, wo, nirgends, children }: { id?: string; nr: number; zonen?: string; titel: string; text?: string; wo: string; nirgends?: boolean; children: ReactNode }) {
  return (
    <section className="es" id={id} data-z={zonen}>
      <h3>
        <i>{nr}</i>
        {titel}
      </h3>
      {text && <p className="mute">{text}</p>}
      <p className={clsx("es-where", nirgends && "is-none")}>
        <Ico n="auge" s={13} />
        <span>{wo}</span>
      </p>
      {children}
    </section>
  );
}

export function Wahlknopf({ an, onWahl, farbe, children }: { an: boolean; onWahl: () => void; farbe?: string; children: ReactNode }) {
  return (
    <button type="button" className={clsx("seg2", an && "is-on")} aria-pressed={an} onClick={onWahl}>
      {farbe && <i className="dot" style={{ background: farbe }} />}
      {children}
    </button>
  );
}

export function PersonWahl({ wert, onWahl }: { wert: number; onWahl: (id: number) => void }) {
  const t = useTranslations("verwaltung");
  return (
    <div className="people">
      {PERSONEN.map((p) => (
        <button type="button" className={clsx("pp2", wert === p.id && "is-on")} aria-pressed={wert === p.id} onClick={() => onWahl(p.id)} key={p.id}>
          <span className="av">
            <Bild bild={{ src: p.photo }} alt="" sizes="60px" />
          </span>
          <span>
            <b>{p.name}</b>
            <small>{t("person")}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Einträge per Griff ziehen. Pfeilknöpfe daneben tun dasselbe für Tastatur und Touch. */
export function useZiehen<E>(liste: E[], onNeu: (l: E[]) => void) {
  const [zieht, setZieht] = useState<number | null>(null);
  const [griff, setGriff] = useState<number | null>(null);
  return {
    zeile: (i: number) => ({
      draggable: griff === i,
      "data-zieht": zieht === i || undefined,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", "");
        setZieht(i);
      },
      onDragOver: (e: DragEvent) => {
        if (zieht === null) return;
        e.preventDefault();
        if (zieht === i) return;
        onNeu(schieben(liste, zieht, i));
        setZieht(i);
        setGriff(i);
      },
      onDrop: (e: DragEvent) => zieht !== null && e.preventDefault(),
      onDragEnd: () => {
        setZieht(null);
        setGriff(null);
      },
    }),
    griff: (i: number) => ({ onPointerDown: () => setGriff(i), onPointerUp: () => setGriff(null) }),
  };
}

/** Nur Ziffern und höchstens zwei Stellen nach dem Komma. "12,5" wird zu "12.5". */
export const zahlSauber = (x: string) => /^\d{0,5}(\.\d{0,2})?/.exec(x.replace(",", ".").replace(/[^\d.]/g, ""))?.[0] ?? "";

/** Zahlenfeld, auf Wunsch mit "CHF" davor. */
export function ZahlFeld({ wert, onWert, chf, ganz, ...rest }: { wert: string; onWert: (w: string) => void; chf?: boolean; ganz?: boolean; placeholder?: string; "aria-label"?: string; "aria-invalid"?: boolean }) {
  const t = useTranslations("verwaltung");
  const feld = (
    <input
      className={clsx("in", rest["aria-invalid"] && "err")}
      type="text"
      inputMode={ganz ? "numeric" : "decimal"}
      value={wert}
      onChange={(e) => onWert(ganz ? e.target.value.replace(/\D/g, "").slice(0, 3) : zahlSauber(e.target.value))}
      onBlur={() => wert.endsWith(".") && onWert(wert.slice(0, -1))}
      {...rest}
    />
  );
  return chf ? (
    <span className="pre">
      <b>{t("chf")}</b>
      {feld}
    </span>
  ) : (
    feld
  );
}

/** Hoch, runter, entfernen. */
export function ZeilenKnoepfe<E>({ liste, i, onNeu, onWeg, textWeg }: { liste: E[]; i: number; onNeu: (l: E[]) => void; onWeg: () => void; textWeg?: string }) {
  const t = useTranslations("verwaltung.editor");
  return (
    <span className="rep-a">
      <button type="button" className="ibtn" onClick={() => onNeu(schieben(liste, i, i - 1))} disabled={i === 0} aria-label={t("hoch")}>
        <Ico n="hoch" s={14} />
      </button>
      <button type="button" className="ibtn" onClick={() => onNeu(schieben(liste, i, i + 1))} disabled={i === liste.length - 1} aria-label={t("runter")}>
        <Ico n="runter" s={14} />
      </button>
      <button type="button" className="ibtn danger" onClick={onWeg} aria-label={textWeg ?? t("entfernen")}>
        <Ico n="papierkorb" s={14} />
      </button>
    </span>
  );
}

/** Feld, das sich selbst speichert: kurz nach dem Tippen, beim Verlassen und beim Seitenwechsel. */
export function useSelbstSichern<W>(anfang: W, sichern: (w: W) => void) {
  const [wert, setWert] = useState(anfang);
  const offen = useRef<{ w: W } | null>(null);
  const uhr = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ziel = useRef(sichern);
  useEffect(() => {
    ziel.current = sichern;
  });
  const jetzt = () => {
    clearTimeout(uhr.current);
    if (!offen.current) return;
    const { w } = offen.current;
    offen.current = null;
    ziel.current(w);
  };
  const letzte = useRef(jetzt);
  useEffect(() => () => letzte.current(), []);
  const setzen = (w: W) => {
    setWert(w);
    offen.current = { w };
    clearTimeout(uhr.current);
    uhr.current = setTimeout(jetzt, 700);
  };
  return [wert, setzen, jetzt] as const;
}

const LEER: Record<"kalender" | "erledigt" | "liste" | "etikett" | "rahmen" | "glas", ReactNode> = {
  kalender: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M34 30h92v74H34z" />
        <path pathLength="1" d="M34 46h92" />
        <path pathLength="1" d="M58 22v14M102 22v14" />
        <path pathLength="1" className="emp-dot" d="M50 62h8M76 62h8M102 62h8M50 78h8M76 78h8M102 78h8M50 94h8M76 94h8" />
      </g>
      <rect pathLength="1" className="emp-scan emp-ac2" x="44" y="56" width="20" height="14" rx="4" />
    </>
  ),
  erledigt: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M80 20a40 40 0 1 1-.1 0" />
        <path pathLength="1" className="emp-ac" d="M62 61l12 12 25-27" />
      </g>
      <g className="emp-sp">
        <path pathLength="1" d="M126 26v8M122 30h8" />
        <path pathLength="1" d="M32 86v6M29 89h6" />
        <path pathLength="1" d="M130 88v5M127.5 90.5h5" />
      </g>
    </>
  ),
  liste: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M48 18h52l16 16v70H48z" />
        <path pathLength="1" d="M100 18v16h16" />
        <path pathLength="1" className="emp-dot" d="M60 48h40M60 60h44M60 72h32M60 84h38" />
      </g>
      <g className="emp-glide">
        <circle pathLength="1" className="emp-ac emp-lens" cx="96" cy="66" r="14" />
        <path pathLength="1" className="emp-ac" d="M106 76l12 12" />
      </g>
    </>
  ),
  etikett: (
    <>
      <g className="emp-sway origin-[80px_14px]">
        <g className="emp-d">
          <path pathLength="1" d="M80 16L50 46M80 16l30 30" />
          <path pathLength="1" d="M44 46h72v56H44z" />
          <path pathLength="1" className="emp-dot" d="M54 56h52v36H54z" />
        </g>
      </g>
      <circle pathLength="1" className="emp-pin" cx="80" cy="14" r="2.6" />
    </>
  ),
  rahmen: (
    <>
      <g className="emp-sway origin-[80px_14px]">
        <g className="emp-d">
          <path pathLength="1" d="M80 16L50 40M80 16l30 24" />
          <path pathLength="1" d="M42 40h76v66H42z" />
          <path pathLength="1" className="emp-dot" d="M54 52h52v42H54z" />
        </g>
        <path className="emp-ac" pathLength="1" d="M52 50h8l-8 8zM108 50h-8l8 8zM52 96h8l-8-8zM108 96h-8l8-8z" />
      </g>
      <circle pathLength="1" className="emp-pin" cx="80" cy="14" r="2.6" />
    </>
  ),
  glas: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M20 104h120" />
        <path pathLength="1" d="M34 64h46a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V70a6 6 0 0 1 6-6z" />
        <path pathLength="1" d="M86 60v38" />
      </g>
      <path className="emp-ac2" pathLength="1" d="M88 96c10-6 30-7 42-3 9 3 8 8-2 10-12 2-30 2-40-1-6-2-6-4 0-6z" />
    </>
  ),
};

export function Leer({ bild, titel, text, klein, children }: { bild: keyof typeof LEER; titel: string; text: string; klein?: boolean; children?: ReactNode }) {
  return (
    <div className={clsx("emp", klein && "emp-sm")}>
      <span className="emp-art" aria-hidden="true">
        <span className="emp-halo" />
        <svg viewBox="0 0 160 120">{LEER[bild]}</svg>
      </span>
      <p className="serif emp-title">{titel}</p>
      <p className="emp-text">{text}</p>
      {children && <div className="emp-act">{children}</div>}
    </div>
  );
}

/** Überschrift in der Vorschau-Spalte. */
export function VorschauLabel({ text, live }: { text: string; live?: string }) {
  return (
    <span className="pv-lab">
      <span>{text}</span>
      {live && (
        <span className="live">
          <i />
          {live}
        </span>
      )}
    </span>
  );
}

export function Hinweis({ ico = "info", children }: { ico?: IcoName; children: ReactNode }) {
  return (
    <div className="hint">
      <Ico n={ico} s={15} />
      <span>{children}</span>
    </div>
  );
}
