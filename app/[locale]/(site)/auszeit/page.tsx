import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AtemKreis } from "@/components/auszeit/AtemKreis";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Texte } from "@/components/ui/Texte";
import { Link } from "@/i18n/navigation";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auszeit.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/auszeit", bild: "/bilder/raum.jpg" });
}

export default async function AuszeitPage() {
  const [t, k] = await Promise.all([getTranslations("auszeit"), kontakt()]);
  const waCalm = buildWhatsAppUrl(k.wa, t("waCalm"));
  return (
    <main className="s-auszeit" id="inhalt">
      <section className="az-hero">
        <div className="wrap az-grid">
          <div className="az-t">
            <span className="label sec-label">
              <b>{t("auszeit")}</b>
              <i />
              {t("imAtelier")}
            </span>
            <h1 className="serif az-h enter">{t.rich("zeitFuerDichOhne", rich)}</h1>
            <p className="enter">{t("mancheKommenNachEiner")}</p>
            <div className="actions enter">
              <a className="btn btn-tq" href={waCalm} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={15} />
                <span>{t("kurzSchreiben")}</span>
              </a>
              <a className="tl" href="#formate">
                <span>{t("wieEsFunktioniert")}</span>
                <Ico n="pfeil" s={14} />
                <Scrib />
              </a>
            </div>
          </div>
          <Texte ns={["auszeit"]}>
            <AtemKreis />
          </Texte>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>01</b>
              <i />
              {t("fuerDich")}
            </span>
            <h2 className="serif h2 rv">{t("fuerWenIstDas")}</h2>
          </div>
          <ul className="who">
            <li className="rv">
              <span className="wh-i" />
              <b className="serif">{t("nachEinerKrankheit")}</b>
              <span>{t("wennDuLangsamWieder")}</span>
            </li>
            <li className="rv">
              <span className="wh-i" />
              <b className="serif">{t("inEinerSchwerenZeit")}</b>
              <span>{t("wennDirGeradeVieles")}</span>
            </li>
            <li className="rv">
              <span className="wh-i" />
              <b className="serif">{t("wennDuRuheBrauchst")}</b>
              <span>{t("einfachEinPaarStunden")}</span>
            </li>
            <li className="rv">
              <span className="wh-i" />
              <b className="serif">{t("einfachSo")}</b>
              <span>{t("duBrauchstKeinenGrund")}</span>
            </li>
          </ul>
        </div>
      </section>
      <section className="sec pt-0">
        <div className="wrap az-two">
          <div className="az-tl">
            <span className="label sec-label">
              <b>02</b>
              <i />
              {t("vorOrt")}
            </span>
            <h2 className="serif h2 rv mt-[24px]">{t.rich("wasDuBeiUns", rich)}</h2>
            <p className="mute rv mt-[16px] max-w-[380px] text-[14px]">{t("esGibtKeinProgramm")}</p>
            <figure className="crop rv-img mt-[32px]">
              <Bild k="raum" sizes="(max-width: 1080px) 92vw, 640px" />
              <span className="cap">{t("einPlatzAmFenster")}</span>
            </figure>
          </div>
          <ul className="exp">
            <li className="rv">
              <span className="exp-i">
                <Ico n="sonneGross" s={18} />
              </span>
              <span>
                <b>{t("einRuhigerPlatz")}</b>
                <span>{t("amGrossenTischOder")}</span>
              </span>
            </li>
            <li className="rv">
              <span className="exp-i">
                <Ico n="tasse" s={18} />
              </span>
              <span>
                <b>{t("teeUndWasser")}</b>
                <span>{t("bedienDichEinfach")}</span>
              </span>
            </li>
            <li className="rv">
              <span className="exp-i">
                <Ico n="palette" s={18} />
              </span>
              <span>
                <b>{t("material")}</b>
                <span>{t("papierFarbenUndStempel")}</span>
              </span>
            </li>
            <li className="rv">
              <span className="exp-i">
                <Ico n="herz" s={18} />
              </span>
              <span>
                <b>{t("hilfeWennDuSie")}</b>
                <span>{t("wirZeigenDirGerne")}</span>
              </span>
            </li>
            <li className="rv">
              <span className="exp-i">
                <Ico n="blatt" s={18} />
              </span>
              <span>
                <b>{t("deinTempo")}</b>
                <span>{t("duKommstUndGehst")}</span>
              </span>
            </li>
          </ul>
        </div>
      </section>
      <section className="sec pt-0 scroll-mt-20" id="formate">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>03</b>
              <i />
              {t("formate")}
            </span>
            <h2 className="serif h2 rv">{t("dreiMoeglichkeiten")}</h2>
          </div>
          <div className="cards3">
            <article className="az-f rv">
              <span className="label">01</span>
              <h3 className="serif">{t("offenesAtelier")}</h3>
              <span className="az-when">
                <Ico n="uhr" s={14} />
                <span>{t("wochentagZeit")}</span>
              </span>
              <p>{t("kommVorbeiUndBleib")}</p>
              <span className="az-p">{t("preisAufAnfrage")}</span>
            </article>
            <article className="az-f rv">
              <span className="label">02</span>
              <h3 className="serif">{t("begleiteteStunde")}</h3>
              <span className="az-when">
                <Ico n="uhr" s={14} />
                <span>{t("nachAbsprache")}</span>
              </span>
              <p>{t("eineStundeMitEiner")}</p>
              <span className="az-p">{t("preisAufAnfrage")}</span>
            </article>
            <article className="az-f rv">
              <span className="label">03</span>
              <h3 className="serif">{t("halberTag")}</h3>
              <span className="az-when">
                <Ico n="uhr" s={14} />
                <span>{t("nachAbsprache")}</span>
              </span>
              <p>{t("einVormittagOderNachmittag")}</p>
              <span className="az-p">{t("preisAufAnfrage")}</span>
            </article>
          </div>
          <div className="az-note rv">
            <Ico n="info" s={18} />
            <p>{t.rich("wichtigWirSindKeine", rich)}</p>
          </div>
        </div>
      </section>
      <section className="sec-tight">
        <div className="wrap">
          <div className="az-end rv">
            <div>
              <h2 className="serif">{t.rich("schreibUnsEineKurze", rich)}</h2>
              <p>{t("wirMeldenUnsUnd")}</p>
            </div>
            <div className="actions">
              <a className="btn btn-tq" href={waCalm} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={15} />
                <span>{t("whatsapp")}</span>
              </a>
              <Link className="btn btn-ghost" href="/gutscheine">
                <Ico n="geschenk" s={15} />
                <span>{t("eineAuszeitVerschenken")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
