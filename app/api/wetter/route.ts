import { NextResponse } from "next/server";

// Wetter für Degersheim. Läuft über den eigenen Server, damit Besucher keine Daten an Dritte senden.
const URL_WETTER =
  "https://api.open-meteo.com/v1/forecast?latitude=47.37&longitude=9.20&current=temperature_2m,weather_code&daily=sunrise,sunset&forecast_days=1&timezone=Europe%2FZurich";

const stunde = (s?: string) => {
  const m = /T(\d+):(\d+)/.exec(s ?? "");
  return m ? Number(m[1]) + Number(m[2]) / 60 : null;
};

export async function GET() {
  try {
    const r = await fetch(URL_WETTER, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = (await r.json()) as {
      current: { temperature_2m: number; weather_code: number };
      daily?: { sunrise?: string[]; sunset?: string[] };
    };
    return NextResponse.json(
      { code: j.current.weather_code, temp: j.current.temperature_2m, auf: stunde(j.daily?.sunrise?.[0]), unter: stunde(j.daily?.sunset?.[0]) },
      { headers: { "Cache-Control": "public, max-age=900" } },
    );
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
