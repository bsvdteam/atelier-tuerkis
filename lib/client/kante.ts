/**
 * Farbe am oberen Bildschirmrand, für Handy und Tablet.
 *
 * iOS-Safari färbt die Statusleiste und den Bereich beim Überziehen mit der Hintergrundfarbe der Seite,
 * Android-Chrome die Adressleiste mit theme-color. Eine feste Farbe ergab oben eine Kante zum Aquarell.
 * Hier folgt die Farbe dem Aquarell an der Oberkante des Bildschirms, über der Fusszeile deren Farbe.
 */

import { BROWSERFARBE } from "@/lib/kopfskripte";

/** Gemessen in /bilder/tuerkis.webp: Durchschnitt je Zeile, 25 Stufen von oben nach unten. */
const VERLAUF = [
  "e7eed7", "cff0de", "b8eddc", "b6edd7", "8de8d7", "80e6d4", "89ece0", "83eddd", "87edde", "80eadc",
  "7be8db", "87ead8", "7ee7d8", "71e3d6", "5cddd0", "4ed7c8", "56dbcb", "56daca", "5fdace", "4ccfc6",
  "41c7bd", "3ac6bd", "29bfb8", "16ada9", "1db3ac",
].map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));

/** Das Bild ist 1 : 3,375 und wandert über die ganze Seitenlänge einmal durch (components/shell/Effekte.tsx). */
const VERHAELTNIS = 3.375;
/** Das Papierkorn liegt mit multiply darüber und dunkelt das Bild leicht ab. */
const KORN = 0.97;
const STUFEN = 60;

function aquarellOben(): string {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const h = Math.max(vw * VERHAELTNIS, vh);
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const p = Math.min(1, Math.max(0, window.scrollY / max));
  const anteil = Math.round((((h - vh) * p) / h) * STUFEN) / STUFEN;
  const x = anteil * (VERLAUF.length - 1);
  const i = Math.min(VERLAUF.length - 2, Math.floor(x));
  const t = x - i;
  const rgb = VERLAUF[i].map((a, k) => Math.round((a + (VERLAUF[i + 1][k] - a) * t) * KORN));
  return `rgb(${rgb.join(",")})`;
}

/** Startet die Beobachtung und gibt die Aufräum-Funktion zurück. Auf Desktop bleibt alles beim Alten. */
export function kanteBeobachten(): () => void {
  const mq = matchMedia("(max-width: 1100px), (pointer: coarse)");
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  let raf = 0;
  let letzte = "";

  const anwenden = (farbe: string) => {
    // Der Header setzt theme-color beim Look-Wechsel (lib/client/look.ts). Hier gewinnt der genauere Wert.
    if (farbe && meta && meta.getAttribute("content") !== farbe) meta.setAttribute("content", farbe);
    if (farbe === letzte) return;
    letzte = farbe;
    document.body.style.backgroundColor = farbe;
    document.querySelector<HTMLElement>(".tq-bg")?.style.setProperty("background-color", farbe);
    if (!farbe) meta?.setAttribute("content", BROWSERFARBE[root.dataset.theme === "tuerkis" ? "tuerkis" : "papier"]);
  };
  const setzen = () => {
    raf = 0;
    if (!mq.matches) return anwenden("");
    const fuss = document.querySelector(".foot");
    const css = () => getComputedStyle(root);
    if (fuss && fuss.getBoundingClientRect().top <= 0) anwenden(css().getPropertyValue("--deep").trim());
    else if (root.dataset.theme === "tuerkis") anwenden(aquarellOben());
    else anwenden(css().getPropertyValue("--paper").trim());
  };
  const anstossen = () => {
    if (!raf) raf = requestAnimationFrame(setzen);
  };

  setzen();
  window.addEventListener("scroll", anstossen, { passive: true });
  window.addEventListener("resize", anstossen);
  mq.addEventListener("change", anstossen);
  // Look-Wechsel (Türkis / Papier)
  const mo = new MutationObserver(anstossen);
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    window.removeEventListener("scroll", anstossen);
    window.removeEventListener("resize", anstossen);
    mq.removeEventListener("change", anstossen);
    mo.disconnect();
    cancelAnimationFrame(raf);
    anwenden("");
  };
}
