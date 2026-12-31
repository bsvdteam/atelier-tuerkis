/** Datums-Helfer. Alle Daten liegen als "YYYY-MM-DD" vor und meinen Schweizer Ortszeit. */
const TAG_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const TAG_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONAT_KURZ = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONAT_MITTEL = ["Jan", "Feb", "März", "April", "Mai", "Juni", "Juli", "Aug", "Sept", "Okt", "Nov", "Dez"];
const MONAT_LANG = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export type Datumsteile = {
  iso: string;
  tag: number;
  /** zweistellig: "05" */
  tag2: string;
  wtKurz: string;
  wtLang: string;
  monatKurz: string;
  monatMittel: string;
  monatLang: string;
  jahr: number;
};

export function datumsteile(iso: string): Datumsteile | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const tag = d.getUTCDate();
  const m = d.getUTCMonth();
  return {
    iso,
    tag,
    tag2: String(tag).padStart(2, "0"),
    wtKurz: TAG_KURZ[d.getUTCDay()],
    wtLang: TAG_LANG[d.getUTCDay()],
    monatKurz: MONAT_KURZ[m],
    monatMittel: MONAT_MITTEL[m],
    monatLang: MONAT_LANG[m],
    jahr: d.getUTCFullYear(),
  };
}

/** "Sa 16. Jan" */
export const datumKurz = (d: Datumsteile) => `${d.wtKurz} ${d.tag}. ${d.monatMittel}`;
/** "16. Januar 2027" */
export const datumLang = (d: Datumsteile) => `${d.tag}. ${d.monatLang} ${d.jahr}`;
/** "Januar 2027" */
export const monatJahr = (d: Datumsteile) => `${d.monatLang} ${d.jahr}`;

/** 0 → "Januar" */
export const monatName = (m: number) => MONAT_LANG[m];

/** Nächster Mittwoch nach diesem Tag. */
export function naechsterMittwoch(nach: string): string {
  const d = new Date(`${nach}T12:00:00Z`);
  do d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() !== 3);
  return d.toISOString().slice(0, 10);
}

/** Kreativwerkstatt alle zwei Wochen: der Mittwoch zwei Wochen nach dem letzten Termin. */
export function inZweiWochen(letzter: string): string {
  const d = new Date(`${letzter}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7);
  return naechsterMittwoch(d.toISOString().slice(0, 10));
}

/** Aktuelle Stunde in der Schweiz (0 bis 23). */
export const stundeJetzt = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zurich", hour: "2-digit", hour12: false }).format(new Date())) % 24;

/** Heutiges Datum in der Schweiz, "YYYY-MM-DD". */
export function heute(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Ist ein Termin vorbei? Heutige Termine bleiben bis zu ihrem Ende sichtbar. */
export const istVorbei = (datum: string, ende?: string) => zurichNachUtc(datum, ende || "23:59") <= new Date();

/** Schweizer Ortszeit → UTC-Zeitpunkt (Sommer- und Winterzeit berücksichtigt). */
export function zurichNachUtc(iso: string, hhmm: string): Date {
  const roh = new Date(`${iso}T${hhmm || "00:00"}:00Z`);
  const teile = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Zurich",
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(roh);
  const g = (t: string) => Number(teile.find((p) => p.type === t)?.value ?? 0);
  const ort = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  return new Date(roh.getTime() - (ort - roh.getTime()));
}

/** Minuten seit Mitternacht, oder null. */
export function minuten(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** "14:00" + 15 → "14:15" */
export function plusMinuten(hhmm: string, plus: number): string {
  const m = (minuten(hhmm) ?? 0) + plus;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Die nächsten n Monate (ohne den laufenden), z. B. { id: "2027-01", name: "Jan", jahr: "2027" }. */
export function naechsteMonate(n: number) {
  const [j, m] = heute().split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const x = m + i; // m ist 1-basiert: m als 0-basierter Index = nächster Monat
    const jahr = j + Math.floor(x / 12);
    return { id: `${jahr}-${String((x % 12) + 1).padStart(2, "0")}`, name: MONAT_MITTEL[x % 12], jahr: String(jahr) };
  });
}

/** Die nächsten n Tage ab morgen. */
export function naechsteTage(n: number) {
  const ab = new Date(`${heute()}T12:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => {
    const d = datumsteile(new Date(ab + (i + 1) * 86_400_000).toISOString().slice(0, 10))!;
    return { iso: d.iso, wt: d.wtKurz, tag: d.tag, monat: d.monatMittel };
  });
}
export type Tag = ReturnType<typeof naechsteTage>[number];

/** Datum n Tage später (ISO). */
export function plusTage(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
