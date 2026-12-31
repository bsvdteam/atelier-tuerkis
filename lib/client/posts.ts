/**
 * Zeichnet Posts für WhatsApp-Status, Instagram-Story und Instagram-Beitrag auf eine Leinwand.
 * Vorschau und Export benutzen dieselbe Funktion, darum sieht der Download genau aus wie die Vorschau.
 * Farben und Schriften kommen aus den CSS-Variablen der Website (siehe farbenLesen, schriftenLesen).
 */

export type PostFormat = "story" | "post";
export type PostVorlage = "foto" | "papier" | "tuerkis";

export const FORMATE: Record<PostFormat, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 },
  post: { w: 1080, h: 1350 },
};
export const VORLAGEN: PostVorlage[] = ["foto", "papier", "tuerkis"];

/** Blickpunkt in Prozent (wie object-position) und Vergrösserung ab 1. */
export type Ausschnitt = { x: number; y: number; zoom: number };
export const ZOOM_MAX = 4;

export type PostText = { oben: string; titel: string; text: string };
export type Marke = { atelier: string; tuerkis: string; web: string };

export type Farben = { paper: string; ink: string; mute: string; line: string; tq: string; tq2: string; tqSoft: string; deep: string; deep2: string; onDeep: string; onDeepMute: string };
export type Schriften = { serif: string; sans: string };

export type Rect = { x: number; y: number; w: number; h: number };

/** Story: oben und unten liegen bei Instagram und WhatsApp Name, Antwortfeld und Knöpfe. */
const SICHER = { story: { oben: 250, unten: 250 }, post: { oben: 72, unten: 72 } };
const RAND = 72;

export function farbenLesen(): Farben {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string) => s.getPropertyValue(n).trim();
  return {
    paper: v("--paper"),
    ink: v("--ink"),
    mute: v("--mute"),
    line: v("--line"),
    tq: v("--tq"),
    tq2: v("--tq-2"),
    tqSoft: v("--tq-soft"),
    deep: v("--deep"),
    deep2: v("--deep-2"),
    onDeep: v("--on-deep"),
    onDeepMute: v("--on-deep-mute"),
  };
}

export function schriftenLesen(): Schriften {
  const s = getComputedStyle(document.documentElement);
  return {
    serif: `${s.getPropertyValue("--font-fraunces").trim() || "serif"}, Georgia, serif`,
    sans: `${s.getPropertyValue("--font-dm-sans").trim() || "sans-serif"}, system-ui, sans-serif`,
  };
}

/** Die Leinwand kennt nur geladene Schriften. */
export function schriftenLaden(f: Schriften) {
  return Promise.all([`300 80px ${f.serif}`, `italic 300 80px ${f.serif}`, `400 80px ${f.serif}`, `italic 400 80px ${f.serif}`, `400 40px ${f.sans}`, `600 40px ${f.sans}`].map((x) => document.fonts.load(x)));
}

export function bildLaden(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fehler) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = () => fehler(new Error(src));
    img.src = src;
  });
}

/** "#0E3537" → "rgba(14,53,55,a)" */
function alpha(farbe: string, a: number) {
  const h = farbe.replace("#", "");
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Verschiebt den Blickpunkt um so viele Pixel der Leinwand, wie der Finger gezogen hat. */
export function verschieben(a: Ausschnitt, dx: number, dy: number, img: HTMLImageElement, r: Rect): Ausschnitt {
  const s = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight) * a.zoom;
  const spielX = r.w - img.naturalWidth * s;
  const spielY = r.h - img.naturalHeight * s;
  const grenze = (n: number) => Math.max(0, Math.min(100, n));
  return { ...a, x: spielX < 0 ? grenze(a.x + (dx / spielX) * 100) : a.x, y: spielY < 0 ? grenze(a.y + (dy / spielY) * 100) : a.y };
}

function bildZeichnen(c: CanvasRenderingContext2D, img: HTMLImageElement, r: Rect, a: Ausschnitt) {
  const s = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight) * a.zoom;
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  c.drawImage(img, r.x + (r.w - dw) * (a.x / 100), r.y + (r.h - dh) * (a.y / 100), dw, dh);
}

/* ---------- Text ---------- */

/** Ein Wort kann aus Teilen bestehen: «*ausprobiert*.» ist kursiv mit aufrechtem Punkt, ohne Leerschlag dazwischen. */
type Teil = { t: string; kursiv: boolean };
type Wort = Teil[];
type Zeile = { worte: Wort[]; breite: number };

/** "Hier wird *gemalt*" → Wörter, mit Sternchen markierte Teile sind kursiv. Zeilenumbrüche bleiben. */
function woerter(text: string): (Wort | "umbruch")[] {
  const aus: (Wort | "umbruch")[] = [];
  let kursiv = false;
  text.split("\n").forEach((zeile, i) => {
    if (i) aus.push("umbruch");
    for (const roh of zeile.split(/\s+/)) {
      const wort: Wort = [];
      for (const teil of roh.split(/(\*)/)) {
        if (teil === "*") kursiv = !kursiv;
        else if (teil) wort.push({ t: teil, kursiv });
      }
      if (wort.length) aus.push(wort);
    }
  });
  return aus;
}

type Stil = { schrift: (kursiv: boolean) => string; abstand?: number };

function breite(c: CanvasRenderingContext2D, t: string, schrift: string, abstand = 0) {
  c.font = schrift;
  return c.measureText(t).width + abstand * t.length;
}
const wortBreite = (c: CanvasRenderingContext2D, w: Wort, stil: Stil) => w.reduce((s, x) => s + breite(c, x.t, stil.schrift(x.kursiv), stil.abstand), 0);
const zeilenBreite = (c: CanvasRenderingContext2D, worte: Wort[], stil: Stil) => worte.reduce((s, w, i) => s + wortBreite(c, w, stil) + (i ? breite(c, " ", stil.schrift(false)) : 0), 0);

/** Bricht in Zeilen um. Ein einzelnes Wort am Schluss holt sich, wenn es passt, eines aus der Zeile davor. */
function umbrechen(c: CanvasRenderingContext2D, text: string, max: number, stil: Stil): Zeile[] {
  const leer = breite(c, " ", stil.schrift(false));
  const zeilen: Wort[][] = [[]];
  let w = 0;
  for (const x of woerter(text)) {
    if (x === "umbruch") {
      zeilen.push([]);
      w = 0;
      continue;
    }
    const b = wortBreite(c, x, stil);
    const z = zeilen[zeilen.length - 1];
    if (z.length && w + leer + b > max) {
      zeilen.push([x]);
      w = b;
    } else {
      w += (z.length ? leer : 0) + b;
      z.push(x);
    }
  }
  const n = zeilen.length;
  if (n > 1 && zeilen[n - 1].length === 1 && zeilen[n - 2].length > 2) {
    const neu = [zeilen[n - 2][zeilen[n - 2].length - 1], ...zeilen[n - 1]];
    if (zeilenBreite(c, neu, stil) <= max) {
      zeilen[n - 2] = zeilen[n - 2].slice(0, -1);
      zeilen[n - 1] = neu;
    }
  }
  return zeilen.filter((z) => z.length).map((z) => ({ worte: z, breite: zeilenBreite(c, z, stil) }));
}

function zeilenZeichnen(c: CanvasRenderingContext2D, zeilen: Zeile[], x: number, y: number, lh: number, mitte: boolean, stil: Stil, farbe: (kursiv: boolean) => string) {
  zeilen.forEach((z, i) => {
    let cx = mitte ? x - z.breite / 2 : x;
    const cy = y + i * lh;
    z.worte.forEach((w, j) => {
      if (j) cx += breite(c, " ", stil.schrift(false));
      for (const teil of w) {
        c.font = stil.schrift(teil.kursiv);
        c.fillStyle = farbe(teil.kursiv);
        if (stil.abstand) {
          for (const ch of teil.t) {
            c.fillText(ch, cx, cy);
            cx += c.measureText(ch).width + stil.abstand;
          }
        } else {
          c.fillText(teil.t, cx, cy);
          cx += c.measureText(teil.t).width;
        }
      }
    });
  });
}

/** Kürzt auf höchstens n Zeilen und setzt am Ende «…». */
function kuerzen(c: CanvasRenderingContext2D, zeilen: Zeile[], n: number, max: number, stil: Stil) {
  if (zeilen.length <= n) return zeilen;
  const z = zeilen.slice(0, n);
  const worte = [...z[n - 1].worte];
  const punkte = breite(c, "…", stil.schrift(false));
  while (worte.length > 1 && zeilenBreite(c, worte, stil) + punkte > max) worte.pop();
  const letztes = worte[worte.length - 1];
  worte[worte.length - 1] = [...letztes.slice(0, -1), { ...letztes[letztes.length - 1], t: `${letztes[letztes.length - 1].t}…` }];
  z[n - 1] = { worte, breite: zeilenBreite(c, worte, stil) };
  return z;
}

type Block = {
  oben: Zeile[];
  titel: Zeile[];
  text: Zeile[];
  groesse: number;
  hoehe: number;
  stile: { oben: Stil; titel: Stil; text: Stil };
  lh: { oben: number; titel: number; text: number };
  luecke: { oben: number; text: number };
};

/** Oberzeile, Titel und Text. Der Titel wird kleiner, bis alles in die Höhe passt. */
function block(c: CanvasRenderingContext2D, p: PostText, f: Schriften, o: { max: number; hoehe: number; titel: [number, number]; titelZeilen: number; gewicht: number; klein: number }): Block {
  const obenGr = Math.round(o.klein * 0.82);
  const oben: Stil = { schrift: () => `600 ${obenGr}px ${f.sans}`, abstand: obenGr * 0.16 };
  const text: Stil = { schrift: () => `400 ${o.klein}px ${f.sans}` };
  const obenZ = p.oben.trim() ? kuerzen(c, umbrechen(c, p.oben.toUpperCase(), o.max, oben), 2, o.max, oben) : [];
  const textZ = p.text.trim() ? kuerzen(c, umbrechen(c, p.text, o.max, text), 4, o.max, text) : [];
  const lh = { oben: obenGr * 1.35, titel: 0, text: o.klein * 1.38 };
  const luecke = { oben: obenZ.length ? o.klein * 0.9 : 0, text: textZ.length ? o.klein * 0.95 : 0 };
  const rest = obenZ.length * lh.oben + textZ.length * lh.text + luecke.oben + luecke.text;
  const titelStil = (g: number): Stil => ({ schrift: (k) => `${k ? "italic " : ""}${o.gewicht} ${g}px ${f.serif}` });
  let groesse = o.titel[0];
  let titelZ: Zeile[] = [];
  for (;;) {
    titelZ = p.titel.trim() ? umbrechen(c, p.titel, o.max, titelStil(groesse)) : [];
    const passt = titelZ.length <= o.titelZeilen && rest + titelZ.length * groesse * 1.06 <= o.hoehe;
    if (passt || groesse - 4 < o.titel[1]) break;
    groesse -= 4;
  }
  const titel = titelStil(groesse);
  titelZ = kuerzen(c, titelZ, o.titelZeilen, o.max, titel);
  lh.titel = groesse * 1.06;
  if (!titelZ.length) luecke.text = textZ.length && obenZ.length ? o.klein * 0.6 : 0;
  return { oben: obenZ, titel: titelZ, text: textZ, groesse, hoehe: rest + titelZ.length * lh.titel, stile: { oben, titel, text }, lh, luecke };
}

/** Zeichnet den Block ab der Oberkante y. Die Grundlinie der ersten Zeile liegt um eine Schriftgrösse tiefer. */
function blockZeichnen(c: CanvasRenderingContext2D, b: Block, x: number, y: number, mitte: boolean, farbe: { oben: string; titel: string; kursiv: string; text: string }) {
  let cy = y;
  if (b.oben.length) {
    zeilenZeichnen(c, b.oben, x, cy + b.lh.oben * 0.78, b.lh.oben, mitte, b.stile.oben, () => farbe.oben);
    cy += b.oben.length * b.lh.oben + b.luecke.oben;
  }
  if (b.titel.length) {
    zeilenZeichnen(c, b.titel, x, cy + b.groesse * 0.86, b.lh.titel, mitte, b.stile.titel, (k) => (k ? farbe.kursiv : farbe.titel));
    cy += b.titel.length * b.lh.titel + b.luecke.text;
  }
  if (b.text.length) zeilenZeichnen(c, b.text, x, cy + b.lh.text * 0.74, b.lh.text, mitte, b.stile.text, () => farbe.text);
}

/** «ATELIER Türkis» wie im Logo der Website. Gibt die Breite zurück. */
function markeZeichnen(c: CanvasRenderingContext2D, m: Marke, f: Schriften, x: number, y: number, gr: number, farbe: string, ausrichtung: "links" | "mitte" | "rechts" = "links") {
  const klein: Stil = { schrift: () => `600 ${Math.round(gr * 0.5)}px ${f.sans}`, abstand: gr * 0.11 };
  const gross = `italic 300 ${gr}px ${f.serif}`;
  const a = breite(c, m.atelier.toUpperCase(), klein.schrift(false), klein.abstand);
  const b = breite(c, m.tuerkis, gross);
  const ges = a + gr * 0.32 + b;
  const start = ausrichtung === "mitte" ? x - ges / 2 : ausrichtung === "rechts" ? x - ges : x;
  zeilenZeichnen(c, [{ worte: [[{ t: m.atelier.toUpperCase(), kursiv: false }]], breite: a }], start, y, 0, false, klein, () => farbe);
  c.font = gross;
  c.fillStyle = farbe;
  c.fillText(m.tuerkis, start + a + gr * 0.32, y);
  return ges;
}

function kleinText(c: CanvasRenderingContext2D, t: string, f: Schriften, x: number, y: number, gr: number, farbe: string, ausrichtung: CanvasTextAlign) {
  c.font = `400 ${gr}px ${f.sans}`;
  c.fillStyle = farbe;
  c.textAlign = ausrichtung;
  c.fillText(t, x, y);
  c.textAlign = "left";
}

function leerBild(c: CanvasRenderingContext2D, r: Rect, farbe: string) {
  c.fillStyle = farbe;
  c.fillRect(r.x, r.y, r.w, r.h);
}

/* ---------- Vorlagen ---------- */

export type PostDaten = { format: PostFormat; vorlage: PostVorlage; text: PostText; bild: HTMLImageElement | null; ausschnitt: Ausschnitt; marke: Marke };

/** Zeichnet den Post und gibt zurück, wo das Foto liegt (die Vorschau braucht das zum Verschieben). */
export function zeichnen(c: CanvasRenderingContext2D, d: PostDaten, farben: Farben, f: Schriften): Rect {
  const { w, h } = FORMATE[d.format];
  const s = SICHER[d.format];
  const story = d.format === "story";
  let r: Rect = { x: 0, y: 0, w, h };
  c.save();
  c.textBaseline = "alphabetic";
  c.textAlign = "left";

  if (d.vorlage === "foto") {
    c.fillStyle = farben.deep;
    c.fillRect(0, 0, w, h);
    if (d.bild) bildZeichnen(c, d.bild, r, d.ausschnitt);
    else leerBild(c, r, farben.deep2);
    const oben = c.createLinearGradient(0, 0, 0, h * 0.22);
    oben.addColorStop(0, alpha(farben.deep, 0.42));
    oben.addColorStop(1, alpha(farben.deep, 0));
    c.fillStyle = oben;
    c.fillRect(0, 0, w, h * 0.22);
    markeZeichnen(c, d.marke, f, RAND, s.oben + (story ? 0 : 44), story ? 50 : 44, farben.paper);
    const b = block(c, d.text, f, { max: w - 2 * RAND, hoehe: story ? 760 : 560, titel: story ? [128, 68] : [108, 60], titelZeilen: story ? 5 : 4, gewicht: 400, klein: story ? 36 : 32 });
    const fuss = story ? 0 : 44;
    const top = h - s.unten - fuss - b.hoehe;
    // Der Verlauf beginnt über dem Text, damit er auch auf hellen Fotos lesbar bleibt.
    const ab = Math.max(0, Math.min(h * 0.55, top - 260));
    const unten = c.createLinearGradient(0, ab, 0, h);
    unten.addColorStop(0, alpha(farben.deep, 0));
    unten.addColorStop(Math.min(0.9, (top + 80 - ab) / (h - ab)), alpha(farben.deep, 0.62));
    unten.addColorStop(1, alpha(farben.deep, 0.92));
    c.fillStyle = unten;
    c.fillRect(0, ab, w, h - ab);
    c.shadowColor = alpha(farben.deep, 0.45);
    c.shadowBlur = 28;
    blockZeichnen(c, b, RAND, top, false, { oben: farben.tqSoft, titel: farben.paper, kursiv: farben.tqSoft, text: alpha(farben.paper, 0.9) });
    c.shadowColor = "transparent";
    c.shadowBlur = 0;
    if (!story) kleinText(c, d.marke.web, f, w - RAND, h - s.unten, 26, alpha(farben.paper, 0.75), "right");
  }

  if (d.vorlage === "papier") {
    c.fillStyle = farben.paper;
    c.fillRect(0, 0, w, h);
    const fussY = h - s.unten;
    const linie = fussY - (story ? 62 : 54);
    const b = block(c, d.text, f, { max: w - 2 * RAND, hoehe: story ? 520 : 400, titel: story ? [116, 60] : [92, 52], titelZeilen: 3, gewicht: 300, klein: story ? 34 : 30 });
    const top = linie - (story ? 60 : 44) - b.hoehe;
    const oben = story ? s.oben : RAND;
    // Das Foto füllt, was der Text übrig lässt.
    r = { x: RAND, y: oben, w: w - 2 * RAND, h: top - (story ? 64 : 48) - oben };
    c.save();
    c.beginPath();
    c.roundRect(r.x, r.y, r.w, r.h, 30);
    c.clip();
    if (d.bild) bildZeichnen(c, d.bild, r, d.ausschnitt);
    else leerBild(c, r, farben.tqSoft);
    c.restore();
    blockZeichnen(c, b, RAND, top, false, { oben: farben.tq, titel: farben.ink, kursiv: farben.tq, text: farben.mute });
    c.fillStyle = farben.line;
    c.fillRect(RAND, linie, w - 2 * RAND, 2);
    markeZeichnen(c, d.marke, f, RAND, fussY - 6, story ? 46 : 40, farben.ink);
    kleinText(c, d.marke.web, f, w - RAND, fussY - 8, story ? 30 : 27, farben.mute, "right");
  }

  if (d.vorlage === "tuerkis") {
    c.fillStyle = farben.deep;
    c.fillRect(0, 0, w, h);
    const glanz = c.createRadialGradient(w * 0.85, h * 0.08, 0, w * 0.85, h * 0.08, w * 0.9);
    glanz.addColorStop(0, alpha(farben.tq2, 0.32));
    glanz.addColorStop(1, alpha(farben.tq2, 0));
    c.fillStyle = glanz;
    c.fillRect(0, 0, w, h);
    const fussY = h - s.unten;
    const b = block(c, d.text, f, { max: w - 2 * RAND - 40, hoehe: story ? 520 : 380, titel: story ? [108, 56] : [86, 50], titelZeilen: 3, gewicht: 300, klein: story ? 34 : 29 });
    const top = fussY - (story ? 120 : 96) - b.hoehe;
    const bw = story ? 780 : 560;
    const oben = story ? s.oben : RAND;
    r = { x: (w - bw) / 2, y: oben, w: bw, h: Math.max(bw * 0.62, top - (story ? 70 : 48) - oben) };
    c.save();
    c.beginPath();
    c.moveTo(r.x, r.y + r.h);
    c.lineTo(r.x, r.y + r.w / 2);
    c.arc(r.x + r.w / 2, r.y + r.w / 2, r.w / 2, Math.PI, 0);
    c.lineTo(r.x + r.w, r.y + r.h);
    c.closePath();
    c.clip();
    if (d.bild) bildZeichnen(c, d.bild, r, d.ausschnitt);
    else leerBild(c, r, farben.deep2);
    c.restore();
    blockZeichnen(c, b, w / 2, top, true, { oben: farben.onDeepMute, titel: farben.onDeep, kursiv: farben.tqSoft, text: alpha(farben.onDeep, 0.8) });
    markeZeichnen(c, d.marke, f, w / 2, fussY - 6, story ? 44 : 38, farben.onDeep, "mitte");
  }

  c.restore();
  return r;
}

/** Zeichnet auf eine eigene Leinwand in voller Grösse und gibt ein JPEG zurück. */
export function alsJpeg(d: PostDaten, farben: Farben, f: Schriften): Promise<Blob> {
  const { w, h } = FORMATE[d.format];
  const leinwand = document.createElement("canvas");
  leinwand.width = w;
  leinwand.height = h;
  zeichnen(leinwand.getContext("2d")!, d, farben, f);
  return new Promise((ok, fehler) => leinwand.toBlob((b) => (b ? ok(b) : fehler(new Error("toBlob"))), "image/jpeg", 0.92));
}
