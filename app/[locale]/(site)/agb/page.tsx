import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RechtAbschnitt, RechtSeite } from "@/components/recht/RechtSeite";
import { rich } from "@/components/ui/rich";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";

const ABSCHNITTE = [["a-geltung", "geltung"], ["a-anmeldung", "anmeldung"], ["a-preise", "preise"], ["a-abmeldung", "abmeldung"], ["a-absage", "absage"], ["a-kinder", "kinder"], ["a-haftung", "haftung"], ["a-shop", "shop"], ["a-gutscheine", "gutscheine"], ["a-raum", "raum"], ["a-recht", "recht"]] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("agb.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/agb" });
}

export default async function AGBPage() {
  const [t, k] = await Promise.all([getTranslations("agb"), kontakt()]);
  return (
    <RechtSeite
      seite="agb"
      titel={t.rich("titel", rich)}
      lead={t("lead")}
      lesezeit={t("lesezeit")}
      wa={k.wa}
      inhalt={ABSCHNITTE.map(([id, n]) => ({ id, name: t.has(`${n}.inhalt`) ? t(`${n}.inhalt`) : t(`${n}.titel`) }))}
      kacheln={(["kalender", "wiederholen", "etikett", "rahmen"] as const).map((ico) => ({ ico, titel: t(`kacheln.${ico}.titel`), text: t(`kacheln.${ico}.text`) }))}
    >
        <RechtAbschnitt id="a-geltung" nr="01" titel={t("geltung.titel")} kurz={t("geltung.kurz")}>
          <p>{t("geltung.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-anmeldung" nr="02" titel={t("anmeldung.titel")} kurz={t("anmeldung.kurz")}>
          <p>{t("anmeldung.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-preise" nr="03" titel={t("preise.titel")} kurz={t("preise.kurz")}>
          <p>{t("preise.t1")}</p>
          <p>{t("preise.t2")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-abmeldung" nr="04" titel={t("abmeldung.titel")} kurz={t("abmeldung.kurz")}>
          <ul>
            <li>{t("abmeldung.t1")}</li>
            <li>{t("abmeldung.t2")}</li>
            <li>{t("abmeldung.t3")}</li>
          </ul>
          <p>{t("abmeldung.t4")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-absage" nr="05" titel={t("absage.titel")} kurz={t("absage.kurz")}>
          <p>{t("absage.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-kinder" nr="06" titel={t("kinder.titel")} kurz={t("kinder.kurz")}>
          <p>{t("kinder.t1")}</p>
          <p>{t("kinder.t2")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-haftung" nr="07" titel={t("haftung.titel")} kurz={t("haftung.kurz")}>
          <p>{t("haftung.t1")}</p>
          <p>{t("haftung.t2")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-shop" nr="08" titel={t("shop.titel")} kurz={t("shop.kurz")}>
          <p>{t("shop.t1")}</p>
          <p>{t("shop.t2")}</p>
          <p>{t("shop.t3")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-gutscheine" nr="09" titel={t("gutscheine.titel")} kurz={t("gutscheine.kurz")}>
          <p>{t("gutscheine.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-raum" nr="10" titel={t("raum.titel")} kurz={t("raum.kurz")}>
          <p>{t("raum.t1")}</p>
        </RechtAbschnitt>
        <RechtAbschnitt id="a-recht" nr="11" titel={t("recht.titel")} kurz={t("recht.kurz")}>
          <p>{t("recht.t1")}</p>
        </RechtAbschnitt>
    </RechtSeite>
  );
}
