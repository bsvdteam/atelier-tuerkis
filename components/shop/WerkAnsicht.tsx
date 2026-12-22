import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Akkordeon } from "@/components/ui/Akkordeon";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { Link } from "@/i18n/navigation";
import type { KursKarte } from "@/lib/kurse";
import { technikHref, technikVonId } from "@/lib/techniken";
import type { WerkDetail, WerkKarte } from "@/lib/werke";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WerkBuehne } from "./WerkBuehne";
import { WerkKachel } from "./WerkKachel";

/** Die Produktseite. Website und Verwaltungs-Vorschau zeigen genau diese Komponente. */
export function WerkAnsicht({ p, weitere, kurs, wa }: { p: WerkDetail; weitere: WerkKarte[]; kurs: KursKarte | null; wa: string }) {
  const t = useTranslations("werk");
  const technik = p.technik ? technikVonId(p.technik) : undefined;
  const verkauft = p.avail === "verkauft";
  const anfrage = buildWhatsAppUrl(
    wa,
    verkauft ? t("waAehnlich", { titel: p.title }) : t("waAnfrage", { titel: p.title, angaben: p.kurzbeschrieb ? ` (${p.kurzbeschrieb})` : "" }),
  );
  return (
    <main className="s-werk" id="inhalt">
      <section className="wd-top">
        <div className="wrap">
          <nav className="crumb enter" aria-label={t("brotkrumen")}>
            <Link href="/shop">{t("shop")}</Link>
            <Ico n="chevronRechts" s={11} />
            <Link href={`/shop?kategorie=${p.cat}`}>{p.catName}</Link>
            <Ico n="chevronRechts" s={11} />
            <span>{p.title}</span>
          </nav>
          <div className="wd">
            <WerkBuehne p={p} />
            <aside className="wd-r">
              <span className="label">{p.label}</span>
              <h1 className="serif wd-h">{p.title}</h1>
              {p.zitat && <p className="wd-q serif">{`«${p.zitat}»`}</p>}
              {p.person && (
                <Link className="wd-by" href="/atelier">
                  <span className="own-av relative">
                    <Bild bild={{ src: p.person.photo }} alt="" sizes="48px" />
                  </span>
                  <span>{t.rich("von", { ...rich, by: p.person.name })}</span>
                  <Ico n="pfeil" s={13} />
                </Link>
              )}
              {p.specs.length > 0 && (
                <dl className="specs">
                  {p.specs.map((x) => (
                    <div key={x.dt}>
                      <dt>{x.dt}</dt>
                      <dd>{x.dd}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="wd-price">
                <span className="serif">{p.preis}</span>
                <span className={clsx("avail", p.availCls)}>
                  <i />
                  {p.availLabel}
                </span>
              </div>
              <a className="btn btn-tq btn-block" href={anfrage} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={16} />
                <span>{t(verkauft ? "etwasAehnliches" : "perWhatsappAnfragen")}</span>
              </a>
              {p.avail === "frei" && p.unikat && (
                <a className="btn btn-ghost btn-block" href={buildWhatsAppUrl(wa, t("waReservieren", { titel: p.title }))} target="_blank" rel="noopener">
                  <Ico n="herz" s={15} />
                  <span>{t("n7TageReservierenLassen")}</span>
                </a>
              )}
              {!verkauft && (
                <a className="tl" href={buildWhatsAppUrl(wa, t("waAnsehen", { titel: p.title }))} target="_blank" rel="noopener">
                  <span>{t("imAtelierAnsehen")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              )}
              <ul className="wd-trust">
                <li>
                  <Ico n="personen" s={15} />
                  <span>{t("persoenlicheBeratungDirektIm")}</span>
                </li>
                <li>
                  <Ico n="lieferung" s={15} />
                  <span>{t("abholungImAtelierOder")}</span>
                </li>
                {p.unikat && (
                  <li>
                    <Ico n="schild" s={15} />
                    <span>{t("einOriginalKeinDruck")}</span>
                  </li>
                )}
              </ul>
              {p.akkordeon.length > 0 && <Akkordeon eintraege={p.akkordeon} />}
            </aside>
          </div>
        </div>
      </section>
      {technik && (
        <section className="sec-s">
          <div className="wrap">
            <Link className="learn rv" href={kurs?.href ?? technikHref(technik.id)}>
              <figure className="crop size-20 flex-none min-[1001px]:size-[120px]">
                {technik.id === "buchbinden" ? (
                  <Bild k="bb_pressen" sizes="120px" />
                ) : technik.bild ? (
                  <Bild k={technik.bild} sizes="120px" />
                ) : (
                  <span className="absolute inset-0" style={{ background: technik.farbe }} />
                )}
              </figure>
              <span className="learn-b">
                <span className="label">{t("selbstAusprobieren")}</span>
                <span className="serif">{t.rich(`selbst.${technik.id}`, rich)}</span>
                <span className="mute">{kurs ? [kurs.title, kurs.datumKurz, kurs.freeKlein].join(" · ") : t("techniken", { technik: technik.name })}</span>
              </span>
              <span className="go">
                <Ico n="pfeil" s={14} />
              </span>
            </Link>
          </div>
        </section>
      )}
      {weitere.length > 0 && (
        <section className="sec-s pt-0">
          <div className="wrap">
            <SektionsKopf nr={t("shop")} label={t("mehr")} titel={t("weitereWerke")} link={{ href: "/shop", text: t("zumShop") }} />
            <div className="cards4">
              {weitere.map((w) => (
                <WerkKachel w={w} key={w.id} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
