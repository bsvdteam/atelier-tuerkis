import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { RechtAbschnitt, RechtSeite } from "@/components/recht/RechtSeite";
import { Visitenkarte } from "@/components/recht/Visitenkarte";
import { rich } from "@/components/ui/rich";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildTelUrl } from "@/lib/whatsapp";

const ABSCHNITTE = [["i-anbieter", "anbieter"], ["i-inhalt", "inhalt"], ["i-links", "links"], ["i-urheber", "urheber"]] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("impressum.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/impressum" });
}

export default async function ImpressumPage() {
  const [t, k] = await Promise.all([getTranslations("impressum"), kontakt()]);
  const angaben: [string, ReactNode][] = [
    [t("anbieter.name"), t("anbieter.nameWert")],
    [t("anbieter.verantwortlich"), t("anbieter.verantwortlichWert")],
    [t("anbieter.adresse"), `${k.addr}, Schweiz`],
    ...k.personen.map((p): [string, ReactNode] => [
      p.name,
      <span key={p.key}>
        {p.tel && (
          <a className="block" href={buildTelUrl(p.tel)}>
            {p.tel}
          </a>
        )}
        {p.mail && (
          <a className="block" href={`mailto:${p.mail}`}>
            {p.mail}
          </a>
        )}
      </span>,
    ]),
    [t("anbieter.rechtsform"), t("anbieter.rechtsformWert")],
    [t("anbieter.uid"), t("anbieter.uidWert")],
  ];
  return (
    <RechtSeite
      seite="impressum"
      titel={t.rich("titel", rich)}
      lead={t("lead")}
      lesezeit={t("lesezeit")}
      wa={k.wa}
      inhalt={ABSCHNITTE.map(([id, n]) => ({ id, name: t.has(`${n}.inhalt`) ? t(`${n}.inhalt`) : t(`${n}.titel`) }))}
      kopf={<Visitenkarte adresse={k.addr} personen={k.personen} mails={k.mails} wa={k.wa} />}
    >
        <RechtAbschnitt id="i-anbieter" nr="01" titel={t("anbieter.titel")} kurz={t("anbieter.kurz")}>
          <dl className="lg-dl">
            {angaben.map(([name, wert]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{wert}</dd>
              </div>
            ))}
          </dl>
        </RechtAbschnitt>
        <RechtAbschnitt id="i-inhalt" nr="02" titel={t("inhalt.titel")} kurz={t("inhalt.kurz")}>
          <p>{t("inhalt.t1")}</p>
          <p>{t("inhalt.t2")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="i-links" nr="03" titel={t("links.titel")} kurz={t("links.kurz")}>
          <p>{t("links.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="i-urheber" nr="04" titel={t("urheber.titel")} kurz={t("urheber.kurz")}>
          <p>{t("urheber.t1")}</p>
          <p>{t("urheber.t2")}</p>
        </RechtAbschnitt>
    </RechtSeite>
  );
}
