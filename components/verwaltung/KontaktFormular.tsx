"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Bild } from "@/components/ui/Bild";
import type { Contact } from "@/lib/data/types";
import { PERSONEN } from "@/lib/techniken";
import { toWaNumber } from "@/lib/whatsapp";
import { Flaeche, useSelbstSichern } from "./bausteine";
import { useVerwaltung } from "./Verwaltung";

const OK: Record<keyof Contact, (w: string) => boolean> = {
  wa: (w) => /^[+\d\s()/-]+$/.test(w.trim()) && /^\d{11,15}$/.test(toWaNumber(w)),
  mail: (w) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(w.trim()),
  addr: (w) => w.split(",").filter((x) => x.trim()).length >= 2,
  insta: () => true,
};
const FELDER: { k: keyof Contact; text: string; type: string; ph?: string; breit?: boolean; auto: string }[] = [
  { k: "wa", text: "wa", type: "tel", ph: "waPh", auto: "tel" },
  { k: "mail", text: "mail", type: "email", ph: "mailPh", breit: true, auto: "email" },
  { k: "addr", text: "adresse", type: "text", breit: true, auto: "street-address" },
  { k: "insta", text: "insta", type: "text", ph: "instaPh", auto: "off" },
];

export function KontaktFormular() {
  const t = useTranslations("verwaltung.kontakt");
  const v = useTranslations("verwaltung");
  const { store, tun, melden } = useVerwaltung();
  const gueltig = (k: Contact) => FELDER.every((f) => OK[f.k](k[f.k]));
  const [k, setK, jetztSichern] = useSelbstSichern(store.contact, async (neu) => {
    if (!gueltig(neu)) return;
    const kontakt: Contact = { wa: neu.wa.trim(), mail: neu.mail.trim(), addr: neu.addr.trim(), insta: neu.insta.trim() };
    if (await tun({ art: "kontakt.speichern", kontakt })) melden(t("gespeichert"));
  });
  return (
    <Flaeche titel={t("titel")} text={t("text")}>
      <div className="dg">
        <section className="es">
          <h3>
            <i>1</i>
            {t("kontakt")}
          </h3>
          <p className="mute">{t("kontaktText")}</p>
          <div className="fg" onBlur={jetztSichern}>
            {FELDER.map((f) => {
              const falsch = !OK[f.k](k[f.k]);
              return (
                <label className={clsx("f", f.breit && "full")} key={f.k}>
                  <span>
                    {t(f.text)}
                    {f.k === "addr" && <small>{t("adresseInfo")}</small>}
                  </span>
                  <input className={clsx("in", falsch && "err")} type={f.type} maxLength={f.k === "wa" ? 40 : 120} value={k[f.k]} onChange={(e) => setK({ ...k, [f.k]: e.target.value })} placeholder={f.ph && t(f.ph)} autoComplete={f.auto} aria-invalid={falsch} />
                  {falsch && <span className="errt">{t(`${f.text}Falsch`)}</span>}
                </label>
              );
            })}
          </div>
        </section>
        <section className="es">
          <h3>
            <i>2</i>
            {t("leitung")}
          </h3>
          <p className="mute">{t("leitungText")}</p>
          {PERSONEN.map((p) => (
            <div className="trow" key={p.id}>
              <span className="flex items-center gap-3">
                <span className="av">
                  <Bild bild={{ src: p.photo }} alt="" sizes="64px" />
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>{v("person")}</small>
                </span>
              </span>
              <span className="td-a">{t("kurse", { n: store.courses.filter((c) => c.lead === p.id).length })}</span>
            </div>
          ))}
        </section>
      </div>
    </Flaeche>
  );
}
