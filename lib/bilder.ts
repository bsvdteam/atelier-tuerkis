/**
 * Bildbibliothek des Ateliers. Jeder Eintrag ist ein Ausschnitt: Datei, Blickpunkt (x/y in %)
 * und Vergrösserung. Kurse und Produkte verweisen per Schlüssel darauf ({ k: "bb_buecher" }).
 */
export type Bildausschnitt = {
  src: string;
  x: number;
  y: number;
  zoom: number;
  alt: string;
};

export const BILDER = {
  flowers: { src: "/bilder/ateliertisch.jpg", x: 82, y: 48, zoom: 2.1, alt: "Aquarell mit rosa Blüten und Gräsern" },
  brushes: { src: "/bilder/ateliertisch.jpg", x: 51, y: 22, zoom: 2.5, alt: "Pinsel in einem gesprenkelten Keramikbecher" },
  palette: { src: "/bilder/ateliertisch.jpg", x: 73, y: 76, zoom: 2.4, alt: "Keramikpalette mit Aquarellfarben" },
  mountains: { src: "/bilder/ateliertisch.jpg", x: 78, y: 20, zoom: 2.3, alt: "Bleistiftskizze von Bergen, leicht aquarelliert" },
  canvas: { src: "/bilder/ateliertisch.jpg", x: 24, y: 74, zoom: 1.7, alt: "Türkises Aquarell auf Leinwand mit Pinsel" },
  glass: { src: "/bilder/ateliertisch.jpg", x: 58, y: 52, zoom: 2.6, alt: "Wasserglas mit türkisem Pinselwasser im Abendlicht" },
  study: { src: "/bilder/ateliertisch.jpg", x: 26, y: 26, zoom: 2.3, alt: "Farbstudie in Türkis auf Büttenpapier" },
  table: { src: "/bilder/ateliertisch.jpg", x: 50, y: 55, zoom: 1, alt: "Ateliertisch mit Aquarellen, Pinseln und Paletten im Abendlicht" },
  bowl: { src: "/bilder/ateliertisch.jpg", x: 66, y: 6, zoom: 4.4, alt: "Kleine gesprenkelte Keramikschale" },
  raum: { src: "/bilder/raum.jpg", x: 50, y: 52, zoom: 1, alt: "Das Atelier mit grossen Fenstern, Teetisch und Arbeitstischen" },
  kreativ: { src: "/bilder/kreativwerkstatt.jpg", x: 45, y: 58, zoom: 1, alt: "Kursleiterin und ein Kind beim Drucken am Arbeitstisch" },
  herz: { src: "/bilder/herz.jpg", x: 50, y: 45, zoom: 1, alt: "Gemaltes Herz und Papierherzen am Fenster des Ateliers" },
  kw_farben: { src: "/bilder/kreativwerkstatt-farben.jpg", x: 50, y: 50, zoom: 1, alt: "Kinder tauchen ihre Pinsel in Farbgläser auf einem bunt bemalten Farbtisch" },
  kw_rollen: { src: "/bilder/kreativwerkstatt-rollen.jpg", x: 50, y: 66, zoom: 1, alt: "Ein Kind bemalt eine Kartonrolle mit Wasserfarbe, daneben Farbkästen und Scheren" },
  kw_eier: { src: "/bilder/kreativwerkstatt-eierschachteln.jpg", x: 55, y: 45, zoom: 1, alt: "Hühner aus Eierschachteln mit roten Papierkämmen, daneben wird der nächste Kamm gezeichnet" },
  kw_natur: { src: "/bilder/kreativwerkstatt-pflanzenfarben.jpg", x: 40, y: 60, zoom: 1, alt: "Kinder malen mit Pflanzenfarben, auf dem Blatt verlaufen Grau und Kurkuma-Gelb" },
  kw_tablett: { src: "/bilder/pflanzenfarben-tablett.jpg", x: 50, y: 50, zoom: 1, alt: "Tablett mit selbst gemachten Pflanzenfarben aus Heidelbeere, Schwarztee und Brennnessel" },
  st_schnitzen: { src: "/bilder/stempeln-schnitzen.jpg", x: 50, y: 35, zoom: 1, alt: "Hände schnitzen einen Stempel aus türkisem Stempelgummi, daneben Schnitzmesser, Holzstempel und Stempelkissen" },
  st_buchstaben: { src: "/bilder/stempeln-schnitzen.jpg", x: 18, y: 80, zoom: 2.2, alt: "Holzstempel mit Buchstaben in einer Kartonschachtel" },
  at_gruppe: { src: "/bilder/atelier-gruppe.jpg", x: 50, y: 40, zoom: 1, alt: "Eine Gruppe am Ateliertisch: farbige Einbände werden gelocht und mit Ringen gebunden" },
  bb_buecher: { src: "/bilder/buchbinden-buecher.jpg", x: 50, y: 45, zoom: 1, alt: "Sechs selbst gebundene Notizbücher, mit handgeschöpftem Papier, Fotos und Pflanzenbildern bezogen" },
  bb_pressen: { src: "/bilder/buchbinden-pressen.jpg", x: 50, y: 48, zoom: 1, alt: "Hände streichen einen frisch bezogenen Einband glatt, daneben zwei Pressen" },
  bb_pink: { src: "/bilder/buchbinden-pink.jpg", x: 52, y: 45, zoom: 1, alt: "Buchbindeleinen in Pink und Gold, ein gemalter Druck und Gummibänder auf Packpapier" },
  bb_blau: { src: "/bilder/buchbinden-blau.jpg", x: 50, y: 45, zoom: 1, alt: "Dunkelblaues Buchbindeleinen, ein Druck mit gelben Blättern und Gummibänder auf Packpapier" },
  bb_bilder: { src: "/bilder/buchbinden-bilder.jpg", x: 50, y: 55, zoom: 1, alt: "Gemalte Drucke mit Tauben und Kleidern für die Einbände" },
  ps_tisch: { src: "/bilder/papier-tisch.jpg", x: 50, y: 55, zoom: 1, alt: "Frisch geschöpftes Blatt mit Schafgarbe, daneben Bütte, Schöpfrahmen und Presse" },
  ps_arbeit: { src: "/bilder/papier-arbeit.jpg", x: 48, y: 50, zoom: 1, alt: "Im Atelier: Blüten werden auf ein frisch geschöpftes Blatt gelegt, daneben die Pressen" },
  ps_blatt: { src: "/bilder/papier-blatt.jpg", x: 50, y: 50, zoom: 1, alt: "Schafgarbe auf einem nassen, grünen Bogen Papier" },
  ps_buette: { src: "/bilder/papier-buette.jpg", x: 50, y: 45, zoom: 1, alt: "Bütte mit roter Pulpe, Blüten, Schneebesen und Schöpfrahmen" },
  ps_trocknen: { src: "/bilder/papier-trocknen.jpg", x: 50, y: 55, zoom: 1, alt: "Grüne Papierbögen mit Blätterabdrücken trocknen auf einem gestreiften Tuch" },
  cy_blatt: { src: "/bilder/cyanotypie-blatt.jpg", x: 50, y: 50, zoom: 1, alt: "Cyanotypie in tiefem Blau mit weissen Blättern und drei Anemonen" },
  cy_auslegen: { src: "/bilder/cyanotypie-auslegen.jpg", x: 50, y: 50, zoom: 1, alt: "Blüten und Blätter unter Glas, bereit für die Sonne" },
  cy_feder: { src: "/bilder/cyanotypie-feder.jpg", x: 50, y: 45, zoom: 1, alt: "Cyanotypie mit Feder und kleinen Schmetterlingen, frisch aus dem Wasser" },
  cy_hefte: { src: "/bilder/cyanotypie-hefte.jpg", x: 50, y: 50, zoom: 1, alt: "Drei Hefte mit Einbänden aus Cyanotypie, Farn, Gräser und Spitze" },
  cy_wanne: { src: "/bilder/cyanotypie-wanne.jpg", x: 55, y: 45, zoom: 1, alt: "Ein Blatt liegt zum Auswaschen in der Wanne, das Blau kommt hervor" },
  cy_kind1: { src: "/bilder/cyanotypie-kind-1.jpg", x: 50, y: 45, zoom: 1, alt: "Ein Kind drückt sein blaues Bild im Wasserbad glatt" },
  cy_kind2: { src: "/bilder/cyanotypie-kind-2.jpg", x: 50, y: 55, zoom: 1, alt: "Kinderhand an einem Cyanotypie-Blatt im Wasser" },
  cy_blueten: { src: "/bilder/cyanotypie-blueten.jpg", x: 50, y: 50, zoom: 1, alt: "Zwölf Blüten in Reihen auf dem präparierten Papier" },
  cy_waschen: { src: "/bilder/cyanotypie-waschen.jpg", x: 40, y: 45, zoom: 1, alt: "Ein Blatt wird aus der Wanne gehoben" },
  ka_tee: { src: "/bilder/kartonage-tee.jpg", x: 50, y: 45, zoom: 1, alt: "Teeschachtel mit fünf Fächern und dunkelblauem Deckel" },
  ka_trio: { src: "/bilder/kartonage-trio.jpg", x: 50, y: 50, zoom: 1, alt: "Drei Schachteln mit Klappdeckel und Einsätzen aus gemustertem Papier" },
  ka_blau: { src: "/bilder/kartonage-blau.jpg", x: 50, y: 50, zoom: 1, alt: "Schachtel in Graublau mit Stülpdeckel und drei Fächern" },
  ka_faecher: { src: "/bilder/kartonage-faecher.jpg", x: 50, y: 50, zoom: 1, alt: "Schachtel mit acht Fächern in Pink, Gold und Flieder" },
  ka_kiste: { src: "/bilder/kartonage-kiste.jpg", x: 50, y: 50, zoom: 1, alt: "Leinenschachtel für Karten, daneben Schnitzmesser und Stempel" },
  at_tisch: { src: "/bilder/atelier-tisch.jpg", x: 50, y: 52, zoom: 1, alt: "Am grossen Tisch im Atelier, dahinter Regal und Teeküche" },
  at_regal: { src: "/bilder/atelier-regal.jpg", x: 50, y: 50, zoom: 1, alt: "Türkise Wand mit Regal voller Arbeiten, Kartenständern und Staffelei" },
  at_karten: { src: "/bilder/atelier-karten.jpg", x: 88, y: 52, zoom: 1.9, alt: "Kartenwand und Tisch mit eigenen Arbeiten an der türkisen Wand" },
  at_kueche: { src: "/bilder/atelier-karten.jpg", x: 50, y: 50, zoom: 1, alt: "Tische und Teeküche im Atelier, rechts die Kartenwand" },
  nb_bluete: { src: "/bilder/buchbinden-buecher.jpg", x: 73, y: 31, zoom: 2.3, alt: "Notizbuch, bezogen mit handgeschöpftem Papier und gepressten gelben Blüten" },
  nb_graeser: { src: "/bilder/buchbinden-buecher.jpg", x: 21, y: 39, zoom: 2.3, alt: "Notizbuch mit handgeschöpftem Papier und gepressten Gräsern" },
  nb_berg: { src: "/bilder/buchbinden-buecher.jpg", x: 26, y: 75, zoom: 2.3, alt: "Notizbuch mit Berghütte und rosa Sonne auf dem Einband" },
  nb_kreise: { src: "/bilder/buchbinden-buecher.jpg", x: 58, y: 56, zoom: 2.5, alt: "Notizbuch mit Kreismuster in Rosa, Gold und Violett" },
  nb_botanik: { src: "/bilder/buchbinden-buecher.jpg", x: 85, y: 58, zoom: 2.4, alt: "Notizbuch mit botanischer Zeichnung und blauem Schmetterling" },
  nb_stadt: { src: "/bilder/buchbinden-buecher.jpg", x: 42, y: 25, zoom: 2.4, alt: "Notizbuch mit Schwarzweissfoto einer Stadtszene" },
} satisfies Record<string, Bildausschnitt>;

export type BildKey = keyof typeof BILDER;

/** So liegt ein Bild in den Daten: aus der Bibliothek oder hochgeladen. */
export type BildRef = { k: string; src?: undefined } | { src: string; k?: undefined };

export function bildAus(ref: BildRef | undefined | null, alt = ""): Bildausschnitt | null {
  if (!ref) return null;
  if (ref.src !== undefined) return { src: ref.src, x: 50, y: 50, zoom: 1, alt };
  return BILDER[ref.k as BildKey] ?? null;
}
