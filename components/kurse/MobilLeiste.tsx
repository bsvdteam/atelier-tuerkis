"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Anmelde-Leiste unten auf dem Handy. Sobald die Buchungskarte (.bk) im Bild ist, weicht sie:
 * Die Karte zeigt dasselbe ausführlicher, zwei Anmelde-Knöpfe übereinander wären doppelt.
 */
export function MobilLeiste({ children }: { children: ReactNode }) {
  const leiste = useRef<HTMLDivElement>(null);
  const [weg, setWeg] = useState(false);

  useEffect(() => {
    const karte = leiste.current?.closest("main")?.querySelector(".bk");
    if (!karte) return;
    const io = new IntersectionObserver(([e]) => setWeg(e.isIntersecting), { rootMargin: "0px 0px -80px 0px" });
    io.observe(karte);
    return () => io.disconnect();
  }, []);

  return (
    <div className={clsx("mbar", weg && "is-weg")} ref={leiste} aria-hidden={weg || undefined} inert={weg || undefined}>
      {children}
    </div>
  );
}
