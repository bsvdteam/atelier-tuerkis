"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { Blatt, BlattText } from "@/components/atelier/Blatt";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { PersonKontaktLinks } from "@/components/ui/KontaktLeute";
import { rich } from "@/components/ui/rich";
import type { PersonKey } from "@/lib/data/types";
import { PERSONEN } from "@/lib/techniken";

const KOENNEN = {
  marianne: [
    ["buchbinden", "bg-saison"],
    ["kartonage", "bg-kartonage"],
    ["cyanotypie", "bg-tinte"],
    ["papier", "bg-minze"],
    ["pappmache", "bg-terrakotta"],
  ],
  elena: [
    ["stempeln", "bg-stempeln"],
    ["papier", "bg-minze"],
  ],
} as const;

type Person = (typeof PERSONEN)[number];
/** Nummer, E-Mail und WhatsApp-Link (eigene Nummer, sonst die des Ateliers) je Atelierleiterin. */
type Erreichbar = { tel: string; mail: string; wa: string };

/** Die beiden Atelierleiterinnen als Porträtkarten, die ganze Geschichte öffnet sich als Dialog. */
export function Atelierleiterinnen({ wa, kontakte }: { wa: string; kontakte: Partial<Record<PersonKey, Erreichbar>> }) {
  const t = useTranslations("atelier");
  const [offen, setOffen] = useState<Person | null>(null);
  return (
    <>
      <div className="duo">
        {PERSONEN.map((p, i) => (
          <Fragment key={p.key}>
            {i > 0 && (
              <div className="duo-and" aria-hidden="true">
                <span className="serif">&amp;</span>
              </div>
            )}
            <article className={clsx("dc rv", i === 0 ? "dc-a" : "dc-b")}>
              <button className="dc-photo" type="button" onClick={() => setOffen(p)} aria-label={t(`person.${p.key}.mehr`)}>
                <span className="dc-wash" />
                <span className="dc-print">
                  <span className="dc-tape" />
                  <figure>
                    <Bild bild={{ src: p.photo }} alt={p.name} sizes="(max-width: 720px) 80vw, 420px" />
                  </figure>
                </span>
                <span className="dc-more">
                  <Ico n="plus" s={13} />
                  <span>{t("ganzeGeschichte")}</span>
                </span>
              </button>
              <div className="dc-in">
                <Rolle p={p} />
                <h3 className="serif dc-name">{t.rich(`person.${p.key}.name`, rich)}</h3>
                <p className="dc-lead serif">{t(`person.${p.key}.lead`)}</p>
                <dl className="dc-facts">
                  {["1", "2", "3"].map((n) => (
                    <div key={n}>
                      <dt>{t(`person.${p.key}.fakten.${n}.titel`)}</dt>
                      <dd className="serif">{t(`person.${p.key}.fakten.${n}.text`)}</dd>
                    </div>
                  ))}
                </dl>
                <Koennen p={p} />
                <PersonKontaktLinks tel={kontakte[p.key]?.tel ?? ""} mail={kontakte[p.key]?.mail ?? ""} klasse="pk dc-k" />
                <button className="tl dc-open" type="button" onClick={() => setOffen(p)}>
                  <span>{t("ganzeGeschichteLesen")}</span>
                  <Ico n="pfeil" s={14} />
                </button>
              </div>
            </article>
          </Fragment>
        ))}
      </div>
      {offen && <Geschichte p={offen} wa={kontakte[offen.key]?.wa ?? wa} onZu={() => setOffen(null)} />}
    </>
  );
}

function Rolle({ p }: { p: Person }) {
  const t = useTranslations("atelier");
  return (
    <span className="dc-role">
      <b>{`0${p.id}`}</b>
      <i />
      {t("atelierleiterin")}
    </span>
  );
}

function Koennen({ p }: { p: Person }) {
  const t = useTranslations("atelier");
  return (
    <div className="dc-sws">
      {KOENNEN[p.key].map(([k, farbe]) => (
        <span className="sw2" key={k}>
          <i className={farbe} />
          {t(`koennen.${k}`)}
        </span>
      ))}
    </div>
  );
}

function Geschichte({ p, wa, onZu }: { p: Person; wa: string; onZu: () => void }) {
  const t = useTranslations("atelier");
  return (
    <Blatt titel={p.name} wa={wa} onZu={onZu} bild={<Bild bild={{ src: p.photo }} alt={p.name} sofort sizes="(max-width: 900px) 100vw, 480px" />}>
      <Rolle p={p} />
      <h3 className="serif dc-name">{t.rich(`person.${p.key}.name`, rich)}</h3>
      <BlattText absaetze={t.raw(`person.${p.key}.geschichte`) as string[]} zitat={t(`person.${p.key}.zitat`)} />
      <Koennen p={p} />
    </Blatt>
  );
}
