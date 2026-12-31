import { getTranslations } from "next-intl/server";
import { Marke } from "@/components/shell/Marke";
import { Ico } from "@/components/ui/Ico";
import { KopierKnopf } from "@/components/ui/KopierKnopf";
import { rich } from "@/components/ui/rich";
import type { KontaktPerson } from "@/lib/kontakt";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/whatsapp";

/** Die Postkarte im Impressum mit Adresse und je Atelierleiterin Nummer und E-Mail zum Kopieren. */
export async function Visitenkarte({ adresse, personen, mails, wa }: { adresse: string; personen: KontaktPerson[]; mails: string[]; wa: string }) {
  const [t, th] = await Promise.all([getTranslations("recht"), getTranslations("huelle")]);
  const kopie = { text: t("kopieren"), fertig: t("kopiert") };
  return (
    <section className="vk-sec">
      <div className="wrap vk-wrap">
        <div className="vk rv">
          <span className="vk-tape" aria-hidden="true" />
          <div className="vk-l">
            <span className="label">{t("kunstUndKreativAtelier")}</span>
            <span className="serif vk-name">{t.rich("atelierTuerkis", rich)}</span>
            <span className="vk-who">{t("marianneHolensteinUndElena")}</span>
            <div className="vk-rows">
              <div className="vk-row">
                <Ico n="ort" s={15} />
                <span>
                  {adresse.split(", ").map((zeile, i) => (
                    <span className="block" key={i}>
                      {zeile}
                    </span>
                  ))}
                </span>
                <KopierKnopf wert={`Atelier Türkis, ${adresse}`} label={t("adresseKopieren")} {...kopie} />
              </div>
              {personen.map((p) => (
                <div className="vk-p" key={p.key}>
                  <span className="vk-pn">{p.name}</span>
                  {p.tel && (
                    <div className="vk-row">
                      <Ico n="telefon" s={15} />
                      <a href={buildTelUrl(p.tel)}>{p.tel}</a>
                      <KopierKnopf wert={p.tel} label={t("telefonKopieren")} {...kopie} />
                    </div>
                  )}
                  {p.mail && (
                    <div className="vk-row">
                      <Ico n="mail" s={15} />
                      <a href={`mailto:${p.mail}`}>{p.mail}</a>
                      <KopierKnopf wert={p.mail} label={t("eMailKopieren")} {...kopie} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="vk-r">
            <span className="vk-stamp">
              <span className="vk-stamp-in">
                <Marke s={30} farbe="hell" />
                <b>9113</b>
                <small>{t("degersheim")}</small>
              </span>
            </span>
            <svg className="vk-post" viewBox="0 0 160 160" aria-hidden="true">
              <defs>
                <path id="vkp" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0" />
              </defs>
              <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="80" cy="80" r="46" fill="none" stroke="currentColor" strokeWidth="1" />
              <text>
                <textPath href="#vkp">{t("degersheimAtelierTuerkis9113")} </textPath>
              </text>
              <text className="vk-pd" x="80" y="76" textAnchor="middle">
                {t("dez2026")}
              </text>
              <text className="vk-pd2" x="80" y="94" textAnchor="middle">
                {t("stand2")}
              </text>
              <path d="M-10 60c30-8 50 8 80 0s50-8 80 0 50 8 80 0M-10 100c30-8 50 8 80 0s50-8 80 0 50 8 80 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
        <div className="vk-side rv">
          <span className="serif">{t("soErreichstDuUns")}</span>
          <p>{t("perWhatsappAntwortenWir")}</p>
          <div className="actions">
            <a className="btn btn-tq" href={buildWhatsAppUrl(wa, th("waHallo"))} target="_blank" rel="noopener">
              <Ico n="whatsapp" s={15} />
              <span>{t("whatsapp")}</span>
            </a>
            {mails.length > 0 && (
              <a className="btn btn-ghost" href={`mailto:${mails.join(",")}`}>
                <Ico n="mail" s={15} />
                <span>{t("eMail")}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
