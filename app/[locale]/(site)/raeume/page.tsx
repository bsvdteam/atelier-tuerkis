import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Grundriss } from "@/components/raeume/Grundriss";
import { RaumAnfrage } from "@/components/raeume/RaumAnfrage";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Texte } from "@/components/ui/Texte";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { naechsteTage } from "@/lib/zeit";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("raeume.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/raeume", bild: "/bilder/atelier-tisch.jpg" });
}

export default async function RaeumePage() {
  const [t, k] = await Promise.all([getTranslations("raeume"), kontakt()]);
  return (
    <main className="s-raeume" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("raeume")}</b>
                <i />
                {t("atelierMieten")}
              </span>
              <h1 className="serif h1 enter">{t.rich("dasAtelierMieten", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("einHellerRaumMit")}</p>
              <div className="actions mt-[22px]">
                <a className="btn btn-tq" href="#anfrage">
                  <span>{t("verfuegbarkeitAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                </a>
                <a className="tl" href="#preise">
                  <span>{t("preise")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap-wide">
        <figure className="crop rv-img h-[clamp(340px,40vw,580px)]">
          <Bild k="at_tisch" sofort sizes="100vw" />
          <span className="cap">{t("grosseTischeUndDie")}</span>
        </figure>
      </div>
      <section className="sec-s">
        <div className="wrap">
          <div className="facts-r rv">
            <div>
              <span className="serif">{t("ca90M")}</span>
              <span>{t("flaeche910M")}</span>
            </div>
            <div>
              <span className="serif">{t("bis16")}</span>
              <span>{t("personenAnDenTischen")}</span>
            </div>
            <div>
              <span className="serif">2</span>
              <span>{t("kunsttische")}</span>
            </div>
            <div>
              <span className="serif">{t("viel")}</span>
              <span>{t("tageslicht")}</span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>01</b>
              <i />
              {t("grundriss")}
            </span>
            <h2 className="serif h2 rv">{t("derRaumImUeberblick")}</h2>
            <p className="mute rv">{t("tippeAufEinenPunkt")}</p>
          </div>
          <Texte ns={["raeume"]}>
            <Grundriss />
          </Texte>
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>02</b>
              <i />
              {t("ideen")}
            </span>
            <h2 className="serif h2 rv">{t("wofuerDerRaumPasst")}</h2>
          </div>
          <div className="cards4">
            <div className="use rv">
              <span className="bs-i">
                <Ico n="pinsel" s={20} />
              </span>
              <b className="serif">{t("workshopLeiten")}</b>
              <span>{t("fuerKursleitendeDieEinen")}</span>
            </div>
            <div className="use rv">
              <span className="bs-i">
                <Ico n="herz" s={20} />
              </span>
              <b className="serif">{t("fuerDichAllein")}</b>
              <span>{t("inRuheKreativSein")}</span>
            </div>
            <div className="use rv">
              <span className="bs-i">
                <Ico n="geschenk" s={20} />
              </span>
              <b className="serif">{t("geburtstag")}</b>
              <span>{t("mitMaterialUndAnleitung")}</span>
            </div>
            <div className="use rv">
              <span className="bs-i">
                <Ico n="personen" s={20} />
              </span>
              <b className="serif">{t("sitzung")}</b>
              <span>{t("anGrossenTischenStatt")}</span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec-s pt-0 scroll-mt-20" id="preise">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>03</b>
              <i />
              {t("kosten")}
            </span>
            <h2 className="serif h2 rv">{t("preise")}</h2>
            <p className="mute rv">{t("inklusiveTischeStuehleWasser")}</p>
          </div>
          <div className="cards3">
            <div className="pr rv">
              <span className="label">{t("proStunde")}</span>
              <span className="serif">{t("chf15")}</span>
              <span className="mute">{t("bis3Stunden")}</span>
            </div>
            <div className="pr rv">
              <span className="label">{t("halberTag")}</span>
              <span className="serif">{t("chf50")}</span>
              <span className="mute">{t("n4Stunden")}</span>
            </div>
            <div className="pr rv">
              <span className="label">{t("ganzerTag")}</span>
              <span className="serif">{t("chf80")}</span>
              <span className="mute">{t("n8Stunden")}</span>
            </div>
          </div>
          <p className="pr-note rv">
            <Ico n="info" s={14} />
            <span>{t("dazwischenRechnenWirAnteilig")}</span>
          </p>
        </div>
      </section>
      <section className="sec-s pt-0 scroll-mt-20" id="anfrage">
        <div className="wrap">
          <Texte ns={["raeume"]}>
            <RaumAnfrage tage={naechsteTage(14)} wa={k.wa} />
          </Texte>
        </div>
      </section>
    </main>
  );
}
