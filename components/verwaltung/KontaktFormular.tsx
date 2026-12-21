"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Bild } from "@/components/ui/Bild";
import type { Contact, PersonKey, PersonKontakt } from "@/lib/data/types";
import { KONTAKT_REIHENFOLGE, WA_STANDARD } from "@/lib/kontakt";
import { PERSONEN } from "@/lib/techniken";
import { toWaNumber } from "@/lib/whatsapp";
import { Flaeche, useSelbstSichern } from "./bausteine";
import { useVerwaltung } from "./Verwaltung";

const telOk = (w: string) => /^[+\d\s()/-]+$/.test(w.trim()) && /^\d{11,15}$/.test(toWaNumber(w));
const mailOk = (w: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(w.trim());
const adresseOk = (w: string) => w.split(",").filter((x) => x.trim()).length >= 2;

/** Fehler eines Feldes: leer ist erlaubt, nur Elenas Nummer braucht es für die WhatsApp-Knöpfe. */
function telFehler(key: PersonKey, w: string): "telPflicht" | "telFalsch" | null {
  if (!w.trim()) return key === WA_STANDARD ? "telPflicht" : null;
  return telOk(w) ? null : "telFalsch";
}
const mailFehler = (w: string): "mailFalsch" | null => (!w.trim() || mailOk(w) ? null : "mailFalsch");

function gueltig(k: Contact) {
  return adresseOk(k.addr) && KONTAKT_REIHENFOLGE.every((key) => !telFehler(key, k.personen[key].tel) && !mailFehler(k.personen[key].mail));
}

const sauber = (p: PersonKontakt): PersonKontakt => ({ tel: p.tel.trim(), mail: p.mail.trim() });

export function KontaktFormular() {
  const t = useTranslations("verwaltung.kontakt");
  const v = useTranslations("verwaltung");
  const { store, tun, melden } = useVerwaltung();
  const [k, setK, jetztSichern] = useSelbstSichern(store.contact, async (neu) => {
    if (!gueltig(neu)) return;
    const kontakt: Contact = {
      addr: neu.addr.trim(),
      insta: neu.insta.trim(),
      personen: { marianne: sauber(neu.personen.marianne), elena: sauber(neu.personen.elena) },
    };
    if (await tun({ art: "kontakt.speichern", kontakt })) melden(t("gespeichert"));
  });
  const person = (key: PersonKey, feld: keyof PersonKontakt, wert: string) => setK({ ...k, personen: { ...k.personen, [key]: { ...k.personen[key], [feld]: wert } } });
  const adresseFalsch = !adresseOk(k.addr);
  return (
    <Flaeche titel={t("titel")} text={t("text")}>
      <div className="dg">
        <section className="es">
          <h3>
            <i>1</i>
            {t("personen")}
          </h3>
          <p className="mute">{t("personenText")}</p>
          {KONTAKT_REIHENFOLGE.map((key, i) => {
            const p = PERSONEN.find((x) => x.key === key)!;
            const werte = k.personen[key];
            const tf = telFehler(key, werte.tel);
            const mf = mailFehler(werte.mail);
            return (
              <div key={key}>
                <div className={clsx("trow", i === 0 ? "trow-first" : "trow-top")}>
                  <span className="flex items-center gap-3">
                    <span className="av">
                      <Bild bild={{ src: p.photo }} alt="" sizes="64px" />
                    </span>
                    <span>
                      <b>{p.name}</b>
                      <small>{key === WA_STANDARD ? t("waStandard") : v("person")}</small>
                    </span>
                  </span>
                  <span className="td-a">{t("kurse", { n: store.courses.filter((c) => c.lead === p.id).length })}</span>
                </div>
                <div className="fg mt-3" onBlur={jetztSichern}>
                  <label className="f">
                    <span>{t("tel")}</span>
                    <input className={clsx("in", tf && "err")} type="tel" maxLength={40} value={werte.tel} onChange={(e) => person(key, "tel", e.target.value)} placeholder={t("telPh")} autoComplete="off" aria-invalid={!!tf} />
                    {tf && <span className="errt">{t(tf)}</span>}
                  </label>
                  <label className="f">
                    <span>{t("mail")}</span>
                    <input className={clsx("in", mf && "err")} type="email" maxLength={120} value={werte.mail} onChange={(e) => person(key, "mail", e.target.value)} placeholder={t("mailPh")} autoComplete="off" aria-invalid={!!mf} />
                    {mf && <span className="errt">{t(mf)}</span>}
                  </label>
                </div>
              </div>
            );
          })}
        </section>
        <section className="es">
          <h3>
            <i>2</i>
            {t("atelier")}
          </h3>
          <p className="mute">{t("atelierText")}</p>
          <div className="fg" onBlur={jetztSichern}>
            <label className="f full">
              <span>
                {t("adresse")}
                <small>{t("adresseInfo")}</small>
              </span>
              <input className={clsx("in", adresseFalsch && "err")} type="text" maxLength={160} value={k.addr} onChange={(e) => setK({ ...k, addr: e.target.value })} autoComplete="street-address" aria-invalid={adresseFalsch} />
              {adresseFalsch && <span className="errt">{t("adresseFalsch")}</span>}
            </label>
            <label className="f">
              <span>{t("insta")}</span>
              <input className="in" type="text" maxLength={120} value={k.insta} onChange={(e) => setK({ ...k, insta: e.target.value })} placeholder={t("instaPh")} autoComplete="off" />
            </label>
          </div>
        </section>
      </div>
    </Flaeche>
  );
}
