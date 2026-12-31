import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { KursListe, KursListeMitFilter } from "@/components/kurse/KursListe";
import { rich } from "@/components/ui/rich";
import { Texte } from "@/components/ui/Texte";
import { kontakt, kursKartenMitWerkstatt } from "@/lib/data/repo";
import { KEIN_FILTER, monateVon } from "@/lib/filter";
import { seo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("kurse.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/kurse" });
}

export default async function KursePage() {
  const [t, karten, { wa }] = await Promise.all([getTranslations("kurse"), kursKartenMitWerkstatt(), kontakt()]);
  const monate = monateVon(karten)
    .filter(([m]) => /^\d/.test(m))
    .map(([, name]) => name.split(" ")[0]);
  const von = monate[0];
  const bis = monate[monate.length - 1];
  return (
    <main className="s-kurse" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("kurse")}</b>
                {von && (
                  <>
                    <i />
                    {von === bis ? von : t("zeitraum", { von, bis })}
                  </>
                )}
              </span>
              <h1 className="serif h1 enter">{t.rich("titel", rich)}</h1>
            </div>
            <p className="intro enter">{t("intro")}</p>
          </div>
        </div>
      </section>
      <Texte ns={["kurse", "anmeldung"]}>
        {/* Ausgeliefert wird die ganze Liste, der Filter aus der Adresse greift im Browser. */}
        <Suspense fallback={<KursListe karten={karten} filter={KEIN_FILTER} wa={wa} />}>
          <KursListeMitFilter karten={karten} wa={wa} />
        </Suspense>
      </Texte>
    </main>
  );
}
