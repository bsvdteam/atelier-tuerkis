import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RechtAbschnitt, RechtSeite } from "@/components/recht/RechtSeite";
import { rich } from "@/components/ui/rich";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildTelUrl } from "@/lib/whatsapp";

const ABSCHNITTE = [["d-wer", "wer"], ["d-was", "was"], ["d-wozu", "wozu"], ["d-whatsapp", "whatsapp"], ["d-mail", "mail"], ["d-web", "web"], ["d-cookies", "cookies"], ["d-fonts", "fonts"], ["d-wetter", "wetter"], ["d-links", "links"], ["d-fotos", "fotos"], ["d-ausland", "ausland"], ["d-dauer", "dauer"], ["d-schutz", "schutz"], ["d-rechte", "rechte"], ["d-neu", "neu"]] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("datenschutz.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/datenschutz" });
}

export default async function DatenschutzPage() {
  const [t, k] = await Promise.all([getTranslations("datenschutz"), kontakt()]);
  return (
    <RechtSeite
      seite="datenschutz"
      titel={t.rich("titel", rich)}
      lead={t("lead")}
      lesezeit={t("lesezeit")}
      wa={k.wa}
      inhalt={ABSCHNITTE.map(([id, n]) => ({ id, name: t.has(`${n}.inhalt`) ? t(`${n}.inhalt`) : t(`${n}.titel`) }))}
      kacheln={(["schild", "augeAdmin", "whatsapp", "herz"] as const).map((ico) => ({ ico, titel: t(`kacheln.${ico}.titel`), text: t(`kacheln.${ico}.text`) }))}
    >
        <RechtAbschnitt id="d-wer" nr="01" titel={t("wer.titel")} kurz={t("wer.kurz")}>
          <p>{t("wer.t1")}</p>
          <p className="lg-addr">{t.rich("wer.t2", rich)}</p>
          <p>{t("wer.t3")}</p>
          {k.personen.map((p) => (
            <p className="lg-addr" key={p.key}>
              {p.name}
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
            </p>
          ))}
          <p>{t("wer.t4")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-was" nr="02" titel={t("was.titel")} kurz={t("was.kurz")}>
          <ul>
            <li>{t.rich("was.t1", rich)}</li>
            <li>{t.rich("was.t2", rich)}</li>
            <li>{t.rich("was.t3", rich)}</li>
            <li>{t.rich("was.t4", rich)}</li>
            <li>{t.rich("was.t5", rich)}</li>
          </ul>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-wozu" nr="03" titel={t("wozu.titel")} kurz={t("wozu.kurz")}>
          <p>{t("wozu.t1")}</p>
          <p>{t("wozu.t2")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-whatsapp" nr="04" titel={t("whatsapp.titel")} kurz={t("whatsapp.kurz")}>
          <p>{t("whatsapp.t1")}</p>
          <p>{t("whatsapp.t2")}</p>
          <p>{t("whatsapp.t3")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-mail" nr="05" titel={t("mail.titel")} kurz={t("mail.kurz")}>
          <p>{t("mail.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-web" nr="06" titel={t("web.titel")} kurz={t("web.kurz")}>
          <p>{t("web.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-cookies" nr="07" titel={t("cookies.titel")} kurz={t("cookies.kurz")}>
          <ul>
            <li>{t.rich("cookies.t1", rich)}</li>
            <li>{t.rich("cookies.t2", rich)}</li>
            <li>{t.rich("cookies.t3", rich)}</li>
          </ul>
          <p>{t("cookies.t4")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-fonts" nr="08" titel={t("fonts.titel")} kurz={t("fonts.kurz")}>
          <p>{t("fonts.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-wetter" nr="09" titel={t("wetter.titel")} kurz={t("wetter.kurz")}>
          <p>{t("wetter.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-links" nr="10" titel={t("links.titel")} kurz={t("links.kurz")}>
          <p>{t("links.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-fotos" nr="11" titel={t("fotos.titel")} kurz={t("fotos.kurz")}>
          <p>{t("fotos.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-ausland" nr="12" titel={t("ausland.titel")} kurz={t("ausland.kurz")}>
          <p>{t("ausland.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-dauer" nr="13" titel={t("dauer.titel")} kurz={t("dauer.kurz")}>
          <p>{t("dauer.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-schutz" nr="14" titel={t("schutz.titel")} kurz={t("schutz.kurz")}>
          <p>{t("schutz.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-rechte" nr="15" titel={t("rechte.titel")} kurz={t("rechte.kurz")}>
          <ul>
            <li>{t("rechte.t1")}</li>
            <li>{t("rechte.t2")}</li>
            <li>{t("rechte.t3")}</li>
            <li>{t("rechte.t4")}</li>
            <li>{t("rechte.t5")}</li>
          </ul>
          <p>{t("rechte.t6")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="d-neu" nr="16" titel={t("neu.titel")} kurz={t("neu.kurz")}>
          <p>{t("neu.t1")}</p>
        </RechtAbschnitt>
    </RechtSeite>
  );
}
