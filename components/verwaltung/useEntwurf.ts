"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useVerwaltung } from "./Verwaltung";

/**
 * Beim ersten Speichern wechselt die Adresse von /neu auf /[id], und Next baut den Editor neu auf.
 * Damit niemand das merkt, gehen Eingaben und Scroll-Position an den neuen Editor über.
 */
let uebergabe: { id: string; e?: unknown; oben?: number } | null = null;

/** Vergleichbarer Inhalt: Reihenfolge der Felder egal, die Adresse vergibt der Server. */
const inhalt = (x: unknown) =>
  JSON.stringify(x, (k, v) =>
    k === "slug" || k === "oldSlugs" ? undefined : v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );

/**
 * Ungespeicherter Stand im Editor. "offen" heisst: anders als zuletzt gespeichert.
 * Wer eine Änderung wieder rückgängig macht, hat auch nichts Offenes mehr.
 */
export function useEntwurf<E extends { id: string }>(anfang: () => E, basisAnfang?: (e: E) => E) {
  const { setUngespeichert } = useVerwaltung();
  const router = useRouter();
  const [e, setE] = useState(anfang);
  const [basis, setBasis] = useState(() => basisAnfang?.(e) ?? e);
  const offen = inhalt(e) !== inhalt(basis);
  useEffect(() => {
    setUngespeichert(offen);
    return () => setUngespeichert(false);
  }, [offen, setUngespeichert]);
  const neuster = useRef(e);
  useEffect(() => {
    neuster.current = e;
  });
  useLayoutEffect(() => {
    const flaeche = document.querySelector<HTMLElement>(".ct");
    if (uebergabe?.e && uebergabe.id === neuster.current.id) {
      setE(uebergabe.e as E);
      if (flaeche) {
        flaeche.dataset.ruhig = "";
        flaeche.scrollTop = uebergabe.oben ?? 0;
      }
      uebergabe = null;
    }
    return () => {
      if (uebergabe?.id === neuster.current.id) uebergabe = { id: uebergabe.id, e: neuster.current, oben: flaeche?.scrollTop };
    };
  }, []);
  return {
    e,
    /** Nach dem ersten Speichern: eigene Adresse, ohne dass sich am Bildschirm etwas bewegt. */
    adresseGeben: (pfad: string) => {
      uebergabe = { id: e.id };
      router.replace(`${pfad}/${e.id}`, { scroll: false });
    },
    setze: (teil: Partial<E>) => setE((alt) => ({ ...alt, ...teil })),
    /** Ändern anhand des neuesten Stands, z. B. nach einem Upload. */
    aendere: (f: (alt: E) => E) => setE(f),
    gespeichert: setBasis,
    offen,
  };
}

/** Titel des offenen Eintrags in den Brotkrumen zeigen. */
export function useKrume(titel: string) {
  const { setKrume } = useVerwaltung();
  useEffect(() => {
    setKrume(titel);
    return () => setKrume("");
  }, [titel, setKrume]);
}

/** Welcher Abschnitt ist gerade sichtbar? Für die Reiter im Kurs-Editor. */
export function useAbschnitt(ids: readonly string[]) {
  const [aktiv, setAktiv] = useState(ids[0]);
  const gesperrt = useRef(0);
  useEffect(() => {
    const flaeche = document.querySelector(".ct");
    if (!flaeche) return;
    const messen = () => {
      if (Date.now() < gesperrt.current) return;
      const oben = flaeche.getBoundingClientRect().top + 120;
      const amEnde = flaeche.scrollTop + flaeche.clientHeight >= flaeche.scrollHeight - 4;
      const sichtbar = ids.filter((id) => (document.getElementById(`e-${id}`)?.getBoundingClientRect().top ?? Infinity) <= oben);
      setAktiv(amEnde && flaeche.scrollTop > 0 ? ids[ids.length - 1] : (sichtbar.at(-1) ?? ids[0]));
    };
    flaeche.addEventListener("scroll", messen, { passive: true });
    return () => flaeche.removeEventListener("scroll", messen);
  }, [ids]);
  const springen = (id: string) => {
    gesperrt.current = Date.now() + 700;
    setAktiv(id);
    document.getElementById(`e-${id}`)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return { aktiv, springen };
}
