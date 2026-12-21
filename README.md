# Atelier Türkis: neue Website

Next.js 16, React 19, TypeScript, Tailwind v4, next-intl, Supabase. Live auf https://atelier-tuerkis.ch (Push auf `main` = Vercel-Deploy).

Was inhaltlich noch fehlt (Texte, Angaben in der Verwaltung): [OFFEN.md](OFFEN.md).

## Starten

```bash
npm run dev
```

- Website: http://localhost:3010
- Verwaltung: http://localhost:3010/verwaltung

Das echte Tempo zeigt die Produktionsversion:

```bash
npm run build && npm run start:lokal
```

Lokal (`dev`, `start:lokal`) öffnet sich die Verwaltung ohne Anmeldung. Online (und mit `npm start`) braucht sie die Anmeldung unter `/verwaltung/anmelden`: dieselben Zugänge wie auf der bisherigen Website (Supabase Auth, `profiles.is_admin`).

Achtung: Mit `.env.local` (Supabase-Werte) arbeitet auch lokal alles auf den echten Daten. Zum Ausprobieren `DATEN=datei` setzen (siehe `.env.example`).

## Adressen

| Adresse | Inhalt |
|---|---|
| `/` | Startseite |
| `/kurse`, `/kurse/[slug]` | Alle Termine mit Filter, ein Kurs |
| `/techniken`, `/techniken/[slug]` | Buchbinden, Papierschöpfen, Cyanotypie, Kartonage, Stempeln |
| `/kreativwerkstatt` | Mittwochnachmittage für Kinder |
| `/shop`, `/shop/[slug]` | Sortiment, ein Werk |
| `/atelier`, `/auszeit`, `/raeume`, `/firmen`, `/gutscheine`, `/anfrage` | Über uns und Angebote |
| `/impressum`, `/datenschutz`, `/agb` | Rechtliches |
| `/verwaltung/...` | Kurse, Kreativwerkstatt, Produkte, Startbild, Kontakt |

Alte Adressen der bisherigen Website leiten weiter (`next.config.ts`). Ändert sich ein Titel, leitet auch die alte Kurs- oder Produktadresse weiter.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `app/[locale]/(site)` | Öffentliche Seiten |
| `app/[locale]/(verwaltung)` | Verwaltung |
| `components/` | Bausteine, nach Bereich sortiert |
| `styles/` | Design: `basis.css` (gemeinsam), `seiten/` (je Seite), `*.tuerkis.css` (türkiser Look), `verwaltung.css` |
| `messages/de.json` | Alle Texte. Platzhalter stehen in `[eckigen Klammern]` |
| `lib/data/repo.ts` | Lesen für die Website. Speichern: `lib/data/store.ts` |
| `lib/supabase/` | Verbindungen: öffentlich (lesen), mit Anmeldung (schreiben), ohne Anmeldung (nur lokal) |
| `data/seed.json` | Beispieldaten, nur ohne Supabase. Dann landen Änderungen in `data/store.json` und `data/uploads/` (nicht in Git) |
| `scripts/datenuebernahme.mjs` | Einmalige Übernahme der Kurse und Produkte der bisherigen Website |

## Daten

- Inhalte: Tabelle `site_content`, je Bereich eine Zeile (`website.courses`, `website.products`, `website.workshops`, `website.workshopSettings`, `website.hero`, `website.contact`), Inhalt als JSON. Speichern schreibt nur geänderte Bereiche und nur, wenn niemand anders seit dem Lesen gespeichert hat.
- Rechte: Lesen öffentlich, Schreiben nur Admins (RLS `is_admin()`, Migration 0005).
- Bilder: Storage-Bucket `atelier`, Ordner `website/`, Dateiname = Inhalt. Ausgeliefert unter `/medien/<name>`.
- Die alten Tabellen (`courses`, `products`, …) der bisherigen Website bleiben unverändert stehen und werden nicht mehr gelesen.
