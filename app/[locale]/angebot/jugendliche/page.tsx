import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { CourseBrowser } from "@/components/angebot/CourseBrowser";
import { getCourses } from "@/lib/db";
import { todayIso } from "@/lib/course-dates";
import type { Locale } from "@/types";

export const metadata: Metadata = { title: "Kurse für Jugendliche" };

export default async function JugendlichePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const courses = await getCourses("jugendliche");

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Angebot", href: "/angebot" }, { label: "Jugendliche" }]}
        eyebrow="Für Jugendliche"
        title={<>Deine Ideen, <span className="squiggle-word">dein</span> Stil.</>}
        lead="Kurse für Jugendliche von etwa 12 bis 16 Jahren: neue Techniken ausprobieren, eigene Projekte umsetzen und Dinge machen, die man wirklich brauchen kann. In kleinen Gruppen, ohne Leistungsdruck."
      />

      <section className="section section--tight">
        <div className="container">
          <CourseBrowser courses={courses} locale={locale} today={todayIso()} />

          <div className="frost reveal mt-l" style={{ padding: "24px 28px", display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center", justifyContent: "space-between" }}>
            <span className="pill-info">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 8v4l3 2" /></svg> Ihr seid eine Gruppe? Wir machen auch einen Kurs nur für euch.
            </span>
            <Link href="/kontakt" className="btn btn--outline btn--sm">Anfragen <span className="arr">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
