import { Link } from "@/i18n/navigation";
import { getLocalised } from "@/lib/localise";
import { Media } from "@/components/ui/Media";
import { CourseCard } from "@/components/ui/CourseCard";
import { buildMailtoUrl } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";
import { AUDIENCES } from "@/lib/audiences";
import { coverOf, fmtLong, fmtShort, timeLabel, todayIso, upcomingDates } from "@/lib/course-dates";
import { withChf } from "@/lib/price";
import { CourseDates } from "@/components/detail/CourseDates";
import { SITE } from "@/lib/site";
import type { Course, Locale, TeamMember } from "@/types";

const KID_EMOJI: Record<string, string> = {
  Alter: "🎂", Wann: "📅", Dauer: "⏰", Gruppe: "🧒", Gruppengrösse: "🧒", Material: "🎨", Mitbringen: "🖐️",
};

const paragraphs = (text: string) => text.split(/\n+/).map((p) => p.trim()).filter(Boolean);

/**
 * Reine Ansicht der Kurs-Detailseite (ohne Datenzugriff) –
 * genutzt von der öffentlichen Seite UND der Admin-Vorschau.
 */
export function CourseDetailView({
  course,
  locale,
  instructors,
  related,
  today = todayIso(),
}: {
  course: Course;
  locale: Locale;
  instructors: TeamMember[];
  related: Course[];
  today?: string;
}) {
  const isKids = course.audience === "kinder";
  const aud = AUDIENCES[course.audience];
  const title = getLocalised(course.title, locale);
  const category = getLocalised(course.category, locale);
  const description = paragraphs(getLocalised(course.description, locale));
  const dates = upcomingDates(course, today);
  const time = timeLabel(course);
  const people = [
    ...instructors.map((i) => ({ key: i.slug, name: i.name, role: getLocalised(i.role, locale), color: i.color, image: i.image })),
    ...(course.external ? [{ key: "extern", name: course.external.name, role: course.external.role ?? "Gastkursleitung", color: "sky", image: course.external.image }] : []),
  ];

  const waText = isKids
    ? `ich möchte mein Kind gern für den Kurs «${title}» anmelden.`
    : `ich möchte mich gern für den Kurs «${title}» anmelden.`;

  const Inner = (
    <>
      <section className="pagehead" style={{ position: "relative", paddingBottom: "16px" }}>
        {isKids && <span className="confetti-dots" aria-hidden="true" />}
        <div className="container">
          <p className="crumbs reveal">
            <Link href="/">Home</Link> · <Link href="/angebot">Angebot</Link> ·{" "}
            {course.audience !== "alle" && <><Link href={aud.path}>{aud.label}</Link> · </>}
            {title}
          </p>
          {isKids ? (
            <span className="badge-fun reveal">🖌️ Für kleine Künstler:innen{category && ` · ${category}`}</span>
          ) : (
            <span className={`tag tag--${aud.color} reveal`}>
              {aud.label}{course.audience === "alle" && ` · ${aud.hint}`}{category && ` · ${category}`}
            </span>
          )}
          <h1 className={`h1 reveal d1${isKids ? " kurs-title--kids" : " kurs-title"}`}>{title}</h1>
          <p className="kurs-when reveal d2">
            <span>📅 {dates.length ? fmtShort(dates[0]) : "Termin nach Absprache"}{dates.length > 1 && ` + ${dates.length - 1} weitere`}</span>
            {time && <span>🕑 {time}</span>}
            {course.price && <span>💳 {withChf(course.price)}</span>}
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: "24px" }}>
        <div className="container">
          <div className="kurs-layout">
            {/* LINKS */}
            <div>
              <div className="kurs-hero-img reveal">
                <Media src={coverOf(course)} color={course.color} alt={title} />
              </div>

              {description.length > 0 && (
                <div className="reveal kurs-text">
                  <h2 className="h3">{isKids ? "Was wir machen 🎨" : "Worum es geht"}</h2>
                  {description.map((p, i) => <p key={i} className={i === 0 ? "lead mt-s" : "mt-s"}>{p}</p>)}
                </div>
              )}

              <CourseDates course={course} title={title} today={today} />

              {course.takeaway && (
                <div className="takeaway reveal" style={{ marginTop: "26px" }}>
                  <span className="takeaway__icon">🎁</span>
                  <div>
                    <strong>Das nimmst du mit nach Hause</strong>
                    <p>{getLocalised(course.takeaway, locale)}</p>
                  </div>
                </div>
              )}

              {course.images && course.images.length > 0 && (
                <div className="reveal" style={{ marginTop: "34px" }}>
                  <h2 className="h3 mb-m">{isKids ? "So sieht's bei uns aus 📸" : "Eindrücke aus dem Kurs"}</h2>
                  <div className="masonry" style={{ columns: 2 }}>
                    {course.images.map((src, i) => (
                      <div className="masonry__item" key={i}><Media src={src} color={course.color} /></div>
                    ))}
                  </div>
                </div>
              )}

              {course.faq && course.faq.length > 0 && (
                <div className="reveal" style={{ marginTop: "34px" }}>
                  <h2 className="h3 mb-m">{isKids ? "Fragen von Eltern 👋" : "Häufige Fragen"}</h2>
                  <div className="faq" style={{ margin: 0 }}>
                    {course.faq.map((f, i) => (
                      <details key={i} open={isKids && i === 0}>
                        <summary>{getLocalised(f.q, locale)}</summary>
                        <p>{getLocalised(f.a, locale)}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RECHTS */}
            <aside className="kurs-aside">
              <div className="frost reveal kurs-box">
                <div className="kurs-dates">
                  <span className="kurs-dates__label">{dates.length > 1 ? `${dates.length} Termine` : "Termin"}</span>
                  {dates.length > 0 ? (
                    <ul>
                      {dates.map((d) => <li key={d}><span>📅 {fmtLong(d)}</span></li>)}
                    </ul>
                  ) : (
                    <p className="kurs-dates__open">Nach Absprache. Schreib uns deinen Wunschtermin.</p>
                  )}
                  {time && <p className="kurs-dates__time">🕑 {time}</p>}
                  {dates.length > 0 && <a href={`/api/kalender/${course.slug}`} className="kurs-dates__ics" download>📅 In meinem Kalender speichern</a>}
                </div>

                {course.meta.length > 0 && (isKids ? (
                  <dl className="kidspecs">
                    {course.meta.map((m, i) => {
                      const label = getLocalised(m.label, locale);
                      return (
                        <div className="kidspec" key={i}>
                          <span className="emoji">{KID_EMOJI[label] ?? "•"}</span>
                          {label} <b>{getLocalised(m.value, locale)}</b>
                        </div>
                      );
                    })}
                  </dl>
                ) : (
                  <dl className="specs">
                    {course.meta.map((m, i) => (
                      <div className="spec" key={i}><dt>{getLocalised(m.label, locale)}</dt><dd>{getLocalised(m.value, locale)}</dd></div>
                    ))}
                  </dl>
                ))}

                <div className="kurs-price">
                  <span className="muted">{course.priceNote ? getLocalised(course.priceNote, locale) : "Kurskosten"}</span>
                  <span className="card__price">{withChf(course.price) || "auf Anfrage"}</span>
                </div>
                {course.availability && (
                  <p className="kurs-spots"><span className="spots__dot" /> {getLocalised(course.availability, locale)}</p>
                )}

                <WhatsAppButton message={waText} className="btn btn--coral btn--block">
                  {isKids ? "Jetzt anmelden 🎉" : "Jetzt per WhatsApp anmelden"}
                </WhatsAppButton>
                <a href={buildMailtoUrl(`Kurs ${title}`)} className="btn btn--ghost btn--block" style={{ marginTop: "10px" }}>
                  {isKids ? "Eltern fragen per E-Mail" : "Per E-Mail anfragen"}
                </a>
                <p className="kurs-note">Anmeldung ganz einfach per Nachricht, wir melden uns rasch zurück.</p>
                <p className="kurs-parking">🅿️ {SITE.parking} · {SITE.address.street}, {SITE.address.city}</p>
              </div>

              {people.map((p) => (
                <div key={p.key} className="frost reveal d1 kurs-person">
                  <span className={`kurs-person__img ph ph--${p.color}`}>
                    {p.image
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={p.image} alt="" />
                      : p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <div>
                    <span className="kurs-person__label">Kursleitung</span>
                    <h3>{p.name}</h3>
                    {p.role && <p className="muted">{p.role}</p>}
                  </div>
                </div>
              ))}
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="stack-head reveal">
              <div>
                <span className="eyebrow">{isKids ? "Das gefällt dir bestimmt auch" : "Das könnte dir auch gefallen"}</span>
                <h2 className="h2 mt-s">Weitere Kurse</h2>
              </div>
              <Link href={course.audience === "alle" ? "/angebot" : aud.path} className="btn btn--outline">Alle Kurse <span className="arr">→</span></Link>
            </div>
            <div className="grid grid-3">
              {related.map((c, i) => (
                <CourseCard key={c.slug} course={c} locale={locale} reveal={`reveal${i ? ` d${i}` : ""}`} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );

  return isKids ? <div className="theme-kids">{Inner}</div> : Inner;
}
