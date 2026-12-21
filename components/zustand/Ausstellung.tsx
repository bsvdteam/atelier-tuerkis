import type { ReactNode } from "react";

/**
 * Fehler- und Hinweisseiten als kleines Ausstellungsstück: Zeichnung an der Wand, daneben ein
 * Museumsetikett, rechts Titel, Text und Wege weiter. Ohne Hooks, darum auch in error.tsx nutzbar.
 */
export type Etikett = { von: string; werk: string; nr?: string; zeilen: string[]; punkt?: string };

export function Ausstellung({
  bild,
  etikett,
  kopf,
  titel,
  text,
  aktionen,
  fuss,
  children,
}: {
  bild: keyof typeof BILDER;
  etikett: Etikett;
  kopf: string;
  titel: ReactNode;
  text: ReactNode;
  aktionen: ReactNode;
  fuss?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="zs">
      <div className="wrap">
        <div className="zs-grid">
          <figure className="zs-wand" data-bild={bild} aria-hidden="true">
            <svg viewBox="0 0 320 320">{BILDER[bild]}</svg>
            <figcaption className="zs-etikett">
              <b>{etikett.von}</b>
              <span className="serif zs-werk">
                {etikett.werk}
                {etikett.nr && <span> {etikett.nr}</span>}
              </span>
              {etikett.zeilen.map((z) => (
                <span key={z}>{z}</span>
              ))}
              {etikett.punkt && (
                <span className="zs-punkt">
                  <i />
                  {etikett.punkt}
                </span>
              )}
            </figcaption>
          </figure>
          <div className="zs-txt">
            <span className="label zs-kopf">{kopf}</span>
            <h1 className="serif h1">{titel}</h1>
            <p className="zs-text">{text}</p>
            <div className="zs-act">{aktionen}</div>
            {fuss}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Strichzeichnungen, 320 × 320. Klassen emp-* zeichnen die Linien wie bei den leeren Zuständen. */
const BILDER = {
  // Leerer Rahmen am Nagel, nur die Fotoecken sind noch da.
  wand: (
    <>
      <path className="zs-licht" d="M110 124h100v136H110z" />
      <g className="zs-schwingt">
        <g className="emp-d">
          <path pathLength="1" d="M160 46L98 102M160 46l62 56" />
          <path pathLength="1" d="M82 102h156v176H82z" />
          <path pathLength="1" d="M98 118h124v144H98z" />
          <path className="emp-dot" pathLength="1" d="M116 136h88v108h-88z" />
        </g>
        <g className="zs-ecken">
          <path d="M112 132h16l-16 16z" />
          <path d="M208 132h-16l16 16z" />
          <path d="M112 248h16l-16-16z" />
          <path d="M208 248h-16l16-16z" />
        </g>
      </g>
      <circle className="emp-pin" cx="160" cy="44" r="3.4" />
    </>
  ),
  // Umgekipptes Wasserglas: das Wasser läuft aus und verläuft auf dem Tisch, ab und zu fällt ein Tropfen.
  glas: (
    <g transform="translate(0 -36)">
      <path className="zs-pfuetze" d="M150 252c26-6 76-8 108-2 20 4 22 12 4 16-30 7-88 6-114 0-14-4-12-11 2-14z" />
      <g className="emp-d">
        <path pathLength="1" d="M36 250h248" />
        <path pathLength="1" d="M84 248h92v-60l-92 12q-6 0-6 6v36q0 6 6 6z" />
        <path pathLength="1" d="M176 188a7 30 0 1 1 0 60a7 30 0 1 1 0-60z" />
        <path className="emp-dot" pathLength="1" d="M88 236h80" />
        <path pathLength="1" d="M46 284l88-22M134 262l12-3 4 6-12 4z" />
      </g>
      <path className="emp-ac2 zs-spitze" d="M150 264c6-1 11 1 14 4-5 2-10 2-14 0z" />
      <path className="emp-ac zs-fluss" pathLength="1" d="M182 234c10 2 17 8 20 16" />
      <circle className="zs-spritzer" cx="270" cy="244" r="2" />
      <circle className="zs-spritzer" cx="258" cy="240" r="1.3" />
      <path className="zs-tropfen" d="M190 226c0 0-4.5 6.5-4.5 9a4.5 4.5 0 0 0 9 0c0-2.5-4.5-9-4.5-9z" />
    </g>
  ),
  // Abreisskalender: Das Blatt mit dem Termin ist schon unterwegs nach unten.
  kalender: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M160 40L118 74M160 40l42 34" />
        <path pathLength="1" d="M96 74h128v176H96z" />
        <path pathLength="1" d="M96 106h128" />
        <path className="emp-dot" pathLength="1" d="M118 136h84M118 156h62M118 176h76M118 196h48M118 216h70" />
        <path pathLength="1" d="M40 296h240" />
      </g>
      <g className="zs-blatt">
        <path d="M100 110l8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4v136H100z" />
        <path className="zs-blatt-z" d="M126 150h68M126 172h44" />
      </g>
      <circle className="emp-pin" cx="160" cy="38" r="3.4" />
    </>
  ),
};
