import { getTranslations } from "next-intl/server";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Marke } from "@/components/shell/Marke";
import { NichtGefunden } from "@/components/zustand/NichtGefunden";
import { Link } from "@/i18n/navigation";

/**
 * 404 ausserhalb der Website-Hülle, z. B. die Verwaltung, solange sie öffentlich abgeschaltet ist.
 * Ohne Kopf- und Fusszeile der Website, darum oben nur die Marke.
 */
export default async function NichtGefundenOhneHuelle() {
  const t = await getTranslations("huelle");
  return (
    <div className="page">
      <title>{`${t("nichtGefunden.seitentitel")} · ${t("atelierTuerkis")}`}</title>
      <LookAbgleich />
      <header className="zs-marke wrap">
        <Link className="brand" href="/" aria-label={t("zurStartseite")}>
          <Marke />
          <span className="brand-text">
            <span className="brand-a">{t("nav.atelier")}</span>
            <span className="brand-b serif">{t("tuerkis")}</span>
          </span>
        </Link>
      </header>
      <main id="inhalt">
        <NichtGefunden />
      </main>
    </div>
  );
}
