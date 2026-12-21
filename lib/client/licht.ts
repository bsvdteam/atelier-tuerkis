export type Wetter = { code: number; temp: number; auf: number | null; unter: number | null };

const WETTER: Record<number, string> = {
  0: "klar", 1: "fastKlar", 2: "leichtBewoelkt", 3: "bedeckt", 45: "nebel", 48: "nebel", 51: "niesel", 53: "niesel", 55: "niesel",
  61: "leichterRegen", 63: "regen", 65: "starkerRegen", 66: "eisregen", 67: "eisregen", 71: "leichterSchnee", 73: "schnee", 75: "vielSchnee",
  77: "schneegriesel", 80: "regenschauer", 81: "regenschauer", 82: "heftigeSchauer", 85: "schneeschauer", 86: "schneeschauer", 95: "gewitter", 96: "gewitter", 99: "gewitter",
};

/** Sonnenauf- und -untergang in Degersheim, ohne Netz berechnet. */
function sonne(): [number, number] {
  const d = new Date();
  const n = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 864e5);
  const dec = (23.44 * Math.sin((2 * Math.PI * (284 + n)) / 365) * Math.PI) / 180;
  const lat = (47.37 * Math.PI) / 180;
  const h = (Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat) * Math.tan(dec)))) * 180) / Math.PI / 15;
  const sommer = d.getTimezoneOffset() < new Date(d.getFullYear(), 0, 1).getTimezoneOffset() ? 1 : 0;
  const mittag = 12.39 + sommer;
  return [mittag - h, mittag + h];
}

export function lichtJetzt(w: Wetter | null) {
  const p = new Intl.DateTimeFormat("de-CH", { timeZone: "Europe/Zurich", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  const zeit = g("hour") + g("minute") / 60;
  const [a, u] = sonne();
  const auf = w?.auf ?? a;
  const unter = w?.unter ?? u;
  const tag = zeit > auf && zeit < unter;
  const f = tag ? (zeit - auf) / (unter - auf) : 0;
  const daemmerung = !tag && (Math.abs(zeit - unter) < 1 || Math.abs(zeit - auf) < 1);
  return {
    stimmung: tag ? (f < 0.22 ? "morgen" : f > 0.78 ? "abend" : "tag") : daemmerung ? "daemmerung" : "nacht",
    grad: w ? Math.round(w.temp) : null,
    wetter: w ? (WETTER[w.code] ?? null) : null,
  };
}
