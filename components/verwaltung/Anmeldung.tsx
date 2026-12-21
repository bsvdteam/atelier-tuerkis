"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Marke } from "@/components/shell/Marke";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { abmelden, anmelden } from "@/lib/verwaltung/aktionen";

/** Anmeldung zur Verwaltung: dieselben Zugänge wie auf der bisherigen Website. */
export function Anmeldung({ keinRecht }: { keinRecht: boolean }) {
  const t = useTranslations("verwaltung");
  const [stand, senden, laeuft] = useActionState(anmelden, null);
  return (
    <main className="anm">
      <LookAbgleich />
      <div className="anm-k card">
        <div className="anm-marke">
          <Marke s={34} />
          <span>
            <b>Atelier Türkis</b>
            <small>{t("marke")}</small>
          </span>
        </div>
        <div>
          <h1>{t("anmeldung.titel")}</h1>
          <p className="mute">{t("anmeldung.text")}</p>
        </div>
        {keinRecht ? (
          <>
            <p className="anm-hinweis" role="alert">
              {t("anmeldung.keinRecht")}
            </p>
            <form action={abmelden}>
              <button type="submit" className="btn btn-tq anm-knopf">
                <span>{t("anmeldung.abmelden")}</span>
              </button>
            </form>
          </>
        ) : (
          <form action={senden} className="anm-form">
            <label className="f">
              <span>{t("anmeldung.email")}</span>
              <input className="in" name="email" type="email" autoComplete="username" required autoFocus defaultValue={stand?.email} key={stand?.email} />
            </label>
            <label className="f">
              <span>{t("anmeldung.passwort")}</span>
              <input className="in" name="passwort" type="password" autoComplete="current-password" required />
            </label>
            {stand?.fehler && (
              <p className="anm-hinweis" role="alert">
                {t(`anmeldung.${stand.fehler}`)}
              </p>
            )}
            <button type="submit" className="btn btn-tq anm-knopf" disabled={laeuft}>
              <span>{t(laeuft ? "anmeldung.pruefe" : "anmeldung.knopf")}</span>
            </button>
          </form>
        )}
        <Link className="anm-zurueck tl" href="/">
          {t("anmeldung.zurWebsite")}
        </Link>
      </div>
    </main>
  );
}
