// Termin-Logik für Kurse. Einzige Quelle der Wahrheit sind die Kalendertage
// (course.dates) plus eine Uhrzeit (timeStart/timeEnd). Alles, was auf der
// Website über "wann" steht, wird hier daraus abgeleitet.
import type { Course } from "@/types";

const WD_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WD_LONG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTHS_SHORT = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];

const parts = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d, wd: new Date(y, m - 1, d).getDay() };
};

/** Heutiges Datum in der Schweiz als "YYYY-MM-DD". */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich" }).format(new Date());
}

export const sortedDates = (c: Pick<Course, "dates">) => [...(c.dates ?? [])].sort();
export const upcomingDates = (c: Pick<Course, "dates">, today = todayIso()) =>
  sortedDates(c).filter((d) => d >= today);
export const nextDate = (c: Pick<Course, "dates">, today = todayIso()) => upcomingDates(c, today)[0];

/** Alle Termine liegen in der Vergangenheit (Kurse ohne Termine sind nie "vorbei"). */
export const isPast = (c: Pick<Course, "dates">, today = todayIso()) =>
  (c.dates?.length ?? 0) > 0 && upcomingDates(c, today).length === 0;

/** Kommende zuerst (nach nächstem Termin), dann Kurse ohne Termin, vergangene zuletzt. */
export function sortByDate<T extends Pick<Course, "dates">>(list: T[], today = todayIso()): T[] {
  const key = (c: T) => {
    const next = nextDate(c, today);
    if (next) return `0${next}`;
    if (!c.dates?.length) return "1";
    return `2${sortedDates(c).at(-1)}`;
  };
  return [...list].sort((a, b) => key(a).localeCompare(key(b)));
}

export function fmtDay(iso: string) {
  const { m, d, wd } = parts(iso);
  return { wd: WD_SHORT[wd], day: String(d), month: MONTHS_SHORT[m - 1] };
}
/** "Sa 17. Okt." */
export const fmtShort = (iso: string) => {
  const f = fmtDay(iso);
  return `${f.wd} ${f.day}. ${f.month}`;
};
/** "Samstag, 17. Oktober 2026" */
export const fmtLong = (iso: string) => {
  const { y, m, d, wd } = parts(iso);
  return `${WD_LONG[wd]}, ${d}. ${MONTHS[m - 1]} ${y}`;
};
export const monthKey = (iso: string) => iso.slice(0, 7);
export const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

/** "14:00 bis 17:00 Uhr" / "ab 14:00 Uhr" / "" */
export function timeLabel(c: Pick<Course, "timeStart" | "timeEnd">) {
  if (c.timeStart && c.timeEnd) return `${c.timeStart} bis ${c.timeEnd} Uhr`;
  if (c.timeStart) return `ab ${c.timeStart} Uhr`;
  return "";
}

/** Kurzer Text für Karten: "Sa 17. Okt. · 14:00 bis 17:00 Uhr" (+ "und 2 weitere"). */
export function whenLabel(c: Pick<Course, "dates" | "timeStart" | "timeEnd">, today = todayIso()) {
  const up = upcomingDates(c, today);
  const time = timeLabel(c);
  if (!up.length) return time || "Termin auf Anfrage";
  const more = up.length > 1 ? ` (+${up.length - 1} weitere)` : "";
  return [fmtShort(up[0]) + more, time].filter(Boolean).join(" · ");
}

export const coursePath = (c: Pick<Course, "slug">) => `/angebot/kurse/${c.slug}`;

// ------------------------------------------------------------- Altdaten
/** "18.30 " → "18:30", "10 Uhr" → "10:00". Gibt bis zu zwei Uhrzeiten zurück. */
export function parseTimes(text: string | null | undefined): string[] {
  const out: string[] = [];
  for (const m of (text ?? "").matchAll(/(\d{1,2})(?:[.:](\d{2}))?/g)) {
    const h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    if (h > 23 || min > 59) continue;
    out.push(`${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
    if (out.length === 2) break;
  }
  return out;
}

const DATE_ROW = /^\s*(termine?|datum|daten)\s*$/i;
const TIME_ROW = /^\s*(start|wann|zeit|uhrzeit)\s*$/i;
const DATE_VALUE = /\b\d{1,2}\.\s?\d{1,2}\./;

/**
 * Räumt alte Kursdaten auf: Termin-Zeilen raus aus den Eckdaten (das macht jetzt
 * der Kalender) und die Uhrzeit aus "Start"/"Wann"/Zeit-Text übernehmen.
 */
export function normalizeCourseRow(r: {
  meta?: unknown;
  time_start?: unknown;
  time_end?: unknown;
  schedule?: unknown;
}) {
  const meta = (Array.isArray(r.meta) ? r.meta : []) as { label?: string; value?: string }[];
  let timeStart = typeof r.time_start === "string" ? r.time_start : "";
  let timeEnd = typeof r.time_end === "string" ? r.time_end : "";
  const keep: { label: string; value: string }[] = [];
  for (const row of meta) {
    const label = (row.label ?? "").trim();
    const value = (row.value ?? "").trim();
    if (!value) continue;
    if (DATE_ROW.test(label)) continue;
    if (TIME_ROW.test(label) && DATE_VALUE.test(value)) continue;
    if (TIME_ROW.test(label)) {
      const t = parseTimes(value);
      if (t.length) {
        if (!timeStart) [timeStart, timeEnd = timeEnd] = [t[0], t[1] ?? timeEnd];
        continue;
      }
    }
    keep.push({ label, value });
  }
  const fromSchedule = typeof r.schedule === "string" ? parseTimes(r.schedule) : [];
  if (!timeStart && fromSchedule.length) [timeStart, timeEnd] = [fromSchedule[0], fromSchedule[1] ?? ""];
  else if (timeStart && !timeEnd && fromSchedule[1]) timeEnd = fromSchedule[1];
  return { meta: keep, timeStart, timeEnd };
}

// ------------------------------------------------------------- Titel
const TITLE_DATE =
  /[\s,–-]*(?:(?:mo|di|mi|do|fr|sa|so|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\.?\s+)?\d{1,2}\.(?:\s*\/\s*\d{1,2}\.)*\s*(?:\d{1,2}\.?|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s*\d{2,4})?\s*$/i;

/** Steht am Titelende ein Datum ("Kreativwerkstatt 4.11.")? */
export const titleHasDate = (title: string) => TITLE_DATE.test(title.trim());
/** "Kreativwerkstatt Mittwoch 21.10." → "Kreativwerkstatt" */
export const stripTitleDate = (title: string) => title.trim().replace(TITLE_DATE, "").trim();

// ------------------------------------------------------------- Kalender-Export
const icsDate = (iso: string, time?: string) =>
  time ? `${iso.replace(/-/g, "")}T${time.replace(":", "")}00` : iso.replace(/-/g, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (m) => `\\${m}`);

/** iCalendar verlangt Zeilen ≤ 75 Bytes; längere werden mit "\r\n " fortgesetzt. */
function fold(line: string) {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ""; }
    cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** Ende eines Termins: Endzeit, sonst Start + 2 h. */
function endOf(c: Pick<Course, "timeStart" | "timeEnd">) {
  if (c.timeEnd) return c.timeEnd;
  if (!c.timeStart) return undefined;
  const [h, m] = c.timeStart.split(":").map(Number);
  return `${String(Math.min(h + 2, 23)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** iCalendar-Datei mit allen kommenden Terminen (Apple, Outlook, Google-Import). */
export function buildIcs(
  c: Pick<Course, "slug" | "dates" | "timeStart" | "timeEnd">,
  opts: { title: string; description: string; location: string; url: string },
  today = todayIso(),
) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const events = upcomingDates(c, today).map((d) => {
    const allDay = !c.timeStart;
    const next = new Date(`${d}T12:00:00`);
    next.setDate(next.getDate() + 1);
    const dayAfter = next.toISOString().slice(0, 10);
    return [
      "BEGIN:VEVENT",
      `UID:${c.slug}-${d}@atelier-tuerkis.ch`,
      `DTSTAMP:${stamp}`,
      allDay ? `DTSTART;VALUE=DATE:${icsDate(d)}` : `DTSTART;TZID=Europe/Zurich:${icsDate(d, c.timeStart)}`,
      allDay ? `DTEND;VALUE=DATE:${icsDate(dayAfter)}` : `DTEND;TZID=Europe/Zurich:${icsDate(d, endOf(c))}`,
      `SUMMARY:${icsText(opts.title)}`,
      `DESCRIPTION:${icsText(`${opts.description}\n\n${opts.url}`)}`,
      `LOCATION:${icsText(opts.location)}`,
      `URL:${opts.url}`,
      "END:VEVENT",
    ].map(fold).join("\r\n");
  });
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Atelier Tuerkis//Kurse//DE", "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH", ...events, "END:VCALENDAR", "",
  ].join("\r\n");
}

/** Link "In Google Kalender eintragen" für einen Termin. */
export function googleCalendarUrl(
  c: Pick<Course, "timeStart" | "timeEnd">, date: string,
  opts: { title: string; description: string; location: string },
) {
  const next = new Date(`${date}T12:00:00`);
  next.setDate(next.getDate() + 1);
  const dates = c.timeStart
    ? `${icsDate(date, c.timeStart)}/${icsDate(date, endOf(c))}`
    : `${icsDate(date)}/${icsDate(next.toISOString().slice(0, 10))}`;
  const q = new URLSearchParams({
    action: "TEMPLATE", text: opts.title, dates, details: opts.description, location: opts.location, ctz: "Europe/Zurich",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Titelbild, sonst erstes Eindrücke-Bild – überall gleich (Karte, Liste, Kursseite). */
export const coverOf = (c: Pick<Course, "image" | "images">) => c.image ?? c.images?.[0];
