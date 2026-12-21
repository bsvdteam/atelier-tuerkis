"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Ico, type IcoName } from "./Ico";

export type Option = { wert: string; name: string; kurz?: string; text?: string; farbe?: string };

/** Schliesst ein aufgeklapptes Menü bei Klick daneben und mit Escape. */
export function useAufklappen() {
  const [auf, setAuf] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!auf) return;
    const klick = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setAuf(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAuf(false);
    document.addEventListener("pointerdown", klick);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", klick);
      document.removeEventListener("keydown", esc);
    };
  }, [auf]);
  return { auf, setAuf, ref };
}

/** Auswahlmenü der Filterleisten. */
export function Auswahl({ titel, wert, optionen, onWahl, ico }: { titel: string; wert: string; optionen: Option[]; onWahl: (w: string) => void; ico?: IcoName }) {
  const { auf, setAuf, ref } = useAufklappen();
  const gewaehlt = optionen.find((o) => o.wert === wert) ?? optionen[0];
  return (
    <div className={clsx("dd", auf && "is-open")} ref={ref}>
      <button type="button" className="dd-btn" onClick={() => setAuf(!auf)} aria-expanded={auf}>
        <span className="mute">{titel}</span>
        {gewaehlt.farbe && <i className="dot" style={{ background: gewaehlt.farbe }} />}
        <span>{gewaehlt.kurz ?? gewaehlt.name}</span>
        <Ico n="chevronUnten" s={13} />
      </button>
      <div className="dd-menu">
        {optionen.map((o) => (
          <button
            type="button"
            className={clsx("dd-i", o.wert === gewaehlt.wert && "is-on")}
            onClick={() => {
              onWahl(o.wert);
              setAuf(false);
            }}
            key={o.wert}
          >
            {ico ? <Ico n={ico} s={15} /> : <i className="dot" style={{ background: o.farbe }} />}
            <span>
              {o.name}
              {o.text && <small>{o.text}</small>}
            </span>
            <span className="chk">
              <Ico n="haken" s={14} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
