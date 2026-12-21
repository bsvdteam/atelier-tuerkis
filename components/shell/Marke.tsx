const FARBEN = {
  normal: ["#1A6B6F", "#2E9EA4"],
  hell: ["#8FD6D0", "#E8F1EF"],
} as const;

/** Bildmarke des Ateliers. "hell" auf dunklem Grund (Gutschein, Briefmarke, Verwaltung). */
export function Marke({ s = 26, farbe = "normal" }: { s?: number; farbe?: keyof typeof FARBEN }) {
  const [tropfen, licht] = FARBEN[farbe];
  return (
    <svg className="mark" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6c4.9-.3 9.1 3.3 9.3 8.2.3 5-3.5 9.5-8.7 9.8-5 .3-9.4-3.2-9.7-8.2C2.6 7.4 6.9 2.9 12 2.6z" fill={tropfen} />
      <path d="M10.4 6.2c2.6-.4 5 1.2 5.4 3.6.3 2-1 3.4-3 3.6-2.5.3-4.6-1.1-4.9-3.3-.2-1.9.7-3.6 2.5-3.9z" fill={licht} opacity=".75" />
      <circle cx="15.6" cy="15.4" r="1.4" fill="#F6F4EF" opacity=".55" />
    </svg>
  );
}
