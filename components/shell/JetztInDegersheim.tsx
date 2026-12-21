"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { lichtJetzt, type Wetter } from "@/lib/client/licht";

const uhr = () => new Date().toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Zurich" });

/** Uhrzeit, Lichtstimmung und Wetter am Ort des Ateliers. */
export function JetztInDegersheim({ adresse }: { adresse: string }) {
  const t = useTranslations("huelle");
  const [jetzt, setJetzt] = useState("");
  const [wetter, setWetter] = useState<Wetter | null>(null);

  useEffect(() => {
    const tick = () => setJetzt(uhr());
    const start = setTimeout(tick);
    const id = setInterval(tick, 20_000);
    const holen = () =>
      fetch("/api/wetter")
        .then((r) => (r.ok ? r.json() : null))
        .then((w: Wetter | null) => w && setWetter(w))
        .catch(() => {});
    void holen();
    const wid = setInterval(holen, 30 * 60_000);
    return () => {
      clearTimeout(start);
      clearInterval(id);
      clearInterval(wid);
    };
  }, []);

  const licht = jetzt ? lichtJetzt(wetter) : null;
  return (
    <div className="now">
      <span className="label">{t("jetztInDegersheim")}</span>
      <span className="serif now-t">{jetzt || "\u00a0"}</span>
      <span className="now-s now-o">
        <i />
        {t("offen")}
      </span>
      <span className="now-s gap-[6px]">
        <Ico n="ort" s={12} /> {adresse}
      </span>
      {licht && (
        <span className="now-s now-l">
          <b />
          {t(`licht.${licht.stimmung}`)}
          {licht.grad !== null && ` · Degersheim ${licht.grad}°`}
          {licht.wetter && `, ${t(`wetter.${licht.wetter}`)}`}
        </span>
      )}
    </div>
  );
}
