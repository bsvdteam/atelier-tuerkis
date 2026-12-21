import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Sortiment, SortimentMitFilter } from "@/components/shop/Sortiment";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Texte } from "@/components/ui/Texte";
import { Leer } from "@/components/zustand/Leer";
import { Link } from "@/i18n/navigation";
import { kontakt, neuesWerk, werkKarten } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("shop.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/shop" });
}

export default async function ShopPage() {
  const [t, werke, neu, { wa }] = await Promise.all([getTranslations("shop"), werkKarten(), neuesWerk(), kontakt()]);
  return (
    <main className="s-shop" id="inhalt">
      <section className="ph sh-ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("shop")}</b>
                <i />
                {t("ausDemAtelier")}
              </span>
              <h1 className="serif h1 enter">{t.rich("schoenesAusDemAtelier", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("notizbuecherSchachtelnCyanotypienUnd")}</p>
              <div className="trust">
                <span>
                  <Ico n="herz" s={13} />
                  {" "}{t("vonHandGemacht")}
                </span>
                <span>
                  <Ico n="whatsapp" s={13} />
                  {" "}{t("direktBeiUnsAnfragen")}
                </span>
                <span>
                  <Ico n="lieferung" s={13} />
                  {" "}{t("abholenOderVersand")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {neu && (
        <section className="feat-s">
          <div className="wrap">
            <Link className="feat rv" href={neu.href}>
              <span className="feat-img">
                <span className="feat-frame">
                  <figure className="crop">
                    {neu.bild && <Bild bild={neu.bild} sofort sizes="(max-width: 900px) 70vw, 520px" />}
                    <span className="cap">{t("detail")}</span>
                  </figure>
                </span>
              </span>
              <span className="feat-b">
                <span className="label">{t("neuImAtelier")}</span>
                <span className="serif feat-t">{neu.title}</span>
                <span className="feat-m">
                  {neu.meta}
                  {neu.von && (
                    <>
                      <br />
                      {t("von", { name: neu.von })}
                    </>
                  )}
                </span>
                {neu.zitat && <span className="feat-q serif">{`«${neu.zitat}»`}</span>}
                <span className="feat-f">
                  <span className="feat-p serif">{neu.preis}</span>
                  <span className="go">
                    <Ico n="pfeil" s={14} />
                  </span>
                </span>
              </span>
            </Link>
          </div>
        </section>
      )}
      {werke.length > 0 ? (
        <Texte ns={["shop"]}>
          <Suspense fallback={<Sortiment werke={werke} />}>
            <SortimentMitFilter werke={werke} />
          </Suspense>
        </Texte>
      ) : (
        <section className="coll" id="sortiment">
          <div className="wrap">
            <Leer bild="etikett" titel={t("leerTitel")} text={t("leerText")}>
              <a className="btn btn-tq" href={buildWhatsAppUrl(wa, t("waNeues"))} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={14} />
                <span>{t("nachNeuemFragen")}</span>
              </a>
            </Leer>
          </div>
        </section>
      )}
      <section className="sec-s">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>{t("soGehtEs")}</b>
              <i />
              {t("kaufen")}
            </span>
            <h2 className="serif h2 rv">{t.rich("soKaufstDuBei", rich)}</h2>
            <p className="mute rv">{t("duSchreibstUnsDirekt")}</p>
          </div>
          <ol className="buy">
            <li className="rv">
              <span className="bs-i">
                <Ico n="whatsapp" s={20} />
              </span>
              <span className="label">01</span>
              <b className="serif">{t("anfragen")}</b>
              <span>{t("schreibUnsPerWhatsapp")}</span>
            </li>
            <li className="rv">
              <span className="bs-i">
                <Ico n="herz" s={20} />
              </span>
              <span className="label">02</span>
              <b className="serif">{t("reservieren")}</b>
              <span>{t("aufWunschHaltenWir")}</span>
            </li>
            <li className="rv">
              <span className="bs-i">
                <Ico n="lieferung" s={20} />
              </span>
              <span className="label">03</span>
              <b className="serif">{t("abholenOderLiefern")}</b>
              <span>{t("duHolstEsIm")}</span>
            </li>
          </ol>
        </div>
      </section>
      <section className="sec-tight">
        <div className="wrap">
          <div className="cross">
            <Link className="cr-c rv" href="/firmen">
              <span className="label">{t("aufBestellung")}</span>
              <span className="serif">{t("etwasNurFuerEuch")}</span>
              <span className="cr-p">{t("wirBindenUndGestalten")}</span>
              <span className="go">
                <Ico n="pfeil" s={14} />
              </span>
            </Link>
            <Link className="cr-c cr-d rv" href="/kurse">
              <span className="label">{t("selbstMachen")}</span>
              <span className="serif">{t("lieberSelbstMachen")}</span>
              <span className="cr-p">{t("inUnserenKursenLernst")}</span>
              <span className="go">
                <Ico n="pfeil" s={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
