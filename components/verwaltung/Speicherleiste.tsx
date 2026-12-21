"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Ico } from "@/components/ui/Ico";

type Props = {
  neu: boolean;
  offen: boolean;
  /** Adresse auf der Website, wenn der gespeicherte Stand online ist. */
  live: string | null;
  speichern: string;
  onSpeichern: () => void;
  onEntwurf: () => void;
  onVorschau: () => void;
  onLoeschen: () => void;
};

/** Leiste unten im Editor. Cmd/Ctrl+S speichert auch. */
export function Speicherleiste({ neu, offen, live, speichern, onSpeichern, onEntwurf, onVorschau, onLoeschen }: Props) {
  const t = useTranslations("verwaltung");
  const sichern = useRef(onSpeichern);
  useEffect(() => {
    sichern.current = onSpeichern;
  });
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) sichern.current();
      }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);
  return (
    <div className="abar">
      <button type="button" className="del-l" onClick={onLoeschen}>
        <Ico n="papierkorb" s={15} />
        <span>{t(neu ? "editor.verwerfen" : "editor.loeschen")}</span>
      </button>
      <span className={clsx("saved", offen && "is-dirty")}>
        <i />
        <span>{t(offen ? "stand.offen" : neu ? "stand.neu" : "stand.gespeichert")}</span>
        {live && !offen && (
          <a className="lnk" href={live} target="_blank">
            <span>{t("editor.live")}</span>
            <Ico n="extern" s={12} />
          </a>
        )}
      </span>
      <div className="abar-r">
        <button type="button" className="btn btn-ghost btn-a" onClick={onVorschau}>
          <Ico n="augeAdmin" s={15} />
          <span>{t("editor.vorschau")}</span>
        </button>
        <button type="button" className="btn btn-ghost btn-a" onClick={onEntwurf}>
          <span>{t("editor.entwurf")}</span>
        </button>
        <button type="button" className="btn btn-tq btn-a" onClick={onSpeichern}>
          <Ico n="haken" s={15} />
          <span>{speichern}</span>
        </button>
      </div>
    </div>
  );
}
