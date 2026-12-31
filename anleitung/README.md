# Anleitung für die Verwaltung

PDF für Elena und Marianne: `Anleitung-Verwaltung-Atelier-Tuerkis.pdf`. Quelle ist `anleitung.html` (10 A4-Seiten),
die Bilder liegen in `bilder/`. Ändert sich die Verwaltung, Text und Bilder nachführen und das PDF neu erstellen.

## Bilder neu aufnehmen

Mit einer Datei-Kopie der echten Daten, damit nichts in der Datenbank landet (siehe lessons.md vom 22.12.):

1. Live-Daten als `data/store.json` ablegen und die Bilder nach `data/uploads/` laden.
2. `DATEN=datei npm run build`, dann `DATEN=datei VERWALTUNG_OHNE_LOGIN=ja npx next start -H localhost -p 3011`.
3. `node anleitung/fotos.mjs` (Liste der Ausschnitte: `fotos.json`).
4. Danach `data/store.json` und `data/uploads/` löschen.

## PDF erstellen

`node anleitung/pdf.mjs` druckt `anleitung.html` mit Chrome als PDF. Schriften kommen von Google Fonts (Internet nötig).
