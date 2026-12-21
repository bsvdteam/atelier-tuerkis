"use client";

import { useTranslations } from "next-intl";
import { Ico } from "@/components/ui/Ico";
import { cookieKarteOeffnen } from "@/lib/client/cookies";
import { klangUmschalten, useKlang } from "@/lib/client/klang";

export function CookieLink() {
  const t = useTranslations("huelle");
  return (
    <button type="button" onClick={cookieKarteOeffnen}>
      {t("cookieEinstellungen")}
    </button>
  );
}

export function KlangLink() {
  const t = useTranslations("huelle");
  const an = useKlang();
  return (
    <button type="button" onClick={klangUmschalten} data-snd="none">
      {t(an ? "klangAn" : "klangAus")}
    </button>
  );
}

export function NachOben() {
  const t = useTranslations("huelle");
  return (
    <button type="button" className="top-btn" aria-label={t("nachOben")} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <Ico n="pfeil" s={14} />
    </button>
  );
}
