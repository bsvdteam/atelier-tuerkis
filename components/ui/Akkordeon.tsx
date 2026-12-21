"use client";

import clsx from "clsx";
import { useId, useState, type ReactNode } from "react";

/** Aufklappbare Fragen. Es ist immer höchstens eine offen. */
export function Akkordeon({ eintraege, offen = 0, className }: { eintraege: { q: ReactNode; a: ReactNode }[]; offen?: number; className?: string }) {
  const [auf, setAuf] = useState(offen);
  const id = useId();
  return (
    <div className={clsx("acc", className)}>
      {eintraege.map((x, i) => (
        <div className={clsx("acc-i", auf === i && "is-open")} key={i}>
          <button type="button" className="acc-h" onClick={() => setAuf(auf === i ? -1 : i)} aria-expanded={auf === i} aria-controls={`${id}-${i}`}>
            <span>{x.q}</span>
            <span className="acc-pm" />
          </button>
          <div className="acc-b" id={`${id}-${i}`} inert={auf !== i}>
            <div>{typeof x.a === "string" ? <p>{x.a}</p> : x.a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
