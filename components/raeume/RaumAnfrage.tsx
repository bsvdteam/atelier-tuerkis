"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Stepper } from "@/components/ui/Stepper";
import { raumPreis, raumTarif } from "@/lib/raum";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Tag } from "@/lib/zeit";

const BEGINN = ["08:00", "09:00", "10:00", "13:00", "14:00", "18:00"];
/** Stunden, wenn man direkt einen Tarif antippt */
const TARIF_STUNDEN = [2, 4, 8] as const;

/** Raum anfragen: Datum, Zeit und Gruppe wählen, Preis sehen, per WhatsApp senden. */
export function RaumAnfrage({ tage, wa }: { tage: Tag[]; wa: string }) {
  const t = useTranslations("raeume");
  const [tag, setTag] = useState(tage[0]);
  const [beginn, setBeginn] = useState("09:00");
  const [h, setH] = useState(4);
  const [n, setN] = useState(8);

  const tarif = raumTarif(h);
  const preis = `CHF ${raumPreis(h)}`;
  const dazu = tarif === 0 ? 0 : h - TARIF_STUNDEN[tarif];
  const hinweis =
    tarif === 0
      ? t("hinweis.stunden", { h })
      : dazu > 0
        ? t("hinweis.plus", { tarif: t(`tarif.${tarif}.name`), stunden: t("stunden", { n: dazu }) })
        : t(tarif === 1 ? "hinweis.halb" : "hinweis.ganz");
  const ende = `${String(Math.min(parseInt(beginn, 10) + h, 24)).padStart(2, "0")}:00`;
  const angaben = `${tag.wt} ${tag.tag}. ${tag.monat}, ${t("vonBis", { von: beginn, bis: ende })} (${t("stunden", { n: h })}), ${t("nPersonen", { n })}`;

  return (
    <div className="rq rv">
      <div className="rq-l">
        <span className="label">{t("verfuegbarkeit")}</span>
        <h2 className="serif">{t.rich("wannBrauchstDuDen", rich)}</h2>
        <p>{t("waehleDatumZeitUnd")}</p>
      </div>
      <div className="rq-r">
        <span className="rq-lab">{t("datum")}</span>
        <div className="days">
          {tage.map((d) => (
            <button className={clsx("day", d.iso === tag.iso && "is-on")} type="button" onClick={() => setTag(d)} aria-pressed={d.iso === tag.iso} key={d.iso}>
              <span>{d.wt}</span>
              <b className="serif">{d.tag}</b>
              <span>{d.monat}</span>
            </button>
          ))}
        </div>
        <span className="rq-lab">{t("beginn")}</span>
        <div className="starts">
          {BEGINN.map((b) => (
            <button className={clsx("st-c", b === beginn && "is-on")} type="button" onClick={() => setBeginn(b)} aria-pressed={b === beginn} key={b}>
              {b}
            </button>
          ))}
        </div>
        <span className="rq-lab">{t("dauer")}</span>
        <div className="dur">
          <Stepper wert={h} min={1} max={10} weniger={t("eineStundeWeniger")} mehr={t("eineStundeMehr")} onWert={setH}>
            {t.rich("std", { ...rich, h })}
          </Stepper>
          <div className="tiers" style={{ "--i": tarif }}>
            <span className="tier-ind" />
            {TARIF_STUNDEN.map((std, i) => (
              <button className={clsx(i === tarif && "is-on")} type="button" onClick={() => setH(std)} aria-pressed={i === tarif} key={std}>
                <b>{t(`tarif.${i}.name`)}</b>
                <small>{t(`tarif.${i}.text`)}</small>
              </button>
            ))}
          </div>
        </div>
        <p className="dur-note">
          <Ico n="info" s={14} />
          <span>{hinweis}</span>
        </p>
        <span className="rq-lab">{t("personen")}</span>
        <Stepper wert={n} min={1} max={16} weniger={t("weniger")} mehr={t("mehr")} onWert={setN} />
        <div className="rq-sum">
          <div className="rq-price" aria-live="polite">
            <span className="serif">{preis}</span>
            <span>{angaben}</span>
          </div>
          <a className="btn btn-tq" href={buildWhatsAppUrl(wa, t("waRaum", { angaben, preis }))} target="_blank" rel="noopener">
            <Ico n="whatsapp" s={15} />
            <span>{t("perWhatsappAnfragen")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
