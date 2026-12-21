import type { Hero } from "@/lib/data/types";
import { monatName } from "@/lib/zeit";

/** Welches Startbild gerade online ist und welches als nächstes kommt. */
export function startbildStand(hero: Hero, heute: string) {
  const m = Number(heute.slice(5, 7)) - 1;
  const saisons = hero.seasons.filter((s) => s.m.length > 0);
  const passend = saisons.find((s) => s.m.includes(m)) ?? hero.seasons[0];
  const danach = saisons[(saisons.indexOf(passend) + 1) % saisons.length] ?? passend;
  return {
    jetzt: hero.auto ? passend : (hero.seasons.find((s) => s.id === hero.fixed) ?? passend),
    danach,
    monat: monatName(danach.m[0] ?? 0),
  };
}
