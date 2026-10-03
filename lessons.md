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
