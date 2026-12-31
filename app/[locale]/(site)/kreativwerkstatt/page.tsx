import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Akkordeon } from "@/components/ui/Akkordeon";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Bild } from "@/components/ui/Bild";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { Texte } from "@/components/ui/Texte";
import { TerminWahl } from "@/components/werkstatt/TerminWahl";
import { Leer } from "@/components/zustand/Leer";
import { kontakt, werkstattTermine } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { datumsteile, plusMinuten } from "@/lib/zeit";

/** Fotos aus der Kreativwerkstatt unter dem Ablauf. */
const GALERIE = [
  ["kw_rollen", "rollen"],
  ["kw_eier", "eier"],
  ["kw_natur", "natur"],
  ["cy_kind1", "blau"],
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("kreativwerkstatt.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/kreativwerkstatt", bild: "/bilder/kreativwerkstatt.jpg" });
}

export default async function KreativwerkstattPage() {
  const [t, { termine, einstellungen: e }, { wa }] = await Promise.all([getTranslations("kreativwerkstatt"), werkstattTermine(), kontakt()]);
  const zeit = t("zeit", { von: e.t0, bis: e.t1 });
  const fakten: [IcoName, string][] = [
    ["uhr", t("mittwochZeit", { von: e.t0, bis: e.t1 })],
    ["personen", e.age],
    ["herz", t("hoechstens", { n: e.max })],
    ["palette", t("materialUndZvieriInklusive")],
  ];
  const ablauf = [
    [e.t0, t("themaDesTages"), t("themaText")],
    [plusMinuten(e.t0, 90), t("zvieri"), t("pauseText")],
    [plusMinuten(e.t0, 105), t("freiesGestalten"), t("freiesGestaltenText")],
    [plusMinuten(e.t1, -15), t("aufraeumen"), t("gemeinsamDanachHoltIhr")],
  ];
  const preise = [
    [t("einNachmittag"), `CHF ${e.price}`, t("mitMaterialUndZvieri")],
    [t("n4erAbo"), `CHF ${e.price5}`, t("vierNachmittageFreiWaehlbar")],
    [t("geschwister"), t("weniger", { n: e.sib }), t("proNachmittagFuerDas")],
  ];
  return (
    <main className="s-kreativwerkstatt" id="inhalt">
      <section className="kw-hero">
        <div className="wrap kw-grid">
          <div className="kw-l">
            <span className="label sec-label">
              <b>{t("fuerKinder")}</b>
              <i />
              {t("jedenMittwoch")}
            </span>
            <h1 className="serif kw-h enter">{t.rich("kreativWerkstatt", rich)}</h1>
            <p className="kw-lead enter">{t("jedenMittwochnachmittagMalenBasteln")}</p>
            <div className="metas enter">
              {fakten.map(([ico, text]) => (
                <span key={ico}>
                  <Ico n={ico} s={14} /> {text}
                </span>
              ))}
            </div>
            <div className="actions enter">
              <a className="btn btn-tq" href="#termine">
                <span>{t("termineWaehlen")}</span>
                <Ico n="pfeil" s={14} />
              </a>
              <a className="tl" href={buildWhatsAppUrl(wa, t("waFrage"))} target="_blank" rel="noopener">
                <span>{t("fragePerWhatsapp")}</span>
                <Ico n="pfeil" s={14} />
                <Scrib />
              </a>
            </div>
          </div>
          <div className="kw-r enter">
            <figure className="crop h-[600px]">
              <Bild k="kw_farben" sofort sizes="(max-width: 1080px) 92vw, 600px" />
              <span className="cap">{t("farbenMischen")}</span>
            </figure>
          </div>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <SektionsKopf nr="01" label={t("ablauf")} titel={t("einNachmittagBeiUns")} />
          <ol className="kw-steps">
            {ablauf.map(([um, titel, text]) => (
              <li className="rv" key={titel}>
                <span className="kw-t serif">{um}</span>
                <b>{titel}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <div className="kw-gal">
            {GALERIE.map(([k, text]) => (
              <figure className="crop rv-img" key={k}>
                <Bild k={k} sizes="(max-width: 1000px) 46vw, 300px" />
                <span className="cap">{t(`bilder.${text}`)}</span>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="sec-s pt-0 scroll-mt-20" id="termine">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>02</b>
              <i />
              {t("anmelden")}
            </span>
            <h2 className="serif h2 rv">{t("termineWaehlen")}</h2>
            <p className="mute rv">{t("waehleEinenOderMehrere")}</p>
          </div>
          {termine.length > 0 ? (
            <Texte ns={["kreativwerkstatt"]}>
              <TerminWahl
                termine={termine.map((w) => {
                  const d = datumsteile(w.date)!;
                  return { id: w.id, day: d.tag2, wd: d.wtKurz, mon: d.monatKurz, title: w.theme, frei: Math.max(0, w.total - w.booked), seats: Array.from({ length: w.total }, (_, i) => i < w.booked) };
                })}
                zeit={zeit}
                preis={`CHF ${e.price}`}
                wa={wa}
              />
            </Texte>
          ) : (
            <Leer bild="kalender" titel={t("keineTermineTitel")} text={t("keineTermine")}>
              <a className="btn btn-tq" href={buildWhatsAppUrl(wa, t("waFrage"))} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={14} />
                <span>{t("fragePerWhatsapp")}</span>
              </a>
            </Leer>
          )}
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <SektionsKopf nr="03" label={t("kosten")} titel={t("preise")} />
          <div className="cards3">
            {preise.map(([label, preis, text]) => (
              <div className="pr rv" key={label}>
                <span className="label">{label}</span>
                <span className="serif">{preis}</span>
                <span className="mute">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap kw-faq">
          <div>
            <span className="rv">
              <span className="label sec-label">
                <b>04</b>
                <i />
                {t("eltern")}
              </span>
            </span>
            <h2 className="serif h2 rv mt-[22px]">{t("fragenVonEltern")}</h2>
          </div>
          <Akkordeon
            className="rv"
            eintraege={[
              { q: t("gehtEsUmsErgebnis"), a: t("gehtEsUmsErgebnisA") },
              { q: t("vorkenntnisse"), a: t("vorkenntnisseA") },
              { q: t("mussMeinKindJeden"), a: t("neinJederNachmittagIst") },
              { q: t("wasSollMeinKind"), a: t("kleiderDieSchmutzigWerden") },
              { q: t("wasIstMitAllergien"), a: t("sagtEsUnsBei") },
              { q: t("kannEinGeschwisterkindMitkommen"), a: t("gerneWennEsMindestens") },
            ]}
          />
        </div>
        <div className="wrap">
          <AnfrageHinweis titel={t("lieberEinenKindergeburtstag")} text={t("zweiStundenBastelnMit")} knopf={t("geburtstagAnfragen")} href="/anfrage?kurs=kindergeburtstag-im-atelier" />
        </div>
      </section>
    </main>
  );
}
