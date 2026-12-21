"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Marke } from "@/components/shell/Marke";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { TECHNIKEN } from "@/lib/techniken";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const ARTEN = ["betrag", "kurs", "auszeit"] as const;
const WAHL = { betrag: ["50", "100", "150", "200", "anderer"], kurs: TECHNIKEN.map((x) => x.name), auszeit: ["stille", "halbtag"] } as const;
const STANDARD = { betrag: "100", kurs: TECHNIKEN[0].name, auszeit: "stille" };
const FARBEN = [
  { id: "tuerkis", karte: "var(--color-karte-tuerkis)", fleck: "var(--color-werkstatt)" },
  { id: "rose", karte: "var(--color-karte-rose)", fleck: "var(--color-rose)" },
  { id: "ocker", karte: "var(--color-karte-ocker)", fleck: "var(--color-kartonage)" },
] as const;
const WEGE = ["abholen", "mail", "post"] as const;
const MAX_TEXT = 140;

/** Gutschein gestalten: Vorschau als drehbare Karte, Bestellung per WhatsApp. */
export function GutscheinBauer({ wa }: { wa: string }) {
  const t = useTranslations("gutscheine");
  const [art, setArt] = useState<(typeof ARTEN)[number]>("betrag");
  const [wahl, setWahl] = useState(STANDARD);
  const [anderer, setAnderer] = useState("");
  const [farbe, setFarbe] = useState<(typeof FARBEN)[number]>(FARBEN[0]);
  const [weg, setWeg] = useState<(typeof WEGE)[number]>("abholen");
  const [an, setAn] = useState("");
  const [von, setVon] = useState("");
  const [text, setText] = useState("");
  const [hinten, setHinten] = useState(false);
  const vorschau = useRef<HTMLDivElement>(null);

  const betrag = wahl.betrag === "anderer" ? anderer : wahl.betrag;
  const titel = art === "betrag" ? (betrag ? t("titel.betrag", { betrag }) : t("titel.offen")) : t(`titel.${art}`);
  const unter = art === "betrag" ? t("unter.betrag") : art === "kurs" ? t("unter.kurs", { technik: wahl.kurs }) : t(`auszeitWahl.${wahl.auszeit}`);
  const name = (o: string) => (art === "kurs" ? o : art === "auszeit" ? t(`auszeitWahl.${o}`) : o === "anderer" ? t("andererBetrag") : `CHF ${o}`);
  const href = buildWhatsAppUrl(
    wa,
    t("waGutschein", {
      titel,
      unter,
      farbe: t(`farbe.${farbe.id}`),
      an,
      von,
      nachricht: text,
      weg: t(`wegText.${weg}`),
      wegFrage: weg === "abholen" ? "" : `\n${t(`wegFrage.${weg}`)}`,
    }),
  );
  // Handy und Tablet: Die Vorschau steht über dem Formular und ist beim Tippen nicht im Bild. Der Knopf holt sie zurück,
  // mit der Seite, auf der das Geschriebene steht.
  const vorschauZeigen = () => {
    setHinten(!!(text || von));
    const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    vorschau.current?.scrollIntoView({ block: "center", behavior: ruhig ? "auto" : "smooth" });
  };
  const umschalter = <X extends string>(liste: readonly X[], wert: X, label: (x: X) => string, setzen: (x: X) => void) => (
    <div className="seg [--sw:min(124px,calc((100vw_-_48px)/3))]" role="group">
      <span className="seg-ind" style={{ transform: `translateX(calc(var(--sw) * ${liste.indexOf(wert)}))` }} />
      {liste.map((x) => (
        <button className={clsx(x === wert && "is-on")} type="button" onClick={() => setzen(x)} aria-pressed={x === wert} key={x}>
          {label(x)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="gconf">
      <div className="gprev" ref={vorschau}>
        <div className="gp-stage">
          <div className={clsx("gp-card", hinten && "is-back")} style={{ "--gc": farbe.karte, "--gb": farbe.fleck }}>
            <div className="gp-f gp-front">
              <span className="gp-blob" />
              <span className="gp-blob gp-b2" />
              <span className="gp-top">
                <span className="label">{t("gutschein")}</span>
                <Marke s={22} farbe="hell" />
              </span>
              <span className="gp-val serif">{titel}</span>
              <span className="gp-sub">{unter}</span>
              <span className="gp-bot">
                <span>{t.rich("fuer", { ...rich, toName: an || t("dich") })}</span>
                <span>{t("nr0127")}</span>
              </span>
            </div>
            <div className="gp-f gp-back">
              <span className="gp-blob gp-b3" />
              <span className="label">{t("eineNachrichtFuerDich")}</span>
              <span className="gp-msg serif">{text || t("vielFreude")}</span>
              <span className="gp-bot">
                <span>{t.rich("von", { ...rich, fromName: von || t("deinName") })}</span>
                <span>{t("atelierTuerkis")}</span>
              </span>
            </div>
          </div>
        </div>
        <button className="tl gp-flip" type="button" onClick={() => setHinten(!hinten)}>
          <Ico n="tauschen" s={14} />
          <span>{t("karteDrehen")}</span>
        </button>
      </div>
      <div className="gform">
        <div className="gf-row">
          <span className="gf-lab">{t.rich("n1WasMoechtestDu", rich)}</span>
          {umschalter(
            ARTEN,
            art,
            (x) => t(`art.${x}`),
            (x) => {
              setArt(x);
              setHinten(false);
            },
          )}
          <div className="chips gf-opts">
            {WAHL[art].map((o) => (
              <button
                className={clsx("chip chip-lg", o === wahl[art] && "is-on")}
                type="button"
                onClick={() => {
                  setWahl({ ...wahl, [art]: o });
                  setHinten(false);
                }}
                aria-pressed={o === wahl[art]}
                key={o}
              >
                {name(o)}
              </button>
            ))}
          </div>
          {art === "betrag" && wahl.betrag === "anderer" && (
            <div className="field mt-3 max-w-60">
              <input
                id="g-betrag"
                type="text"
                inputMode="numeric"
                placeholder=" "
                maxLength={4}
                value={anderer}
                onChange={(e) => setAnderer(e.target.value.replace(/\D/g, ""))}
                onFocus={() => setHinten(false)}
                autoFocus
              />
              <label htmlFor="g-betrag">{t("betragEingeben")}</label>
            </div>
          )}
        </div>
        <div className="gf-row">
          <span className="gf-lab">{t.rich("n2FarbeDerKarte", rich)}</span>
          <div className="gf-sw">
            {FARBEN.map((f) => (
              <button className={clsx("gsw", f.id === farbe.id && "is-on")} type="button" onClick={() => setFarbe(f)} aria-pressed={f.id === farbe.id} key={f.id}>
                <span style={{ background: f.karte }} />
                <span>{t(`farbe.${f.id}`)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="gf-row">
          <span className="gf-lab">{t.rich("n3Persoenlich", rich)}</span>
          <div className="gf-two">
            <div className="field">
              <input id="g-to" type="text" placeholder=" " maxLength={28} value={an} onChange={(e) => setAn(e.target.value)} onFocus={() => setHinten(false)} autoComplete="off" />
              <label htmlFor="g-to">{t("fuerWen")}</label>
            </div>
            <div className="field">
              <input id="g-from" type="text" placeholder=" " maxLength={28} value={von} onChange={(e) => setVon(e.target.value)} onFocus={() => setHinten(true)} autoComplete="off" />
              <label htmlFor="g-from">{t("vonWem")}</label>
            </div>
            <div className="field gf-full">
              <textarea id="g-msg" rows={3} placeholder=" " maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setHinten(true)} />
              <label htmlFor="g-msg">{t("nachrichtAufDerRueckseite")}</label>
              <span className="gf-count">{`${text.length} / ${MAX_TEXT}`}</span>
            </div>
          </div>
          <button className="tl gf-vorschau" type="button" onClick={vorschauZeigen}>
            <Ico n="auge" s={14} />
            <span>{t("vorschauAnsehen")}</span>
          </button>
        </div>
        <div className="gf-row">
          <span className="gf-lab">{t.rich("n4WieKommtDer", rich)}</span>
          {umschalter(WEGE, weg, (x) => t(`weg.${x}`), setWeg)}
        </div>
        <div className="gf-cta">
          <span className="gf-sum">
            <b>{titel}</b>
            <span>{t(`wegText.${weg}`)}</span>
          </span>
          <a className="btn btn-tq" href={href} target="_blank" rel="noopener">
            <Ico n="whatsapp" s={15} />
            <span>{t("perWhatsappBestellen")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
