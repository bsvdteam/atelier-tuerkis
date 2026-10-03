import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { CourseBrowser } from "@/components/angebot/CourseBrowser";
import { todayIso } from "@/lib/course-dates";
import { getCourses } from "@/lib/db";
import type { Locale } from "@/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kurse für Erwachsene" };

export default async function ErwachsenePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const courses = await getCourses("erwachsene");

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Angebot", href: "/angebot" }, { label: "Erwachsene" }]}
        eyebrow="Für Erwachsene"
        title={<>Zeit für <span className="squiggle-word">dich</span>.</>}
        lead="Ob Anfängerin oder Geübter, in unseren Erwachsenenkursen findest du Ruhe, gute Anleitung und Raum für deine eigene Handschrift. Kleine Gruppen, entspannte Atmosphäre."
      />

      <section className="section section--tight">
        <div className="container">
          <CourseBrowser courses={courses} locale={locale} today={todayIso()} />

          <div className="frost reveal mt-l" style={{ padding: "24px 28px", display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center", justifyContent: "space-between" }}>
            <span className="pill-info">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 8v4l3 2" /></svg> Auch als Schnuppernachmittag oder Tag der offenen Tür möglich.
            </span>
            <Link href="/kontakt" className="btn btn--outline btn--sm">Fragen? Kontakt <span className="arr">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
