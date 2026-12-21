import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { KursKachel } from "@/components/kurse/KursKachel";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Bild } from "@/components/ui/Bild";
import { FotoFolgt } from "@/components/ui/FotoFolgt";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { Scrib } from "@/components/ui/Scrib";
import { SektionsKopf } from "@/components/ui/SektionsKopf";
import { TechnikZeichnung } from "@/components/ui/TechnikZeichnung";
import { Link } from "@/i18n/navigation";
import { BILDER } from "@/lib/bilder";
import { kursKarten } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { TECHNIK_SEITE, TECHNIKEN, technikVonSlug } from "@/lib/techniken";

type Props = PageProps<"/[locale]/techniken/[slug]">;

export const generateStaticParams = () => TECHNIKEN.map((x) => ({ slug: x.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = technikVonSlug((await params).slug);
  if (!x) return {};
  const t = await getTranslations("techniken");
  return seo({ titel: x.name, beschreibung: t(`kurz.${x.id}`), pfad: `/techniken/${x.slug}`, bild: x.bild ? BILDER[x.bild].src : undefined });
}

export default async function TechnikPage({ params }: Props) {
  const { slug } = await params;
  const x = technikVonSlug(slug);
  if (!x) notFound();
  const [s, t, kurse] = await Promise.all([getTranslations(`techniken.seite.${x.id}`), getTranslations("techniken.allgemein"), kursKarten((c) => c.tech === x.id)]);
  const { gross, klein, galerie, schritte } = TECHNIK_SEITE[x.id];
  const fakten: [IcoName, string][] = [
    ["personen", s("fuer")],
    ["uhr", s("dauer")],
    ["palette", s("preis")],
  ];
  return (
    <main className="s-technik" id="inhalt">
      <section className="aq-head">
        <div className="wrap">
          <nav className="crumb enter" aria-label={t("brotkrumen")}>
            <Link href="/techniken">{(await getTranslations("techniken"))("techniken")}</Link>
            <Ico n="chevronRechts" s={11} />
            <span>{x.name}</span>
          </nav>
          <div className="aq-grid">
            <div className="aq-l">
              <span className="label sec-label">
                <b>{String(TECHNIKEN.indexOf(x) + 1).padStart(2, "0")}</b>
                <i />
                {t("technik")}
              </span>
              <h1 className="serif aq-h enter">
                <em>{x.name}</em>
              </h1>
              <p className="aq-p enter">{s("text")}</p>
              {s.has("hinweis") && (
                <p className="aq-note enter">
                  <Ico n="sonneGross" s={14} />
                  <span>{s("hinweis")}</span>
                </p>
              )}
              <div className="metas enter">
                {fakten.map(([ico, text]) => (
                  <span key={ico}>
                    <Ico n={ico} s={14} /> {text}
                  </span>
                ))}
              </div>
              <div className="actions enter">
                <a className="btn btn-tq" href="#termine">
                  <span>{t("termineAnsehen")}</span>
                  <Ico n="pfeil" s={14} />
                </a>
                <Link className="tl" href={`/anfrage?technik=${x.slug}`}>
                  <span>{t("kursAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                  <Scrib />
                </Link>
              </div>
            </div>
            <div className="aq-r enter">
              {gross ? (
                <figure className="crop aq-big">
                  <Bild k={gross} sofort sizes="(max-width: 1080px) 80vw, 560px" />
                </figure>
              ) : (
                <figure className="tart aq-big" style={{ "--c": x.farbe }}>
                  <TechnikZeichnung id={x.id} fleck="tb blob" />
                </figure>
              )}
              {klein ? (
                <figure className="crop aq-small">
                  <Bild k={klein} sizes="(max-width: 720px) 92vw, (max-width: 1080px) 45vw, 420px" />
                  <span className="cap">{s("klein")}</span>
                </figure>
              ) : (
                <FotoFolgt className="aq-small" label={t("fotoFolgt")} idee={s("klein")} />
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <SektionsKopf nr="02" label={t("inhalt")} titel={t("wasDuLernst")} />
          <ul className="learn">
            {schritte.map((ico, i) => (
              <li className="rv" key={ico}>
                <span className="ln">{`0${i + 1}`}</span>
                <Ico n={ico} s={18} />
                <b>{s(`schritte.${i + 1}.titel`)}</b>
                <span>{s(`schritte.${i + 1}.text`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="sec-s pt-0 scroll-mt-20" id="termine">
        <div className="wrap">
          <SektionsKopf nr="03" label={t("termine")} titel={t("aktuelleKurse")} link={{ href: "/kurse", text: t("alleKurse") }} />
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
              <p className="serif emp-title">{t("keinTerminTitel")}</p>
              <p className="emp-text">{t("keinTerminText")}</p>
              <div className="emp-act">
                <Link className="btn btn-tq" href={`/anfrage?technik=${x.slug}`}>
                  <span>{t("kursAnfragen")}</span>
                  <Ico n="pfeil" s={14} />
                </Link>
              </div>
            </div>
          )}
          <AnfrageHinweis titel={t("keinTerminPasst")} text={s("anfrage")} knopf={t("kursAnfragen")} href={`/anfrage?technik=${x.slug}`} />
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <SektionsKopf nr="04" label={t("arbeiten")} titel={t("ausDemAtelier")} />
          <div className="gal3">
            {[0, 1, 2].map((i) =>
              galerie[i] ? (
                <figure className="crop rv-img" key={i}>
                  <Bild k={galerie[i]} sizes="(max-width: 720px) 125vw, 620px" />
                  <span className="cap">{s(`galerie.${i + 1}`)}</span>
                </figure>
              ) : (
                <FotoFolgt className="rv-img" label={t("fotoFolgt")} idee={s(`galerie.${i + 1}`)} key={i} />
              ),
            )}
          </div>
        </div>
      </section>
      <section className="sec-s pt-0">
        <div className="wrap">
          <SektionsKopf nr="05" label={t("entdecken")} titel={t("weitereTechniken")} />
          <div className="others">
            {TECHNIKEN.filter((y) => y.id !== x.id).map((y) => (
              <Link className="oth rv" href={`/techniken/${y.slug}`} style={{ "--c": y.farbe }} key={y.id}>
                <i />
                <span className="serif">{y.name}</span>
                <Ico n="pfeil" s={14} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
