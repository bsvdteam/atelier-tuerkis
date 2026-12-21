import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Akkordeon } from "@/components/ui/Akkordeon";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Bild } from "@/components/ui/Bild";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { PersonKontaktLinks } from "@/components/ui/KontaktLeute";
import { LinkKopieren } from "@/components/ui/LinkKopieren";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { Link } from "@/i18n/navigation";
import type { PersonKontakt } from "@/lib/data/types";
import type { KursDetail, KursKarte } from "@/lib/kurse";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { KalenderMenu } from "./KalenderMenu";
import { KursGalerie } from "./KursGalerie";
import { KursKachel } from "./KursKachel";
import { MobilLeiste } from "./MobilLeiste";
import { Punkte } from "./Plaetze";

const FRAGEN = [
  ["ichHabeSoEtwas", "jaDieKurseSind"],
  ["kannIchJemandenMitnehmen", "gerneSchreibUnsEinfach"],
  ["wasPassiertWennDer", "wirSetzenDichAuf"],
  ["kannIchDenKurs", "jaMitEinemGutschein"],
];
const WISSEN: [IcoName, string, string][] = [
  ["kalender", "abmeldung", "bisXTageVorher"],
  ["person", "zugang", "stufenlosErreichbarBitteErgaenzen"],
  ["stuhl", "anreise", "xMinutenZuFuss"],
  ["parkplatz", "parkieren", "parkplaetzeVorDemHaus"],
];

/** Die Kursseite. Website und Verwaltungs-Vorschau zeigen genau diese Komponente. */
export function KursAnsicht({ k, aehnliche, wa, leitung }: { k: KursDetail; aehnliche: KursKarte[]; wa: string; leitung?: PersonKontakt }) {
  const t = useTranslations("kurs");
  const d = useTranslations("daten");
  const voll = k.total > 0 && k.frei === 0;
  const buchen = buildWhatsAppUrl(wa, t(k.vorbei ? "waVorbei" : k.kind === "event" ? "waEvent" : voll ? "waWarteliste" : "waAnmelden", { kurs: k.title, wann: k.wann }));
  const fakten: [IcoName, string, string][] = [
    ["kalender", k.datumKurz, k.zeit],
    ["uhr", k.dauer, k.beginn],
    ["personen", k.gruppe, k.freiText],
    ["ort", t("imAtelier"), t("allesVorOrt")],
  ];
  return (
    <main className="s-kurs" id="inhalt">
      <section className="kd-top">
        <div className="wrap">
          <nav className="crumb enter" aria-label={t("brotkrumen")}>
            <Link href="/kurse">{t("kurse")}</Link>
            <Ico n="chevronRechts" s={11} />
            {k.technik && (
              <>
                <Link href={k.technik.href}>{k.technik.name}</Link>
                <Ico n="chevronRechts" s={11} />
              </>
            )}
            <span>{k.title}</span>
          </nav>
          <div className="kd">
            <div className="kd-l">
              <KursGalerie bilder={k.bilder} farbe={k.color} />
              <div className="kd-head">
                <div className="pills">
                  {k.pills.map((p) => (
                    <span className={clsx("pill", !p.dot && "pill-n")} key={p.name}>
                      {p.dot && <i className="dot" style={{ background: k.color }} />}
                      {p.name}
                    </span>
                  ))}
                </div>
                <h1 className="serif kd-h">
                  {k.titelAnfang} <em>{k.titelEnde}</em>
                </h1>
                <p className="kd-lead">{k.desc}</p>
                <div className="facts4">
                  {fakten.map(([ico, gross, klein]) => (
                    <div key={ico}>
                      <Ico n={ico} s={18} />
                      <span>
                        <b className="tracking-[-0.01em] whitespace-nowrap">{gross}</b>
                        <span>{klein}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {k.ablauf.length > 0 && (
                <div className="kd-sec">
                  <h2 className="serif kd-h2 rv">{k.ablaufTitel}</h2>
                  <ol className="plan">
                    {k.ablauf.map((r, i) => (
                      <li className="rv" key={i}>
                        <span className="pl-t serif">{r.t}</span>
                        <span className="pl-d">
                          <b>{r.h}</b>
                          <span>{r.d}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {k.incl.length + k.bring.length > 0 && (
                <div className={clsx("kd-sec two", !(k.incl.length && k.bring.length) && "is-one")}>
                  {(
                    [
                      ["inklusive", "haken", k.incl],
                      ["mitbringen", "pinsel", k.bring],
                    ] as const
                  ).map(
                    ([titel, ico, liste]) =>
                      liste.length > 0 && (
                        <div className="rv" key={titel}>
                          <h3 className="label">{t(titel)}</h3>
                          <ul className="ticks">
                            {liste.map((x, i) => (
                              <li key={i}>
                                <Ico n={ico} s={14} />
                                <span>{x}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ),
                  )}
                </div>
              )}
              <div className="kd-sec">
                <h2 className="serif kd-h2 rv">{t("kursleitung")}</h2>
                <div className="lead-c rv">
                  <figure className="lead-ph relative">
                    <Bild bild={{ src: k.person.photo }} alt={k.person.name} sizes="(max-width: 720px) 92vw, 180px" />
                  </figure>
                  <div className="lead-b">
                    <span className="serif">{k.person.name}</span>
                    <span className="label">{d(`person.${k.person.key}.rolle`)}</span>
                    <p>{d(`person.${k.person.key}.bio`)}</p>
                    {leitung && <PersonKontaktLinks tel={leitung.tel} mail={leitung.mail} klasse="pk" />}
                    <Link className="tl" href={`/kurse?mit=${k.person.key}`}>
                      <span>{t("alleKurseVon", { name: k.person.name })}</span>
                      <Ico n="pfeil" s={14} />
                      <Scrib />
                    </Link>
                  </div>
                </div>
              </div>
              <div className="kd-sec">
                <h2 className="serif kd-h2 rv">{t("gutZuWissen")}</h2>
                <div className="knows rv">
                  {WISSEN.map(([ico, titel, text]) => (
                    <div className="kn" key={titel}>
                      <Ico n={ico} s={18} />
                      <span>
                        <b>{t(titel)}</b>
                        <span>{t(text)}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="kd-sec">
                <h2 className="serif kd-h2 rv">{t("haeufigeFragen")}</h2>
                <Akkordeon className="rv" eintraege={FRAGEN.map(([q, a]) => ({ q: t(q), a: t(a) }))} />
              </div>
            </div>
            <aside className="kd-r">
              <div className="bk">
                <div className="bk-date">
                  <span className="label">{k.wochentag}</span>
                  <span className="serif bk-d">{k.datumLang}</span>
                  <span className="mute">{`${k.t0 ? k.zeit : t("wirFindenTermin")} · Atelier Türkis`}</span>
                </div>
                {k.vorbei && (
                  <div className="bk-seats">
                    <b>{t("terminVorbei")}</b>
                  </div>
                )}
                {k.total > 0 && !k.vorbei && (
                  <div className="bk-seats">
                    <Punkte seats={k.seats} />
                    <span>
                      <b>{t("freiVon", { frei: k.frei, total: k.total })}</b> {t("plaetzenFrei")}
                    </span>
                  </div>
                )}
                <dl className="bk-price">
                  <div>
                    <dt>{t("kurs")}</dt>
                    <dd>{k.preisKurs}</dd>
                  </div>
                  <div>
                    <dt>{t("material")}</dt>
                    <dd>{k.preisMaterial}</dd>
                  </div>
                  <div className="bk-total">
                    <dt>{t("total")}</dt>
                    <dd className="serif">{k.preisTotal}</dd>
                  </div>
                </dl>
                <a className="btn btn-tq btn-block" href={buchen} target="_blank" rel="noopener">
                  <Ico n="whatsapp" s={16} />
                  <span>{k.knopf}</span>
                </a>
                {k.dated && k.t0 && k.t1 && !k.vorbei && <KalenderMenu termin={{ id: k.id, title: k.title, date: k.date, t0: k.t0, t1: k.t1 }} />}
                <div className="bk-mini">
                  <LinkKopieren text={t("linkKopieren")} fertig={t("linkKopiert")} />
                  <a className="tl" href={buildWhatsAppUrl(wa, t("waFrage", { kurs: k.title }))} target="_blank" rel="noopener">
                    <span>{t("frageStellen")}</span>
                    <Ico n="whatsapp" s={13} />
                  </a>
                </div>
              </div>
              <ol className="next3">
                {["duSchreibstUnsPer", "wirBestaetigenDeinenPlatz", "duKommstVorbeiAlles"].map((x, i) => (
                  <li key={x}>
                    <i>{i + 1}</i>
                    <span>{t(x)}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      </section>
      {aehnliche.length > 0 && (
        <section className="sec-s">
          <div className="wrap">
            <SektionsKopf nr={t("mehr")} label={t("aehnlicheKurse")} titel={t.rich("aehnlicheKurse2", rich)} link={{ href: "/kurse", text: t("alleKurse") }} />
            <div className="cards3">
              {aehnliche.map((c) => (
                <KursKachel c={c} key={c.id} />
              ))}
            </div>
            <AnfrageHinweis titel={t("lieberEinEigenerTermin")} text={t("fuerDeineGruppePlanen")} knopf={t("kursAnfragen")} />
          </div>
        </section>
      )}
      <MobilLeiste>
        <span>
          <b>{k.datumKurz}</b>
          <span className="mute">{`${k.preisTotal} · ${k.freiKurz}`}</span>
        </span>
        <a className="btn btn-tq btn-sm" href={buchen} target="_blank" rel="noopener">
          <Ico n="whatsapp" s={14} />
          <span>{t(k.vorbei ? "anfragen" : "anmelden")}</span>
        </a>
      </MobilLeiste>
    </main>
  );
}
