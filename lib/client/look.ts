"use client";

import { useSyncExternalStore } from "react";
import { BROWSERFARBE } from "@/lib/kopfskripte";
import { snd } from "./klang";

/** Zwei Looks: "papier" (weiss, Standard) und "tuerkis" (nur wenn gewählt). Gilt über data-theme am <html>. */
export type Look = "tuerkis" | "papier";
export const LOOK_KEY = "at-look";

const hoerer = new Set<() => void>();
const lesen = (): Look => (document.documentElement.dataset.theme === "tuerkis" ? "tuerkis" : "papier");

export const useLook = () =>
  useSyncExternalStore(
    (f) => {
      hoerer.add(f);
      return () => hoerer.delete(f);
    },
    lesen,
    () => "papier" as Look,
  );

let timer: ReturnType<typeof setTimeout> | undefined;

/** Wechselt den Look als wachsenden Kreis, ausgehend vom geklickten Knopf. */
export function lookUmschalten(knopf: HTMLElement) {
  const neu: Look = lesen() === "papier" ? "tuerkis" : "papier";
  try {
    localStorage.setItem(LOOK_KEY, neu);
  } catch {}
  const root = document.documentElement;
  const b = knopf.getBoundingClientRect();
  root.style.setProperty("--vx", `${b.left + b.width / 2}px`);
  root.style.setProperty("--vy", `${b.top + b.height / 2}px`);
  snd("soft");
  const anwenden = () => {
    if (neu === "tuerkis") root.dataset.theme = "tuerkis";
    else delete root.dataset.theme;
    hoerer.forEach((f) => f());
  };
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof document.startViewTransition === "function" && !ruhig) {
    root.classList.add("thm-vt");
    document.startViewTransition(anwenden).finished.finally(() => root.classList.remove("thm-vt"));
  } else {
    root.classList.add("thm-anim");
    anwenden();
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove("thm-anim"), 1000);
  }
}

/**
 * Look aus dem Speicher übernehmen. Für Seiten, die Next im Browser neu aufbaut (404, Fehler): Dort läuft
 * das Kopf-Skript nicht.
 */
export function lookAbgleichen() {
  // Gleiche Regel wie das Kopf-Skript (lib/kopfskripte.ts): Verwaltung immer Papier, Türkis nur wenn gewählt.
  let tuerkis = false;
  try {
    tuerkis = !location.pathname.startsWith("/verwaltung") && localStorage.getItem(LOOK_KEY) === "tuerkis";
  } catch {}
  if ((lesen() === "tuerkis") === tuerkis) return;
  if (tuerkis) document.documentElement.dataset.theme = "tuerkis";
  else delete document.documentElement.dataset.theme;
  hoerer.forEach((f) => f());
}

/** Farbe der Browserleiste (Handy) passend zum Look. */
export function browserfarbeSetzen(look: Look) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BROWSERFARBE[look]);
}
