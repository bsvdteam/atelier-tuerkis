import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { KursKachel } from "@/components/kurse/KursKachel";
import { Marke } from "@/components/shell/Marke";
import { WerkKachel } from "@/components/shop/WerkKachel";
import { StartHero } from "@/components/start/StartHero";
import { TechnikBuehne } from "@/components/start/TechnikBuehne";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { KontaktLeute } from "@/components/ui/KontaktLeute";
import { JsonLd } from "@/components/ui/JsonLd";
import { Karte } from "@/components/ui/Karte";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Texte } from "@/components/ui/Texte";
import { Leer } from "@/components/zustand/Leer";
import { Link } from "@/i18n/navigation";
import { BILDER } from "@/lib/bilder";
import { kontakt, kursKarten, startbild, startKurse, startWerke, werkstattTermine } from "@/lib/data/repo";
import { SITE_URL } from "@/lib/site";
import { TECHNIKEN } from "@/lib/techniken";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { datumKurz, datumsteile } from "@/lib/zeit";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function StartPage() {
  const [t, tt, th, saison, kurse, werke, alle, k, { termine: kwTermine, einstellungen: kw }] = await Promise.all([
    getTranslations("start"),
    getTranslations("techniken.kurz"),
    getTranslations("huelle"),
    startbild(),
    startKurse(),
    startWerke(),
    kursKarten(),
    kontakt(),
    werkstattTermine(),
  ]);
  const naechster = alle.find((c) => c.dated);
  const schnupper = kwTermine.find((w) => w.schnupper);
  const waHallo = buildWhatsAppUrl(k.wa, th("waHallo"));
  const techniken = TECHNIKEN.map((x, i) => ({
    id: x.id,
    href: `/techniken/${x.slug}`,
    nr: String(i + 1).padStart(2, "0"),
    name: x.name,
    farbe: x.farbe,
    datum: alle.find((c) => c.dated && c.tech === x.id)?.datumKurz ?? "",
    text: tt(x.id),
  }));
  return (
    <>
      <JsonLd
        daten={{
          "@type": "LocalBusiness",
          name: "Atelier Türkis",
          url: SITE_URL,
          image: `${SITE_URL}/bilder/raum.jpg`,
          telephone: k.wa,
          ...(k.mails[0] && { email: k.mails[0] }),
          address: { "@type": "PostalAddress", streetAddress: "Wolfensbergstrasse 9", postalCode: "9113", addressLocality: "Degersheim", addressCountry: "CH" },
        }}
      />
      <Texte ns={["start", "techniken", "karte"]}>
        <main className="s-start" id="inhalt">
          <StartHero
            bild={saison}
            naechster={naechster ? { href: naechster.href, text: `${naechster.datumKurz} · ${naechster.title.split(" für ")[0]}` } : null}
          />
          <section className="sec-ways">
            <div className="wrap">
              <div className="ways">
                <Link className="way rv [--c:var(--color-werkstatt)]" href="/kurse">
                  <span className="way-i">
                    <span className="way-b" />
                    <Ico n="palette" s={20} />
                  </span>
                  <span className="way-t serif">{t("einenKursBesuchen")}</span>
                  <span className="way-d">{t("fuerKinderFamilienUnd")}</span>
                  <span className="way-f">
                    <span className="label">01</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </Link>
                <Link className="way rv [--c:var(--color-rose)]" href="/shop">
                  <span className="way-i">
                    <span className="way-b" />
                    <Ico n="rahmen" s={20} />
                  </span>
                  <span className="way-t serif">{t("handgemachtesKaufen")}</span>
                  <span className="way-d">{t("schachtelnBuecherGenaehtes")}</span>
                  <span className="way-f">
                    <span className="label">02</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </Link>
                <Link className="way rv [--c:var(--color-moos)]" href="/auszeit">
                  <span className="way-i">
                    <span className="way-b" />
                    <Ico n="blatt" s={20} />
                  </span>
                  <span className="way-t serif">{t("eineAuszeitNehmen")}</span>
                  <span className="way-d">{t("ruhigGestaltenInDeinem")}</span>
                  <span className="way-f">
                    <span className="label">03</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </Link>
                <Link className="way rv [--c:var(--color-kartonage)]" href="/gutscheine">
                  <span className="way-i">
                    <span className="way-b" />
                    <Ico n="geschenk" s={20} />
                  </span>
                  <span className="way-t serif">{t("etwasVerschenken")}</span>
                  <span className="way-d">{t("gutscheineFuerKurseUnd")}</span>
                  <span className="way-f">
                    <span className="label">04</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </Link>
              </div>
            </div>
          </section>
          <section className="sec" id="atelier">
            <div className="wrap about">
              <div className="about-l">
                <span className="rv">
                  <span className="label sec-label">
                    <b>01</b>
                    <i />
                    {t("dasAtelier")}
                  </span>
                </span>
                <p className="serif lead rv">{t("unserAtelierIstEin")}</p>
                <div className="owners rv">
                  <div className="own">
                    <span className="own-av relative">
                      <Bild bild={{ src: "/bilder/marianne-portraet.jpg" }} alt={t("marianneHolenstein")} sizes="64px" />
                    </span>
                    <span>
                      <b>{t("marianneHolenstein")}</b>
                      <span className="own-r">{t("atelierleiterin")}</span>
                      <span className="own-r">{t("buchbindenUndPapier")}</span>
                    </span>
                  </div>
                  <div className="own">
                    <span className="own-av relative">
                      <Bild bild={{ src: "/bilder/elena-portraet.jpg" }} alt={t("elenaBorlini")} sizes="64px" />
                    </span>
                    <span>
                      <b>{t("elenaBorlini")}</b>
                      <span className="own-r">{t("atelierleiterin")}</span>
                      <span className="own-r">{t("stempelnUndPapierschoepfen")}</span>
                    </span>
                  </div>
                </div>
                <div className="rv">
                  <Link className="tl" href="/atelier">
                    <span>{t("mehrUeberUns")}</span>
                    <Ico n="pfeil" s={14} />
                    <Scrib />
                  </Link>
                </div>
              </div>
              <div className="about-r">
                <figure className="crop ab1 rv-img">
                  <Bild k="kreativ" sizes="(max-width: 900px) 60vw, 420px" />
                  <span className="cap">{t("druckenMitFarbeUnd")}</span>
                </figure>
                <figure className="crop ab2 rv-img">
                  <Bild k="at_regal" sizes="(max-width: 900px) 45vw, 300px" />
                  <span className="cap">{t("dieTuerkiseWand")}</span>
                </figure>
              </div>
            </div>
          </section>
          <section className="sec sec-k">
            <div className="wrap">
              <div className="sec-top">
                <span className="label sec-label">
                  <b>02</b>
                  <i />
                  {t("kurse")}
                </span>
                <h2 className="serif h2 rv">{t.rich("baldImAtelier", rich)}</h2>
                <div className="rv">
                  <Link className="tl" href="/kurse">
                    <span>{t("alleTermine")}</span>
                    <Ico n="pfeil" s={14} />
                    <Scrib />
                  </Link>
                </div>
              </div>
              {kurse.length > 0 ? (
                <div className="cards3">
                  {kurse.map((c) => (
                    <KursKachel c={c} key={c.id} />
                  ))}
                </div>
              ) : (            
                <div className="emp">
                  <span className="emp-art" aria-hidden="true">
                    <span className="emp-halo" />
                    <svg viewBox="0 0 160 120">
                      <g className="emp-d">
                        <path pathLength="1" d="M34 30h92v74H34z" />
                        <path pathLength="1" d="M34 46h92" />
                        <path pathLength="1" d="M58 22v14M102 22v14" />
                        <path className="emp-dot" pathLength="1" d="M50 62h8M76 62h8M102 62h8M50 78h8M76 78h8M102 78h8M50 94h8M76 94h8" />
                      </g>
                      <rect className="emp-scan emp-ac2" pathLength="1" x="44" y="56" width="20" height="14" rx="4" />
                    </svg>
                  </span>
                  <p className="serif emp-title">{t("dieNaechstenKurseSind")}</p>
                  <p className="emp-text">{t("wirPlanenGeradeDas")}</p>
                  <div className="emp-act">
                    <Link className="btn btn-tq" href="/anfrage">
                      <span>{t("kursAnfragen")}</span>
                      <Ico n="pfeil" s={14} />
                    </Link>
                  </div>
                </div>
              )}
              <AnfrageHinweis titel={t("keinPassenderTermin")} text={t("schreibUnsFuerGruppen")} knopf={t("kursAnfragen")} />
            </div>
          </section>
          <section className="sec-tight" id="kreativwerkstatt">
            <div className="wrap">
              <Link className="kwb rv" href="/kreativwerkstatt">
                <figure className="crop kwb-img">
                  <Bild k="kw_farben" sizes="(max-width: 900px) 92vw, 560px" />
                </figure>
                <span className="kwb-t">
                  <span className="label">{t("fuerKinderJedenMittwoch")}</span>
                  <span className="serif kwb-h">{t.rich("kreativWerkstatt", rich)}</span>
                  <span className="kwb-p">{t("jedenMittwochnachmittagEinNeues")}</span>
                  {schnupper && <em className="gratis-chip">{t("kwSchnupper", { datum: datumKurz(datumsteile(schnupper.date)!) })}</em>}
                  <span className="kwb-chips">
                    <span>
                      <Ico n="uhr" s={13} />
                      {" "}{t("kwZeit", { von: kw.t0, bis: kw.t1 })}
                    </span>
                    <span>
                      <Ico n="palette" s={13} />
                      {" "}{t("materialUndZvieriInklusive")}
                    </span>
                    <span>
                      <Ico n="personen" s={13} />
                      {" "}{t("einstiegJederzeit")}
                    </span>
                  </span>
                  <span className="kwb-f">
                    <span>{t("termineAnsehen")}</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </span>
              </Link>
            </div>
          </section>
          <section className="sec sec-tech" id="techniken">
            <div className="wrap">
              <div className="sec-top">
                <span className="label sec-label">
                  <b>03</b>
                  <i />
                  {t("techniken")}
                </span>
                <h2 className="serif h2 rv">{t.rich("wasDuBeiUns", rich)}</h2>
                <div className="rv">
                  <Link className="tl" href="/techniken">
                    <span>{t("alleTechniken")}</span>
                    <Ico n="pfeil" s={14} />
                    <Scrib />
                  </Link>
                </div>
              </div>
              <TechnikBuehne techniken={techniken} />
            </div>
          </section>
          <section className="sec" id="shop">
            <div className="wrap">
              <div className="sec-top">
                <span className="label sec-label">
                  <b>04</b>
                  <i />
                  {t("shop")}
                </span>
                <h2 className="serif h2 rv">{t.rich("handgemachtZumMitnehmen", rich)}</h2>
                <div className="rv">
                  <Link className="tl" href="/shop">
                    <span>{t("zumShop")}</span>
                    <Ico n="pfeil" s={14} />
                    <Scrib />
                  </Link>
                </div>
              </div>
              {werke.length > 0 ? (
                <div className="cards4">
                  {werke.map((w) => (
                    <WerkKachel w={w} key={w.id} />
                  ))}
                </div>
              ) : (
                <Leer bild="etikett" titel={t("keineWerkeTitel")} text={t("keineWerkeText")}>
                  <a className="btn btn-ghost" href={buildWhatsAppUrl(k.wa, t("waNeues"))} target="_blank" rel="noopener">
                    <Ico n="whatsapp" s={14} />
                    <span>{t("nachNeuemFragen")}</span>
                  </a>
                </Leer>
              )}
            </div>
          </section>
          <section className="sec-tight" id="auszeit">
            <div className="wrap-wide">
              <div className="calm">
                <div className="calm-v" aria-hidden="true">
                  <div className="breath">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="breath-t">
                    <span>{t("einatmen")}</span>
                    <span>{t("ausatmen")}</span>
                  </span>
                </div>
                <div className="calm-t">
                  <span className="rv">
                    <span className="label sec-label">
                      <b>05</b>
                      <i />
                      {t("auszeit")}
                    </span>
                  </span>
                  <h2 className="serif h2 rv">{t.rich("auszeitImAtelier", rich)}</h2>
                  <p className="rv">{t("manchmalBrauchtManEinfach")}</p>
                  <div className="rv">
                    <Link className="tl" href="/auszeit">
                      <span>{t("mehrZurAuszeit")}</span>
                      <Ico n="pfeil" s={14} />
                      <Scrib />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="sec">
            <div className="wrap">
              <div className="duo">
                <Link className="duo-c duo-d rv" href="/teams">
                  <span className="duo-t">
                    <span className="label">{t("fuerTeams")}</span>
                    <span className="serif">{t("teameventsUndGeschenkeVon")}</span>
                    <span className="duo-p">{t("einGemeinsamerAbendIm")}</span>
                  </span>
                  <span className="duo-f">
                    <span>{t("mehrErfahren")}</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                  <figure className="crop duo-img">
                    <Bild k="at_gruppe" sizes="(max-width: 900px) 92vw, 640px" />
                  </figure>
                </Link>
                <Link className="duo-c rv" href="/raeume">
                  <span className="duo-t">
                    <span className="label">{t("raeumeMieten")}</span>
                    <span className="serif">{t("dasAtelierMieten")}</span>
                    <span className="duo-p">{t("fuerWorkshopsUndGeburtstage")}</span>
                  </span>
                  <span className="duo-f">
                    <span>{t("raumAnsehen")}</span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                  <figure className="crop duo-img">
                    <Bild bild={{ ...BILDER.table, zoom: 1.15 }} sizes="(max-width: 900px) 120vw, 640px" />
                  </figure>
                </Link>
              </div>
            </div>
          </section>
          <section className="sec-tight">
            <div className="wrap">
              <div className="gift">
                <Link className="gcard" href="/gutscheine" aria-label={t("gutscheinGestalten")}>
                  <span className="gc-blob" />
                  <span className="gc-blob gc-b2" />
                  <span className="gc-top">
                    <span className="label">{t("gutschein")}</span>
                    <Marke s={22} farbe="hell" />
                  </span>
                  <span className="serif gc-v">{t.rich("einKursFuerDich", rich)}</span>
                  <span className="gc-bot">
                    <span>{t("atelierTuerkis")}</span>
                    <span>{t("nr0127")}</span>
                  </span>
                </Link>
                <div className="gift-t">
                  <span className="rv">
                    <span className="label sec-label">
                      <b>06</b>
                      <i />
                      {t("gutscheine")}
                    </span>
                  </span>
                  <h2 className="serif h2 rv">{t.rich("gutscheineZumVerschenken", rich)}</h2>
                  <p className="rv">{t("fuerEinenKursOder")}</p>
                  <div className="rv">
                    <Link className="btn btn-tq" href="/gutscheine">
                      <span>{t("gutscheinGestalten")}</span>
                      <Ico n="pfeil" s={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="sec" id="besuch">
            <div className="wrap visit">
              <div className="visit-l">
                <span className="rv">
                  <span className="label sec-label">
                    <b>07</b>
                    <i />
                    {t("besuch")}
                  </span>
                </span>
                <h2 className="serif h2 rv">{t("kommVorbei")}</h2>
                <p className="serif addr rv">{t.rich("atelierTuerkisWolfensbergstrasse9", rich)}</p>
                <div className="addr-c addr-leute rv">
                  <KontaktLeute personen={k.personen} />
                </div>
                <p className="mute rv text-[13px]">{t("ausserhalbDerKurseSind")}</p>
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
      </Texte>
    </>
  );
}
