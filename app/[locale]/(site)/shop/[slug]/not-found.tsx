import { getTranslations } from "next-intl/server";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { WerkKachel } from "@/components/shop/WerkKachel";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { Ausstellung } from "@/components/zustand/Ausstellung";
import { Link } from "@/i18n/navigation";
import { kontakt, startWerke } from "@/lib/data/repo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { heute } from "@/lib/zeit";

/** Verkauftes oder entferntes Stück: roter Punkt auf dem Etikett und was noch zu haben ist. */
export default async function WerkWeg() {
  const [t, h, werke, { wa }] = await Promise.all([getTranslations("werk.weg"), getTranslations("huelle"), startWerke(), kontakt()]);
  return (
    <main className="s-werk" id="inhalt">
      <title>{`${t("seitentitel")} · ${h("atelierTuerkis")}`}</title>
      <LookAbgleich />
      <Ausstellung
        bild="wand"
        etikett={{ von: t("etikett.von"), werk: t("etikett.werk"), zeilen: [t("etikett.technik", { jahr: heute().slice(0, 4) })], punkt: t("etikett.punkt") }}
        kopf={t("kopf")}
        titel={t.rich("titel", rich)}
        text={werke.length ? t("text") : t("textOhne")}
        aktionen={
          <>
            <Link className="btn btn-tq" href="/shop">
              <span>{t("zumShop")}</span>
              <Ico n="pfeil" s={14} />
            </Link>
            <a className="tl" href={buildWhatsAppUrl(wa, t("waNachricht"))} target="_blank" rel="noopener">
              <Ico n="whatsapp" s={14} />
              <span>{t("anfragen")}</span>
              <Scrib />
            </a>
          </>
        }
      >
        {werke.length > 0 && (
          <div className="zs-mehr">
            <SektionsKopf nr={t("mehr")} label={h("nav.shop")} titel={t.rich("mehrTitel", rich)} link={{ href: "/shop", text: t("zumShop") }} />
            <div className="cards4">
              {werke.map((w) => (
                <WerkKachel w={w} key={w.id} />
              ))}
            </div>
          </div>
        )}
      </Ausstellung>
    </main>
  );
}
