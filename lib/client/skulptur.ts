/**
 * Fusszeilen-Skulptur: 3200 Papierschnipsel formen Pinsel, Palette und Herz.
 * Reines Canvas, läuft nur, solange sie sichtbar ist.
 */
const N = 3200;
const DAUER = 1500;

type Punkt = [number, number, number, string | null];
type Teilchen = {
  x: number; y: number; z: number;
  fx: number; fy: number; fz: number;
  t0: number; arc: number; ph: number;
  ox: number; oy: number;
  cc: string | null; c: string;
  s: number; w: number;
};

const FARBEN = ["#8FD6D0", "#8FD6D0", "#2E9EA4", "#2E9EA4", "#2E9EA4", "#2E9EA4", "#5BB9BC", "#5BB9BC", "#CDEDEA", "#F6F4EF", "#1A6B6F", "#C8A256", "#C9878F"];
const EINSTELLUNG = [
  { sc: 1.02, tilt: 0.12, spin: 0.7 },
  { sc: 1.08, tilt: 0.38, spin: 0 },
  { sc: 1.05, tilt: 0.06, spin: 0.55 },
];

function zufall() {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return { rand, rnd: (a: number, b: number) => a + rand() * (b - a) };
}

const stufe = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Pinsel: lackierter Griff, Zwinge, voller Borstenbauch mit Farbe in der Spitze. */
function pinsel(rand: () => number, rnd: (a: number, b: number) => number): Punkt[] {
  const radius = (s: number) => {
    if (s < 0.25) return 0.042 + 0.05 * stufe(-1.22, 0.02, s) - 0.012 * stufe(0.02, 0.25, s);
    if (s < 0.62) return 0.084 + (Math.abs(s - 0.33) < 0.012 || Math.abs(s - 0.375) < 0.012 ? -0.007 : 0) + 0.006 * stufe(0.25, 0.62, s);
    const q = (s - 0.62) / 0.56;
    return 0.094 * (1 + 0.45 * Math.sin(Math.PI * Math.min(1, q * 1.2))) * Math.pow(Math.max(0, 1 - q), 0.7);
  };
  const ca = Math.cos(0.62);
  const sa = Math.sin(0.62);
  const out: Punkt[] = [];
  while (out.length < N) {
    const s = rnd(-1.0, 1.18);
    const r = radius(s) * (s < 0.25 ? 1.15 : s < 0.62 ? 1.4 : 2.1);
    if (rand() > r / 0.3) continue;
    const th = rnd(0, Math.PI * 2);
    let rr = r;
    let col: string;
    if (s >= 0.62) {
      rr = r * Math.sqrt(rnd(0.55, 1));
      const q = (s - 0.62) / 0.56;
      col = q > 0.42 ? (rand() < 0.7 ? "#2E9EA4" : "#5BB9BC") : q > 0.38 && rand() < 0.5 ? "#5BB9BC" : rand() < 0.5 ? "#E8DCC2" : "#D7C6A3";
    } else if (s >= 0.25) col = rand() < 0.65 ? "#D9E2E0" : "#9FB3B0";
    else col = rand() < 0.78 ? "#1A6B6F" : rand() < 0.5 ? "#2E9EA4" : "#8FD6D0";
    const x0 = Math.cos(th) * rr;
    const y0 = -(s - 0.09) * 1.02;
    out.push([x0 * ca - y0 * sa, x0 * sa + y0 * ca, Math.sin(th) * rr, col]);
  }
  return out;
}

/** Palette mit Daumenloch und sieben Farbklecksen. */
function palette(rand: () => number, rnd: (a: number, b: number) => number): Punkt[] {
  const oc = document.createElement("canvas");
  oc.width = 640;
  oc.height = 480;
  const o = oc.getContext("2d", { willReadFrequently: true })!;
  const abtasten = (malen: () => void, schritt: number) => {
    o.clearRect(0, 0, 640, 480);
    o.fillStyle = o.strokeStyle = "#000";
    malen();
    const d = o.getImageData(0, 0, 640, 480).data;
    const p: [number, number][] = [];
    for (let y = 0; y < 480; y += schritt) for (let x = 0; x < 640; x += schritt) if (d[(y * 640 + x) * 4 + 3] > 120) p.push([x, y]);
    return p;
  };
  const umriss = () => {
    o.beginPath();
    o.moveTo(150, 300);
    o.bezierCurveTo(60, 250, 70, 120, 200, 80);
    o.bezierCurveTo(330, 40, 520, 60, 585, 170);
    o.bezierCurveTo(640, 265, 560, 400, 420, 410);
    o.bezierCurveTo(330, 418, 300, 380, 250, 385);
    o.bezierCurveTo(205, 390, 215, 430, 175, 425);
    o.bezierCurveTo(130, 418, 120, 345, 150, 300);
    o.closePath();
  };
  const loch = () => {
    o.beginPath();
    o.arc(178, 318, 30, 0, Math.PI * 2);
  };
  const flaeche = abtasten(() => {
    umriss();
    o.fill();
    o.globalCompositeOperation = "destination-out";
    loch();
    o.fill();
    o.globalCompositeOperation = "source-over";
  }, 3);
  const rand2 = abtasten(() => {
    umriss();
    o.lineWidth = 7;
    o.stroke();
    loch();
    o.stroke();
  }, 2);
  const kleckse: [number, number, number, string][] = [
    [250, 135, 30, "#2E9EA4"], [345, 112, 28, "#C8A256"], [440, 128, 29, "#C46A4A"], [515, 190, 27, "#C9878F"],
    [520, 285, 28, "#8B9C7C"], [430, 345, 26, "#F6F4EF"], [300, 250, 46, "#5BB9BC"],
  ];
  const p = (x: number, y: number, z: number, c: string): Punkt => [(x - 335) / 265, (y - 245) / 265, z, c];
  const out: Punkt[] = [];
  for (let i = 0; i < N; i++) {
    const r = rand();
    if (r < 0.55) {
      const q = flaeche[Math.floor(rand() * flaeche.length)];
      out.push(p(q[0] + rnd(-1, 1), q[1] + rnd(-1, 1), rand() < 0.5 ? -0.022 : 0.022, rand() < 0.6 ? "#EADFC8" : rand() < 0.6 ? "#DCCBA8" : "#C9B68E"));
    } else if (r < 0.68) {
      const q = rand2[Math.floor(rand() * rand2.length)];
      out.push(p(q[0], q[1], rnd(-0.024, 0.024), "#BBA57A"));
    } else {
      const d = kleckse[Math.floor(rand() * kleckse.length)];
      const a = rnd(0, Math.PI * 2);
      const q = Math.sqrt(rand());
      const wob = 1 + 0.14 * Math.sin(a * 3 + d[0]) + 0.08 * Math.sin(a * 5 + d[1]);
      out.push(p(d[0] + Math.cos(a) * d[2] * q * wob, d[1] + Math.sin(a) * d[2] * q * wob * 0.92, -0.03 - Math.sqrt(Math.max(0, 1 - q * q)) * 0.09, d[3]));
    }
  }
  return out;
}

/** Weiches Herz mit Volumen. */
function herz(rand: () => number, rnd: (a: number, b: number) => number): Punkt[] {
  const out: Punkt[] = [];
  while (out.length < N) {
    const x = rnd(-1.2, 1.2);
    const y = rnd(-1.05, 1.3);
    const f = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
    if (f > 0) continue;
    const z = 0.42 * Math.cbrt(-f) * (rand() < 0.5 ? -1 : 1);
    out.push([x * 0.78, -(y - 0.12) * 0.78, z * 0.78, null]);
  }
  return out;
}

const ordnen = (p: Punkt[]) => p.sort((a, b) => a[0] + a[1] * 0.35 - (b[0] + b[1] * 0.35));
const weich = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function starteSkulptur(box: HTMLElement, cv: HTMLCanvasElement, formIndex: () => number, weiter: () => void): () => void {
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0;
  let H = 0;
  const { rand, rnd } = zufall();
  const formen = [ordnen(pinsel(rand, rnd)), ordnen(palette(rand, rnd)), ordnen(herz(rand, rnd))];
  const P: Teilchen[] = Array.from({ length: N }, () => {
    const a = rnd(0, Math.PI * 2);
    const b = rnd(-1, 1);
    const rr = rnd(2.2, 4.5);
    return {
      x: Math.cos(a) * rr, y: b * rr, z: Math.sin(a) * rr, fx: 0, fy: 0, fz: 0, t0: -1,
      arc: rnd(0.15, 0.55) * (rand() < 0.5 ? -1 : 1), ph: rnd(0, 6.28), ox: 0, oy: 0, cc: null,
      c: FARBEN[Math.floor(rand() * FARBEN.length)], s: rnd(0.7, 1.9), w: rand() < 0.28 ? 2 : 1,
    };
  });

  let cur = -1, ry = 0, rx = 0.34, tiltT = 0.34, tOff = 0, spinW = 1, scK = 1;
  let mx = -9999, my = -9999, mdx = 0, mdy = 0, lastT = 0, sichtbar = false, raf = 0, beruehrt = 0;

  const formen2 = (to: number, now: number) => {
    cur = to;
    P.forEach((p, i) => {
      p.fx = p.x;
      p.fy = p.y;
      p.fz = p.z;
      p.t0 = now + (i / N) * 520 + rand() * 260;
    });
  };

  const bild = (t: number) => {
    const dt = Math.min(48, t - (lastT || t));
    lastT = t;
    const want = formIndex();
    if (want !== cur) formen2(want, t);
    const C = EINSTELLUNG[cur];
    const S = formen[cur];
    spinW += (C.spin - spinW) * 0.03;
    scK += (C.sc - scK) * 0.05;
    tiltT += (C.tilt - tiltT) * 0.04;
    if (!still) ry += dt * 0.00017 * spinW;
    const daheim = Math.round(ry / (Math.PI * 2)) * Math.PI * 2;
    ry += (daheim - ry) * 0.025 * (1 - spinW);
    const yaw = ry + Math.sin(t * 0.00045) * 0.32 * (1 - spinW);
    rx += (tiltT + tOff - rx) * 0.05;
    ctx.clearRect(0, 0, W, H);
    const sc = Math.min(W * 0.27, H * 0.38) * scK;
    const cx = W / 2;
    // Auf dem Handy steht der Text unter der Form, darum sitzt sie dort höher
    const cy = H * (W < 560 ? 0.34 : 0.5) + (cur === 1 ? H * 0.04 : 0);
    const cr = Math.cos(yaw), sr = Math.sin(yaw), ct = Math.cos(rx), st = Math.sin(rx);
    for (let i = 0; i < N; i++) {
      const p = P[i];
      const g = S[i];
      if (still) {
        [p.x, p.y, p.z, p.cc] = g;
      } else {
        const k = (t - p.t0) / DAUER;
        if (k >= 1) {
          p.cc = g[3];
          p.x = g[0] + Math.sin(t * 0.0011 + p.ph) * 0.006;
          p.y = g[1] + Math.cos(t * 0.0013 + p.ph) * 0.006;
          p.z = g[2];
        } else if (k >= 0) {
          if (k > 0.5) p.cc = g[3];
          const e = weich(k);
          const lift = Math.sin(Math.PI * k) * p.arc;
          p.x = p.fx + (g[0] - p.fx) * e;
          p.y = p.fy + (g[1] - p.fy) * e - lift * 0.3;
          p.z = p.fz + (g[2] - p.fz) * e + lift;
        }
      }
      const x = p.x * cr - p.z * sr;
      const z0 = p.x * sr + p.z * cr;
      const y = p.y * ct - z0 * st;
      const z = p.y * st + z0 * ct;
      const f = 3.6 / (3.6 + z);
      let px = cx + x * sc * f;
      let py = cy + y * sc * f;
      const dx = px - mx;
      const dy = py - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < 10000) {
        const d = Math.sqrt(d2) || 1;
        const push = (1 - d / 100) * 22;
        p.ox += (dx / d) * push * 0.3 + mdx * 0.035;
        p.oy += (dy / d) * push * 0.3 + mdy * 0.035;
      }
      p.ox *= 0.91;
      p.oy *= 0.91;
      px += p.ox;
      py += p.oy;
      ctx.globalAlpha = Math.max(0.16, Math.min(1, 0.88 - z * 0.45));
      ctx.fillStyle = p.cc ?? p.c;
      const s2 = p.s * f * (W < 700 ? 0.8 : 1);
      ctx.fillRect(px - s2 / 2, py - s2 / 2, s2 * p.w, s2);
    }
    ctx.globalAlpha = 1;
    mdx *= 0.8;
    mdy *= 0.8;
    if (sichtbar && !still) raf = requestAnimationFrame(bild);
  };

  const groesse = () => {
    const r = box.getBoundingClientRect();
    W = r.width;
    H = r.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) requestAnimationFrame(bild);
  };
  groesse();
  const ro = new ResizeObserver(groesse);
  ro.observe(box);

  const io = new IntersectionObserver(
    ([e]) => {
      const an = e.isIntersecting;
      if (an === sichtbar) return;
      sichtbar = an;
      lastT = 0;
      if (an && !still) raf = requestAnimationFrame(bild);
      else cancelAnimationFrame(raf);
    },
    { threshold: 0.05 },
  );
  io.observe(box);

  const bewegen = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (mx > -999) {
      mdx = x - mx;
      mdy = y - my;
    }
    mx = x;
    my = y;
    tOff = (y / H - 0.5) * 0.4;
    beruehrt = Date.now();
  };
  const weg = () => {
    mx = my = -9999;
    tOff = 0;
  };
  const klick = (e: MouseEvent) => {
    beruehrt = Date.now();
    if (!(e.target as Element).closest("button")) weiter();
    if (still) requestAnimationFrame(() => requestAnimationFrame(bild));
  };
  box.addEventListener("pointermove", bewegen);
  box.addEventListener("pointerleave", weg);
  box.addEventListener("click", klick);
  const auto = setInterval(() => {
    if (sichtbar && !still && Date.now() - beruehrt > 9000) weiter();
  }, 8000);

  return () => {
    cancelAnimationFrame(raf);
    clearInterval(auto);
    ro.disconnect();
    io.disconnect();
    box.removeEventListener("pointermove", bewegen);
    box.removeEventListener("pointerleave", weg);
    box.removeEventListener("click", klick);
  };
}
