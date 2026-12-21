# CLAUDE.md · Atelier Türkis

**Jede Session zuerst lesen.** Hier steht, was dauerhaft gilt. Der aktuelle Stand steht in
`progress.txt` (neuester Block oben), Fallen und Erkenntnisse in `lessons.md`. Weicht eine
Chat-Anweisung von dieser Datei ab, den Konflikt nennen und nur auf ausdrücklichen Wunsch abweichen.

## 0. Projekt

Website von Atelier Türkis (Kunst- und Kreativatelier in Degersheim): Kurse und Termine,
Kreativwerkstatt für Kinder, Shop mit Einzelstücken, Räume, Gutscheine, Anfragen.
Buchen und Anfragen laufen über WhatsApp, nicht über einen Warenkorb.
Die Inhaberinnen pflegen Kurse, Kreativwerkstatt, Produkte, Startbild und Kontakt selbst unter `/verwaltung`.

**Live:** https://atelier-tuerkis.ch. Ein Push auf `main` ist ein Vercel-Deploy, also ein Livegang.

## 1. Erste Schritte jeder Session

1. `progress.txt` lesen: obersten Block und `OPEN (next)`.
2. `lessons.md` prüfen, bevor ein Bereich mit bekannter Falle angefasst wird.
3. Bei Unklarheit fragen, bevor gebaut wird.

## 2. Technik

| Bereich | Technik |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict |
| Styling | Eigene CSS-Dateien in `styles/` (aus dem Design übernommen), Tailwind v4 nur für Tokens (`styles/farben.css`, `@theme`) |
| Schriften | Fraunces und DM Sans über `next/font` (`app/fonts.ts`) |
| Texte | next-intl, nur Deutsch (`messages/de.json`), ohne Sprachpräfix |
| Daten | Supabase: Tabelle `site_content`, Zeilen `website.*`, Bilder im Storage-Bucket `atelier` |
| Formulare | zod (Prüfung in der Verwaltung und auf dem Server), react-hook-form |

Neue Pakete nur nach Rückfrage. Nicht genutzte Pakete entfernen.

## 3. Regeln

1. Server Components als Standard, `"use client"` nur für Interaktion.
2. Keine Texte im JSX: alles in `messages/de.json`. Platzhalter stehen in `[eckigen Klammern]`.
3. Farben und Abstände aus den Tokens und CSS-Variablen, keine rohen Hex-Werte im JSX, keine Inline-Styles ausser berechneten Werten.
4. Detailseiten (`/kurse/[slug]`, `/shop/[slug]`, `/techniken/[slug]`) sind datengetrieben, nie kopiert.
5. WhatsApp-Links nur über `buildWhatsAppUrl` (`lib/whatsapp.ts`).
6. Standard-Look ist Weiss (Papier). Türkis nur, wenn man ihn umschaltet (gespeichert in `at-look`), die Verwaltung immer Weiss.
7. Jede Bewegung respektiert `prefers-reduced-motion`. Semantisches HTML, Alt-Texte, sichtbarer Fokus.
8. **Secrets nie committen.** Nur `.env.example` ist im Repo, echte Werte in `.env.local`.
   `SUPABASE_SERVICE_ROLE_KEY` nur lokal (Verwaltung ohne Login beim Entwickeln, `scripts/`), nie auf Vercel, nie im Client.
9. Daten lesen nur über `lib/data/repo.ts`, speichern nur über `lib/verwaltung/aktionen.ts` → `lib/data/store.ts`.
   Neue Felder zuerst in `lib/data/types.ts` und im zod-Schema (`lib/verwaltung/schema.ts`), dann in Verwaltung und Seite.
10. Die Website passt sich nicht an Altdaten an: Daten müssen dem Schema entsprechen, Fehlendes bleibt leer und wird in der Verwaltung ergänzt.

## 4. Ordner

```
app/[locale]/(site)/          öffentliche Seiten
app/[locale]/(verwaltung)/    Verwaltung: (innen)/ mit Anmeldung, anmelden/
app/medien/                   Bild-Upload (POST) und Auslieferung aus dem Storage (GET /medien/<hash>)
components/                   nach Bereich (shell, start, kurse, shop, werkstatt, verwaltung, zustand, ui …)
lib/data/                     Typen, Lesen, Speichern
lib/supabase/                 Verbindungen: öffentlich, mit Anmeldung, ohne Anmeldung (nur lokal)
lib/verwaltung/               Schema, Aktionen, Zugang
messages/de.json              alle Texte
styles/                       Design (basis, seiten/, *.tuerkis.css, verwaltung)
data/seed.json                Beispieldaten, nur ohne Supabase-Werte
scripts/datenuebernahme.mjs   einmalige Übernahme von der bisherigen Website
supabase/migrations/          Datenbank-Historie (Tabellen der bisherigen Website + site_content)
```

## 5. Daten und Verwaltung

- Je Bereich eine Zeile in `site_content`: `website.courses`, `website.products`, `website.workshops`,
  `website.workshopSettings`, `website.hero`, `website.contact`. Lesen öffentlich, Schreiben nur Admins (RLS `is_admin()`).
- Speichern schreibt nur geänderte Bereiche, mit Konfliktschutz über `updated_at`.
- Anmeldung: Supabase Auth, Konten mit `profiles.is_admin`. Lokal (`npm run dev`, `start:lokal`) ohne Login.
- Mit `.env.local` arbeitet auch lokal alles auf den echten Daten. Zum Ausprobieren `DATEN=datei` setzen.
- Die alten Tabellen (`courses`, `products`, `gallery_images`, `team_members`) und die Zeilen `atelier.*`
  gehören zur bisherigen Website und werden nicht mehr gelesen.

## 6. Prüfen vor jedem Push auf main

`npx tsc --noEmit`, `npx eslint .`, `npm run build`, danach die geänderten Seiten in der Produktionsversion
(`npm run start:lokal`) ansehen. Nach dem Push die Domain prüfen.

## 7. Gedächtnis-Dateien

- `CLAUDE.md`: dauerhafte Regeln, selten geändert.
- `progress.txt`: Logbuch, am Ende jeder Session neuer Block oben, `OPEN (next)` als wichtigste Zeile.
- `lessons.md`: nur anhängen, nie löschen, Veraltetes mit `[SUPERSEDED]` markieren.
