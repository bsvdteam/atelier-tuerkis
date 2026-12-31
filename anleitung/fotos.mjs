// Bildschirmfotos der Verwaltung für die Anleitung, über das DevTools-Protokoll von Chrome (ohne Zusatzpakete).
// Vorher: lokale Produktionsversion mit Datei-Kopie der Daten auf Port 3011 starten (siehe README.md).
// Aufruf: node anleitung/fotos.mjs [adresse]   (Standard http://localhost:3011)
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ordner = fileURLToPath(new URL(".", import.meta.url));
const basis = process.argv[2] ?? "http://localhost:3011";
const FOTOS = JSON.parse(readFileSync(`${ordner}fotos.json`, "utf8"));
const PORT = 9333;
const profil = mkdtempSync(path.join(tmpdir(), "anleitung-chrome-"));
const chrome = spawn(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`, "--hide-scrollbars", "--no-first-run", "--lang=de-CH", "about:blank"],
  { stdio: "ignore" },
);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let liste;
  for (let i = 0; i < 50 && !liste; i++) {
    try {
      liste = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    } catch {
      await warte(200);
    }
  }
  const ws = new WebSocket(liste.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let n = 0;
  const offen = new Map();
  const ereignisse = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && offen.has(m.id)) {
      offen.get(m.id)(m.result);
      offen.delete(m.id);
    } else if (m.method) ereignisse.push(m.method);
  });
  const cdp = (method, params = {}) =>
    new Promise((r) => {
      const id = ++n;
      offen.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const js = async (ausdruck) => (await cdp("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true }))?.result?.value;
  const rahmen = (el) => `(() => { const el = ${el}; if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; })()`;

  await cdp("Page.enable");
  for (const s of FOTOS) {
    const breite = s.w ?? 1360;
    const hoehe = s.h ?? 860;
    await cdp("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: 2, mobile: !!s.mobil });
    ereignisse.length = 0;
    await cdp("Page.navigate", { url: basis + s.url });
    for (let i = 0; i < 100 && !ereignisse.includes("Page.loadEventFired"); i++) await warte(100);
    await js("document.fonts.ready.then(() => 1)");
    await warte(900);
    // Klebende Leisten ausblenden, damit sie nicht über einem Ausschnitt liegen
    if (s.css) await js(`(() => { const st = document.createElement("style"); st.textContent = ${JSON.stringify(s.css)}; document.head.append(st); return 1; })()`);
    if (s.vorher) {
      await js(s.vorher);
      await warte(700);
    }
    let clip;
    if (s.element) {
      const rand = s.rand ?? 16;
      await js(`(() => { const el = ${s.element}; if (!el) return 0; el.scrollIntoView({ block: "start" }); window.scrollBy(0, -${rand}); return 1; })()`);
      await warte(500);
      const r = await js(rahmen(s.element));
      if (r) clip = { x: Math.max(0, r.x - rand), y: Math.max(0, r.y - rand), width: r.w + 2 * rand, height: Math.min(r.h + 2 * rand, s.maxH ?? 4000), scale: 1 };
      else console.log("Element fehlt:", s.name);
    }
    const bild = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 86, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
    writeFileSync(`${ordner}bilder/${s.name}.jpg`, Buffer.from(bild.data, "base64"));
    console.log("ok", s.name);
  }
  ws.close();
} finally {
  chrome.kill();
  await warte(300);
  rmSync(profil, { recursive: true, force: true });
}
