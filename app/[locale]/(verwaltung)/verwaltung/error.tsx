"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { LookAbgleich } from "@/components/shell/LookAbgleich";
import { Flaeche, Leer } from "@/components/verwaltung/bausteine";

export default function VerwaltungFehler({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("verwaltung.absturz");
  const code = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : "";
  useEffect(() => console.error(error), [error]);
  return (
    <Flaeche titel={t("kopf")} text={code ? t("code", { code }) : ""}>
      <LookAbgleich />
      <Leer bild="glas" titel={t("titel")} text={t("text")}>
        <button className="btn btn-tq btn-a" type="button" onClick={retry}>
          <span>{t("nochmal")}</span>
        </button>
      </Leer>
    </Flaeche>
  );
}
