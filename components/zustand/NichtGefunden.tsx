import { getTranslations } from "next-intl/server";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Link } from "@/i18n/navigation";
import { kontakt } from "@/lib/data/repo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { heute } from "@/lib/zeit";
import { Ausstellung } from "./Ausstellung";
import { Wege } from "./Wege";

/** Inhalt der 404-Seite (Website). */
export async function NichtGefunden() {
  const [t, h, { wa }] = await Promise.all([
    getTranslations("huelle.nichtGefunden"),
    getTranslations("huelle"),
    kontakt(),
  ]);
  const jahr = heute().slice(0, 4);
  return (
    <Ausstellung
      bild="wand"
      etikett={{ von: t("etikett.von"), werk: t("etikett.werk"), nr: t("etikett.nr"), zeilen: [t("etikett.technik", { jahr }), t("etikett.masse")] }}
      kopf={t("kopf")}
      titel={t.rich("titel", rich)}
      text={t("text")}
      aktionen={
        <>
          <Link className="btn btn-tq" href="/">
            <span>{t("start")}</span>
            <Ico n="pfeil" s={14} />
          </Link>
          <Link className="tl" href="/kurse">
            <span>{t("kurse")}</span>
            <Ico n="pfeil" s={14} />
            <Scrib />
          </Link>
        </>
      }
    >
      <Wege
        titel={t("wegeTitel")}
        wege={[
          { href: "/kurse", ico: "kalender", titel: h("nav.kurse"), text: t("wege.kurse") },
          { href: "/kreativwerkstatt", ico: "pinsel", titel: h("nav.kreativwerkstatt"), text: t("wege.kreativwerkstatt") },
          { href: "/shop", ico: "etikett", titel: h("nav.shop"), text: t("wege.shop") },
          { href: "/gutscheine", ico: "geschenk", titel: h("nav.gutscheine"), text: h("angebotText.gutscheine") },
        ]}
        whatsapp={{ href: buildWhatsAppUrl(wa, t("waNachricht")), text: t("waText"), link: t("waLink") }}
      />
    </Ausstellung>
  );
}
