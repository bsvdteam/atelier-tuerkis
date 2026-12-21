"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { snd } from "@/lib/client/klang";

/** Ein Atemzug der CSS-Animation .bre dauert zehn Sekunden. */
const ATEMZUG = 10_000;

export function AtemKreis() {
  const t = useTranslations("auszeit");
  const [an, setAn] = useState(false);
  useEffect(() => {
    if (!an) return;
    snd("soft");
    const i = setInterval(() => snd("soft"), ATEMZUG);
    return () => clearInterval(i);
  }, [an]);
  return (
    <div className="az-v enter">
      <button className={clsx("bre", an && "is-on")} type="button" onClick={() => setAn(!an)} aria-pressed={an} data-snd="none">
        <span className="bre-c">
          <i />
          <i />
          <i />
        </span>
        <span className="bre-l">
          <span className="bre-idle">{t("atmeMit")}</span>
          <span className="bre-in">{t("einatmen")}</span>
          <span className="bre-out">{t("ausatmen")}</span>
        </span>
      </button>
      <span className="bre-hint">{t(an ? "hinweisAn" : "hinweisAus")}</span>
    </div>
  );
}
