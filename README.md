# Atelier Türkis: neue Website

Next.js 16, React 19, TypeScript, Tailwind v4, next-intl. Läuft lokal mit Dummy-Daten, noch ohne Datenbank.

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

Die Verwaltung hat noch keinen Login. Sie öffnet sich darum nur mit den beiden Befehlen oben. Mit `npm start` oder online ist sie gesperrt (404).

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
| `lib/data/repo.ts` | Einzige Stelle, die Daten liest und schreibt |
| `data/seed.json` | Dummy-Daten. Änderungen der Verwaltung landen in `data/store.json` und `data/uploads/` (nicht in Git) |

Zurück auf Anfang: `data/store.json` und `data/uploads/` löschen, Server neu starten.

## Datenbank anschliessen

Nur `lib/data/` wird ersetzt, Seiten und Verwaltung bleiben gleich. Dazu kommen der Login in `lib/verwaltung/zugang.ts` und ein Bildspeicher statt `data/uploads/`.
