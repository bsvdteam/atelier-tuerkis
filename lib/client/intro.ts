const KEY = "at-intro";

// Steht im <head> und entscheidet vor dem ersten Bild: nur beim ersten Besuch der Startseite.
export const INTRO_SKRIPT = `try{if(location.pathname==="/"&&!sessionStorage.getItem("${KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="ja"}catch(e){}`;

let ersterAufruf = true;
/** Nach dem ersten Laden (egal auf welcher Seite) startet das Intro nicht mehr von selbst. */
export const introVerbraucht = () => {
  ersterAufruf = false;
};
export const introFaellig = () => ersterAufruf;

export function introBeendet() {
  delete document.documentElement.dataset.intro;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
}
