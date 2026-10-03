import type { Audience, PlaceholderColor } from "@/types";

/** Zielgruppen der Kurse. "alle" = ohne Altersgrenze, erscheint in jeder Liste. */
export const AUDIENCES: Record<
  Audience,
  { label: string; hint: string; color: PlaceholderColor; path: string; emoji: string }
> = {
  erwachsene: { label: "Erwachsene", hint: "ab 16 Jahren", color: "coral", path: "/angebot/erwachsene", emoji: "🎨" },
  jugendliche: { label: "Jugendliche", hint: "ca. 12 bis 16 Jahre", color: "violet", path: "/angebot/jugendliche", emoji: "✏️" },
  kinder: { label: "Kinder", hint: "ca. 4 bis 12 Jahre", color: "yellow", path: "/angebot/kinder", emoji: "🖍️" },
  alle: { label: "Für alle", hint: "ohne Altersgrenze", color: "teal", path: "/angebot", emoji: "🌈" },
};

export const AUDIENCE_KEYS = Object.keys(AUDIENCES) as Audience[];

export const isAudience = (x: unknown): x is Audience =>
  typeof x === "string" && x in AUDIENCES;
