import { getTranslations } from "next-intl/server";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { NichtGefunden } from "@/components/zustand/NichtGefunden";

export default async function NichtGefundenSeite() {
  const t = await getTranslations("huelle");
  return (
    <main id="inhalt">
      <title>{`${t("nichtGefunden.seitentitel")} · ${t("atelierTuerkis")}`}</title>
      <LookAbgleich />
      <NichtGefunden />
    </main>
  );
}
