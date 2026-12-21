"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

export default function Fehler({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("huelle.fehler");
  useEffect(() => console.error(error), [error]);
  return (
    <main id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="emp">
            <h1 className="serif h1">{t("titel")}</h1>
            <p className="emp-text">{t("text")}</p>
            <div className="emp-act">
              <button className="btn btn-tq" type="button" onClick={reset}>
                <span>{t("nochmal")}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
