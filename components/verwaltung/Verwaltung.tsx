"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createContext, useCallback, useContext, useEffect, useMemo, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import { Ico } from "@/components/ui/Ico";
import type { Store } from "@/lib/data/types";
import { ausfuehren } from "@/lib/verwaltung/aktionen";
import { anwenden, type Befehl } from "@/lib/verwaltung/befehle";
import { Rahmen } from "./Rahmen";
import { Rueckfrage, type Frage } from "./Rueckfrage";

type Kontext = {
  store: Store;
  /** Angemeldete Person, leer ohne Anmeldung (lokal). */
  email: string;
  heute: string;
  /** Ändert sofort sichtbar und speichert im Hintergrund. false = konnte nicht gespeichert werden. */
  tun: (b: Befehl) => Promise<boolean>;
  laeuft: boolean;
  melden: (text: string, rueckgaengig?: () => void) => void;
  fragen: (f: Frage) => void;
  q: string;
  setQ: (q: string) => void;
  /** Letzter Teil der Brotkrumen, z. B. der Kurstitel. */
  krume: string;
  setKrume: (k: string) => void;
  setUngespeichert: (u: boolean) => void;
  /** Führt aus, sobald nichts Ungespeichertes mehr im Weg ist (fragt sonst nach). */
  verlassen: (dann: () => void) => void;
};

const Ctx = createContext<Kontext | null>(null);
export function useVerwaltung() {
  const k = useContext(Ctx);
  if (!k) throw new Error("useVerwaltung nur innerhalb von <Verwaltung>");
  return k;
}

export function Verwaltung({ stand, heute, email, children }: { stand: Store; heute: string; email: string; children: ReactNode }) {
  const t = useTranslations("verwaltung");
  const router = useRouter();
  const pfad = usePathname();
  const [store, vorwegnehmen] = useOptimistic(stand, anwenden);
  const [laeuft, starten] = useTransition();
  const [toast, setToast] = useState<{ text: string; zurueck?: () => void } | null>(null);
  const [frage, setFrage] = useState<Frage | null>(null);
  const [q, setQ] = useState("");
  const [krume, setKrume] = useState("");
  const uhr = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ungespeichert = useRef(false);

  const melden = useCallback((text: string, zurueck?: () => void) => {
    clearTimeout(uhr.current);
    setToast({ text, zurueck });
    uhr.current = setTimeout(() => setToast(null), zurueck ? 8000 : 3200);
  }, []);
  useEffect(() => () => clearTimeout(uhr.current), []);

  const tun = useCallback(
    (b: Befehl) =>
      new Promise<boolean>((fertig) => {
        starten(async () => {
          vorwegnehmen(b);
          const ok = await ausfuehren(b).then(
            (r) => r.ok,
            () => false,
          );
          if (!ok) melden(t("fehler.speichern"));
          fertig(ok);
        });
      }),
    [melden, t, vorwegnehmen],
  );

  const setUngespeichert = useCallback((u: boolean) => {
    ungespeichert.current = u;
  }, []);

  const verlassen = useCallback(
    (dann: () => void) => {
      if (!ungespeichert.current) return dann();
      setFrage({
        titel: t("editor.verlassen"),
        text: t("editor.verlassenText"),
        nein: t("editor.bleiben"),
        ja: t("editor.gehen"),
        ico: "warnung",
        ok: () => {
          ungespeichert.current = false;
          dann();
        },
      });
    },
    [t],
  );

  // Links und Tab schliessen: Ungespeichertes nicht stillschweigend verlieren.
  useEffect(() => {
    const klick = (e: MouseEvent) => {
      if (!ungespeichert.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!a || a.target === "_blank" || a.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      const ziel = a.pathname + a.search;
      verlassen(() => router.push(ziel));
    };
    const zu = (e: BeforeUnloadEvent) => {
      if (ungespeichert.current) e.preventDefault();
    };
    document.addEventListener("click", klick, true);
    window.addEventListener("beforeunload", zu);
    return () => {
      document.removeEventListener("click", klick, true);
      window.removeEventListener("beforeunload", zu);
    };
  }, [router, verlassen]);

  const suchen = useCallback(
    (wert: string) => {
      const liste = pfad.startsWith("/verwaltung/produkte") ? "/verwaltung/produkte" : "/verwaltung/kurse";
      if (pfad === liste) return setQ(wert);
      verlassen(() => {
        setQ(wert);
        router.push(liste);
      });
    },
    [pfad, router, verlassen],
  );

  const wert = useMemo<Kontext>(
    () => ({ store, email, heute, tun, laeuft, melden, fragen: setFrage, q, setQ, krume, setKrume, setUngespeichert, verlassen }),
    [store, email, heute, tun, laeuft, melden, q, krume, setUngespeichert, verlassen],
  );

  return (
    <Ctx value={wert}>
      <Rahmen suchen={suchen}>
        {children}
        {toast && (
          <div className="toast" role="status" key={toast.text}>
            <Ico n="haken" s={15} />
            <span>{toast.text}</span>
            {toast.zurueck && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  toast.zurueck?.();
                }}
              >
                {t("loeschen.zurueck")}
              </button>
            )}
          </div>
        )}
      </Rahmen>
      {frage && <Rueckfrage frage={frage} onZu={() => setFrage(null)} />}
    </Ctx>
  );
}
