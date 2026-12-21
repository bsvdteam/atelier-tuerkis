import clsx from "clsx";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Marke } from "@/components/shell/Marke";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const SEITEN = ["impressum", "datenschutz", "agb"] as const;

type Props = {
  seite: (typeof SEITEN)[number];
  titel: ReactNode;
  lead: string;
  lesezeit: string;
  wa: string;
  inhalt: { id: string; name: string }[];
  kacheln?: { ico: IcoName; titel: string; text: string }[];
  kopf?: ReactNode;
  children: ReactNode;
};

/** Gemeinsamer Rahmen für Impressum, Datenschutz und AGB. */
export async function RechtSeite({ seite, titel, lead, lesezeit, wa, inhalt, kacheln, kopf, children }: Props) {
  const [t, th] = await Promise.all([getTranslations("recht"), getTranslations("huelle")]);
  return (
    <main className="s-recht" id="inhalt">
      <section className="lg-hero">
        <div className="wrap">
          <nav className="lg-tabs enter" style={{ "--i": SEITEN.indexOf(seite) }} aria-label={t("rechtliches")}>
            <span className="lg-pill" aria-hidden="true" />
            {SEITEN.map((s) => (
              <Link className={clsx("lg-tab", s === seite && "is-on")} href={`/${s}`} aria-current={s === seite ? "page" : undefined} key={s}>
                {t(s)}
              </Link>
            ))}
          </nav>
          <div className="lg-head">
            <div>
              <span className="label sec-label enter">
                <b>§</b>
                <i />
                {t("rechtliches")}
              </span>
              <h1 className="serif lg-h enter">{titel}</h1>
            </div>
            <div className="lg-hr enter">
              <p className="lg-lead">{lead}</p>
              <div className="lg-meta">
                <span className="lg-stamp" aria-label={t("standDezember2026")}>
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <defs>
                      <path id="lg-kreis" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1 -88 0" />
                    </defs>
                    <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1" />
                    <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 3" />
                    <text>
                      <textPath href="#lg-kreis">{t("atelierTuerkisDegersheim9113")} </textPath>
                    </text>
                  </svg>
                  <span>
                    <small>{t("stand")}</small>
                    <b className="serif">{t.rich("dezember2026", rich)}</b>
                  </span>
                </span>
                <span className="lg-m">
                  <Ico n="uhr" s={14} />
                  <span>{lesezeit}</span>
                </span>
                <span className="lg-m">
                  <Ico n="herz" s={14} />
                  <span>{t("inEinfachenWorten")}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {kopf}
      {kacheln && (
        <section className="lg-glance">
          <div className="wrap">
            <div className="lg-g">
              {kacheln.map((x, i) => (
                <div className="lg-gt rv" style={{ "--d": i }} key={x.ico}>
                  <span className="lg-gi">
                    <Ico n={x.ico} s={20} />
                  </span>
                  <b>{x.titel}</b>
                  <p>{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="lg-body">
        <div className="wrap lg-grid">
          <aside className="lg-toc">
            <span className="label">{t("inhalt")}</span>
            <span className="lg-bar" aria-hidden="true">
              <i />
            </span>
            <ol>
              {inhalt.map((x, i) => (
                <li key={x.id}>
                  <a href={`#${x.id}`}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {x.name}
                  </a>
                </li>
              ))}
            </ol>
            <div className="lg-ask">
              <span className="serif">{t("nochFragen")}</span>
              <p>{t("schreibUnsWirAntworten")}</p>
              <a className="btn btn-ghost btn-sm" href={buildWhatsAppUrl(wa, th("waHallo"))} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={14} />
                <span>{t("whatsapp")}</span>
              </a>
            </div>
          </aside>
          <div className="lg-secs">
            {children}
            <div className="lg-end rv">
              <span className="lg-end-mark">
                <Marke s={36} />
              </span>
              <p className="serif">{t("dankeFuersLesen")}</p>
              <p className="mute">{t("standDezember2026Wenn")}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export async function RechtAbschnitt({ id, nr, titel, kurz, children }: { id: string; nr: string; titel: string; kurz: string; children: ReactNode }) {
  const t = await getTranslations("recht");
  return (
    <article className="lg-s rv" id={id}>
      <span className="lg-n serif">{nr}</span>
      <div className="lg-c">
        <h2 className="serif">{titel}</h2>
        <div className="lg-txt">{children}</div>
      </div>
      <aside className="lg-k">
        <span className="lg-k-l">
          <Ico n="funkeln" s={12} />
          {t("kurzGesagt")}
        </span>
        <p className="serif">{kurz}</p>
      </aside>
    </article>
  );
}
