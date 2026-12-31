"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent } from "react";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { bildAus } from "@/lib/bilder";
import type { Course, Sichtbarkeit } from "@/lib/data/types";
import { aehnlicheKurse, chf, hatDetailseite, KURSARTEN, kurseSortieren, kursHref, kursKarte, ZIELGRUPPEN } from "@/lib/kurse";
import { slugify } from "@/lib/slug";
import { kontaktAnsicht } from "@/lib/kontakt";
import { ART_FARBE, personVonId, TECHNIKEN, technikVonId } from "@/lib/techniken";
import { BRAUCHT_DATUM, leererKurs, neueId, zielgruppeUmschalten } from "@/lib/verwaltung/vorlagen";
import { Abschnitt, Flaeche, Hinweis, Leer, PersonWahl, SchalterZeile, useZiehen, VorschauLabel, Wahlknopf, Zaehler, ZahlFeld, ZeilenKnoepfe } from "./bausteine";
import { BilderFeld } from "./BilderFeld";
import { Bauplan, EditorRahmen } from "./EditorRahmen";
import { Speicherleiste } from "./Speicherleiste";
import { useAbschnitt, useEntwurf, useKrume } from "./useEntwurf";
import { useLoeschen } from "./useLoeschen";
import { useVerwaltung } from "./Verwaltung";
import { Vorschau } from "./Vorschau";

const REITER = ["basis", "termin", "preis", "inhalt", "bilder", "leitung", "sicht"] as const;
const MAX_TITEL = 60;
const MAX_TEXT = 220;
type Fehler = { titel?: boolean; datum?: boolean; zeit?: "falsch" | "fehlt" };

/** id = bestehender Kurs, kopie = neuer Kurs mit den Angaben eines anderen, beides leer = neu. */
export function KursEditor({ id, kopie }: { id?: string; kopie?: string }) {
  const t = useTranslations("verwaltung.kurs");
  const { store } = useVerwaltung();
  const da = store.courses.find((c) => c.id === (id ?? kopie));
  if (id && !da) {
    return (
      <Flaeche titel={t("bearbeiten")} text="">
        <Leer bild="liste" titel={t("gibtsNicht")} text="">
          <Link className="btn btn-tq btn-a" href="/verwaltung/kurse">
            <span>{t("zurListe")}</span>
          </Link>
        </Leer>
      </Flaeche>
    );
  }
  return <Formular vorlage={da} istKopie={!id && !!da} key={id ?? kopie ?? "neu"} />;
}

function Formular({ vorlage, istKopie }: { vorlage?: Course; istKopie: boolean }) {
  const t = useTranslations("verwaltung.kurs");
  const f = useTranslations("verwaltung.kurs.feld");
  const ed = useTranslations("verwaltung.editor");
  const p = useTranslations("verwaltung.plaetze");
  const d = useTranslations("daten");
  const { store, heute, tun, melden, verlassen } = useVerwaltung();
  const router = useRouter();
  const loeschen = useLoeschen();
  const { e, setze, aendere, gespeichert, adresseGeben, offen } = useEntwurf<Course>(
    () =>
      !vorlage
        ? leererKurs()
        : istKopie
          ? { ...vorlage, id: neueId("n"), slug: "", oldSlugs: [], title: t("kopie", { titel: vorlage.title }).slice(0, MAX_TITEL), booked: 0, status: "draft", home: false }
          : vorlage,
    istKopie ? (x) => ({ ...leererKurs(), id: x.id }) : undefined,
  );
  const [fehler, setFehler] = useState<Fehler>({});
  const [vorschau, setVorschau] = useState(false);
  const { aktiv, springen } = useAbschnitt(REITER);
  const schritte = useZiehen(e.ablauf, (ablauf) => setze({ ablauf }));

  const imStore = store.courses.find((c) => c.id === e.id);
  const neu = !imStore;
  useKrume(e.title || t("neu"));

  const k = kursKarte(e, d);
  const technik = technikVonId(e.tech);
  const summe = (parseFloat(e.pK) || 0) + (parseFloat(e.pM) || 0);
  const preis = summe > 0 ? chf(summe) : t(e.kind === "event" ? "gratis" : "ohnePreis");
  const titelbild = bildAus(e.imgs[0]);
  const schrittSetzen = (i: number, teil: Partial<Course["ablauf"][number]>) => setze({ ablauf: e.ablauf.map((x, j) => (j === i ? { ...x, ...teil } : x)) });

  // Was nach dem Speichern online wäre, für "Erscheint auf" und die ähnlichen Kurse.
  const online = kurseSortieren([...store.courses.filter((c) => c.id !== e.id && c.status === "on" && (!c.date || c.date >= heute)), e]);
  const vorbei = !!e.date && e.date < heute;
  const orte = [
    vorbei && t("wo.kursseiteVorbei"),
    !vorbei && t("wo.kursseite", { monat: k.monatName }),
    !vorbei && e.kind === "werkstatt" && t("wo.werkstatt"),
    !vorbei && e.kind === "gruppe" && t("wo.anfrage"),
    !vorbei && technik && t("wo.technik", { name: technik.name }),
    !vorbei && e.home && e.date && t("wo.start"),
    !vorbei && online.find((c) => c.date)?.id === e.id && t("wo.menue"),
  ].filter((x): x is string => !!x);

  const speichern = async (status: Sichtbarkeit) => {
    const x: Fehler = {};
    if (!e.title.trim()) x.titel = true;
    if (!e.date && BRAUCHT_DATUM.includes(e.kind) && status === "on") x.datum = true;
    if (!e.t0 !== !e.t1) x.zeit = "fehlt";
    else if (e.t0 && e.t1 <= e.t0) x.zeit = "falsch";
    setFehler(x);
    if (Object.keys(x).length) {
      melden(ed("pruefen"));
      springen(x.titel ? "basis" : "termin");
      document.getElementById(x.titel ? "kurs-titel" : x.datum ? "kurs-datum" : "kurs-bis")?.focus({ preventScroll: true });
      return;
    }
    const kurs: Course = { ...e, title: e.title.trim(), status };
    aendere((alt) => ({ ...alt, title: alt.title.trim(), status }));
    if (!(await tun({ art: "kurs.speichern", kurs }))) return;
    gespeichert(kurs);
    if (neu) adresseGeben("/verwaltung/kurse");
    melden(status === "on" ? t("gespeichertOnline", { titel: kurs.title }) : ed("entwurfGespeichert"));
  };

  const etikett = (key: "incl" | "bring") => (
    <div className="f">
      <label htmlFor={`kurs-${key}`}>
        {f(key === "incl" ? "inklusive" : "mitbringen")} <small>{f("enter")}</small>
      </label>
      <div className="tags2">
        {e[key].map((x, i) => (
          <span className="tg" key={`${x}-${i}`}>
            {x}
            <button type="button" onClick={() => setze({ [key]: e[key].filter((_, j) => j !== i) })} aria-label={ed("entfernen")}>
              <Ico n="schliessen" s={11} />
            </button>
          </span>
        ))}
        <input
          id={`kurs-${key}`}
          type="text"
          maxLength={160}
          placeholder={f(key === "incl" ? "inklusivePh" : "mitbringenPh")}
          onKeyDown={(ev: KeyboardEvent<HTMLInputElement>) => {
            const wert = ev.currentTarget.value.trim();
            if (ev.key === "Enter") {
              ev.preventDefault();
              if (wert) setze({ [key]: [...e[key], wert] });
              ev.currentTarget.value = "";
            } else if (ev.key === "Backspace" && !ev.currentTarget.value && e[key].length) {
              setze({ [key]: e[key].slice(0, -1) });
            }
          }}
          // Angefangenes nicht verlieren, wenn jemand weiterklickt statt Enter zu drücken
          onBlur={(ev) => {
            const wert = ev.currentTarget.value.trim();
            if (wert) setze({ [key]: [...e[key], wert] });
            ev.currentTarget.value = "";
          }}
        />
      </div>
    </div>
  );

  return (
    <>
      <Flaeche titel={t(neu ? "neu" : "bearbeiten")} text={t("text")}>
        <EditorRahmen
          vorschau={
            <>
              <VorschauLabel text={t("aufbau")} />
              <Bauplan typ="kurs" />
              <VorschauLabel text={ed("soSieht")} live={ed("jetzt")} />
              <div className="pc2" data-zc="karte">
                <div className="pc2-m">
                  {titelbild && (
                    <span className="crop">
                      <Bild bild={titelbild} alt="" sizes="320px" />
                    </span>
                  )}
                  {k.dated && (
                    <span className="pc2-d">
                      <b>{k.day}</b>
                      <small>{k.mon}</small>
                    </span>
                  )}
                </div>
                <div className="pc2-b">
                  <small>
                    <i className="dot" style={{ background: k.color }} />
                    {k.techName}
                    <i className="sep" />
                    {k.aud || d("zielgruppe.all")}
                  </small>
                  <b>{k.title}</b>
                  <small>{k.dated ? `${k.wd}, ${k.time}` : k.time}</small>
                  <span className="pc2-f">
                    <span>{k.free}</span>
                    <span>{preis}</span>
                  </span>
                </div>
              </div>
              <VorschauLabel text={t("erscheint")} />
              <div className="where">
                {orte.map((o) => (
                  <span className={clsx("w", e.status !== "on" && "off")} key={o}>
                    <Ico n="haken" s={13} />
                    {o}
                  </span>
                ))}
              </div>
              <Hinweis>{t("hinweis")}</Hinweis>
              <button type="button" className="btn btn-ghost btn-a btn-block" onClick={() => setVorschau(true)}>
                <Ico n="vergroessern" s={15} />
                <span>{ed("ganzeSeite")}</span>
              </button>
              <VorschauLabel text={t("posts")} />
              {neu ? (
                <Hinweis ico="instagram">{t("postsNachSpeichern")}</Hinweis>
              ) : (
                <Link className="btn btn-tq btn-a btn-block" href={`/verwaltung/posts?kurs=${e.id}`}>
                  <Ico n="instagram" s={15} />
                  <span>{t("postsErstellen")}</span>
                </Link>
              )}
            </>
          }
        >
          <nav className="etabs" aria-label={t("abschnitte")}>
            {REITER.map((r) => (
              <button type="button" className={clsx("etab", aktiv === r && "is-on")} aria-current={aktiv === r || undefined} onClick={() => springen(r)} key={r}>
                {t(`tab.${r}`)}
              </button>
            ))}
          </nav>

          <Abschnitt id="e-basis" nr={1} zonen="kopf karte" titel={t("basis.titel")} text={t("basis.text")} wo={t("basis.wo")}>
            <div className="fg">
              <label className="f full">
                <span>
                  {f("titel")} <small>{f("zeichen", { n: e.title.length, max: MAX_TITEL })}</small>
                </span>
                <input id="kurs-titel" className={clsx("in", fehler.titel && "err")} type="text" maxLength={MAX_TITEL} value={e.title} onChange={(ev) => setze({ title: ev.target.value })} placeholder={f("titelPh")} aria-invalid={fehler.titel} autoFocus={neu} />
                {fehler.titel && !e.title.trim() && <span className="errt">{f("titelFehlt")}</span>}
              </label>
              <div className="f full" role="group" aria-label={f("art")}>
                <span>{f("art")}</span>
                <div className="segs">
                  {KURSARTEN.map((a) => (
                    <Wahlknopf an={e.kind === a} farbe={ART_FARBE[a]} onWahl={() => setze({ kind: a })} key={a}>
                      {d(`art.${a}`)}
                    </Wahlknopf>
                  ))}
                </div>
                <div className="mt-2">
                  <Hinweis>{f(`artHilfe.${e.kind}`)}</Hinweis>
                </div>
              </div>
              <div className="f full" role="group" aria-label={f("technik")}>
                <span>
                  {f("technik")} <small>{f("technikInfo")}</small>
                </span>
                <div className="segs">
                  <Wahlknopf an={!e.tech} farbe="var(--line-2)" onWahl={() => setze({ tech: "" })}>
                    {f("keine")}
                  </Wahlknopf>
                  {TECHNIKEN.map((x) => (
                    <Wahlknopf an={e.tech === x.id} farbe={x.farbe} onWahl={() => setze({ tech: x.id })} key={x.id}>
                      {x.name}
                    </Wahlknopf>
                  ))}
                </div>
              </div>
              <div className="f full" role="group" aria-label={f("fuer")}>
                <span>
                  {f("fuer")} <small>{f("fuerInfo")}</small>
                </span>
                <div className="segs">
                  {ZIELGRUPPEN.map((a) => (
                    <Wahlknopf an={e.aud.includes(a)} onWahl={() => setze({ aud: zielgruppeUmschalten(e.aud, a) })} key={a}>
                      {d(`zielgruppe.${a}`)}
                    </Wahlknopf>
                  ))}
                </div>
              </div>
              <label className="f full">
                <span>
                  {f("kurz")} <small>{f("zeichen", { n: e.desc.length, max: MAX_TEXT })}</small>
                </span>
                <textarea className="in" rows={3} maxLength={MAX_TEXT} value={e.desc} onChange={(ev) => setze({ desc: ev.target.value })} placeholder={f("kurzPh")} />
              </label>
            </div>
          </Abschnitt>

          <Abschnitt id="e-termin" nr={2} zonen="box karte" titel={t("termin.titel")} text={t("termin.text")} wo={t("termin.wo")}>
            <div className="fg fg3">
              <label className="f">
                <span>{f("datum")}</span>
                <input id="kurs-datum" className={clsx("in", fehler.datum && !e.date && "err")} type="date" value={e.date} onChange={(ev) => setze({ date: ev.target.value })} aria-invalid={fehler.datum && !e.date} />
                {fehler.datum && !e.date && <span className="errt">{f("datumFehlt")}</span>}
              </label>
              <label className="f">
                <span>{f("von")}</span>
                <input className="in" type="time" value={e.t0} onChange={(ev) => setze({ t0: ev.target.value })} />
              </label>
              <label className="f">
                <span>{f("bis")}</span>
                <input id="kurs-bis" className={clsx("in", fehler.zeit && "err")} type="time" value={e.t1} onChange={(ev) => setze({ t1: ev.target.value })} aria-invalid={!!fehler.zeit} />
                {fehler.zeit && <span className="errt">{f(fehler.zeit === "fehlt" ? "zeitFehlt" : "zeitFalsch")}</span>}
              </label>
              <div className="f">
                <span>{f("total")}</span>
                <Zaehler
                  anzeige={e.total}
                  minus={e.total > 0 ? () => setze({ total: e.total - 1, booked: Math.min(e.booked, e.total - 1) }) : null}
                  plus={e.total < 500 ? () => setze({ total: e.total + 1 }) : null}
                  textMinus={f("weniger")}
                  textPlus={f("mehr")}
                />
              </div>
              <div className="f">
                <span>{f("vergeben")}</span>
                <Zaehler anzeige={e.booked} minus={e.booked > 0 ? () => setze({ booked: e.booked - 1 }) : null} plus={e.booked < e.total ? () => setze({ booked: e.booked + 1 }) : null} textMinus={p("frei")} textPlus={p("vergeben")} />
              </div>
              <div className="f">
                <span>{f("aufWebsite")}</span>
                <span className="td-a pt-2">{k.free}</span>
              </div>
            </div>
          </Abschnitt>

          <Abschnitt id="e-preis" nr={3} zonen="box karte" titel={t("preis.titel")} text={t("preis.text")} wo={t("preis.wo")}>
            <div className="fg fg3">
              <label className="f">
                <span>{f("kurs")}</span>
                <ZahlFeld chf wert={e.pK} onWert={(pK) => setze({ pK })} placeholder="0" />
              </label>
              <label className="f">
                <span>{f("material")}</span>
                <ZahlFeld chf wert={e.pM} onWert={(pM) => setze({ pM })} placeholder="0" />
              </label>
              <div className="f">
                <span>{f("summe")}</span>
                <div className="sum3">
                  <span>{f("proPerson")}</span>
                  <b>{preis}</b>
                </div>
              </div>
            </div>
          </Abschnitt>

          <Abschnitt id="e-inhalt" nr={4} zonen="inhalt" titel={t("inhalt.titel")} text={t("inhalt.text")} wo={t("inhalt.wo")}>
            <div className="f">
              <span>{f("ablauf")}</span>
            </div>
            <div className="rep mt-2 mb-3">
              {e.ablauf.map((r, i) => (
                <div className="rep-r" key={i} {...schritte.zeile(i)}>
                  <span className="grip" {...schritte.griff(i)} title={ed("ziehen")}>
                    <Ico n="griff" s={14} />
                  </span>
                  <input className="in" type="time" value={r.t} onChange={(ev) => schrittSetzen(i, { t: ev.target.value })} aria-label={f("schrittZeit")} />
                  <input className="in" type="text" maxLength={120} value={r.h} onChange={(ev) => schrittSetzen(i, { h: ev.target.value })} placeholder={f("schritt")} aria-label={f("schritt")} />
                  <input className="in" type="text" maxLength={400} value={r.d} onChange={(ev) => schrittSetzen(i, { d: ev.target.value })} placeholder={f("schrittText")} aria-label={f("schrittText")} />
                  <ZeilenKnoepfe liste={e.ablauf} i={i} onNeu={(ablauf) => setze({ ablauf })} onWeg={() => setze({ ablauf: e.ablauf.filter((_, j) => j !== i) })} />
                </div>
              ))}
            </div>
            <button type="button" className="addl" onClick={() => setze({ ablauf: [...e.ablauf, { t: "", h: "", d: "" }] })}>
              <Ico n="plus" s={14} />
              <span>{f("schrittNeu")}</span>
            </button>
            <div className="fg mt-[22px]">
              {etikett("incl")}
              {etikett("bring")}
            </div>
          </Abschnitt>

          <Abschnitt id="e-bilder" nr={5} zonen="bild karte" titel={t("bilder.titel")} text={t("bilder.text")} wo={t("bilder.wo")}>
            <BilderFeld bilder={e.imgs} onNeu={(fn) => aendere((alt) => ({ ...alt, imgs: fn(alt.imgs) }))} />
          </Abschnitt>

          <Abschnitt id="e-leitung" nr={6} zonen="leitung" titel={t("leitung.titel")} text={t("leitung.text")} wo={t("leitung.wo")}>
            <PersonWahl wert={e.lead} onWahl={(lead) => setze({ lead })} />
          </Abschnitt>

          <Abschnitt id="e-sicht" nr={7} titel={t("sicht.titel")} wo={t("sicht.wo")} nirgends>
            <SchalterZeile an={e.home} onWechsel={() => setze({ home: !e.home })} titel={t("start")} text={t("startText")} />
            <SchalterZeile an={e.similar} onWechsel={() => setze({ similar: !e.similar })} titel={t("aehnlich")} text={t("aehnlichText")} />
          </Abschnitt>
        </EditorRahmen>
      </Flaeche>
      <Speicherleiste
        neu={neu}
        offen={offen}
        live={imStore?.status === "on" ? kursHref(imStore) : null}
        speichern={t(imStore?.status === "on" ? "speichern" : "veroeffentlichen")}
        onSpeichern={() => speichern("on")}
        onEntwurf={() => speichern("draft")}
        onVorschau={() => setVorschau(true)}
        onLoeschen={() => (neu ? verlassen(() => router.push("/verwaltung/kurse")) : loeschen({ typ: "kurs", kurs: imStore }, "/verwaltung/kurse"))}
      />
      {vorschau && (
        <Vorschau
          entwurf={{ typ: "kurs", kurs: e, aehnliche: e.similar ? aehnlicheKurse(e, online) : [], wa: kontaktAnsicht(store.contact).wa, leitung: store.contact.personen[personVonId(e.lead).key] }}
          pfad={hatDetailseite(e) ? `/kurse/${slugify(e.title) || "neu"}` : kursHref(e)}
          text={t(hatDetailseite(e) ? "vorschau" : "vorschauAnfrage")}
          onZu={() => setVorschau(false)}
        />
      )}
    </>
  );
}
