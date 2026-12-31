"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";

/** Ganze Geschichte als Dialog: Bild links, Text rechts, unten Kurse und WhatsApp. */
export function Blatt({ titel, bild, wa, onZu, children }: { titel: string; bild: ReactNode; wa: string; onZu: () => void; children: ReactNode }) {
  const t = useTranslations("atelier");
  const ref = useRef<HTMLDialogElement>(null);
  // Natives <dialog>: Fokus bleibt drin, Escape schliesst, danach springt der Fokus zurück.
  useEffect(() => {
    ref.current?.showModal();
    document.documentElement.classList.add("overflow-hidden");
    return () => document.documentElement.classList.remove("overflow-hidden");
  }, []);
  return (
    <dialog className="od m-0 size-full max-h-none max-w-none border-0 bg-transparent backdrop:bg-transparent" ref={ref} onClose={onZu} aria-label={titel}>
      <button className="od-bg" type="button" onClick={onZu} aria-label={t("schliessen")} tabIndex={-1} />
      <div className="od-p">
        <button className="od-x" type="button" onClick={onZu} aria-label={t("schliessen")}>
          <Ico n="schliessen" s={16} />
        </button>
        <div className="od-ph">{bild}</div>
        <div className="od-r">
          <div className="od-b">{children}</div>
          <div className="od-f">
            <Link className="btn btn-tq" href="/kurse">
              <span>{t("kurseAnsehen")}</span>
              <Ico n="pfeil" s={14} />
            </Link>
            <a className="btn btn-ghost" href={wa} target="_blank" rel="noopener">
              <Ico n="whatsapp" s={15} />
              <span>{t("nachrichtSchreiben")}</span>
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** Absätze und Schlusszitat im Dialog. */
export function BlattText({ absaetze, zitat }: { absaetze: string[]; zitat: string }) {
  return (
    <>
      <div className="od-txt">
        {absaetze.map((absatz) => (
          <p key={absatz}>{absatz}</p>
        ))}
      </div>
      <blockquote className="o-q">
        <span className="o-qm serif" aria-hidden="true">
          «
        </span>
        <p className="serif">{zitat}</p>
      </blockquote>
    </>
  );
}
