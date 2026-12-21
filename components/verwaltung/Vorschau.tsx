"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { SITE_URL } from "@/lib/site";
import { VORSCHAU_PFAD, type Entwurf } from "@/lib/verwaltung/vorschau";

/** Ganze Seite mit dem aktuellen, noch ungespeicherten Stand. Im Rahmen läuft die echte Website. */
export function Vorschau({ entwurf, pfad, text, onZu }: { entwurf: Entwurf; pfad: string; text: string; onZu: () => void }) {
  const t = useTranslations("verwaltung.vorschau");
  const [mobil, setMobil] = useState(false);
  const [da, setDa] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const rahmen = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const bereit = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== rahmen.current?.contentWindow) return;
      if (e.data?.vorschau === "bereit") rahmen.current?.contentWindow?.postMessage({ entwurf }, location.origin);
      if (e.data?.vorschau === "gezeigt") setDa(true);
    };
    window.addEventListener("message", bereit);
    return () => window.removeEventListener("message", bereit);
  }, [entwurf]);

  return (
    <dialog className="pvm m-0 size-full max-h-none max-w-none border-0 p-0 backdrop:bg-transparent" ref={dialog} onClose={onZu} aria-label={t("titel")}>
      <div className="pvm-bar">
        <span className="pvm-t">
          <b>{t("titel")}</b>
          <small>{text}</small>
        </span>
        <div className="pvm-dev">
          <span className={clsx("pvm-pill", mobil && "r")} />
          <button type="button" className={clsx(!mobil && "is-on")} aria-pressed={!mobil} onClick={() => setMobil(false)}>
            <Ico n="desktop" s={15} />
            <span>{t("desktop")}</span>
          </button>
          <button type="button" className={clsx(mobil && "is-on")} aria-pressed={mobil} onClick={() => setMobil(true)}>
            <Ico n="mobil" s={15} />
            <span>{t("mobil")}</span>
          </button>
        </div>
        <button type="button" className="pvm-x" onClick={onZu} aria-label={t("schliessen")}>
          <Ico n="schliessen" s={15} />
        </button>
      </div>
      <div className={clsx("pvm-stage", mobil && "is-mob")}>
        <div className="dev">
          <div className="dev-top">
            <i />
            <i />
            <i />
            <span className="dev-url">
              <Ico n="schild" s={11} />
              {new URL(SITE_URL).host + pfad}
            </span>
          </div>
          <div className="dev-view">
            <iframe className={clsx("absolute inset-0 size-full border-0 transition-opacity duration-500", !da && "opacity-0")} ref={rahmen} src={VORSCHAU_PFAD} title={t("titel")} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
