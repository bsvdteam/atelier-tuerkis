"use client";

import { useEffect, useRef } from "react";
import { Ico, type IcoName } from "@/components/ui/Ico";

export type Frage = { titel: string; text: string; nein: string; ja: string; ico: IcoName; ok: () => void };

/** Rückfrage vor dem Löschen oder Verlassen. Natives <dialog>: Fokus bleibt drin, Escape bricht ab. */
export function Rueckfrage({ frage, onZu }: { frage: Frage; onZu: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog className="ov m-0 size-full max-h-none max-w-none border-0 p-5 backdrop:bg-transparent" ref={ref} onClose={onZu} aria-labelledby="frage-titel" onClick={(e) => e.target === e.currentTarget && onZu()}>
      <div className="md max-w-full">
        <span className="md-i">
          <Ico n={frage.ico} s={22} />
        </span>
        <h3 id="frage-titel">{frage.titel}</h3>
        <p>{frage.text}</p>
        <div className="md-b">
          <button type="button" className="btn btn-ghost btn-a" onClick={onZu} autoFocus>
            <span>{frage.nein}</span>
          </button>
          <button
            type="button"
            className="btn btn-danger btn-a"
            onClick={() => {
              onZu();
              frage.ok();
            }}
          >
            <span>{frage.ja}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
