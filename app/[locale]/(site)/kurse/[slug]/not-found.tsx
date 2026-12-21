import { getTranslations } from "next-intl/server";
import { KursKachel } from "@/components/kurse/KursKachel";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { Ausstellung } from "@/components/zustand/Ausstellung";
import { Link } from "@/i18n/navigation";
import { startKurse } from "@/lib/data/repo";
import { heute } from "@/lib/zeit";

/** Alter oder falscher Kurslink: statt einer Sackgasse gleich die nächsten Termine. */
export default async function KursWeg() {
  const [t, h, kurse] = await Promise.all([getTranslations("kurs.weg"), getTranslations("huelle"), startKurse()]);
  return (
    <main id="inhalt">
      <title>{`${t("seitentitel")} · ${h("atelierTuerkis")}`}</title>
      <LookAbgleich />
      <Ausstellung
        bild="kalender"
        etikett={{ von: t("etikett.von"), werk: t("etikett.werk"), zeilen: [t("etikett.technik", { jahr: heute().slice(0, 4) }), t("etikett.masse")] }}
        kopf={t("kopf")}
        titel={t.rich("titel", rich)}
        text={kurse.length ? t("text") : t("textOhne")}
        aktionen={
          <>
            <Link className="btn btn-tq" href="/kurse">
              <span>{t("alleKurse")}</span>
              <Ico n="pfeil" s={14} />
            </Link>
            <Link className="tl" href="/anfrage">
              <span>{t("anfragen")}</span>
              <Ico n="pfeil" s={14} />
              <Scrib />
            </Link>
          </>
        }
      >
        {kurse.length > 0 && (
          <div className="zs-mehr">
            <SektionsKopf nr={t("mehr")} label={h("nav.kurse")} titel={t.rich("mehrTitel", rich)} link={{ href: "/kurse", text: t("alleKurse") }} />
            <div className="cards3">
              {kurse.map((c) => (
                <KursKachel c={c} key={c.id} />
              ))}
            </div>
          </div>
        )}
      </Ausstellung>
    </main>
  );
}
