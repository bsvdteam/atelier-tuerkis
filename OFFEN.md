# Offen: was noch geliefert oder ergänzt werden muss

Stand 22.12.2026. Die Website ist live und funktioniert. Hier steht nur noch Inhalt.

## 1. Texte von Elena und Marianne (setzen wir ein)

Diese Texte stehen in `messages/de.json` als Platzhalter in eckigen Klammern.

| Seite | Was fehlt | Vorschlag |
|---|---|---|
| Atelier, Geschichte | Wann und wie das Atelier entstanden ist (2–3 Sätze) | – |
| Auszeit | Wochentag und Zeit | – |
| Kursseiten und Räume | Ist das Atelier stufenlos erreichbar? | – |
| Kursseiten und AGB | Abmeldung: bis wie viele Tage vorher kostenlos, danach wie viel | Bis 7 Tage vorher kostenlos, danach 50 %. Ersatzperson immer möglich. |
| AGB | Wie und wann bezahlt wird | Bar oder TWINT vor Ort |
| AGB | Gültigkeit 4er-Abo Kreativwerkstatt | Ein Jahr ab Kauf |
| AGB | Annullation Raummiete | Bis 14 Tage vorher kostenlos, danach 50 % |
| Impressum | Rechtsform, UID | Einfache Gesellschaft, nicht im Handelsregister |
| Kreativwerkstatt | Alter: in der Verwaltung steht «5 bis 11 Jahre», bei den Fragen «Geschwister ab 6» | – |
| Kreativwerkstatt | Geschwisterrabatt CHF 5 und 4er-Abo CHF 90 noch gültig? | – |
| Kreativwerkstatt | 24. März fehlt im Zwei-Wochen-Rhythmus (10. März, dann 7. April). Absicht? | – |
| Kindergeburtstage | Gilt «ab 6 Kindern CHF 20» noch? Dann in die Beschreibung. | – |

## 2. Setzen wir selbst ein (Rückfrage nur bei Einwand)

| Seite | Was | So |
|---|---|---|
| AGB | Gerichtsstand | Am Sitz des Ateliers in Degersheim |
| AGB | Kulanz im Shop | Klammer streichen, kein Rückgaberecht reicht |
| Impressum | Gestaltung und Umsetzung der Website | Name eintragen |
| Datenschutz | Hosting | Vercel (USA), Datenbank und Bilder bei Supabase in Irland (EU), Dauer der Server-Protokolle prüfen |
| Datenschutz | Statistik | Kein Tool eingebaut: Punkt und Option «Gerne alle» im Cookie-Hinweis streichen |
| Datenschutz | Externe Inhalte | Keine Karten oder Videos eingebunden: Punkt streichen |
| Datenschutz | Auslands-Hinweis | Vercel (USA) ergänzen, Klammer streichen |
| Shop | «Abholung und Versand» bei allen 6 Produkten | Ein Text für alle, z.B. «Abholen im Atelier in Degersheim oder Versand mit der Post, Porto nach Aufwand.» |
| Shop | «Pflege» bei den 4 Schachteln | Ein Text für alle, z.B. «Trocken lagern, nicht in die pralle Sonne stellen. Mit einem trockenen Tuch abstauben.» |

## 3. In der Verwaltung ergänzen (atelier-tuerkis.ch/verwaltung)

Die Übersicht der Verwaltung zeigt unter «Noch ergänzen» je Kurs und Produkt, was fehlt, mit Link zum Bearbeiten.
Leere Angaben zeigt die Website nicht an. Einen Block, den ein Produkt nicht braucht, im Produkt entfernen.

| Was | Fehlt |
|---|---|
| Schachtel mit Fächli | Beschreibung |
| Notizbüchlein | Beschreibung, Masse, Material |
| Büchlein mit Japanischer Bindung | Beschreibung, Masse, Material |
| Schachtel mit Deckel und Innenfächern | Masse, Material |
| Teeschachtel mit Fächli | Masse, Material |
| Schachtel mit Deckel | Material |
| Kurs für eure Gruppe | Bilder |
| Genähtes | Neue Kategorie, noch keine Produkte. Erscheint im Shop, sobald es ein Produkt gibt. |
| Kreativwerkstatt | Themen der Mittwoche (freiwillig) |

**Technik** bei einem Kurs nur setzen, wenn er zu einer der fünf Techniken gehört (Buchbinden, Papierschöpfen,
Cyanotypie, Kartonage, Stempeln). Dann erscheint er auf der Technik-Seite. Nähen oder Pappmaché brauchen keine.

Vergangene Kurse zeigt die Website nicht mehr. Wer einen wiederholen will, setzt in der Verwaltung ein neues Datum.
Dabei fehlen bei «Handyhülle filzen» Beschreibung und Bilder, bei «Ferienkurs für Kinder» und «Kinderkurs Lebkuchen»
die Bilder.

## 4. Fotos

Willkommen sind weitere Fotos vom Stempeln (fertige Stempel mit Abdruck, Karten und Anhänger, Arbeiten aus einem
Kurs) und von genähten Stücken.

## 5. Bewusst nicht übernommen

Diese Daten bleiben unverändert in der alten Datenbank stehen und können später noch geholt werden:

- Seitentexte aus der bisherigen Verwaltung
- Galerie (3 Bilder)
- Team (2 Einträge, die neue Website hat Marianne und Elena fest eingebaut)
- Teile längerer Kursbeschreibungen über 220 Zeichen (neu ist die Kursbeschreibung kurz)
- Der unveröffentlichte Entwurf «Kreativwerkstatt (Kopie)»
