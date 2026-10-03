import { Link } from "@/i18n/navigation";
import { getLocalised } from "@/lib/localise";
import { Media } from "@/components/ui/Media";
import { AUDIENCES } from "@/lib/audiences";
import { withChf } from "@/lib/price";
import { coverOf, coursePath, fmtDay, nextDate, timeLabel, todayIso, upcomingDates } from "@/lib/course-dates";
import type { Course, Locale } from "@/types";

export function CourseCard({
  course,
  locale,
  reveal,
}: {
  course: Course;
  locale: Locale;
  reveal?: string;
}) {
  const href = course.ctaTo === "kontakt" ? "/kontakt" : coursePath(course);
  const aud = AUDIENCES[course.audience];
  const today = todayIso();
  const next = nextDate(course, today);
  const day = next ? fmtDay(next) : null;
  const more = upcomingDates(course, today).length - 1;
  const time = timeLabel(course);
  const few = /wenige|noch [1-3] /i.test(course.availability?.de ?? "");

  return (
    <Link className={`card${reveal ? ` ${reveal}` : ""}`} href={href}>
      <div className="card__media">
        <Media src={coverOf(course)} color={course.color} />
        {!coverOf(course) && <div className="ph-label">{getLocalised(course.category, locale)}</div>}
        {day && (
          <span className="card__date" aria-label={`Nächster Termin ${day.wd} ${day.day}. ${day.month}`}>
            <span className="wd">{day.wd}</span><span className="d">{day.day}</span><span className="m">{day.month}</span>
          </span>
        )}
      </div>
      <div className="card__body">
        <div className="card__spots">
          <span className={`tag tag--${aud.color}`}>{aud.label}</span>
          {course.availability && (
            <span className={`spots${few ? " spots--few" : ""}`}>
              <span className="spots__dot" />
              {getLocalised(course.availability, locale)}
            </span>
          )}
        </div>
        <h3 className="card__title">{getLocalised(course.title, locale)}</h3>
        <p className="card__desc">{getLocalised(course.teaser, locale)}</p>
        <div className="card__foot">
          <span className="card__price">{withChf(course.price)}</span>
          <span className="muted" style={{ fontWeight: 800, fontSize: ".82rem" }}>
            {[time, more > 0 ? `+${more} Termine` : ""].filter(Boolean).join(" · ") || (next ? "" : "Termin auf Anfrage")}
          </span>
        </div>
      </div>
    </Link>
  );
}
