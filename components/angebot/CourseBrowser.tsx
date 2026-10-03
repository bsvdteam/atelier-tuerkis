"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getLocalised } from "@/lib/localise";
import { Media } from "@/components/ui/Media";
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/audiences";
import {
  coverOf, coursePath, fmtDay, monthKey, monthLabel, MONTHS, nextDate, timeLabel, upcomingDates,
} from "@/lib/course-dates";
import { cn } from "@/lib/utils";
import { withChf } from "@/lib/price";
import type { Audience, Course, Locale } from "@/types";

/**
 * Kursübersicht: Liste nach Monaten oder Kalender. Beides liest NUR die
 * Kalendertermine (course.dates) – dadurch sind Liste, Kalender und
 * Kursseite immer synchron.
 */
export function CourseBrowser({
  courses,
  locale,
  today,
  audienceFilter = false,
}: {
  courses: Course[];
  locale: Locale;
  /** "YYYY-MM-DD" vom Server, damit Server & Browser gleich rechnen. */
  today: string;
  audienceFilter?: boolean;
}) {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [audience, setAudience] = useState<Audience | "all">("all");

  const audiences = useMemo(
    () => AUDIENCE_KEYS.filter((a) => courses.some((c) => c.audience === a)),
    [courses],
  );
  const shown =
    audience === "all"
      ? courses
      : courses.filter((c) => c.audience === audience || (audience !== "alle" && c.audience === "alle"));

  return (
    <div className="cbrowse">
      <div className="cbrowse__bar">
        {audienceFilter && audiences.length > 1 ? (
          <div className="filters cbrowse__filters" role="group" aria-label="Für wen?">
            <button className={audience === "all" ? "active" : ""} onClick={() => setAudience("all")}>Alle Kurse</button>
            {audiences.map((a) => (
              <button key={a} className={audience === a ? "active" : ""} onClick={() => setAudience(a)}>
                {AUDIENCES[a].label}
              </button>
            ))}
          </div>
        ) : <span />}
        <div className="viewtoggle" role="tablist" aria-label="Ansicht wählen">
          <span className="viewtoggle__ind" style={{ width: "50%", transform: view === "list" ? "translateX(0)" : "translateX(100%)" }} />
          <button className={view === "list" ? "active" : ""} onClick={() => setView("list")} role="tab" aria-selected={view === "list"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg> Liste
          </button>
          <button className={view === "calendar" ? "active" : ""} onClick={() => setView("calendar")} role="tab" aria-selected={view === "calendar"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg> Kalender
          </button>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="cbrowse__empty frost">
          <p className="lead">Gerade sind hier keine Kurse ausgeschrieben.</p>
          <p className="muted mt-s">Schreib uns, wir informieren dich gern über die nächsten Termine.</p>
          <div className="btn-row mt-m" style={{ justifyContent: "center" }}>
            <Link href="/kontakt" className="btn btn--coral">Kontakt <span className="arr">→</span></Link>
          </div>
        </div>
      ) : view === "list" ? (
        <Agenda courses={shown} locale={locale} today={today} />
      ) : (
        <Calendar courses={shown} locale={locale} today={today} />
      )}
    </div>
  );
}

function Agenda({ courses, locale, today }: { courses: Course[]; locale: Locale; today: string }) {
  const groups = new Map<string, Course[]>();
  const open: Course[] = [];
  for (const c of courses) {
    const next = nextDate(c, today);
    if (!next) { open.push(c); continue; }
    const key = monthKey(next);
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  return (
    <div className="agenda">
      {[...groups].map(([key, list]) => (
        <section key={key} className="agenda__month">
          <h3 className="agenda__monthtitle">{monthLabel(key)}</h3>
          <div className="agenda__list">
            {list.map((c) => <AgendaItem key={c.slug} course={c} locale={locale} today={today} />)}
          </div>
        </section>
      ))}
      {open.length > 0 && (
        <section className="agenda__month">
          <h3 className="agenda__monthtitle">Laufend &amp; auf Anfrage</h3>
          <div className="agenda__list">
            {open.map((c) => <AgendaItem key={c.slug} course={c} locale={locale} today={today} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function AgendaItem({ course: c, locale, today }: { course: Course; locale: Locale; today: string }) {
  const up = upcomingDates(c, today);
  const day = up[0] ? fmtDay(up[0]) : null;
  const aud = AUDIENCES[c.audience];
  const time = timeLabel(c);
  const category = getLocalised(c.category, locale);
  return (
    <Link href={coursePath(c)} className="agenda-item">
      <span className={cn("agenda-item__date", !day && "agenda-item__date--open")}>
        {day ? (<><span className="wd">{day.wd}</span><span className="d">{day.day}</span><span className="m">{day.month}</span></>)
          : <span className="m">nach<br />Absprache</span>}
      </span>
      <span className="agenda-item__img"><Media src={coverOf(c)} color={c.color} /></span>
      <span className="agenda-item__body">
        <span className="agenda-item__tags">
          <span className={`tag tag--${aud.color}`}>{aud.label}</span>
          {category && <span className="agenda-item__cat">{category}</span>}
          {c.isNew && <span className="tag tag--coral">Neu</span>}
        </span>
        <span className="agenda-item__title">{getLocalised(c.title, locale)}</span>
        <span className="agenda-item__meta">
          {time && <span>🕑 {time}</span>}
          {up.length > 1 && <span>📅 {up.length} Termine</span>}
          {c.availability && <span className="agenda-item__spots">● {getLocalised(c.availability, locale)}</span>}
        </span>
      </span>
      <span className="agenda-item__end">
        <span className="card__price">{withChf(c.price)}</span>
        {c.priceNote && <span className="muted">{getLocalised(c.priceNote, locale)}</span>}
        <span className="card__arrow" aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

function Calendar({ courses, locale, today }: { courses: Course[]; locale: Locale; today: string }) {
  // Start im Monat des nächsten Termins (sonst heute)
  const first = courses.map((c) => nextDate(c, today)).filter(Boolean).sort()[0] ?? today;
  const [cur, setCur] = useState(() => {
    const [y, m] = first.split("-").map(Number);
    return { y, m: m - 1 };
  });
  const byDay = useMemo(() => {
    const map = new Map<string, Course[]>();
    for (const c of courses) for (const d of c.dates ?? []) map.set(d, [...(map.get(d) ?? []), c]);
    return map;
  }, [courses]);

  const { y, m } = cur;
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const go = (delta: number) => setCur(({ y, m }) => {
    const d = new Date(y, m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const undated = courses.filter((c) => !c.dates?.length);

  return (
    <div className="cal">
      <div className="cal__bar">
        <button className="cal__nav" type="button" aria-label="Voriger Monat" onClick={() => go(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <div className="cal__month">{MONTHS[m]} {y}</div>
        <button className="cal__nav" type="button" aria-label="Nächster Monat" onClick={() => go(1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <button className="cal__today btn btn--ghost btn--sm" type="button"
          onClick={() => { const [ty, tm] = today.split("-").map(Number); setCur({ y: ty, m: tm - 1 }); }}>Heute</button>
      </div>
      <div className="cal__scroll">
        <div className="cal__grid">
          {WD.map((w) => <div className="cal__wd" key={w}>{w}</div>)}
          {Array.from({ length: lead }).map((_, i) => <div className="cal__cell cal__cell--pad" key={`p${i}`} />)}
          {Array.from({ length: days }).map((_, i) => {
            const d = iso(y, m, i + 1);
            return (
              <div className={cn("cal__cell", d === today && "cal__cell--today", d < today && "cal__cell--past")} key={d}>
                <span className="cal__daynum">{i + 1}</span>
                {(byDay.get(d) ?? []).map((c) => (
                  <Link key={c.slug} className={`cal__event cal__event--${c.color}`} href={coursePath(c)}>
                    {c.timeStart && <span className="t">{c.timeStart}</span>}
                    <span className="n">{getLocalised(c.title, locale)}</span>
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      {undated.length > 0 && (
        <p className="muted center" style={{ marginTop: "18px", fontSize: "0.9rem" }}>
          Ohne festes Datum: {undated.map((c, i) => (
            <span key={c.slug}>{i > 0 && ", "}<Link href={coursePath(c)} className="link">{getLocalised(c.title, locale)}</Link></span>
          ))}
        </p>
      )}
    </div>
  );
}
