"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Stepper } from "@/components/ui/Stepper";
import { Link } from "@/i18n/navigation";
import type { TechId } from "@/lib/data/types";
import { TECHNIKEN, technikVonSlug } from "@/lib/techniken";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export type AnfrageKurs = { slug: string; day: string; wd: string; mon: string; title: string; color: string; techName: string; time: string; free: string; seatCls: string };
export type Monat = { id: string; name: string; jahr: string };
type Props = { kurse: AnfrageKurs[]; gruppen: { slug: string; title: string }[]; monate: Monat[]; wa: string };
type Start = { kurs?: string; technik?: TechId; thema?: string };

const WER = ["allein", "familie", "freunde", "firma"] as const;
const TAGE = ["abend", "sa", "so", "flex"] as const;
const SCHRITTE = { kurs: ["kurs", "wer", "kontakt"], eigen: ["technik", "wer", "wann", "kontakt"] } as const;
const ANGEZEIGT = 5;

const kontaktSchema = z.object({
  name: z.string().trim().min(1, "nameFehlt"),
  mail: z.union([z.literal(""), z.email("mailFalsch")]),
  tel: z.string(),
  nachricht: z.string(),
  perWhatsapp: z.boolean(),
});
type Kontakt = z.infer<typeof kontaktSchema>;

/** Liest ?kurs=… (Kurs oder Gruppenangebot) und ?technik=… aus der Adresse. */
export function AnfrageMitVorwahl(p: Props) {
  const q = useSearchParams();
  const slug = q.get("kurs") ?? "";
  const kurs = p.kurse.find((c) => c.slug === slug)?.slug;
  const thema = p.gruppen.find((g) => g.slug === slug)?.title;
  const technik = technikVonSlug(q.get("technik") ?? "")?.id;
  return <AnfrageAssistent {...p} start={{ kurs, thema, technik }} key={q.toString()} />;
}

const umschalten = <X,>(liste: X[], x: X) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

export function AnfrageAssistent({ kurse, monate, wa, start = {} }: Props & { start?: Start }) {
  const t = useTranslations("anfrage");
  const [art, setArt] = useState<"kurs" | "eigen">(start.thema || start.technik || kurse.length === 0 ? "eigen" : "kurs");
  const [schritt, setSchritt] = useState(0);
  const [kurs, setKurs] = useState(start.kurs ?? kurse[0]?.slug);
  const [technik, setTechnik] = useState<TechId | undefined>(start.technik);
  const [wer, setWer] = useState<(typeof WER)[number]>("allein");
  const [n, setN] = useState(1);
  const [kinder, setKinder] = useState(0);
  const [tage, setTage] = useState<string[]>([]);
  const [mon, setMon] = useState<string[]>([]);
  const [offen, setOffen] = useState(true);
  const [gesendet, setGesendet] = useState("");
  const { register, handleSubmit, formState, reset } = useForm<Kontakt>({
    resolver: zodResolver(kontaktSchema),
    defaultValues: { name: "", mail: "", tel: "", nachricht: "", perWhatsapp: false },
  });

  const schritte: readonly (keyof typeof inhalt)[] = SCHRITTE[art];
  const aktuell = schritte[schritt];
  const letzter = schritt === schritte.length - 1;
  const k = Math.min(kinder, n);
  const gewaehlt = kurse.find((c) => c.slug === kurs);
  const ersteKurse = kurse.slice(0, ANGEZEIGT);
  const auswahl = start.kurs && gewaehlt && start.kurs === kurs && !ersteKurse.includes(gewaehlt) ? [gewaehlt, ...ersteKurse.slice(0, ANGEZEIGT - 1)] : ersteKurse;
  const werFertig = schritt >= schritte.indexOf("wer");
  const wann =
    art === "kurs"
      ? gewaehlt && `${gewaehlt.wd} ${gewaehlt.day}. ${gewaehlt.mon}, ${gewaehlt.time}`
      : [...TAGE.filter((x) => tage.includes(x)).map((x) => t(`tag.${x}`)), ...monate.filter((m) => mon.includes(m.id)).map((m) => `${m.name} ${m.jahr}`)].join(", ");
  const zeilen: { k: string; v?: string; fertig: boolean }[] = [
    { k: t("zeile.art"), v: t(art === "kurs" ? "kursanmeldung" : "eigenerKurs"), fertig: true },
    ...(art === "eigen" && start.thema ? [{ k: t("zeile.thema"), v: start.thema, fertig: true }] : []),
    art === "kurs"
      ? { k: t("zeile.kurs"), v: gewaehlt?.title, fertig: !!gewaehlt }
      : { k: t("zeile.technik"), v: TECHNIKEN.find((x) => x.id === technik)?.name, fertig: !!technik },
    { k: t("zeile.fuer"), v: t(`wer.${wer}`), fertig: werFertig },
    { k: t("zeile.personen"), v: [t("nPersonen", { n }), k > 0 && t("davonNKinder", { n: k })].filter(Boolean).join(", "), fertig: werFertig },
    { k: t("zeile.wann"), v: wann, fertig: !!wann },
  ];
  const gesperrt = aktuell === "kurs" ? !gewaehlt : aktuell === "technik" && !technik && !start.thema;

  const senden = handleSubmit((d) => {
    const text = [
      t("waText", { angaben: zeilen.map((z) => `${z.k}: ${z.v || t("nochOffen")}`).join(", "), name: d.name }),
      d.mail && t("waMail", { mail: d.mail }),
      d.tel && t("waTel", { tel: d.tel }),
      d.nachricht.trim() && t("waNachricht", { text: d.nachricht.trim() }),
      d.perWhatsapp && t("waAntwort"),
    ]
      .filter(Boolean)
      .join("\n");
    const url = buildWhatsAppUrl(wa, text);
    window.open(url, "_blank", "noopener");
    setGesendet(url);
  });
  const weiter = () => {
    if (gesperrt) return;
    if (letzter) void senden();
    else setSchritt(schritt + 1);
  };
  const wechsle = (a: typeof art) => {
    setArt(a);
    setSchritt(0);
    setGesendet("");
  };
  const neu = () => {
    setGesendet("");
    setSchritt(0);
    setTechnik(undefined);
    setTage([]);
    setMon([]);
    reset();
  };
  const werWaehlen = (w: (typeof WER)[number]) => {
    setWer(w);
    if (w === "familie" && n < 3) setN(3);
    if (w === "firma" && n < 6) setN(6);
  };

  const inhalt: Record<"kurs" | "technik" | "wer" | "wann" | "kontakt", () => ReactNode> = {
    kurs: () => (
      <>
        <h2 className="serif wz-h">{t("welcherKurs")}</h2>
        <p className="wz-sub">
          {t.rich("dieNaechstenTermineAlle", {
            kurse: (c) => (
              <Link className="underline underline-offset-3" href="/kurse">
                {c}
              </Link>
            ),
          })}
        </p>
        <div className="opts">
          {kurse.length === 0 && <p className="mute">{t("keineKurse")}</p>}
          {auswahl.map((o) => (
            <button className={clsx("opt", o.slug === kurs && "is-on")} type="button" onClick={() => setKurs(o.slug)} aria-pressed={o.slug === kurs} key={o.slug}>
              <span className="radio">
                <i />
              </span>
              <span className="opt-date">
                <b className="serif">{o.day}</b>
                <span>{`${o.wd} ${o.mon}`}</span>
              </span>
              <span className="opt-main">
                <span className="opt-t">{o.title}</span>
                <span className="opt-m">
                  <i className="dot" style={{ background: o.color }} />
                  {`${o.techName} · ${o.time}`}
                </span>
              </span>
              <span className={clsx("seat-txt", o.seatCls)}>{o.free}</span>
            </button>
          ))}
        </div>
      </>
    ),
    technik: () => (
      <>
        <h2 className="serif wz-h">{t("wasMoechtestDuMachen")}</h2>
        <p className="wz-sub">{t("waehleEineTechnikWenn")}</p>
        <div className="tgrid">
          {TECHNIKEN.map((x) => (
            <button className={clsx("topt", x.id === technik && "is-on")} type="button" onClick={() => setTechnik(x.id)} aria-pressed={x.id === technik} key={x.id}>
              <span className="t-blob" style={{ background: x.farbe }} />
              <span className="topt-n">{x.name}</span>
              <span className="topt-c">
                <Ico n="haken" s={12} />
              </span>
            </button>
          ))}
        </div>
      </>
    ),
    wer: () => (
      <>
        <h2 className="serif wz-h">{t("fuerWenIstEs")}</h2>
        <p className="wz-sub">{t("soKoennenWirGruppe")}</p>
        <div className="who">
          {WER.map((w) => (
            <button className={clsx("chip chip-lg", w === wer && "is-on")} type="button" onClick={() => werWaehlen(w)} aria-pressed={w === wer} key={w}>
              {t(`wer.${w}`)}
            </button>
          ))}
        </div>
        <div className="steppers">
          <Zaehler titel={t("personen")} text={t("alleDieMitmachen")} wert={n} min={1} max={40} weniger={t("einePersonWeniger")} mehr={t("einePersonMehr")} onWert={setN} />
          <Zaehler titel={t("davonKinder")} text={t("unter16Jahren")} wert={k} min={0} max={n} weniger={t("einKindWeniger")} mehr={t("einKindMehr")} onWert={setKinder} />
        </div>
      </>
    ),
    wann: () => (
      <>
        <h2 className="serif wz-h">{t("wannPasstEsDir")}</h2>
        <p className="wz-sub">{t("mehrereAntwortenMoeglichDen")}</p>
        <span className="label wz-mini">{t("tage")}</span>
        <div className="who">
          {TAGE.map((d) => (
            <button className={clsx("chip chip-lg", tage.includes(d) && "is-on")} type="button" onClick={() => setTage(umschalten(tage, d))} aria-pressed={tage.includes(d)} key={d}>
              {t(`tag.${d}`)}
            </button>
          ))}
        </div>
        <span className="label wz-mini">{t("monat")}</span>
        <div className="months">
          {monate.map((m) => (
            <button className={clsx("mon", mon.includes(m.id) && "is-on")} type="button" onClick={() => setMon(umschalten(mon, m.id))} aria-pressed={mon.includes(m.id)} key={m.id}>
              <span className="serif">{m.name}</span>
              <span>{m.jahr}</span>
            </button>
          ))}
        </div>
      </>
    ),
    kontakt: () => (
      <>
        <h2 className="serif wz-h">{t("wieErreichenWirDich")}</h2>
        <p className="wz-sub">{t("wirAntwortenPersoenlichPer")}</p>
        <div className="fields">
          <div className="field">
            <input id="f-name" type="text" placeholder=" " autoComplete="name" aria-invalid={!!formState.errors.name} {...register("name")} />
            <label htmlFor="f-name">{t("name")}</label>
            {formState.errors.name && (
              <span className="field-err" role="alert">
                {t("nameFehlt")}
              </span>
            )}
          </div>
          <div className="field">
            <input id="f-mail" type="email" placeholder=" " autoComplete="email" aria-invalid={!!formState.errors.mail} {...register("mail")} />
            <label htmlFor="f-mail">{t("eMail")}</label>
            {formState.errors.mail && (
              <span className="field-err" role="alert">
                {t("mailFalsch")}
              </span>
            )}
          </div>
          <div className="field">
            <input id="f-tel" type="tel" placeholder=" " autoComplete="tel" {...register("tel")} />
            <label htmlFor="f-tel">{t("telefonOptional")}</label>
          </div>
          <div className="field field-full">
            <textarea id="f-msg" rows={3} placeholder=" " {...register("nachricht")} />
            <label htmlFor="f-msg">{t("nachrichtOptional")}</label>
          </div>
          <label className="check field-full">
            <input type="checkbox" {...register("perWhatsapp")} />
            <span className="cbox">
              <Ico n="haken" s={12} />
            </span>
            <span>{t("antwortLieberPerWhatsapp")}</span>
          </label>
        </div>
      </>
    ),
  };

  return (
    <div className="wrap">
      <div className="seg mode [--sw:210px]" role="group" aria-label={t("artDerAnfrage")}>
        <span className="seg-ind" style={{ transform: `translateX(${art === "kurs" ? "0px" : "var(--sw)"})` }} />
        <button className={clsx(art === "kurs" && "is-on")} type="button" onClick={() => wechsle("kurs")} aria-pressed={art === "kurs"}>
          {t("fuerEinenKursAnmelden")}
        </button>
        <button className={clsx(art === "eigen" && "is-on")} type="button" onClick={() => wechsle("eigen")} aria-pressed={art === "eigen"}>
          {t("eigenenKursAnfragen2")}
        </button>
      </div>
      <div className={clsx("wz", !offen && "is-collapsed")}>
        <div className="wz-card">
          {gesendet ? (
            <div className="thanks" role="status">
              <svg className="th-art" viewBox="0 0 200 200" aria-hidden="true">
                <g filter="url(#thf)">
                  <circle className="th-b1" cx="100" cy="100" r="70" />
                  <circle className="th-b2" cx="108" cy="94" r="44" />
                </g>
                <path className="th-check" d="M70 102l20 20 42-44" pathLength="1" />
                <defs>
                  <filter id="thf" x="-40%" y="-40%" width="180%" height="180%">
                    <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="5" />
                    <feDisplacementMap in="SourceGraphic" scale="18" xChannelSelector="R" yChannelSelector="G" />
                  </filter>
                </defs>
              </svg>
              <h2 className="serif">{t("fastGeschafft")}</h2>
              <p className="mute">{t("deineNachrichtIstIn")}</p>
              <div className="actions justify-center">
                <a className="btn btn-tq" href={gesendet} target="_blank" rel="noopener">
                  <span>{t("whatsappOeffnen")}</span>
                  <Ico n="pfeil" s={14} />
                </a>
                <Link className="btn btn-ghost" href="/">
                  <span>{t("zurStartseite")}</span>
                </Link>
                <button className="tl cursor-pointer border-0 bg-transparent" type="button" onClick={neu}>
                  <span>{t("neueAnfrage")}</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                weiter();
              }}
              noValidate
            >
              <div className="wz-prog">
                <div className="wz-steps">
                  {schritte.map((s, i) => (
                    <span className={clsx("wz-st", i < schritt && "is-done", i === schritt && "is-on")} aria-current={i === schritt ? "step" : undefined} key={s}>
                      <i>{i + 1}</i>
                      {t(`schritt.${s}`)}
                    </span>
                  ))}
                </div>
                <svg className="wz-line" viewBox="0 0 600 8" preserveAspectRatio="none" aria-hidden="true">
                  <path className="wl-bg" d="M2 4C120 2 240 6 360 4S540 3 598 4" pathLength="1" />
                  <path className="wl-fg" d="M2 4C120 2 240 6 360 4S540 3 598 4" pathLength="1" style={{ strokeDashoffset: 1 - (schritt + 1) / schritte.length }} />
                </svg>
              </div>
              <div className="wz-body">
                <div className="wz-step" key={aktuell}>
                  {inhalt[aktuell]()}
                </div>
              </div>
              <div className="wz-bar">
                <button className={clsx("btn btn-ghost wz-back", schritt === 0 && "is-hidden")} type="button" onClick={() => setSchritt(Math.max(0, schritt - 1))} tabIndex={schritt === 0 ? -1 : undefined}>
                  <Ico n="chevronLinks" s={14} />
                  <span>{t("zurueck")}</span>
                </button>
                <span className="wz-count">{t.rich("schrittVon", { ...rich, stepNo: schritt + 1, stepTotal: schritte.length })}</span>
                <button className="btn btn-tq wz-next" type="submit" disabled={gesperrt}>
                  <span>{t(letzter ? "perWhatsappSenden" : "weiter")}</span>
                  <Ico n="pfeil" s={14} />
                </button>
              </div>
            </form>
          )}
        </div>
        <aside className="side" aria-label={t("deineAnfrage")}>
          <button className="side-tg" type="button" onClick={() => setOffen(!offen)} aria-label={t(offen ? "uebersichtZu" : "uebersichtAuf")} aria-expanded={offen}>
            <Ico n="chevronRechts" s={14} />
          </button>
          <div className="side-rail" aria-hidden="true">
            <span>{t("uebersicht")}</span>
            <span className="rail-dots">
              {schritte.map((s, i) => (
                <i className={clsx(i < schritt && "is-done", i === schritt && "is-on")} key={s} />
              ))}
            </span>
          </div>
          <div className="side-in">
            <span className="label">{t("deineAnfrage")}</span>
            <dl className="sum">
              {zeilen.map((r) => (
                <div className={clsx("sum-r", r.fertig && "is-set")} key={r.k}>
                  <dt>{r.k}</dt>
                  <dd>{r.v || t("nochOffen")}</dd>
                  <i>
                    <Ico n="haken" s={12} />
                  </i>
                </div>
              ))}
            </dl>
            <div className="side-note">
              <Ico n="whatsapp" s={14} />
              <a href={buildWhatsAppUrl(wa, t("waDirekt"))} target="_blank" rel="noopener">
                {t("lieberDirektSchreibUns")}
              </a>
            </div>
            <p className="side-fine">{t("dieAnfrageIstUnverbindlich")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Zaehler(p: { titel: string; text: string; wert: number; min: number; max: number; weniger: string; mehr: string; onWert: (n: number) => void }) {
  return (
    <div className="stp">
      <span className="stp-l">
        <b>{p.titel}</b>
        <span>{p.text}</span>
      </span>
      <Stepper wert={p.wert} min={p.min} max={p.max} weniger={p.weniger} mehr={p.mehr} onWert={p.onWert} />
    </div>
  );
}
