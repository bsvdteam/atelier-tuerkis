"use client";

import { useEffect, useRef } from "react";
import { cookiesLaden } from "@/lib/client/cookies";
import { introVerbraucht } from "@/lib/client/intro";
import { kanteBeobachten } from "@/lib/client/kante";
import { klangLaden, snd, type Klang } from "@/lib/client/klang";

const ZEIGER = "a, button, label, input, textarea, [data-cursor]";

/** Hintergrund, Papierkorn, Farbtupfer als Mauszeiger und die globalen Klick-Klänge. */
export function Effekte() {
  const cursor = useRef<HTMLDivElement>(null);
  const wasser = useRef<HTMLElement>(null);

  useEffect(() => {
    klangLaden();
    cookiesLaden();
    introVerbraucht();
    const down = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.("a, button, label, [data-snd]");
      if (!t) return;
      const k = t.getAttribute("data-snd");
      if (k !== "none") snd((k as Klang) ?? "drop");
    };
    document.addEventListener("pointerdown", down, true);
    return () => document.removeEventListener("pointerdown", down, true);
  }, []);

  // Handy und Tablet: Statusleiste und Überziehen in der Farbe des Aquarells am oberen Rand (lib/client/kante.ts).
  useEffect(() => kanteBeobachten(), []);

  // Das Aquarell wandert über die ganze Seitenlänge einmal von oben nach unten.
  useEffect(() => {
    const el = wasser.current;
    if (!el) return;
    const VERHAELTNIS = 3.375;
    let raf = 0;
    const setzen = () => {
      raf = 0;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      let w = vw;
      let h = vw * VERHAELTNIS;
      if (h < vh) {
        h = vh;
        w = vh / VERHAELTNIS;
      }
      el.style.setProperty("--tqw", `${w}px`);
      el.style.setProperty("--tqh", `${h}px`);
      el.style.setProperty("--tqend", `${(vh - h).toFixed(1)}px`);
      if (perCss) return;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.setProperty("--tqy", `${((vh - h) * p).toFixed(1)}px`);
    };
    const anstossen = () => {
      if (!raf) raf = requestAnimationFrame(setzen);
    };
    // Mit Scroll-Zeitachse bewegt der Browser das Bild selbst (styles/feinschliff.css), das Skript misst nur noch die Grösse.
    const perCss = CSS.supports("animation-timeline: scroll()");
    setzen();
    if (!perCss) window.addEventListener("scroll", anstossen, { passive: true });
    window.addEventListener("resize", anstossen);
    const ro = new ResizeObserver(anstossen);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", anstossen);
      window.removeEventListener("resize", anstossen);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const el = cursor.current;
    if (!el || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      // Ruht die Maus, ruht auch die Schleife.
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: MouseEvent) => {
      if (tx < -99) {
        x = e.clientX;
        y = e.clientY;
      }
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as Element | null;
      el.classList.toggle("is-hover", !!t?.closest?.(ZEIGER));
      el.classList.toggle("is-btn", !!t?.closest?.(".btn, .ck-opt"));
      el.classList.add("is-on");
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const weg = () => el.classList.remove("is-on");
    window.addEventListener("mousemove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", weg);
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", weg);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="tq-bg" aria-hidden="true">
        <i ref={wasser} />
        <b />
      </div>
      <div className="grain" aria-hidden="true" />
      <div className="cursor" aria-hidden="true" ref={cursor}>
        <i />
      </div>
    </>
  );
}
