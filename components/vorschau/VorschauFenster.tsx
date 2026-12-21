"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { KursAnsicht } from "@/components/kurse/KursAnsicht";
import { WerkAnsicht } from "@/components/shop/WerkAnsicht";
import { kursDetail, kursKarte } from "@/lib/kurse";
import type { Entwurf } from "@/lib/verwaltung/vorschau";
import { werkDetail, werkKarte } from "@/lib/werke";

/** Läuft im Rahmen der Verwaltung und zeigt den Entwurf mit den echten Seiten der Website. */
export function VorschauFenster() {
  const t = useTranslations("daten");
  const [e, setE] = useState<Entwurf | null>(null);

  useEffect(() => {
    const empfangen = (m: MessageEvent) => {
      if (m.origin === location.origin && m.source === window.parent && m.data?.entwurf) setE(m.data.entwurf as Entwurf);
    };
    // Links und Buchungsknöpfe tun in der Vorschau nichts
    const klick = (k: MouseEvent) => {
      if (!(k.target as Element | null)?.closest?.("a")) return;
      k.preventDefault();
      k.stopPropagation();
    };
    window.addEventListener("message", empfangen);
    document.addEventListener("click", klick, true);
    window.parent.postMessage({ vorschau: "bereit" }, location.origin);
    return () => {
      window.removeEventListener("message", empfangen);
      document.removeEventListener("click", klick, true);
    };
  }, []);

  useEffect(() => {
    if (e) window.parent.postMessage({ vorschau: "gezeigt" }, location.origin);
  }, [e]);

  return (
    <div className="contents" data-vorschau>
      {!e ? (
        <main className="min-h-dvh" />
      ) : e.typ === "kurs" ? (
        <KursAnsicht k={kursDetail(e.kurs, t)} aehnliche={e.aehnliche.map((c) => kursKarte(c, t))} wa={e.wa} leitung={e.leitung} />
      ) : (
        <WerkAnsicht p={werkDetail(e.produkt, t)} weitere={e.weitere.map((p) => werkKarte(p, t))} kurs={e.kurs && kursKarte(e.kurs, t)} wa={e.wa} />
      )}
    </div>
  );
}
