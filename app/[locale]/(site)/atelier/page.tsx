import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AtelierGeschichte } from "@/components/atelier/AtelierGeschichte";
import { Atelierleiterinnen } from "@/components/atelier/Atelierleiterinnen";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { KontaktLeute } from "@/components/ui/KontaktLeute";
import { Karte } from "@/components/ui/Karte";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Texte } from "@/components/ui/Texte";
import { Link } from "@/i18n/navigation";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const HALTUNG = [
  ["leicht", "keineVorkenntnisse"],
  ["lebendig", "papierLeimUndWasser"],
  ["praezise", "gutesMaterialKlareAnleitung"],
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("atelier.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/atelier", bild: "/bilder/atelier-tisch.jpg" });
}

export default async function AtelierPage() {
  const [t, th, k] = await Promise.all([getTranslations("atelier"), getTranslations("huelle"), kontakt()]);
  const waHallo = buildWhatsAppUrl(k.wa, th("waHallo"));
  return (
    <main className="s-atelier" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("atelier")}</b>
                <i />
                {t("ueberUns")}
              </span>
              <h1 className="serif h1 enter">{t.rich("dasSindWir", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("atelierTuerkisIstEin")}</p>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap-wide">
        <figure className="crop rv-img h-[clamp(340px,40vw,580px)]">
          <Bild k="at_kueche" sofort sizes="(max-width: 720px) 160vw, (max-width: 1480px) 96vw, 1400px" />
          <span className="cap">{t("unserAtelier")}</span>
        </figure>
      </div>
      <Texte ns={["atelier"]}>
        <section className="sec">
          <div className="wrap story">
            <span className="rv">
              <span className="label sec-label">
                <b>01</b>
                <i />
                {t("geschichte")}
              </span>
            </span>
            <div className="story-r">
              <p className="serif lead rv">{t("beiUnsKommenKinder")}</p>
              <p className="mute rv">{t("geschichteKurz")}</p>
              <div className="rv flex">
                <AtelierGeschichte wa={waHallo} />
              </div>
            </div>
          </div>
        </section>
        <section className="sec pt-0">
          <div className="wrap">
            <div className="sec-top">
              <span className="label sec-label">
                <b>02</b>
                <i />
                {t("menschen")}
              </span>
              <h2 className="serif h2 rv">{t("dieAtelierleiterinnen")}</h2>
              <p className="mute rv">{t("wirLeitenDieKurse")}</p>
            </div>
            <Atelierleiterinnen
              wa={waHallo}
              kontakte={Object.fromEntries(k.personen.map((p) => [p.key, { tel: p.tel, mail: p.mail, wa: p.tel ? buildWhatsAppUrl(p.tel, th("waHallo")) : waHallo }]))}
            />
          </div>
        </section>
      </Texte>
      <section className="sec pt-0">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>03</b>
              <i />
              {t("haltung")}
            </span>
            <h2 className="serif h2 rv">{t("wasUnsWichtigIst")}</h2>
          </div>
          <div className="vals">
            {HALTUNG.map(([wort, text], i) => (
              <div className="val rv" key={wort}>
                <span className="label">{`0${i + 1}`}</span>
                <span className="val-w">
                  <span className="serif">{t(wort)}</span>
                  <svg viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M30 52C26 22 92 8 150 14s70 30 52 50-90 22-140 12S8 46 40 26" pathLength="1" />
                  </svg>
                </span>
                <p>{t(text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec pt-0">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>04</b>
              <i />
              {t("atelier")}
            </span>
            <h2 className="serif h2 rv">{t("derRaum")}</h2>
            <div className="rv">
              <Link className="tl" href="/raeume">
                <span>{t("raumMieten")}</span>
                <Ico n="pfeil" s={14} />
                <Scrib />
              </Link>
            </div>
          </div>
          <div className="room">
            <div className="rm rv">
              <figure className="crop">
                <Bild k="at_tisch" sizes="(max-width: 720px) 92vw, 480px" />
              </figure>
            </div>
            <div className="rm rv">
              <figure className="crop">
                <Bild k="at_regal" sizes="(max-width: 720px) 92vw, 480px" />
              </figure>
            </div>
            <div className="rm rv">
              <figure className="crop">
                <Bild k="at_karten" sizes="(max-width: 720px) 92vw, 480px" />
              </figure>
            </div>
          </div>
        </div>
      </section>
      <section className="sec pt-0 scroll-mt-10" id="besuch">
        <div className="wrap visit">
          <div className="visit-l">
            <span className="rv">
              <span className="label sec-label">
                <b>05</b>
                <i />
                {t("besuch")}
              </span>
            </span>
            <h2 className="serif h2 rv">{t("kommVorbei")}</h2>
            <p className="serif addr rv">
                {["Atelier Türkis", ...k.addr.split(", ")].map((zeile) => (
                  <span className="block" key={zeile}>
                    {zeile}
                  </span>
                ))}
              </p>
            <div className="addr-c addr-leute rv">
              <KontaktLeute personen={k.personen} />
            </div>
            <p className="mute rv text-[13px]">{t("kurseNachProgrammBesuche")}</p>
            <div className="actions rv">
              <a className="btn btn-tq" href={waHallo} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={15} />
                <span>{t("whatsapp")}</span>
              </a>
              {k.mails.length > 0 && (
                <a className="btn btn-ghost" href={`mailto:${k.mails.join(",")}`}>
                  <Ico n="mail" s={15} />
                  <span>{t("eMail")}</span>
                </a>
              )}
            </div>
          </div>
          <Karte />
        </div>
      </section>
    </main>
  );
}
