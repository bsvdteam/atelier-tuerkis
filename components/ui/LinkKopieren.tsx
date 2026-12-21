"use client";

import { useEffect, useRef, useState } from "react";
import { Ico } from "./Ico";

/** Kopiert Text (Standard: Adresse der Seite) und bestätigt kurz. */
export function useKopieren() {
  const [kopiert, setKopiert] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const kopieren = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setKopiert(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setKopiert(null), 1800);
  };
  return { kopiert, kopieren };
}

export function LinkKopieren({ text, fertig }: { text: string; fertig: string }) {
  const { kopiert, kopieren } = useKopieren();
  return (
    <button type="button" className="tl" onClick={() => kopieren(window.location.href)} aria-live="polite">
      <span>{kopiert ? fertig : text}</span>
      <Ico n="link" s={13} />
    </button>
  );
}
