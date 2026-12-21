import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Link } from "@/i18n/navigation";
import { kontakt } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("firmen.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/firmen", bild: "/bilder/atelier-tisch.jpg" });
}

export default async function FirmenPage() {
  const [t, k] = await Promise.all([getTranslations("firmen"), kontakt()]);
  const waTeam = buildWhatsAppUrl(k.wa, t("waTeam"));
  return (
    <main className="s-firmen" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("firmen")}</b>
                <i />
                {t("teamsUndGruppen")}
              </span>
              <h1 className="serif h1 enter">{t.rich("fuerFirmenUndTeams", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("wirBietenTeameventsIm")}</p>
              <div className="actions mt-[22px]">
                <a className="btn btn-tq" href={waTeam} target="_blank" rel="noopener">
                  <Ico n="whatsapp" s={15} />
                  <span>{t("teameventAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                </a>
                <a className="tl" href="#auftrag">
                  <span>{t("werkeAufBestellung")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap-wide">
        <div className="fstrip">
          <figure className="crop rv-img">
            <Bild k="bb_buecher" sofort sizes="(max-width: 720px) 94vw, 420px" />
          </figure>
          <figure className="crop rv-img">
            <Bild k="at_kueche" sofort sizes="(max-width: 720px) 140vw, 420px" />
            <span className="cap">{t("platzFuerEuerTeam")}</span>
          </figure>
          <figure className="crop rv-img">
            <Bild k="bb_pressen" sizes="(max-width: 720px) 94vw, 420px" />
          </figure>
        </div>
      </div>
      <section className="sec">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>01</b>
              <i />
              {t("teamevents")}
            </span>
            <h2 className="serif h2 rv">{t("teameventsImAtelier")}</h2>
            <p className="mute rv">{t("bindenSchoepfenOderStempeln")}</p>
          </div>
          <div className="cards3">
            <article className="fcard rv [--c:var(--color-werkstatt)]">
              <svg className="fc-blob" viewBox="0 0 200 200" aria-hidden="true">
                <g filter="url(#wc)">
                  <path d="M100 20c40 0 76 30 78 72s-28 86-72 88-82-30-84-74S60 20 100 20z" />
                </g>
              </svg>
              <span className="label">01</span>
              <h3 className="serif">{t("teamabend")}</h3>
              <ul className="fc-meta">
                <li>
                  <Ico n="uhr" s={14} />
                  <span>{t("n2Bis3Stunden")}</span>
                </li>
                <li>
                  <Ico n="personen" s={14} />
                  <span>{t("n6Bis16Personen")}</span>
                </li>
              </ul>
              <p>{t("nachFeierabendInsAtelier")}</p>
              <div className="fc-foot">
                <span>{t("chf50ProPerson")}</span>
                <a className="tl" href={waTeam} target="_blank" rel="noopener">
                  <span>{t("anfragen")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              </div>
            </article>
            <article className="fcard rv [--c:var(--color-terrakotta)]">
              <svg className="fc-blob" viewBox="0 0 200 200" aria-hidden="true">
                <g filter="url(#wc)">
                  <path d="M100 20c40 0 76 30 78 72s-28 86-72 88-82-30-84-74S60 20 100 20z" />
                </g>
              </svg>
              <span className="label">02</span>
              <h3 className="serif">{t("workshop")}</h3>
              <ul className="fc-meta">
                <li>
                  <Ico n="uhr" s={14} />
                  <span>{t("halberTag")}</span>
                </li>
                <li>
                  <Ico n="personen" s={14} />
                  <span>{t("n6Bis16Personen")}</span>
                </li>
              </ul>
              <p>{t("mehrZeitFuerEin")}</p>
              <div className="fc-foot">
                <span>{t("chf50ProPerson")}</span>
                <a className="tl" href={waTeam} target="_blank" rel="noopener">
                  <span>{t("anfragen")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              </div>
            </article>
            <article className="fcard rv [--c:var(--color-kartonage)]">
              <svg className="fc-blob" viewBox="0 0 200 200" aria-hidden="true">
                <g filter="url(#wc)">
                  <path d="M100 20c40 0 76 30 78 72s-28 86-72 88-82-30-84-74S60 20 100 20z" />
                </g>
              </svg>
              <span className="label">03</span>
              <h3 className="serif">{t("aufMass")}</h3>
              <ul className="fc-meta">
                <li>
                  <Ico n="uhr" s={14} />
                  <span>{t("nachAbsprache")}</span>
                </li>
                <li>
                  <Ico n="personen" s={14} />
                  <span>{t("nachAbsprache")}</span>
                </li>
              </ul>
              <p>{t("fuerKundenanlaesseJubilaeenOder")}</p>
              <div className="fc-foot">
                <span>{t("preisNachAbsprache")}</span>
                <a className="tl" href={waTeam} target="_blank" rel="noopener">
                  <span>{t("anfragen")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="sec pt-0 scroll-mt-20" id="auftrag">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>02</b>
              <i />
              {t("auftragsarbeiten")}
            </span>
            <h2 className="serif h2 rv">{t.rich("werkeAufBestellung2", rich)}</h2>
            <p className="mute rv">{t("ihrBestelltWirMachen")}</p>
          </div>
          <div className="exs">
            <article className="ex rv">
              <figure className="crop aspect-4/3">
                <Bild k="bb_buecher" sizes="(max-width: 720px) 92vw, 400px" />
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("buchbinden")}</span>
                <b className="serif">{t("notizbuecherFuersTeam")}</b>
                <span>{t("vonHandGebundenAuf")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
            <article className="ex rv">
              <figure className="tart [--c:var(--color-stempeln)] aspect-4/3">
                <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <g filter="url(#wc)">
                    <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
                  </g>
                  <g className="art" transform="translate(150 60)">
                    <path d="M150 52a24 24 0 1 0 .1 0" pathLength="1" />
                    <path d="M138 100h24v32h-24z" pathLength="1" />
                    <path d="M98 132h104v42H98z" pathLength="1" />
                    <path d="M104 174h92v12h-92z" pathLength="1" />
                    <path d="M110 226h80v44h-80z" pathLength="1" />
                    <path d="M128 258l22-22 22 22M150 236v-6" pathLength="1" />
                  </g>
                </svg>
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("stempeln")}</span>
                <b className="serif">{t("kartenMitEigenemStempel")}</b>
                <span>{t("fuerWeihnachtenJubilaeenOder")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
            <article className="ex rv">
              <figure className="tart [--c:var(--color-kartonage)] aspect-4/3">
                <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <g filter="url(#wc)">
                    <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
                  </g>
                  <g className="art" transform="translate(150 60)">
                    <path d="M76 162h148v84H76z" pathLength="1" />
                    <path d="M150 162v84M76 204h74" pathLength="1" />
                    <path d="M68 132l156-22 4 26-156 22z" pathLength="1" />
                    <path d="M98 134l10-26h90l10 22" pathLength="1" />
                  </g>
                </svg>
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("kartonage")}</span>
                <b className="serif">{t("schachtelnAlsGeschenk")}</b>
                <span>{t("kleineSchachtelnMitFaechern")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
            <article className="ex rv">
              <figure className="tart [--c:var(--color-cyanotypie)] aspect-4/3">
                <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <g filter="url(#wc)">
                    <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
                  </g>
                  <g className="art" transform="translate(150 60)">
                    <path d="M64 116h172v136H64z" pathLength="1" />
                    <path d="M104 234c0-54 44-82 92-92-4 52-38 88-92 92z" pathLength="1" />
                    <path d="M104 234l88-88M136 200l-12-26M160 176l-8-24M164 196l26 4" pathLength="1" />
                    <path d="M150 42a20 20 0 1 0 .1 0" pathLength="1" />
                    <path d="M150 8v10M186 30l-8 6M114 30l8 6" pathLength="1" />
                  </g>
                </svg>
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("cyanotypie")}</span>
                <b className="serif">{t("cyanotypienFuerDieWand")}</b>
                <span>{t("blauePflanzenbilderDieZu")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
            <article className="ex rv">
              <figure className="tart [--c:var(--color-papier)] aspect-4/3">
                <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <g filter="url(#wc)">
                    <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
                  </g>
                  <g className="art" transform="translate(150 60)">
                    <path d="M74 92h152v112H74z" pathLength="1" />
                    <path d="M92 110h116v76H92z" pathLength="1" />
                    <path d="M92 136h116M92 160h116" pathLength="1" />
                    <path d="M150 214v12M126 220v8M174 220v8" pathLength="1" />
                    <path d="M44 252c36-10 70 10 106 0s70-10 106 0" pathLength="1" />
                  </g>
                </svg>
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("papierschoepfen")}</span>
                <b className="serif">{t("handgeschoepftesPapier")}</b>
                <span>{t("fuerEinladungenMenuekartenOder")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
            <article className="ex rv">
              <figure className="tart [--c:var(--color-buchbinden)] aspect-4/3">
                <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <g filter="url(#wc)">
                    <path className="tb blob" d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
                  </g>
                  <g className="art" transform="translate(150 60)">
                    <path d="M62 96l88 18v134l-88-18z" pathLength="1" />
                    <path d="M238 96l-88 18v134l88-18z" pathLength="1" />
                    <path d="M150 134v12M150 166v12M150 198v12" pathLength="1" />
                    <path d="M150 118c14-30 40-48 70-56" pathLength="1" />
                    <path d="M214 58l34-20" pathLength="1" />
                  </g>
                </svg>
              </figure>
              <span className="ex-b">
                <span className="pill pill-n">{t("buchbinden")}</span>
                <b className="serif">{t("gaestebuchFuerEinenAnlass")}</b>
                <span>{t("einGebundenesBuchFuer")}</span>
                <span className="ex-f">
                  <Ico n="etikett" s={13} />
                  <span>{t("mengeUndPreisAuf")}</span>
                </span>
              </span>
            </article>
          </div>
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>03</b>
              <i />
              {t("ablauf")}
            </span>
            <h2 className="serif h2 rv">{t.rich("soLaeuftEsAb", rich)}</h2>
            <p className="mute rv">{t("dreiSchritteVonDer")}</p>
          </div>
          <div className="flow">
            <div className="fl-track" aria-hidden="true">
              <i />
            </div>
            <ol className="fl">
              <li className="fl-c rv [--i:0]">
                <div className="fl-art">
                  <svg viewBox="0 0 240 160" aria-hidden="true">
                    <path className="fa" pathLength="1" d="M28 30h112a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10H64l-16 13V80H28a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10z" />
                    <path className="fa fa-l" pathLength="1" d="M36 48h74M36 62h52" />
                    <path className="fa" pathLength="1" d="M118 92h84a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-12v11l-13-11h-59a10 10 0 0 1-10-10v-20a10 10 0 0 1 10-10z" />
                    <circle className="fd fd1" cx="140" cy="112" r="3.2" />
                    <circle className="fd fd2" cx="154" cy="112" r="3.2" />
                    <circle className="fd fd3" cx="168" cy="112" r="3.2" />
                  </svg>
                </div>
                <div className="fl-b">
                  <span className="fl-k">
                    <b>01</b>
                    <i />
                    {t("gespraech")}
                  </span>
                  <h3 className="serif">{t("ideeErzaehlen")}</h3>
                  <p>{t("wasFuerWenWie")}</p>
                </div>
                <div className="fl-chips">
                  <span>{t("whatsapp")}</span>
                  <span>{t("eMail")}</span>
                  <span>{t("telefon")}</span>
                </div>
              </li>
              <li className="fl-c rv [--i:1]">
                <div className="fl-art">
                  <svg viewBox="0 0 240 160" aria-hidden="true">
                    <path className="fa" pathLength="1" d="M30 22h112v116H30z" />
                    <path className="fa fa-s" pathLength="1" d="M52 46l30 8v52l-30-8zM112 46l-30 8v52l30-8z" />
                    <path className="fa fa-l" pathLength="1" d="M48 120h40" />
                    <circle className="fs [--c:var(--color-buchbinden)]" cx="172" cy="36" r="11" />
                    <circle className="fs [--c:var(--color-kartonage)]" cx="196" cy="54" r="11" />
                    <circle className="fs [--c:var(--color-cyanotypie)]" cx="172" cy="72" r="11" />
                    <g className="ftag">
                      <path className="fa" pathLength="1" d="M164 100h36l12 14-12 14h-36z" />
                      <circle className="fa" pathLength="1" cx="203" cy="114" r="2.6" />
                      <path className="fa fa-l" pathLength="1" d="M172 114h20" />
                    </g>
                  </svg>
                </div>
                <div className="fl-b">
                  <span className="fl-k">
                    <b>02</b>
                    <i />
                    {t("entwurf")}
                  </span>
                  <h3 className="serif">{t("skizzeUndOfferte")}</h3>
                  <p>{t("wirSchickenSkizzenMuster")}</p>
                </div>
                <div className="fl-chips">
                  <span>{t("skizzen")}</span>
                  <span>{t("muster")}</span>
                  <span>{t("fixpreis")}</span>
                </div>
              </li>
              <li className="fl-c rv [--i:2]">
                <div className="fl-art">
                  <svg viewBox="0 0 240 160" aria-hidden="true">
                    <path className="fa" pathLength="1" d="M52 58h136v80H52z" />
                    <path className="fa" pathLength="1" d="M44 40h152v20H44z" />
                    <path className="fa fa-r" pathLength="1" d="M120 40v98M44 50h152" />
                    <path className="fa fa-r" pathLength="1" d="M120 40c-10-18-34-20-34-6s22 8 34 6c12 2 34 8 34-6s-24-12-34 6z" />
                    <g className="ftag2">
                      <path className="fa fa-r" pathLength="1" d="M154 60l18 22" />
                      <path className="fa" pathLength="1" d="M166 82h26v18h-26z" />
                      <path className="fa fa-l" pathLength="1" d="M171 91h16" />
                    </g>
                  </svg>
                </div>
                <div className="fl-b">
                  <span className="fl-k">
                    <b>03</b>
                    <i />
                    {t("uebergabe")}
                  </span>
                  <h3 className="serif">{t("herstellenUndUebergeben")}</h3>
                  <p>{t("wirMachenAllesVon")}</p>
                </div>
                <div className="fl-chips">
                  <span>{t("vonHand")}</span>
                  <span>{t("verpackt")}</span>
                  <span>{t("aufEurenTermin")}</span>
                </div>
              </li>
            </ol>
            <span className="fl-arr a1" aria-hidden="true">
              <Ico n="pfeil" s={14} />
            </span>
            <span className="fl-arr a2" aria-hidden="true">
              <Ico n="pfeil" s={14} />
            </span>
          </div>
        </div>
      </section>
      <section className="sec-tight">
        <div className="wrap">
          <div className="fband rv">
            <svg className="fband-blob" viewBox="0 0 400 400" aria-hidden="true">
              <g filter="url(#wc)">
                <path className="blob" d="M200 40c80 0 150 60 156 140s-50 170-140 176S40 300 44 210 120 40 200 40z" fill="#2E9EA4" />
              </g>
            </svg>
            <div>
              <h2 className="serif">{t.rich("erzaehltUnsEureIdee", rich)}</h2>
              <p>{t("wirMeldenUnsMit")}</p>
            </div>
            <div className="actions">
              <a className="btn btn-paper" href={waTeam} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={15} />
                <span>{t("perWhatsapp")}</span>
                <Ico n="pfeil" s={14} />
              </a>
              <Link className="btn btn-line-d" href="/raeume">
                <span>{t("raumMieten")}</span>
                <Ico n="pfeil" s={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="h-[64px]" />
    </main>
  );
}
