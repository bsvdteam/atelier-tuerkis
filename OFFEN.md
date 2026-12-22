# Offen: was noch geliefert oder ergänzt werden muss

Stand 21.12.2026. Die Website ist live und funktioniert. Hier steht nur noch Inhalt.

## 1. Texte liefern (Platzhalter in eckigen Klammern)

Diese Texte stehen in `messages/de.json` und werden von uns eingesetzt.

| Seite | Was fehlt |
|---|---|
| Jede Kursseite, «Gut zu wissen» | Abmeldefrist («bis x Tage vorher kostenlos, danach …»), stufenlos erreichbar? |
| Atelier | Wann und wie das Atelier entstanden ist (2–3 Sätze) |
| Auszeit | Wochentag und Zeit |
| Räume | Eingang stufenlos erreichbar? |
| Gutscheine | Gültigkeit (z. B. zwei Jahre ab Ausstellung) |
| Impressum | Rechtsform, UID (falls im Handelsregister), wer die Website gestaltet und umgesetzt hat |
| Datenschutz | Hosting und wie lange Server-Protokolle bleiben, Statistik-Tool, externe Inhalte, Auslands-Hinweis prüfen |
| AGB | Zahlungsart und -zeitpunkt (3 Stellen), Abmeldefristen, Gültigkeit 4er-Abo, Kulanz im Shop, Annullation Raummiete, Gerichtsstand |

Hinweise zum Datenschutz:

- **Hosting:** Vercel Inc. (USA). Datenbank, Anmeldung und Bilder liegen bei Supabase in Irland (EU).
- **Statistik:** Zurzeit ist kein Statistik-Tool eingebaut. Die Option «Gerne alle» im Cookie-Hinweis zählt darum nichts. Entweder ein Tool wählen oder Punkt und Option streichen.
- **Externe Inhalte:** Zurzeit sind weder Karten noch Videos eingebunden. Der Punkt kann gestrichen werden.

Alle anderen Texte stammen aus dem Design und können jederzeit ersetzt werden.

## 2. In der Verwaltung ergänzen (atelier-tuerkis.ch/verwaltung)

| Bereich | Was |
|---|---|
| Produkte | Beschreibung fehlt bei «Schachtel mit Fächli», «Notizbüchlein» und «Büchlein mit Japanischer Bindung». Masse fehlen bei 4, Material bei 4, Pflege und Versand bei allen 6. «Von wem» fehlt bei den 4 Schachteln. Leere Angaben zeigt die Website einfach nicht an. |
| Kurse | **Technik** fehlt bei 11 von 12 Kursen (nur «Buchbinden» hat eine). Ohne Technik erscheint ein Kurs nicht unter «Techniken» und nicht im Technik-Filter. Beim «Gratisschnupperkurs Kreativwerkstatt» (7. April) sind 8 Plätze eingetragen, die bisherige Website hatte keine Angabe. «Ablauf» und «Mitbringen» sind freiwillig und fast überall leer. Vergangene Kurse (7 Stück) zeigt die Website nicht mehr. Wer einen davon wiederholen will, setzt in der Verwaltung ein neues Datum. Dabei fehlen bei «Handyhülle filzen» Beschreibung und Bilder, bei «Ferienkurs für Kinder» und «Kinderkurs Lebkuchen» die Bilder. |
| Kindergeburtstage | Preis CHF 25 pro Kind. Die bisherige Regel «ab 6 Kindern CHF 20» gehört in die Beschreibung, falls sie weiter gilt. |
| Kreativwerkstatt | 5 Mittwoche bis 10. März sind eingetragen, die Themen sind leer (freiwillig). Geschwisterrabatt CHF 5 bestätigen. |

## 3. Bewusst nicht übernommen

Diese Daten bleiben unverändert in der alten Datenbank stehen und können später noch geholt werden:

- Seitentexte aus der bisherigen Verwaltung
- Galerie (3 Bilder)
- Team (2 Einträge, die neue Website hat Marianne und Elena fest eingebaut)
- Teile längerer Kursbeschreibungen über 220 Zeichen (neu ist die Kursbeschreibung kurz)
- Der unveröffentlichte Entwurf «Kreativwerkstatt (Kopie)»
