import { zurichNachUtc } from "./zeit";

const ORT = "Atelier Türkis, Wolfensbergstrasse 9, 9113 Degersheim";
const stempel = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export type Termin = { id: string; title: string; date: string; t0: string; t1: string };

export function googleKalenderUrl(t: Termin): string {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${t.title} · Atelier Türkis`,
    dates: `${stempel(zurichNachUtc(t.date, t.t0))}/${stempel(zurichNachUtc(t.date, t.t1))}`,
    location: ORT,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function outlookKalenderUrl(t: Termin): string {
  const p = new URLSearchParams({
    subject: `${t.title} · Atelier Türkis`,
    startdt: zurichNachUtc(t.date, t.t0).toISOString(),
    enddt: zurichNachUtc(t.date, t.t1).toISOString(),
    location: ORT,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p}`;
}

export function icsInhalt(t: Termin): string {
  const text = (s: string) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Atelier Tuerkis//DE",
    "BEGIN:VEVENT",
    `UID:${t.id}@atelier-tuerkis`,
    `DTSTAMP:${stempel(new Date())}`,
    `DTSTART:${stempel(zurichNachUtc(t.date, t.t0))}`,
    `DTEND:${stempel(zurichNachUtc(t.date, t.t1))}`,
    `SUMMARY:${text(`${t.title} · Atelier Türkis`)}`,
    `LOCATION:${text(ORT)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
