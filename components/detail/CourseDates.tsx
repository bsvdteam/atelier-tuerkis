import { AUDIENCES } from "@/lib/audiences";
import { fmtLong, googleCalendarUrl, MONTHS, timeLabel, todayIso, upcomingDates } from "@/lib/course-dates";
import { SITE } from "@/lib/site";
import type { Course } from "@/types";

const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Termine eines Kurses als Monatskalender + Liste + "In meinem Kalender speichern". */
export function CourseDates({ course, title, today = todayIso() }: { course: Course; title: string; today?: string }) {
  const dates = upcomingDates(course, today);
  if (!dates.length) return null;
  const set = new Set(dates);
  const months = Array.from(new Set(dates.map((d) => d.slice(0, 7)))).slice(0, 3);
  const time = timeLabel(course);
  const color = AUDIENCES[course.audience].color;
  const cal = { title: `${title} · ${SITE.name}`, description: course.teaser.de, location: `${SITE.name}, ${SITE.address.street}, ${SITE.address.city}` };

  return (
    <div className="cdates reveal">
      <h2 className="h3">{dates.length > 1 ? `${dates.length} Termine` : "Termin"}</h2>
      <div className="cdates__grid">
        <div className="cdates__months">
          {months.map((key) => {
            const [y, m1] = key.split("-").map(Number);
            const m = m1 - 1;
            const lead = (new Date(y, m, 1).getDay() + 6) % 7;
            const days = new Date(y, m + 1, 0).getDate();
            return (
              <div className="minical" key={key}>
                <div className="minical__title">{MONTHS[m]} {y}</div>
                <div className="minical__grid">
                  {WD.map((w) => <span key={w} className="minical__wd">{w}</span>)}
                  {Array.from({ length: lead }).map((_, i) => <span key={`p${i}`} />)}
                  {Array.from({ length: days }).map((_, i) => {
                    const d = iso(y, m, i + 1);
                    const on = set.has(d);
                    return (
                      <span key={d} className={`minical__day${on ? ` is-on ph--${color}` : ""}${d === today ? " is-today" : ""}`}
                        aria-label={on ? `Kurstag ${fmtLong(d)}` : undefined}>{i + 1}</span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="cdates__list">
          <ul>
            {dates.map((d) => (
              <li key={d}>
                <strong>{fmtLong(d)}</strong>
                {time && <span>{time}</span>}
                <a href={googleCalendarUrl(course, d, cal)} target="_blank" rel="noopener noreferrer" className="cdates__g">+ Google Kalender</a>
              </li>
            ))}
          </ul>
          <a href={`/api/kalender/${course.slug}`} className="btn btn--outline btn--block cdates__ics" download>
            📅 In meinem Kalender speichern
          </a>
          <p className="cdates__hint">Funktioniert mit iPhone, Mac, Outlook und Android.</p>
        </div>
      </div>
    </div>
  );
}
