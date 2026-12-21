"use client";

import { useSyncExternalStore } from "react";

/** Einwilligung: { stat, ext }. Wird nur lokal im Browser gespeichert. */
export type Einwilligung = { stat: boolean; ext: boolean };
const KEY = "at-ck";

type Stand = { karte: "warten" | "offen" | "zu"; erneut: boolean; wahl: Einwilligung | null };
const START: Stand = { karte: "warten", erneut: false, wahl: null };
let stand: Stand = START;
const hoerer = new Set<() => void>();
const setzen = (s: Partial<Stand>) => {
  stand = { ...stand, ...s };
  hoerer.forEach((f) => f());
};

export function cookiesLaden() {
  if (stand.karte !== "warten") return;
  let wahl: Einwilligung | null = null;
  try {
    wahl = JSON.parse(localStorage.getItem(KEY) ?? "null") as Einwilligung | null;
  } catch {}
  setzen({ wahl, karte: wahl ? "zu" : "offen" });
}

export function cookiesSpeichern(wahl: Einwilligung) {
  try {
    localStorage.setItem(KEY, JSON.stringify(wahl));
  } catch {}
  setzen({ wahl });
}
export const cookieKarteZu = () => setzen({ karte: "zu" });
export const cookieKarteOeffnen = () => setzen({ karte: "offen", erneut: true });

export const useCookies = () =>
  useSyncExternalStore(
    (f) => {
      hoerer.add(f);
      return () => hoerer.delete(f);
    },
    () => stand,
    () => START,
  );
