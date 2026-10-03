"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { DuplicateButton } from "@/components/admin/DuplicateButton";
import { Media } from "@/components/ui/Media";
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/audiences";
import {
  coverOf, fmtDay, isPast, monthKey, monthLabel, nextDate, sortByDate, sortedDates, timeLabel, upcomingDates,
} from "@/lib/course-dates";
import { withChf } from "@/lib/price";
import { cn } from "@/lib/utils";
import type { Audience, Course } from "@/types";

export type AdminCourse = Course & { id: string; published: boolean; rawTitle: string };

/** Admin: Kurse nach Datum, filterbar nach Zeitraum, Zielgruppe, Sichtbarkeit und Text. */
export function CourseList({ items, today }: { items: AdminCourse[]; today: string }) {
  const [q, setQ] = useState("");
  const [aud, setAud] = useState<Audience | "all">("all");
  const [when, setWhen] = useState("upcoming");
  const [vis, setVis] = useState<"all" | "on" | "off">("all");

  const months = useMemo(
    () => Array.from(new Set(items.flatMap((c) => upcomingDates(c, today).map(monthKey)))).sort(),
    [items, today],
  );

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = items.filter((c) => {
      if (term && !`${c.rawTitle} ${c.category.de}`.toLowerCase().includes(term)) return false;
      if (aud !== "all" && c.audience !== aud) return false;
      if (vis !== "all" && c.published !== (vis === "on")) return false;
      if (when === "upcoming") return Boolean(nextDate(c, today)) || !c.dates?.length;
      if (when === "open") return !c.dates?.length;
      if (when === "past") return isPast(c, today);
      if (when === "all") return true;
      return upcomingDates(c, today).some((d) => monthKey(d) === when);
    });
    const sorted = sortByDate(list, today);
    return when === "past" ? sorted.reverse() : sorted;
  }, [items, q, aud, vis, when, today]);

  const pastCount = items.filter((c) => isPast(c, today)).length;

  return (
    <div className="acourses">
      <div className="afilter">
        <input className="wz-input afilter__search" type="search" placeholder="Kurs suchen …" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="wz-input afilter__select" value={when} onChange={(e) => setWhen(e.target.value)} aria-label="Zeitraum">
          <option value="upcoming">Kommende + ohne Datum</option>
          {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          <option value="open">Nur ohne festes Datum</option>
          <option value="past">Vergangene ({pastCount})</option>
          <option value="all">Alle</option>
        </select>
        <select className="wz-input afilter__select" value={vis} onChange={(e) => setVis(e.target.value as typeof vis)} aria-label="Sichtbarkeit">
          <option value="all">Sichtbar + versteckt</option>
          <option value="on">Nur sichtbare</option>
          <option value="off">Nur versteckte (Entwürfe)</option>
        </select>
        <div className="wz-quick afilter__aud">
          <button type="button" className={cn("wz-pill", aud === "all" && "is-on")} onClick={() => setAud("all")}>Alle</button>
          {AUDIENCE_KEYS.map((a) => (
            <button type="button" key={a} className={cn("wz-pill", aud === a && "is-on")} onClick={() => setAud(a)}>{AUDIENCES[a].label}</button>
          ))}
        </div>
      </div>

      <p className="afilter__count">{shown.length} {shown.length === 1 ? "Kurs" : "Kurse"}</p>
      {shown.length === 0 && <p className="admin-card">Keine Kurse für diese Auswahl.</p>}
      <div>
        {shown.map((c) => <Item key={c.id} c={c} today={today} />)}
      </div>
    </div>
  );
}

function Item({ c, today }: { c: AdminCourse; today: string }) {
  const up = upcomingDates(c, today);
  const shownDate = up[0] ?? sortedDates(c).at(-1);
  const day = shownDate ? fmtDay(shownDate) : null;
  const aud = AUDIENCES[c.audience];
  const past = isPast(c, today);
  return (
    <div className={cn("acourse", !c.published && "acourse--hidden")}>
      <Link href={`/admin/courses/${c.id}`} className="acourse__main">
        <span className={cn("acourse__date", past && "acourse__date--past")}>
          {day ? <><span className="wd">{day.wd}</span><span className="d">{day.day}</span><span className="m">{day.month}</span></> : <span className="m">offen</span>}
        </span>
        <span className="acourse__img"><Media src={coverOf(c)} color={c.color} /></span>
        <span className="acourse__text">
          <strong>{c.rawTitle || "(ohne Titel)"}</strong>
          <span className="acourse__meta">
            <span className={`tag tag--${aud.color}`}>{aud.label}</span>
            {timeLabel(c) && <span>🕑 {timeLabel(c)}</span>}
            {up.length > 1 && <span>📅 {up.length} Termine</span>}
            {c.price && <span>{withChf(c.price)}</span>}
            {past && <span>vorbei</span>}
          </span>
        </span>
        <span className={`admin-badge ${c.published ? "admin-badge--on" : "admin-badge--off"}`}>{c.published ? "sichtbar" : "versteckt"}</span>
      </Link>
      <div className="acourse__actions">
        <Link href={`/admin/courses/${c.id}`} className="btn btn--ghost btn--sm">Bearbeiten</Link>
        <DuplicateButton id={c.id} />
        <DeleteButton resource="courses" id={c.id} label={c.rawTitle || "Kurs"} />
      </div>
    </div>
  );
}
