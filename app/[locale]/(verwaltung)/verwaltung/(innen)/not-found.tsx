import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Flaeche, Leer } from "@/components/verwaltung/bausteine";

export default async function VerwaltungNichtGefunden() {
  const t = await getTranslations("verwaltung.weg");
  return (
    <Flaeche titel={t("kopf")} text="">
      <LookAbgleich />
      <Leer bild="rahmen" titel={t("titel")} text={t("text")}>
        <Link className="btn btn-tq btn-a" href="/verwaltung">
          <span>{t("zurUebersicht")}</span>
        </Link>
      </Leer>
    </Flaeche>
  );
}
