"use client";

import { useTranslations } from "next-intl";
import { Ico } from "@/components/ui/Ico";

/** Wie viele Kinder angemeldet werden: kleiner Zähler mit Minus und Plus. */
export function KinderZahl({ n, max, onWahl }: { n: number; max: number; onWahl: (n: number) => void }) {
  const t = useTranslations("anmeldung");
  return (
    <div className="kz" role="group" aria-label={t("anzahlKinder")}>
      <span className="kz-l">{t("anzahlKinder")}</span>
      <button className="kz-b" type="button" onClick={() => onWahl(n - 1)} disabled={n <= 1} aria-label={t("einKindWeniger")} data-snd="soft">
        <Ico n="minus" s={12} />
      </button>
      <output className="kz-n serif" aria-live="polite">
        {n}
      </output>
      <button className="kz-b" type="button" onClick={() => onWahl(n + 1)} disabled={n >= max} aria-label={t("einKindMehr")} data-snd="soft">
        <Ico n="plus" s={12} />
      </button>
    </div>
  );
}
