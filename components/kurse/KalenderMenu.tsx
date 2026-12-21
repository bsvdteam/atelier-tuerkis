"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useAufklappen } from "@/components/ui/Auswahl";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { googleKalenderUrl, icsInhalt, outlookKalenderUrl, type Termin } from "@/lib/kalender";

/** "In Kalender eintragen": Google, Outlook oder Datei für alle anderen. */
export function KalenderMenu({ termin }: { termin: Termin }) {
  const t = useTranslations("kurs");
  const { auf, setAuf, ref } = useAufklappen();
  const datei = () => {
    const url = URL.createObjectURL(new Blob([icsInhalt(termin)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "atelier-tuerkis.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setAuf(false);
  };
  return (
    <div className={clsx("dd dd-block", auf && "is-open")} ref={ref}>
      <button type="button" className="btn btn-ghost btn-block" onClick={() => setAuf(!auf)} aria-expanded={auf} data-snd="pop">
        <Ico n="kalenderPlus" s={15} />
        <span>{t("inKalenderEintragen")}</span>
        <Ico n="chevronUnten" s={13} />
      </button>
      <div className="dd-menu left">
        <a className="dd-i" href={googleKalenderUrl(termin)} target="_blank" rel="noopener" onClick={() => setAuf(false)}>
          <Ico n="kalender" s={15} />
          <span>{t.rich("googleKalenderOeffnetDirekt", rich)}</span>
        </a>
        <a className="dd-i" href={outlookKalenderUrl(termin)} target="_blank" rel="noopener" onClick={() => setAuf(false)}>
          <Ico n="mail" s={15} />
          <span>{t.rich("outlookOutlookComUnd", rich)}</span>
        </a>
        <button type="button" className="dd-i" onClick={datei}>
          <Ico n="tropfen" s={15} />
          <span>{t.rich("appleKalenderUndAndere", rich)}</span>
        </button>
      </div>
    </div>
  );
}
