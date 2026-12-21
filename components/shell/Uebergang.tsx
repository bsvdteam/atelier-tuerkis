"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { snd } from "@/lib/client/klang";

const DECKEN_MS = 440;

/**
 * Seitenwechsel: Die Seite legt sich sanft in Papier, die nächste steigt daraus auf.
 * Die Zielseite wird während des Abdeckens geladen, dadurch gibt es nie eine Wartepause.
 * Greift für alle internen Links, ohne dass einzelne Links etwas davon wissen müssen.
 */
export function Uebergang() {
  const router = useRouter();
  const pfad = usePathname();
  const pt = useRef<HTMLDivElement>(null);
  const unterwegs = useRef(false);
  const notfall = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const klick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const ziel = new URL(a.href);
      if (ziel.origin !== location.origin || ziel.pathname === location.pathname) return;
      if (/^\/(verwaltung|api|medien)(\/|$)/.test(ziel.pathname)) return;
      e.preventDefault();
      if (unterwegs.current) return;
      unterwegs.current = true;
      snd("page");
      const href = ziel.pathname + ziel.search + ziel.hash;
      router.prefetch(href);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        unterwegs.current = false;
        router.push(href);
        return;
      }
      pt.current?.classList.add("is-cover");
      setTimeout(() => router.push(href), DECKEN_MS);
      notfall.current = setTimeout(() => {
        pt.current?.classList.remove("is-cover");
        unterwegs.current = false;
      }, 8000);
    };
    document.addEventListener("click", klick, true);
    return () => document.removeEventListener("click", klick, true);
  }, [router]);

  useLayoutEffect(() => {
    if (!unterwegs.current) return;
    unterwegs.current = false;
    clearTimeout(notfall.current);
    const el = pt.current;
    const main = document.querySelector("main");
    el?.classList.replace("is-cover", "is-in");
    main?.classList.add("pt-rise");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el?.classList.remove("is-in");
        main?.classList.remove("pt-rise");
      }),
    );
  }, [pfad]);

  return <div className="pt" aria-hidden="true" ref={pt} />;
}
