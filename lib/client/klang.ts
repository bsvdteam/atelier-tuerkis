"use client";

import { useSyncExternalStore } from "react";

/**
 * Leise Klänge der Website, live erzeugt (keine Audiodateien).
 * Ausgelöst wird global über pointerdown, siehe components/shell/Effekte.tsx.
 */
export type Klang = "drop" | "pop" | "open" | "page" | "on" | "soft" | "crunch";

const KEY = "at-snd";
let an = true;
const hoerer = new Set<() => void>();
const melden = () => hoerer.forEach((f) => f());

export function klangLaden() {
  try {
    const v = localStorage.getItem(KEY);
    an = v === null ? true : v === "1";
  } catch {
    an = true;
  }
  melden();
}

export function klangUmschalten() {
  an = !an;
  try {
    localStorage.setItem(KEY, an ? "1" : "0");
  } catch {}
  melden();
  if (an) snd("on");
}

export const useKlang = () =>
  useSyncExternalStore(
    (f) => {
      hoerer.add(f);
      return () => hoerer.delete(f);
    },
    () => an,
    () => true,
  );

type Anlage = { a: AudioContext; master: GainNode; noise: AudioBuffer };
let anlage: Anlage | null = null;

/** Warme, leise Kette: weicher Tiefpass, kleiner Raum, sanfter Kompressor. */
export function audio(): Anlage | null {
  if (!anlage) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    const a = new C();
    const master = a.createGain();
    master.gain.value = 0.9;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 5200;
    lp.Q.value = 0.2;
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -26;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    const raum = a.createConvolver();
    const len = Math.floor(a.sampleRate * 0.45);
    const ir = a.createBuffer(2, len, a.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4) * 0.6;
    }
    raum.buffer = ir;
    const wet = a.createGain();
    wet.gain.value = 0.14;
    master.connect(lp);
    lp.connect(comp);
    lp.connect(raum);
    raum.connect(wet);
    wet.connect(comp);
    comp.connect(a.destination);
    const noise = a.createBuffer(1, Math.floor(a.sampleRate * 0.5), a.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    anlage = { a, master, noise };
  }
  if (anlage.a.state === "suspended") void anlage.a.resume();
  return anlage;
}

/** Weiches Antippen: reiner Ton mit winzigem Glide und runder Ausklang. */
function tap(f: number, vol: number, delay = 0, len = 0.09) {
  const x = audio();
  if (!x) return;
  const { a, master, noise } = x;
  const t = a.currentTime + 0.004 + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(f * 1.12, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.018);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
  const n = a.createBufferSource();
  n.buffer = noise;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = f * 2.4;
  bp.Q.value = 1.4;
  const ng = a.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.002);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
  n.connect(bp);
  bp.connect(ng);
  ng.connect(master);
  n.start(t, Math.random() * 0.4);
  n.stop(t + 0.04);
}

/** Luftige Bewegung: gefiltertes Rauschen. */
function air(f0: number, f1: number, dur: number, vol: number) {
  const x = audio();
  if (!x) return;
  const { a, master, noise } = x;
  const t = a.currentTime + 0.004;
  const n = a.createBufferSource();
  n.buffer = noise;
  n.loop = true;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(f0, t);
  bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(bp);
  bp.connect(g);
  g.connect(master);
  n.start(t);
  n.stop(t + dur + 0.05);
}

/** Ein warmer, runder Ton. */
export function chime(f: number, vol: number, dur: number, delay = 0) {
  const x = audio();
  if (!x) return;
  const { a, master } = x;
  const t = a.currentTime + 0.004 + delay;
  for (const [m, v] of [
    [1, 1],
    [2, 0.12],
  ]) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sine";
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

function biss(vol: number, delay: number) {
  const x = audio();
  if (!x) return;
  const { a, master, noise } = x;
  const t = a.currentTime + 0.004 + delay;
  const src = a.createBufferSource();
  src.buffer = noise;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1700 + Math.random() * 900;
  bp.Q.value = 1.1;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  src.connect(bp);
  bp.connect(g);
  g.connect(master);
  src.start(t, Math.random() * 0.4);
  src.stop(t + 0.07);
}

let letzterDrop = 0;
export function snd(art: Klang) {
  if (!an) return;
  const j = () => 1 + (Math.random() - 0.5) * 0.04;
  try {
    switch (art) {
      case "drop": {
        const now = performance.now();
        if (now - letzterDrop < 70) return;
        letzterDrop = now;
        return tap(1180 * j(), 0.05, 0, 0.08);
      }
      case "pop":
        tap(980 * j(), 0.045, 0, 0.07);
        return tap(1320 * j(), 0.03, 0.055, 0.08);
      case "open":
        air(700, 1900, 0.22, 0.016);
        return tap(1480, 0.018, 0.04, 0.06);
      case "page":
        air(1600, 500, 0.42, 0.014);
        return tap(520, 0.04, 0.02, 0.16);
      case "on":
        chime(880, 0.03, 1.1);
        return chime(1318.5, 0.016, 1.3, 0.08);
      case "soft":
        tap(880, 0.04, 0, 0.1);
        return chime(1174.7, 0.014, 0.9, 0.06);
      case "crunch":
        [0, 0.07, 0.15, 0.24].forEach((d, i) => biss(0.022 - i * 0.004, d));
        return chime(1318.5, 0.012, 0.9, 0.32);
    }
  } catch {}
}
