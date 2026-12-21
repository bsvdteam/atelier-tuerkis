import { getTranslations } from "next-intl/server";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Scrib } from "@/components/ui/Scrib";
import { Link } from "@/i18n/navigation";

export default async function NichtGefunden() {
  const t = await getTranslations("huelle.nichtGefunden");
  return (
    <main id="inhalt">
      <LookAbgleich />
      <section className="ph">
        <div className="wrap">
          <div className="emp">
            <span className="emp-art" aria-hidden="true">
              <span className="emp-halo" />
              <svg viewBox="0 0 160 120">
                <g className="emp-d">
                  <path pathLength="1" d="M38 24h84v74H38z" />
                  <path pathLength="1" d="M52 44h56M52 58h38M52 72h22" />
                </g>
                <path className="emp-ac2" pathLength="1" d="M96 70c6-8 18-4 18 5 0 8-10 8-10 15M104 98v1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <h1 className="serif h1">{t.rich("titel", rich)}</h1>
            <p className="emp-text">{t("text")}</p>
            <div className="emp-act">
              <Link className="btn btn-tq" href="/">
                <span>{t("start")}</span>
                <Ico n="pfeil" s={14} />
              </Link>
              <Link className="tl" href="/kurse">
                <span>{t("kurse")}</span>
                <Ico n="pfeil" s={14} />
                <Scrib />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
