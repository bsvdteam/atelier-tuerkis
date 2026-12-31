# lessons.md — Fehler- & Erkenntnis-Log · Atelier Türkis

**Append-only.** Einträge werden nie gelöscht. Überholtes wird mit `[SUPERSEDED]`
markiert und der Ersatz darunter angehängt. Diese Datei VOR dem Beginn einer neuen
Phase / vor dem Anfassen eines neuen Subsystems lesen. Stößt du auf eine neue,
nicht-offensichtliche Falle → sofort Eintrag anhängen, bevor die Session endet.

## FORMAT
```
### [YYYY-MM-DD] — [AREA] — [Kurztitel]
Context:  Was wurde gebaut.
Finding:  Das nicht-offensichtliche Problem (sah plausibel/kompilierte, war falsch).
Fix:      Was es löst — mit konkreten Datei-/API-/Befehlsnamen.
Takeaway: Die generalisierbare Regel.
```

---

### [2026-08-14] — SETUP — Stack weicht von der ursprünglichen Doku ab
Context:  Prototypen + project docs planten Next 14 + Sanity + Framer Motion; die
          real installierte package.json nutzt Next 16 + Supabase + GSAP + shadcn/Base UI.
Finding:  Die project-docs (TECH_STACK/PRD/etc.) waren teils veraltet und hätten eine
          KI in Richtung Sanity/Framer Motion gelenkt — Dependencies, die es nicht gibt.
Fix:      Root-CLAUDE.md + TECH_STACK.md auf den REALEN Stack gesetzt; CLAUDE.md hat
          bei Konflikten Vorrang vor älteren project-docs.
Takeaway: Immer die installierte package.json als Wahrheit nehmen, nicht die Planungsdoku.
          Vor Empfehlungen den tatsächlichen Stand verifizieren.

### [2026-08-14] — DEPS — Ungewöhnliche Paketversionen sind real
Context:  Ziel-Liste enthielt @base-ui/react ^1.7.0 und lucide-react ^1.31.0 — Versionen,
          die älter wirkten als erwartet.
Finding:  Beide existieren tatsächlich (Stand Aug 2026); Skepsis aus veraltetem Wissen.
Fix:      Bei unsicheren Versionen isoliert installieren und npm entscheiden lassen,
          statt aus dem Gedächtnis zu urteilen.
Takeaway: Versionen empirisch prüfen (npm/registry), nicht aus dem Trainingsstand ableiten.

### [2026-08-14] — ICONS — lucide-react 1.x hat Marken-Icons entfernt
Context:  Footer nutzte `Instagram` und `Facebook` aus lucide-react.
Finding:  Build-Fehler „Export Instagram doesn't exist". lucide hat Brand-Icons (Instagram/
          Facebook/etc.) aus Markenrechtsgründen entfernt.
Fix:      Auf generische Icons ausgewichen (Camera, Share2). Bei Social-Icons entweder eigenes
          SVG oder generische Glyphe nutzen.
Takeaway: Keine Marken-Icons in lucide erwarten. Icon-Namen im Zweifel gegen node_modules prüfen.

### [2026-08-14] — NEXT16 — middleware.ts → proxy.ts
Context:  next-intl-Middleware lag in middleware.ts.
Finding:  Next 16 warnt: „middleware file convention is deprecated, use proxy". Funktioniert noch,
          ist aber veraltet.
Fix:      Datei zu proxy.ts umbenannt (Inhalt unverändert: createMiddleware(routing) + config.matcher).
Takeaway: In Next 16 heisst die Konvention proxy.ts.

### [2026-10-02] — CMS — Admin-Felder ohne Ausgabe auf der Website
Context:  Admin erlaubte Titelbilder (image_url) und Galerie-Uploads; Daten lagen korrekt in Supabase.
Finding:  Öffentliche Seiten haben die Felder nie gelesen (GalleryGrid hartkodiert, toCourse/
          toArtwork/toTeam ohne image_url). Für die Inhaberinnen sah es aus wie "Speichern geht nicht".
Fix:      Mapper in lib/mappers.ts inkl. image; GalleryGrid bekommt Bilder aus getGalleryImages().
Takeaway: Jedes neue Admin-Feld bis zur öffentlichen Ausgabe durchziehen und im Browser prüfen.

### [2026-10-02] — CMS — Freitext-Slugs gehen kaputt
Context:  Slug war ein freies Pflichtfeld im Admin.
Finding:  Real eingegeben: "", "Kreativwerkstatt 18.11", "g", Slugs mit Leerzeichen am Ende,
          alte Slugs nach Umbenennung (stempel-selber-machen = "Engel basteln"). Leerer Slug →
          Detailseite unerreichbar; Team-Slug mit Leerzeichen bricht Kursleitungs-Verweise.
Fix:      lib/slug.ts slugify + uniqueSlug() in saveRecord; Editor erzeugt aus Titel.
          Team-Slug wird nur beim Anlegen erzeugt (Kurse referenzieren ihn).
Takeaway: Technische Schlüssel nie von Laien frei tippen lassen; serverseitig normalisieren.

### [2026-10-02] — SUPABASE — MCP/CLI ohne Access-Token
Context:  DDL (neue Spalte) per Supabase-MCP geplant.
Finding:  MCP antwortet "Unauthorized" (SUPABASE_ACCESS_TOKEN fehlt), CLI ebenso. Der
          Service-Role-Key kann nur DML, kein DDL.
Fix:      Migration als Datei anlegen und im SQL-Editor ausführen lassen; Code so bauen,
          dass er ohne die Spalte weiterläuft. Daten-Fixes per Node-Skript mit Service-Key.
Takeaway: Vor DDL prüfen, ob ein Token da ist; sonst SQL an den Menschen übergeben.

### [2026-10-02] — KURSE — Eine Information, eine Quelle
Context:  Kurs-Termine konnten als Kalendertage, Eckdaten-Zeile "Termine", Start-Badge und
          Zeit-Text ("Mi 18–20 Uhr") gepflegt werden; der Kalender riet zusätzlich Wochentage.
Finding:  Die Inhaberinnen füllten jeweils andere Felder → Liste, Kalender und Kursseite
          widersprachen sich ("nicht synchron"). Zusätzlich hartkodierte Termine auf /angebot.
Fix:      Nur noch dates + time_start/time_end; lib/course-dates.ts leitet alles ab.
          normalizeCourseRow() räumt Altdaten beim Lesen auf.
Takeaway: Im CMS jede Information genau EIN Eingabefeld; Anzeigen nur ableiten.

### [2026-10-02] — UI — Reveal-Animation bei nachträglich gemountetem Inhalt
Context:  Admin-Vorschau rendert die echte Kursseite in einem Overlay.
Finding:  Elemente mit .reveal blieben unsichtbar: RevealObserver/ScrollFX erfassen nur
          Elemente beim Laden bzw. Scrollen der Seite.
Fix:      .admin-preview .reveal { opacity:1 !important; transform:none !important }.
Takeaway: Öffentliche Komponenten in anderen Kontexten wiederverwenden → Animationen prüfen.

### [2026-10-03] — UX — Wenn Nutzer Felder zweckentfremden, fehlt eine Anzeige
Context:  Nach der Termin-Umstellung schrieben die Inhaberinnen das Datum in den Kurstitel.
Finding:  Grund: Auf Karte/Kursseite war das Datum nicht prominent genug sichtbar. Sie haben
          die fehlende Anzeige selbst "gebaut".
Fix:      Datum/Zeit/Preis direkt unter dem Titel + Hinweis im Editor mit Ein-Klick-Korrektur.
Takeaway: Zweckentfremdete Felder sind ein Signal für eine fehlende Darstellung, nicht für
          falsche Bedienung. Erst die Anzeige reparieren, dann die Daten.

### [2026-10-03] — SUPABASE — Ungültiger Access Token sieht aus wie "kein Zugriff"
Context:  SUPABASE_ACCESS_TOKEN stand in ~/.zshrc, MCP und CLI meldeten trotzdem "Unauthorized".
Finding:  Der Token war abgelaufen/widerrufen. Ausserdem erben Tool-Shells die .zshrc nicht
          (nicht interaktiv) und der MCP-Server liest den Token nur beim Start.
Fix:      Token per `zsh -ic 'printf %s "$SUPABASE_ACCESS_TOKEN"'` lesen, mit
          GET /v1/projects testen (401 = ungültig), SQL über POST /v1/projects/<ref>/database/query.
          Neuer Token: fein granular, nur Projekt, Database + Migrations Read/Write.
Takeaway: Bei "Unauthorized" zuerst den Token selbst testen, nicht die Berechtigung annehmen.

### [2026-12-19] — NEXT — Umleitungsschleife mit `next start -H 127.0.0.1`
Context:  Produktionsversion lokal, next-intl in proxy.ts mit localePrefix "as-needed".
Finding:  Jede Adresse antwortete mit 307 auf sich selbst. Der interne Rewrite ging auf
          localhost und galt gegenüber 127.0.0.1 als fremder Host.
Fix:      `next start -H localhost`.
Takeaway: Bei 307 auf dieselbe Adresse zuerst Host des Servers und des Rewrites vergleichen.

### [2026-12-19] — BILDER — Falsche `sizes` fallen nur auf dem Handy auf
Context:  next/image mit `fill` in Rahmen, die auf dem Handy volle Breite bekommen.
Finding:  `sizes` beschrieb nur das Desktop-Raster (30vw). Auf dem Handy wurde ein 256-px-Bild
          auf 366 px gezogen und war unscharf. Querformate in hohen Rahmen brauchen mehr als 100vw.
Fix:      Nötige Breite = max(Breite, Höhe × Seitenverhältnis) × Zoom × 2, dann mit `w=` vergleichen.
Takeaway: Nach jeder Rasteränderung `sizes` mitprüfen, bei 390 px und bei 1440 px.

### [2026-12-19] — BILDER — AVIF macht den ersten Aufruf langsam
Context:  Startbild blieb beim allerersten Laden sichtbar leer.
Finding:  Die AVIF-Umwandlung dauerte 2- bis 5-mal so lange wie WebP, danach kam alles aus dem Cache.
Fix:      `images.formats: ["image/webp"]` in next.config.ts.
Takeaway: Leeres Bild nur beim ersten Aufruf = Umwandlung, nicht die Seite.

### [2026-12-19] — NEXT — Seiten kaputt nach dem Speichern, aber nur in der Produktionsversion
Context:  Verwaltung speichert und ruft revalidatePath("/", "layout") auf.
Finding:  Zwei Fehler, beide in `npm run dev` unsichtbar:
          (1) `dynamicParams = false` auf /techniken/[slug] → nach revalidatePath 404 (NoFallbackError).
          (2) next-intl las die Sprache aus headers() → umbenannter Kurs 500
              ("Page changed from static to dynamic at runtime").
Fix:      (1) dynamicParams weglassen, unbekannte Slugs per notFound(). (2) i18n/request.ts liest
          die Sprache aus `next/root-params`, setRequestLocale entfällt überall.
Takeaway: Speichern, Umbenennen, Entwurf und Löschen immer auch mit `npm run build` +
          `npm run start:lokal` testen, danach alle Links prüfen.

### [2026-12-19] — DESIGN — Der Design-Viewer zeigt eingesetzte Werte anders als gemeint
Context:  Pixelvergleich Design-Artefakt gegen Next.js-Seite.
Finding:  Der Viewer packt jeden eingesetzten Wert in <span class="sc-interp">. Regeln wie
          `.ccard-date span` treffen dann auch die Zahl: Datum im Viewer winzig, gemeint ist gross.
Fix:      Nichts. Unsere grosse Darstellung entspricht dem CSS des Designs.
Takeaway: Abweichungen zuerst im Original auf sc-interp prüfen, bevor man sie nachbaut.

### [2026-12-19] — REACT — Menüleiste reagierte beim Scrollen falsch herum
Context:  Scroll-Listener in Header.tsx mit `setModus((m) => … y > letzte …); letzte = y;`
Finding:  React führt die Updater-Funktion später aus, dann ist `letzte` bereits überschrieben.
Fix:      `const vorher = letzte; letzte = y;` vor dem setState, im Updater nur `vorher` lesen.
Takeaway: In Updater-Funktionen nie Variablen lesen, die danach im selben Durchlauf geändert werden.

### [2026-12-19] — CSS — Glas-Effekt der Karten nicht "fürs Tempo" entfernen
Context:  `backdrop-filter` war aus 88 Regeln entfernt worden.
Finding:  Im Türkis-Look schimmerte das Aquarell scharf durch die Karten. Mit Glas weiterhin 60 fps.
Fix:      `blur(14px) saturate(1.1)` überall wieder drin (tuerkis.css, *.tuerkis.css).
Takeaway: Tempo messen, bevor man Optik streicht.

### [2026-12-19] — SVG — Element- und CSS-Vergleich sehen Farben in SVG-Attributen nicht
Context:  Logo auf Gutschein und Briefmarke hatte die dunkle statt der hellen Variante, die Punkte im
          Grundriss waren <span> statt <i> und dadurch unsichtbar.
Fix:      <Marke farbe="hell" />, <i /> im Grundriss.
Takeaway: Neben CSS auch jede SVG-Form (d, fill, stroke) und ein Bild in 40-px-Kacheln vergleichen.

### [2026-12-21] — CSS — Kopfleiste blieb nach Mausklick offen
Context:  Header bleibt bei Seitenwechseln stehen. Chrome fokussiert Links und Knöpfe beim Klick.
Finding:  `.is-mini .nav:focus-within` hielt die Leiste nach Klick auf «Shop» oder die Blume als breite
          Pille offen, erst ein Klick irgendwo sonst liess sie plötzlich zuklappen.
Fix:      Klick per Maus (`e.detail > 0`) in der <nav> gibt den Fokus wieder ab. Tastatur behält ihn.
Takeaway: In dauerhaften Leisten nie auf `:focus-within` allein verlassen, wenn Klicks den Fokus setzen.

### [2026-12-21] — CSS — `backdrop-filter` gehört in die Transition-Liste
Context:  Kopfleiste wechselt zwischen durchsichtig (oben) und Glas (Pille).
Finding:  Ohne Eintrag in `transition` springt die Unschärfe sofort an/aus, während Farbe und Form
          weich blenden. `none` ↔ `blur()` lässt sich überblenden.
Fix:      `backdrop-filter .6s` (und -webkit-) in styles/feinschliff.css.
Takeaway: Übergänge Bild für Bild prüfen (Animationen anhalten, currentTime setzen, messen).

### [2026-12-21] — CSS — Animation mit `fill-mode: both` vergrössert die Scrollhöhe dauerhaft
Context:  Liste in der Auswahl-Karte der Kreativwerkstatt scrollt in sich (`overflow-y:auto`).
Finding:  Die beendete Einblend-Animation (translateY(18px) → none, `both`) bleibt wirksam, Chrome
          rechnet ihre Startlage weiter zur Scrollhöhe: 18 px Überlauf, Verlauf unten ohne Grund.
Fix:      In Scroll-Containern `animation-fill-mode: backwards`.
Takeaway: In scrollbaren Bereichen keine nachwirkenden Transform-Animationen.
### [2026-12-21] — CSS — position: sticky greift nicht in einer Karte mit overflow: hidden
Context:  "Weiter"-Leiste im Anfrage-Assistenten sollte auf dem Handy unten kleben.
Finding:  `.wz-card{overflow:hidden}` macht die Karte zum Scroll-Container, sticky bezieht sich
          dann auf die Karte statt auf das Fenster und bleibt wirkungslos.
Fix:      `overflow: clip` (schneidet gleich ab, ist aber kein Scroll-Container).
Takeaway: Für "abschneiden, aber sticky erlauben" immer clip statt hidden.

### [2026-12-21] — CSS — Seitenstile aus dem Design gelten nur in ihrem :where()-Bereich
Context:  "Weitere Werke" auf /shop/[slug] zeigte die Werkkarten ohne Stil (auch auf Desktop).
Finding:  `.wcard`, `.wc-b` usw. stehen nur in start.css als `:where(.s-start) .wcard`. Auf der
          Werkseite (.s-werk) greift keine Regel.
Fix:      Auf Handy/Tablet in styles/mobil.css für .s-werk nachgezogen. Desktop noch offen.
Takeaway: Wer eine Kachel auf einer neuen Seite einsetzt, prüft, ob ihr CSS dort überhaupt gilt.

### [2026-12-21] — CSS — Reihenfolge der Ebenen: mobil.css verliert gegen spätere Blöcke
Context:  Regeln in styles/mobil.css mit gleicher Spezifität wirkten nicht.
Finding:  globals.css hat nach den @imports weitere `@layer components {}`-Blöcke, die später kommen.
          Die Verwaltung lädt ihre CSS sogar erst im Layout, also nach globals.css.
Fix:      Seitenklasse voranstellen (`.s-kurse .chips`, `.ad .stp2 button`).
Takeaway: In mobil.css immer mit Seiten- bzw. `.ad`-Vorsatz schreiben.

### [2026-12-21] — CSS — Einblend-Animation (view()) steht in waagrechten Schienen still
Context:  Kartenreihen auf dem Handy als wischbare Schiene.
Finding:  `.rv` nutzt `animation-timeline: view()` (senkrecht). Karten rechts ausserhalb blieben
          halb durchsichtig.
Fix:      In der Schiene `.rv`-Animation aus, opacity 1.
Takeaway: Scroll-getriebene Animationen nur dort, wo in derselben Richtung gescrollt wird.

## [2026-12-21] next/image: w=3840 in der Bild-Adresse heisst nicht 3840 px geladen
Der Optimierer vergrössert nie über die Originalbreite. Bei Ausschnitten mit zoom > 1 steht in
der Adresse oft w=2048/3840, ausgeliefert wird aber höchstens das Original (hier 1672 px).
Vor einem "zu gross geladen"-Fix die echte Bildbreite (naturalWidth) prüfen, nicht die Adresse.

### [2026-12-21] — React 19 — Inline-Skript im Layout warnt auf der 404-Seite
Context:  Dev-Konsole auf jeder 404: "Encountered a script tag while rendering React component".
Finding:  Für die 404 zeichnet React das Wurzel-Layout im Browser neu, samt `<script>` im `<head>`.
          Dort würde es ohnehin nicht laufen; React warnt deshalb.
Fix:      components/ui/InlineSkript.tsx (Client-Komponente): auf dem Server type="text/javascript",
          im Browser "text/plain", suppressHydrationWarning. So steht es in der Next-16-Anleitung
          "Preventing flash before hydration".
Takeaway: Skripte, die vor dem ersten Bild laufen müssen, immer über InlineSkript einbinden.

### [2026-12-21] — Turbopack — fehlgeschlagener CSS-@import bleibt im Cache
Context:  `@import "../styles/zustaende.css"` geschrieben, bevor die Datei existierte.
Finding:  "Can't resolve" blieb auch nach Anlegen der Datei, touch und Neustart des Dev-Servers.
Fix:      Inhalt von app/globals.css ändern (z. B. Kommentarzeile), dann löst Turbopack neu auf.
Takeaway: CSS-Datei immer zuerst anlegen, dann importieren.

### [2026-12-21] — SVG — pathLength + vector-effect:non-scaling-stroke zerreisst skalierte Linien
Context:  Strich-Zeichen-Animation (stroke-dasharray mit pathLength="1") in grösserer Zeichnung.
Finding:  Mit non-scaling-stroke rechnet der Browser die Strichlänge in Bildschirm-Pixeln, pathLength
          gilt aber in Nutzer-Einheiten. Bei Skalierung ≠ 1 brechen Rechtecke mittendrin ab.
Fix:      In .zs-wand vector-effect:none und stroke-width im viewBox-Mass.
Takeaway: .emp-Zeichnungen nur in Originalgrösse; grössere Zeichnungen ohne non-scaling-stroke.

### [2026-12-21] — Next 16 — global-not-found greift nicht bei [locale] als Wurzel
Context:  /foo.php zeigte die schwarze Standard-404 von Next.
Finding:  [locale] passt auf jede erste Adressstufe, es gibt also nie eine "nicht zugeordnete" Adresse.
          Der Proxy-Matcher liess Adressen mit Punkt aus, darum kam kein Locale-Präfix dazu.
          dynamicParams=false auf [locale] würde jede Unterseite zur 404 machen.
Fix:      Matcher erweitert (nur Assets ausgenommen), Adressen mit Punkt landen in (site)/[...rest].
Takeaway: Neue Asset-Ordner in proxy.ts im Matcher ausnehmen, sonst laufen sie durch next-intl.

### [2026-12-21] — Next 16 — global-error.tsx wird auf jeder Seite mitgeladen
Context:  global-error importierte messages/de.json direkt.
Finding:  Der Chunk (92 KB) stand in jeder Seite (geprüft in .next/server/app/de/kurse.html).
Fix:      Texte per dynamic import() erst im Fehlerfall laden.
Takeaway: In global-error.tsx nichts Grosses statisch importieren.

### [2026-12-21] — Proxy — Ausnahme "medien/" mit Schrägstrich fängt POST /medien nicht
Context:  Bilder-Upload ging an POST /medien (ohne Schrägstrich am Ende).
Finding:  Der Matcher nahm nur `medien/` aus. /medien lief durch next-intl, wurde zu /de/medien
          umgeschrieben und gab die 404-Seite zurück. Kein Test hatte den Upload abgedeckt.
Fix:      `medien(?:/|$)` in der Ausnahme.
Takeaway: Nach jeder Änderung am Matcher auch die Routen ohne Unterpfad prüfen (POST /medien).

### [2026-12-21] — Supabase — Konfliktschutz mit updated_at bei JSON-Zeilen
Context:  Mehrere Admins, Serverless (Vercel): eine Sperre im Speicher reicht nicht mehr.
Finding:  `update(...).eq("updated_at", gelesen).select()` gibt 0 Zeilen zurück, wenn jemand anders
          dazwischen gespeichert hat. Den gelesenen Zeitstempel unverändert zurückgeben (Mikrosekunden).
Fix:      lib/data/store.ts: bei 0 Zeilen neu lesen, Befehl nochmals anwenden (bis 5 Versuche).
Takeaway: Befehle, die mehrere Bereiche ändern, müssen wiederholbar sein (gleiches Ergebnis beim zweiten Mal).

### [2026-12-21] — Datenübernahme — Altdaten dem Schema anpassen, nicht die Seite den Altdaten
Context:  Alte Kurse hatten lange Beschreibungen; die neue Kursbeschreibung hat höchstens 220 Zeichen.
Finding:  Der erste Entwurf schob den Rest der Beschreibung in "Inklusive". Das sah auf der Seite falsch aus.
Fix:      Nur Felder mit klarer Entsprechung füllen. Was nicht passt, bleibt leer und wird in der Verwaltung
          ergänzt; der volle Text bleibt in der alten Tabelle. Danach alles gegen BEFEHL (zod) prüfen.
Takeaway: Jede Übernahme mit dem Schema der Verwaltung prüfen: was dort nicht gespeichert werden kann,
          blockiert später das Bearbeiten.

### [2026-12-21] — Next Daten-Cache — Supabase-Antworten überleben Builds
Context:  Kontakt in der Datenbank umgebaut, danach lokaler Build: "Cannot read properties of undefined".
Finding:  Seiten mit revalidate legen fetch-Antworten (auch supabase-js) im Daten-Cache ab
          (.next/cache/fetch-cache, auf Vercel projektweit). Der neue Build las die alte Datenform.
Fix:      Header x-website-stand = VERCEL_DEPLOYMENT_ID/Commit im öffentlichen Supabase-Client: Header
          gehören zum Cache-Schlüssel, jeder Deploy hat seinen eigenen Cache.
Takeaway: Datenform ändern: erst Datenbank so umstellen, dass alter und neuer Code sie lesen können,
          dann deployen, dann Übergangsfelder entfernen.

### [2026-12-21] — iOS SAFARI 26 — Fixierte Ebenen enden an der Adressleiste, Statusleiste nimmt Hintergrundfarbe
- **Problem:** Auf dem iPhone endete das fixierte Intro über der schwebenden Adressleiste (darunter schaute die
  Seite hervor), oben stand eine flache mintgrüne Statusleiste über dem cremefarbenen Aquarell, und beim
  Überziehen erschien oben und unten eine flache Fläche.
- **Ursache:** iOS 26 Safari ignoriert theme-color und färbt die Statusleiste mit der Hintergrundfarbe der Seite
  bzw. eines fixierten Elements am Rand. Fixierte Inhalte werden (mindestens in 26.0) nicht unter der Leiste
  gezeichnet. Beim Gummiband-Scrollen wandern fixierte Ebenen mit.
- **Lösung:** Ganzseitige Überlagerungen auf dem Handy absolut oben in der Seite statt fixiert. Hintergrund über
  den Bildschirm hinaus fortsetzen (gespiegelt, clip-path: inset(-100vh 0) statt overflow: hidden), unter der
  Fusszeile per box-shadow (zählt nicht zur Scrollhöhe). Randfarbe per Skript passend setzen (lib/client/kante.ts).
- **Regel:** Auf echtem iPhone prüfen, Browser-Emulation zeigt Statusleiste und Gummiband nicht.


### [2026-12-22] — CODE-STIL — Prettier formatiert ganze Dateien um
Context:  Nach Änderungen an StartHero, Uebersicht, werke.ts u.a. `npx prettier --write` laufen lassen.
Finding:  Es gibt keine .prettierrc. Prettier nimmt Breite 80 und bricht hunderte unveränderte Zeilen um
          (Code ist mit langen Zeilen geschrieben, auch mit --print-width 250 nicht deckungsgleich).
Fix:      Dateien aus HEAD wiederhergestellt und nur die eigenen Änderungen neu angewendet.
Takeaway: Prettier hier nicht auf bestehende Dateien loslassen. Von Hand im vorhandenen Stil schreiben,
          prüfen mit tsc und eslint.

### [2026-12-22] — DATEN — Schema-Änderung lokal mit echten Daten testen, ohne die Datenbank anzufassen
Context:  Shop-Kategorien neu (kartonage, buchbinden, genaehtes). Live-Code und Build lesen website.products.
Finding:  Mit .env.local liest auch der lokale Build die Live-Datenbank: alte Kategorien lassen den Build
          scheitern, umgestellte Daten lassen die laufende Live-Seite scheitern.
Fix:      Kopie der Live-Daten mit neuen Kategorien als data/store.json (gitignored), dann
          `DATEN=datei npm run build` und mit DATEN=datei starten. Speichern in der Verwaltung geht dann nur in
          die Datei. Erst beim Livegang: Datenbank umstellen (mit updated_at-Schutz), sofort danach pushen.
Takeaway: Werte, die der alte Code nicht kennt, erst direkt vor dem Deploy in die Datenbank schreiben.
          Lokal mit einer Datei-Kopie prüfen. Danach data/store.json löschen.

### [2026-12-31] — PRÜFEN — tsc und eslint im Hauptordner neben Session-Worktrees
Context:  Prüfen vor dem Push im Hauptordner, während Sessions unter .claude/worktrees/ eigene Builds haben.
Finding:  `npx eslint .` prüft auch .claude/worktrees/*/.next (tausende Fehler aus Build-Dateien). `npx tsc
          --noEmit` meldet «Cannot find name 'PageProps'», wenn .next im Hauptordner veraltet ist.
Fix:      `npx next typegen` vor tsc, `npx eslint . --ignore-pattern '.claude/**'`.
Takeaway: Fehler aus .claude/ oder fehlende Next-Typen sind keine Code-Fehler. Erst typegen, eslint ohne .claude/.
