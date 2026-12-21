import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AnfrageAssistent, AnfrageMitVorwahl } from "@/components/anfrage/AnfrageAssistent";
import { rich } from "@/components/ui/rich";
import { Texte } from "@/components/ui/Texte";
import { kontakt, kursKarten, kurse } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { naechsteMonate } from "@/lib/zeit";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("anfrage.seo");
  return seo({ titel: t("titel"), beschreibung: t("beschreibung"), pfad: "/anfrage" });
}

export default async function AnfragePage() {
  const [t, karten, alle, { wa }] = await Promise.all([getTranslations("anfrage"), kursKarten((c) => !!c.date && c.kind !== "event"), kurse(), kontakt()]);
  const props = {
    kurse: karten.map((c) => ({
      slug: c.href.split("/").pop()!,
      day: c.day,
      wd: c.wd,
      mon: c.mon,
      title: c.title,
      color: c.color,
      techName: c.techName,
      time: c.time,
      free: c.free,
      seatCls: c.seatCls,
    })),
    gruppen: alle.filter((c) => c.kind === "gruppe").map((c) => ({ slug: c.slug, title: c.title })),
    monate: naechsteMonate(6),
    wa,
  };
  return (
    <main className="s-anfrage" id="inhalt">
      <section className="ph ph-sm">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("anfrage")}</b>
                <i />
                {t("unverbindlich")}
              </span>
              <h1 className="serif h1 rv">{t.rich("eigenenKursAnfragen", rich)}</h1>
            </div>
            <p className="intro rv">{t("inWenigenSchrittenAm")}</p>
          </div>
        </div>
      </section>
      <section className="wz-sec">
        <Texte ns={["anfrage"]}>
          <Suspense fallback={<AnfrageAssistent {...props} />}>
            <AnfrageMitVorwahl {...props} />
          </Suspense>
        </Texte>
      </section>
    </main>
  );
}
