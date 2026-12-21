"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Link } from "@/i18n/navigation";
import { cookieKarteOeffnen, cookieKarteZu, cookiesSpeichern, useCookies } from "@/lib/client/cookies";
import { snd } from "@/lib/client/klang";

/** Cookie-Karte als kleines Rezept. Nach der Wahl bleibt ein Keks unten links zum Ändern. */
export function CookieKarte() {
  const t = useTranslations("huelle.cookies");
  const h = useTranslations("huelle");
  const stand = useCookies();
  const [statWahl, setStat] = useState<boolean | null>(null);
  const [extWahl, setExt] = useState<boolean | null>(null);
  const [auswahlAuf, setAuswahl] = useState(false);
  const [anim, setAnim] = useState<"" | "all" | "need">("");
  const [geht, setGeht] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const stat = statWahl ?? stand.wahl?.stat ?? false;
  const ext = extWahl ?? stand.wahl?.ext ?? false;
  const offen = stand.karte === "offen";
  const auswahl = auswahlAuf || stand.erneut;
  const cls = [geht && "is-leaving", auswahl && "is-set", anim && `is-${anim}`];

  const fertig = (s: boolean, e: boolean, a: "all" | "need") => {
    cookiesSpeichern({ stat: s, ext: e });
    setAnim(a);
    snd(a === "all" ? "crunch" : "soft");
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setGeht(true);
        timer.current = setTimeout(() => {
          cookieKarteZu();
          setGeht(false);
          setAuswahl(false);
          setAnim("");
          setStat(null);
          setExt(null);
        }, 1100);
      },
      a === "all" ? 700 : 450,
    );
  };

  return (
    <>
      {offen && (
        <div className={clsx("ck", cls)} role="dialog" aria-labelledby="ck-t" style={stand.erneut ? { "--ckd": "0s" } : undefined}>
          <span className="ck-tape" aria-hidden="true" />
          <div className="ck-paper">
            <div className="ck-head">
              <div className="ck-ill">
                <svg viewBox="0 0 96 78" aria-hidden="true">
                  <defs>
                    <mask id="ckm" maskUnits="userSpaceOnUse" x="50" y="30" width="50" height="50">
                      <rect x="50" y="30" width="50" height="50" fill="#fff" />
                      <circle className="ck-bite" cx="85" cy="49" r="6.5" fill="#000" />
                      <circle className="ck-bite" cx="88.5" cy="58" r="5.5" fill="#000" />
                    </mask>
                  </defs>
                  <ellipse cx="44" cy="67" rx="36" ry="7" fill="#EDE7DB" stroke="rgba(21,32,31,.22)" />
                  <g className="ck-steam">
                    <path d="M34 27c-3-5 3-8 0-13" />
                    <path d="M42 25c-3-5 3-8 0-13" />
                    <path d="M50 27c-3-5 3-8 0-13" />
                  </g>
                  <g className="ck-cup">
                    <path d="M22 33h40v12a20 20 0 0 1-40 0z" fill="#fff" stroke="rgba(21,32,31,.45)" strokeWidth="1.2" />
                    <path d="M62 37c10 0 10 14-1 14" fill="none" stroke="rgba(21,32,31,.45)" strokeWidth="1.2" />
                    <ellipse cx="42" cy="33" rx="20" ry="3.4" fill="#C9A97C" />
                    <path d="M23 41h38" stroke="#2E9EA4" strokeWidth="2.2" opacity=".55" />
                  </g>
                  <g className="ck-cookie">
                    <g mask="url(#ckm)">
                      <circle cx="74" cy="58" r="13" fill="#E2C17E" />
                      <circle cx="74" cy="58" r="12.2" fill="none" stroke="#C9A05A" strokeWidth="1" opacity=".7" />
                      <circle cx="69" cy="54" r="1.7" fill="#1A6B6F" />
                      <circle cx="77" cy="53" r="1.3" fill="#1A6B6F" />
                      <circle cx="72" cy="63" r="1.8" fill="#1A6B6F" />
                      <circle cx="80" cy="61" r="1.2" fill="#2E9EA4" />
                      <circle cx="66" cy="60" r="1.1" fill="#2E9EA4" />
                    </g>
                  </g>
                  <circle className="ck-crumb [--i:0] [--dx:6px]" cx="85" cy="52" r="1.4" fill="#D9B56E" />
                  <circle className="ck-crumb [--i:1] [--dx:12px]" cx="87" cy="56" r="1" fill="#D9B56E" />
                  <circle className="ck-crumb [--i:2] [--dx:2px]" cx="84" cy="60" r="1.2" fill="#C9A05A" />
                  <circle className="ck-crumb [--i:3] [--dx:16px]" cx="88" cy="50" r=".9" fill="#C9A05A" />
                </svg>
              </div>
              <div className="ck-ttl">
                <span className="label">{t("rezept")}</span>
                <h3 className="serif" id="ck-t">{t.rich("titel", rich)}</h3>
              </div>
            </div>
            <p className="ck-txt">{t("text")}</p>
            <div className="ck-set">
              <div>
                <div className="ck-recipe">
                  <span className="ck-rt">{t("zutaten")}</span>
                  <div className="ck-ing is-lock">
                    <span className="ck-box">
                      <svg viewBox="0 0 26 26" aria-hidden="true">
                        <path d="M5 13.5c2 1.6 3.6 3.6 5 6 2.6-6.4 6.6-11.2 12-15" pathLength="1" />
                      </svg>
                    </span>
                    <span>
                      <b>{t("noetig")}</b>
                      <small>{t("noetigText")}</small>
                    </span>
                    <span className="ck-st">{t("immer")}</span>
                  </div>
                  <button className={clsx("ck-ing", stat && "is-on")} type="button" onClick={() => setStat(!stat)} aria-pressed={stat} data-snd="pop">
                    <span className="ck-box">
                      <svg viewBox="0 0 26 26" aria-hidden="true">
                        <path d="M5 13.5c2 1.6 3.6 3.6 5 6 2.6-6.4 6.6-11.2 12-15" pathLength="1" />
                      </svg>
                    </span>
                    <span>
                      <b>{t("statistik")}</b>
                      <small>{t("statistikText")}</small>
                    </span>
                    <span className="ck-st">{t(stat ? "dabei" : "ohne")}</span>
                  </button>
                  <button className={clsx("ck-ing", ext && "is-on")} type="button" onClick={() => setExt(!ext)} aria-pressed={ext} data-snd="pop">
                    <span className="ck-box">
                      <svg viewBox="0 0 26 26" aria-hidden="true">
                        <path d="M5 13.5c2 1.6 3.6 3.6 5 6 2.6-6.4 6.6-11.2 12-15" pathLength="1" />
                      </svg>
                    </span>
                    <span>
                      <b>{t("extern")}</b>
                      <small>{t("externText")}</small>
                    </span>
                    <span className="ck-st">{t(ext ? "dabei" : "ohne")}</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="ck-choice">
              <button className="ck-opt" type="button" onClick={() => fertig(false, false, "need")} data-snd="none">
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="12" cy="21" r="4.5" fill="#E2C17E" />
                  <circle cx="22" cy="17" r="3" fill="#E2C17E" />
                  <circle cx="25" cy="25" r="2" fill="#D9B56E" />
                  <circle cx="17" cy="27" r="1.4" fill="#C9A05A" />
                  <circle cx="12" cy="20" r="1" fill="#1A6B6F" />
                </svg>
                <span>
                  <b>{t("nurNoetig")}</b>
                  <small>{t("nurNoetigText")}</small>
                </span>
              </button>
              <button className="ck-opt" type="button" onClick={() => fertig(true, true, "all")} data-snd="none">
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="13" fill="#E2C17E" />
                  <circle cx="18" cy="18" r="12.2" fill="none" stroke="#C9A05A" opacity=".6" />
                  <circle cx="13" cy="14" r="1.6" fill="#1A6B6F" />
                  <circle cx="21" cy="13" r="1.3" fill="#1A6B6F" />
                  <circle cx="20" cy="21" r="1.4" fill="#1A6B6F" />
                  <circle cx="14" cy="23" r="1.6" fill="#2E9EA4" />
                  <circle cx="25" cy="20" r="1.1" fill="#2E9EA4" />
                </svg>
                <span>
                  <b>{t("alle")}</b>
                  <small>{t("alleText")}</small>
                </span>
              </button>
            </div>
            <div className="ck-foot">
              <button className="tl" type="button" onClick={() => (auswahl ? fertig(stat, ext, stat || ext ? "all" : "need") : setAuswahl(true))}>
                <span>{t(auswahl ? "speichern" : "selbst")}</span>
                <Scrib />
              </button>
              <Link className="tl" href="/datenschutz">
                <span>{h("datenschutz")}</span>
                <Scrib />
              </Link>
            </div>
          </div>
        </div>
      )}
      {stand.karte === "zu" && (
        <button className="ck-fab" type="button" aria-label={t("oeffnen")} onClick={cookieKarteOeffnen}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <defs>
              <mask id="ckfm">
                <rect width="36" height="36" fill="#fff" />
                <circle cx="29" cy="10" r="5" fill="#000" />
                <circle cx="32" cy="17" r="3.6" fill="#000" />
              </mask>
            </defs>
            <g mask="url(#ckfm)">
              <circle cx="18" cy="18" r="13" fill="#E2C17E" />
              <circle cx="13" cy="14" r="1.6" fill="#1A6B6F" />
              <circle cx="20" cy="20" r="1.4" fill="#1A6B6F" />
              <circle cx="14" cy="23" r="1.6" fill="#2E9EA4" />
              <circle cx="22" cy="12" r="1.1" fill="#1A6B6F" />
            </g>
          </svg>
          <span>{h("cookieEinstellungen")}</span>
        </button>
      )}
    </>
  );
}
