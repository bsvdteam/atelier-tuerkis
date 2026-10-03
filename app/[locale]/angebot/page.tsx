import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { AudTile } from "@/components/angebot/AudTile";
import { CourseBrowser } from "@/components/angebot/CourseBrowser";
import { getContent, getCourses } from "@/lib/db";
import { AUDIENCES } from "@/lib/audiences";
import { todayIso } from "@/lib/course-dates";
import { img } from "@/lib/site-content";
import type { Audience, Locale } from "@/types";

export const metadata: Metadata = { title: "Angebot & Kurse" };

const FOR_WHOM: { a: Audience; text: string }[] = [
  { a: "erwachsene", text: "Nähen, Buchbinden, Malen, Filzen und mehr. Zeit nur für dich." },
  { a: "jugendliche", text: "Eigene Ideen umsetzen, neue Techniken ausprobieren." },
  { a: "kinder", text: "Kreativwerkstatt, Ferienkurse und Kindergeburtstage." },
];

const MORE = [
  { href: "/angebot/gruppen", key: "angebot.gruppen", title: "Gruppen", text: "Firmen, Vereine, Feiern: euer eigener Kreativ-Anlass.", emoji: "👥", color: "violet", foot: "Mehr erfahren" },
  { href: "/angebot/raeume", key: "angebot.raeume", title: "Räume mieten", text: "Helle Atelierräume für Kursleitende und Kreative.", emoji: "🏡", color: "sky", foot: "Details" },
  { href: "/angebot/facherl", key: "angebot.facherl", title: "Facherl", text: "Ein eigenes Fach im Regal für deine Werke.", emoji: "🗄️", color: "green", foot: "Fach mieten" },
  { href: "/gutscheine", key: "angebot.gutscheine", title: "Gutscheine", text: "Kreativität verschenken, für jeden Kurs.", emoji: "🎁", color: "coral", foot: "Verschenken" },
];

export default async function AngebotPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const [courses, content] = await Promise.all([getCourses(), getContent()]);
  const today = todayIso();
  const count = (a: Audience) => courses.filter((c) => c.audience === a || c.audience === "alle").length;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Angebot" }]}
        eyebrow="Unser Angebot"
        title={<>Finde deinen <span className="squiggle-word">Kurs</span>.</>}
        lead="Alle Kurse und Termine auf einen Blick. Wähle, für wen du suchst, oder stöbere direkt in den nächsten Terminen."
      />

      <section className="section section--tight">
        <div className="container">
          <div className="aud-tiles">
            {FOR_WHOM.map(({ a, text }, i) => {
              const n = count(a);
              return (
                <AudTile key={a} href={AUDIENCES[a].path} className={`reveal${i ? ` d${i}` : ""}`}
                  title={AUDIENCES[a].label} text={text} emoji={AUDIENCES[a].emoji} color={AUDIENCES[a].color}
                  image={img(content, `angebot.${a}`)}
                  foot={n ? `${n} ${n === 1 ? "Kurs" : "Kurse"}` : "Kurse ansehen"} />
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="termine">
        <div className="container">
          <div className="stack-head reveal">
            <div>
              <span className="eyebrow">Kurse &amp; Termine</span>
              <h2 className="h2 mt-s">Was als Nächstes stattfindet</h2>
            </div>
          </div>
          <CourseBrowser courses={courses} locale={locale} today={today} audienceFilter />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stack-head reveal">
            <div><span className="eyebrow">Mehr vom Atelier</span><h2 className="h2 mt-s">Weitere Angebote</h2></div>
          </div>
          <div className="aud-tiles">
            {MORE.map((m, i) => (
              <AudTile key={m.href} href={m.href} className={`reveal${i ? ` d${i % 3}` : ""}`} title={m.title} text={m.text}
                emoji={m.emoji} color={m.color} image={img(content, m.key)} foot={m.foot} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner reveal">
            <span className="tag tag--sky">Unsicher, was passt?</span>
            <h2 className="h2 mt-s">Wir beraten dich gerne</h2>
            <p className="lead mt-s center maxw">Schreib uns kurz, was dich interessiert, wir finden gemeinsam den passenden Kurs.</p>
            <div className="btn-row"><Link href="/kontakt" className="btn btn--coral btn--lg">Kontakt aufnehmen <span className="arr">→</span></Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
