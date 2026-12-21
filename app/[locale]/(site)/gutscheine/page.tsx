import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GutscheinBauer } from "@/components/gutscheine/GutscheinBauer";
import { Akkordeon } from "@/components/ui/Akkordeon";
import { rich } from "@/components/ui/rich";
import { Texte } from "@/components/ui/Texte";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("gutscheine.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/gutscheine" });
}

export default async function GutscheinePage() {
  const [t, k] = await Promise.all([getTranslations("gutscheine"), kontakt()]);
  return (
    <main className="s-gutscheine" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("gutscheine")}</b>
                <i />
                {t("zumVerschenken")}
              </span>
              <h1 className="serif h1 enter">{t.rich("gutscheineZumVerschenken", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("fuerEinenKursEine")}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="gsec">
        <div className="wrap">
          <Texte ns={["gutscheine"]}>
            <GutscheinBauer wa={k.wa} />
          </Texte>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>{t("fragen")}</b>
              <i />
              {t("gutscheine")}
            </span>
            <h2 className="serif h2 rv">{t("gutZuWissen")}</h2>
          </div>
          <Akkordeon
            className="rv"
            eintraege={[
              { q: t("wieLangeIstEin"), a: t("gueltigkeitZumBeispielZwei") },
              { q: t("wieLoeseIchIhn"), a: t("beiDerAnmeldungPer") },
              { q: t("kannIchEinenBetrag"), a: t("jaEinRestbetragBleibt") },
              { q: t("kannIchAuchWerke"), a: t("jaWertgutscheineGeltenFuer") },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
