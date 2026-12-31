"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { PERSONEN } from "@/lib/techniken";
import type { Course, Workshop } from "@/lib/data/types";
import { datumsteile, plusTage } from "@/lib/zeit";
import { kursLuecken, produktLuecken } from "@/lib/verwaltung/luecken";
import { Flaeche, Leer, Zaehler } from "./bausteine";
import { startbildStand } from "./startbildStand";
import { useVerwaltung } from "./Verwaltung";

/** So viele Einträge zeigt «Noch ergänzen», bevor man aufklappt. */
const ZEIGEN = 6;
/** «Als Nächstes» zeigt alles in den nächsten sechs Wochen. */
const WOCHEN = 6;

export function Uebersicht({ stunde }: { stunde: number }) {
  const t = useTranslations("verwaltung");
  const u = useTranslations("verwaltung.uebersicht");
  const d = useTranslations("daten");
  const pr = useTranslations("verwaltung.produkt.block");
  const { store, heute, tun } = useVerwaltung();
  const [alleOffenen, setAlleOffenen] = useState(false);

  const online = store.courses.filter((c) => c.status === "on" && (!c.date || c.date >= heute));
  const datiert = online.filter((c) => c.date).sort((a, b) => `${a.date}${a.t0}`.localeCompare(`${b.date}${b.t0}`));
  const bis = plusTage(heute, WOCHEN * 7);
  const naechste = datiert.filter((c) => c.date! <= bis);
  const mittwoche = store.workshops.filter((w) => w.on && w.date >= heute && w.date <= bis).sort((a, b) => a.date.localeCompare(b.date));
  const werkstatt = store.courses.find((c) => c.kind === "werkstatt" && !c.date);
  // Die Kreativwerkstatt steht als eine Zeile beim nächsten Mittwoch, darunter aufklappbar alle Mittwoche.
  const zeilen: ({ typ: "kurs"; c: Course } | { typ: "werkstatt" })[] = naechste.map((c) => ({ typ: "kurs", c }));
  if (mittwoche.length) {
    const stelle = naechste.findIndex((c) => c.date! > mittwoche[0].date);
    zeilen.splice(stelle === -1 ? naechste.length : stelle, 0, { typ: "werkstatt" });
  }
  const imShop = store.products.filter((p) => p.status === "on").length;
  const frei = [...naechste, ...mittwoche].reduce((n, c) => n + Math.max(0, c.total - c.booked), 0);

  const entwuerfe = store.courses.filter((c) => c.status !== "on");
  const fastVoll = datiert.filter((c) => c.total > 0 && c.total - c.booked <= 1);
  const ohneThema = store.workshops.filter((w) => w.on && w.date >= heute && !w.theme.trim()).length;
  const namen = (l: { title: string }[]) => l.slice(0, 3).map((x) => x.title).join(", ") + (l.length > 3 ? " …" : "");
  const aufgaben = [
    entwuerfe.length > 0 && { titel: u("entwuerfe", { n: entwuerfe.length }), text: namen(entwuerfe), knopf: u("ansehen"), href: "/verwaltung/kurse?auswahl=entwurf" },
    fastVoll.length > 0 && { titel: u("fastVoll"), text: namen(fastVoll), knopf: u("pruefen"), href: "/verwaltung/kurse" },
    ohneThema > 0 && { titel: u("ohneThema"), text: u("ohneThemaText", { n: ohneThema }), knopf: u("planenKurz"), href: "/verwaltung/kreativwerkstatt" },
  ].filter((x) => x !== false);

  // Noch ergänzen: alles, was online ist und Lücken hat
  const offen = [
    ...online.map((c) => ({ id: c.id, href: `/verwaltung/kurse/${c.id}`, kurs: true, titel: c.title, fehlt: kursLuecken(c).map((x) => u(`luecke.${x}`)) })),
    ...store.products
      .filter((p) => p.status === "on")
      .map((p) => ({ id: p.id, href: `/verwaltung/produkte/${p.id}`, kurs: false, titel: p.title, fehlt: produktLuecken(p).map((x) => (x === "imgs" || x === "preis" ? u(`luecke.${x}`) : pr(`${x}.name`))) })),
  ].filter((x) => x.fehlt.length > 0);
  const zeigen = alleOffenen ? offen : offen.slice(0, ZEIGEN);

  const schnell: [IcoName, string, string][] = [
    ["kalender", "neuerKurs", "/verwaltung/kurse/neu"],
    ["etikett", "neuesProdukt", "/verwaltung/produkte/neu"],
    ["pinsel", "planen", "/verwaltung/kreativwerkstatt"],
  ];
  const bild = startbildStand(store.hero, heute);

  return (
    <Flaeche titel={t(`gruss.${stunde < 11 ? "morgen" : stunde < 18 ? "tag" : "abend"}`, { name: PERSONEN[0].name })} text={u("text")}>
      <div className="qa">
        {schnell.map(([ico, key, href]) => (
          <Link className="qa-b" href={href} key={key}>
            <span className="qa-i">
              <Ico n={ico} s={20} />
            </span>
            <span>
              <b>{u(key)}</b>
              <span>{u(`${key}Text`)}</span>
            </span>
          </Link>
        ))}
      </div>
      <div className="stats">
        {(
          [
            [online.length, u("kurseOnline", { n: online.length })],
            [frei, u("freiePlaetze")],
            [imShop, u("produkteImShop", { n: imShop })],
          ] as const
        ).map(([zahl, text]) => (
          <div className="stat" key={text}>
            <b>{zahl}</b>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <div className="dg">
        <div className="card">
          <div className="card-h">
            <h3>{u("naechstes")}</h3>
            <Link className="lnk" href="/verwaltung/kurse">
              <span>{u("alleTermine")}</span>
              <Ico n="pfeil" s={13} />
            </Link>
          </div>
          {zeilen.map((z) => {
            if (z.typ === "werkstatt") return <WerkstattZeile mittwoche={mittwoche} titel={werkstatt?.title || t("nav.werkstatt")} zeit={d("vonBis", { von: store.workshopSettings.t0, bis: store.workshopSettings.t1 })} key="werkstatt" />;
            const c = z.c;
            const x = datumsteile(c.date)!;
            const offen = c.total - c.booked;
            return (
              <div className="up" key={c.id}>
                <span className="up-d">
                  <b>{x.tag2}</b>
                  <small>{x.monatMittel}</small>
                </span>
                <Link className="up-t" href={`/verwaltung/kurse/${c.id}`}>
                  <b>{c.title}</b>
                  <small>{[c.t0 && d("vonBis", { von: c.t0, bis: c.t1 }), c.total > 0 ? (offen <= 0 ? t("plaetze.ausgebucht") : t("plaetze.noch", { n: offen })) : t("plaetze.ohne")].filter(Boolean).join(" · ")}</small>
                  {c.total > 0 && (
                    <span className="bar">
                      <i style={{ width: `${Math.round((c.booked / c.total) * 100)}%` }} />
                    </span>
                  )}
                </Link>
                {c.total > 0 && (
                  <Zaehler
                    anzeige={`${c.booked} / ${c.total}`}
                    minus={c.booked > 0 ? () => tun({ art: "kurs.plaetze", id: c.id, plus: -1 }) : null}
                    plus={offen > 0 ? () => tun({ art: "kurs.plaetze", id: c.id, plus: 1 }) : null}
                    textMinus={t("plaetze.frei")}
                    textPlus={t("plaetze.vergeben")}
                  />
                )}
              </div>
            );
          })}
          {zeilen.length === 0 && (
            <Leer bild="kalender" titel={u("keineTermine")} text={u("keineTermineText")} klein>
              <Link className="btn btn-ghost btn-a" href="/verwaltung/kurse/neu">
                <span>{u("kursErfassen")}</span>
              </Link>
            </Leer>
          )}
        </div>
        <div className="stack">
          <div className="card">
            <div className="card-h">
              <h3>{u("aufmerksamkeit")}</h3>
            </div>
            {aufgaben.map((a) => (
              <div className="att" key={a.titel}>
                <Ico n="warnung" s={16} />
                <span>
                  <b>{a.titel}</b>
                  <span>{a.text}</span>
                </span>
                <Link className="btn btn-ghost btn-a btn-att ml-auto" href={a.href}>
                  <span>{a.knopf}</span>
                </Link>
              </div>
            ))}
            {aufgaben.length === 0 && <Leer bild="erledigt" titel={u("erledigt")} text={u("erledigtText")} klein />}
            <div className="att">
              <Ico n="info" s={16} />
              <span>
                <b>{u("tipp")}</b>
                <span>{u("tippText")}</span>
              </span>
            </div>
          </div>
          <div className="card hb-tile">
            <div className="card-h">
              <h3>{u("startbild")}</h3>
              <Link className="lnk" href="/verwaltung/startbild">
                <span>{u("aendern")}</span>
                <Ico n="pfeil" s={13} />
              </Link>
            </div>
            <Link className="hb-t" href="/verwaltung/startbild">
              <span className="hb-img">
                <StartbildKlein src={bild.jetzt.src} pos={bild.jetzt.pos} />
              </span>
              <span>
                <b>{bild.jetzt.name}</b>
                <small>{store.hero.auto ? u("wechselt", { monat: bild.monat, name: bild.danach.name }) : u("fest")}</small>
              </span>
            </Link>
          </div>
        </div>
      </div>
      <div className="card mt-[18px]" id="ergaenzen">
        <div className="card-h">
          <h3>{u("ergaenzenTitel")}</h3>
          {offen.length > 0 && <span className="card-zahl">{offen.length}</span>}
        </div>
        {offen.length > 0 ? (
          <>
            <p className="att-intro">{u("ergaenzenText")}</p>
            {zeigen.map((x) => (
              <div className="att" key={x.id}>
                <Ico n={x.kurs ? "kalender" : "etikett"} s={16} />
                <span>
                  <b>{x.titel}</b>
                  <span>{u("fehlt", { liste: x.fehlt.join(", ") })}</span>
                </span>
                <Link className="btn btn-ghost btn-a btn-att ml-auto" href={x.href}>
                  <span>{u("ergaenzen")}</span>
                </Link>
              </div>
            ))}
            {offen.length > ZEIGEN && (
              <div className="att-mehr">
                <button type="button" className="lnk" onClick={() => setAlleOffenen(!alleOffenen)} aria-expanded={alleOffenen}>
                  <span>{alleOffenen ? u("weniger") : u("mehr", { n: offen.length - ZEIGEN })}</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <Leer bild="erledigt" titel={u("vollstaendig")} text={u("vollstaendigText")} klein />
        )}
      </div>
    </Flaeche>
  );
}

/** Kreativwerkstatt in «Als Nächstes»: nächster Mittwoch, aufklappbar alle Mittwoche mit Plätzen. */
function WerkstattZeile({ mittwoche, titel, zeit }: { mittwoche: Workshop[]; titel: string; zeit: string }) {
  const t = useTranslations("verwaltung");
  const u = useTranslations("verwaltung.uebersicht");
  const { tun } = useVerwaltung();
  const [auf, setAuf] = useState(false);
  const x = datumsteile(mittwoche[0].date)!;
  const gratis = mittwoche.filter((w) => w.schnupper).length;
  return (
    <div className={clsx("up-kw", auf && "is-auf")}>
      <div className="up">
        <span className="up-d up-d-kw">
          <b>{x.tag2}</b>
          <small>{x.monatMittel}</small>
        </span>
        <button type="button" className="up-t up-auf" onClick={() => setAuf(!auf)} aria-expanded={auf}>
          <b>{titel}</b>
          <small>{[u("mittwoche", { n: mittwoche.length, wochen: WOCHEN }), zeit, gratis > 0 && u("davonGratis", { n: gratis })].filter(Boolean).join(" · ")}</small>
        </button>
        <button type="button" className="ibtn up-pfeil" onClick={() => setAuf(!auf)} aria-expanded={auf} aria-label={u(auf ? "mittwocheZu" : "mittwocheAuf")}>
          <Ico n="chevronUnten" s={15} />
        </button>
      </div>
      {auf && (
        <div className="up-kw-liste">
          {mittwoche.map((w) => {
            const y = datumsteile(w.date)!;
            const offen = w.total - w.booked;
            return (
              <div className="up up-sub" key={w.id}>
                <span className="up-d">
                  <b>{y.tag2}</b>
                  <small>{y.monatMittel}</small>
                </span>
                <Link className="up-t" href="/verwaltung/kreativwerkstatt">
                  {w.schnupper && <em className="gratis-chip">{t("werkstatt.schnupper")}</em>}
                  <b>{w.theme || u("ohneThemaKurz")}</b>
                  <small>{offen <= 0 ? t("plaetze.ausgebucht") : t("plaetze.noch", { n: offen })}</small>
                </Link>
                <Zaehler
                  anzeige={`${w.booked} / ${w.total}`}
                  minus={w.booked > 0 ? () => tun({ art: "mittwoch.plaetze", id: w.id, plus: -1 }) : null}
                  plus={offen > 0 ? () => tun({ art: "mittwoch.plaetze", id: w.id, plus: 1 }) : null}
                  textMinus={t("plaetze.frei")}
                  textPlus={t("plaetze.vergeben")}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StartbildKlein({ src, pos }: { src: string; pos: string }) {
  return <Image src={src} alt="" width={192} height={120} style={{ objectPosition: pos }} />;
}
