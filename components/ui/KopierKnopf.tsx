"use client";

import clsx from "clsx";
import { Ico } from "./Ico";
import { useKopieren } from "./LinkKopieren";

/** Kleiner Knopf neben einer Angabe, der sie in die Zwischenablage legt. */
export function KopierKnopf({ wert, label, text, fertig }: { wert: string; label: string; text: string; fertig: string }) {
  const { kopiert, kopieren } = useKopieren();
  return (
    <button className={clsx("vk-copy", kopiert && "is-done")} type="button" onClick={() => kopieren(wert)} aria-label={label}>
      <Ico n="link" s={12} />
      <span aria-live="polite">{kopiert ? fertig : text}</span>
    </button>
  );
}
