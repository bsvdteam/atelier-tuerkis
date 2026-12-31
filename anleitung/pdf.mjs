// Druckt anleitung.html als PDF über das DevTools-Protokoll von Chrome (ohne Zusatzpakete).
// Aufruf: node anleitung/pdf.mjs
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ordner = fileURLToPath(new URL(".", import.meta.url));
const ziel = `${ordner}Anleitung-Verwaltung-Atelier-Tuerkis.pdf`;
const PORT = 9334;
const profil = mkdtempSync(path.join(tmpdir(), "anleitung-chrome-"));
const chrome = spawn(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`, "--no-first-run", "about:blank"],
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
  const geladen = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && offen.has(m.id)) {
      offen.get(m.id)(m.result);
      offen.delete(m.id);
    } else if (m.method === "Page.loadEventFired") geladen.push(1);
  });
  const cdp = (method, params = {}) =>
    new Promise((r) => {
      const id = ++n;
      offen.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });

  await cdp("Page.enable");
  await cdp("Page.navigate", { url: `file://${ordner}anleitung.html` });
  for (let i = 0; i < 150 && !geladen.length; i++) await warte(100);
  await cdp("Runtime.evaluate", { expression: "document.fonts.ready.then(() => 1)", awaitPromise: true });
  await warte(500);
  // Seiten, deren Inhalt in die Fusszeile oder über den Rand läuft
  const voll = await cdp("Runtime.evaluate", {
    expression: `[...document.querySelectorAll(".seite")].map((s, i) => {
      const f = s.querySelector(".fuss")?.getBoundingClientRect().top ?? s.getBoundingClientRect().bottom;
      const unten = Math.max(...[...s.querySelectorAll("*")].filter((k) => !k.children.length && !k.closest(".fuss")).map((k) => k.getBoundingClientRect().bottom));
      return s.scrollHeight > s.clientHeight + 1 || unten > f - 2 ? i + 1 : 0;
    }).filter(Boolean).join(", ")`,
    returnByValue: true,
  });
  if (voll.result.value) console.log("Zu voll, Seite:", voll.result.value);
  const pdf = await cdp("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  writeFileSync(ziel, Buffer.from(pdf.data, "base64"));
  console.log("PDF:", ziel);
  ws.close();
} finally {
  chrome.kill();
  await warte(300);
  rmSync(profil, { recursive: true, force: true });
}
