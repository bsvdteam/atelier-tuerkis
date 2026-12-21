import type { ReactNode } from "react";

/** Alle Icons der Website. Strichstärke und Grösse sind überall gleich. */
const ICONS = {
  auge: (
    <>
      <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>
    </>
  ),
  augeAdmin: (
    <>
      <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/>
    </>
  ),
  bild: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1.6"/><circle cx="5.8" cy="6.4" r="1.1"/><path d="M2.6 11.6 6.4 8.6l2.4 2 2-1.6 2.6 2.2"/>
    </>
  ),
  blatt: (
    <>
      <path d="M3 13c0-6 4-10 10-10 0 6-4 10-10 10z"/><path d="M3 13l6-6"/>
    </>
  ),
  chevronLinks: <path d="M10 3 5 8l5 5"/>,
  chevronRechts: <path d="M6 3l5 5-5 5"/>,
  chevronUnten: <path d="M3.5 6l4.5 4.5L12.5 6"/>,
  desktop: (
    <>
      <rect x="1.8" y="2.8" width="12.4" height="8.4" rx="1.2"/><path d="M6 13.8h4M8 11.2v2.6"/>
    </>
  ),
  ebenen: <path d="M8 2.5 13.5 5.5 8 8.5 2.5 5.5zM2.5 8.5 8 11.5l5.5-3M2.5 11 8 14l5.5-3"/>,
  etikett: (
    <>
      <path d="M2.5 2.5h5l6 6-5 5-6-6z"/><circle cx="5.5" cy="5.5" r=".9"/>
    </>
  ),
  extern: <path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5"/>,
  fokus: (
    <>
      <circle cx="8" cy="8" r="2"/><path d="M2.5 5.5v-3h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3"/>
    </>
  ),
  funkeln: <path d="M8 2v3M8 11v3M2 8h3M11 8h3M4.2 4.2l1.6 1.6M10.2 10.2l1.6 1.6M4.2 11.8l1.6-1.6M10.2 5.8l1.6-1.6"/>,
  geschenk: (
    <>
      <rect x="2.5" y="6" width="11" height="3" rx=".8"/><path d="M3.5 9v4.5h9V9M8 6v7.5M8 6S6.8 2.5 5 3.2 6 6 8 6zM8 6s1.2-3.5 3-2.8S10 6 8 6z"/>
    </>
  ),
  griff: (
    <>
      <circle cx="6" cy="4" r=".9"/><circle cx="10" cy="4" r=".9"/><circle cx="6" cy="8" r=".9"/><circle cx="10" cy="8" r=".9"/><circle cx="6" cy="12" r=".9"/><circle cx="10" cy="12" r=".9"/>
    </>
  ),
  haken: <path d="M3 8.5l3 3 7-7"/>,
  haus: <path d="M2.5 7.5 8 3l5.5 4.5M4 6.5V13h8V6.5"/>,
  herz: <path d="M8 13s-5.5-3.2-5.5-7a3 3 0 0 1 5.5-1.7A3 3 0 0 1 13.5 6c0 3.8-5.5 7-5.5 7z"/>,
  hoch: <path d="M4 10l4-4 4 4"/>,
  hochladen: <path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 13h10"/>,
  info: (
    <>
      <circle cx="8" cy="8" r="5.5"/><path d="M8 7.2v3.6M8 5.2v.1"/>
    </>
  ),
  instagram: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="3.2"/><circle cx="8" cy="8" r="2.6"/><circle cx="11.4" cy="4.6" r=".4"/>
    </>
  ),
  kalender: <path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3"/>,
  kalenderPlus: <path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3M8 8.6v3.2M6.4 10.2h3.2"/>,
  kamera: (
    <>
      <path d="M2.5 5.5h2.5l1.2-1.8h3.6L11 5.5h2.5v7h-11z"/><circle cx="8" cy="9" r="2.2"/>
    </>
  ),
  koffer: (
    <>
      <rect x="2" y="5" width="12" height="8.5" rx="1.5"/><path d="M6 5V3.5h4V5M2 9h12"/>
    </>
  ),
  kopieren: (
    <>
      <rect x="5" y="5" width="8" height="8" rx="1.5"/><path d="M3 10.5V4a1 1 0 0 1 1-1h6.5"/>
    </>
  ),
  lieferung: (
    <>
      <path d="M1.5 4.5h8v7h-8zM9.5 7h3l2 2.5v2h-5"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="11.5" cy="12" r="1.2"/>
    </>
  ),
  lineal: (
    <>
      <path d="M2 11 11 2l3 3-9 9z"/><path d="M5 8l1.5 1.5M7 6l1 1M9 4l1.5 1.5"/>
    </>
  ),
  link: <path d="M7 9a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.8.8M9 7a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l.8-.8"/>,
  mail: (
    <>
      <path d="M2.5 4h11v8h-11z"/><path d="M2.5 4.5 8 9l5.5-4.5"/>
    </>
  ),
  menue: <path d="M2.5 6h11M2.5 10h11"/>,
  minus: <path d="M3 8h10"/>,
  mobil: (
    <>
      <rect x="4.4" y="1.6" width="7.2" height="12.8" rx="1.8"/><path d="M7.2 12.2h1.6"/>
    </>
  ),
  ort: (
    <>
      <path d="M8 14s-4.5-4.2-4.5-7.5a4.5 4.5 0 0 1 9 0C12.5 9.8 8 14 8 14z"/><circle cx="8" cy="6.5" r="1.5"/>
    </>
  ),
  palette: (
    <>
      <path d="M8 2.5a5.5 5.5 0 1 0 0 11c1 0 1.3-.8 1-1.5-.4-.9.2-1.8 1.2-1.8H12a1.5 1.5 0 0 0 1.5-1.5c0-3.4-2.5-6.2-5.5-6.2z"/><circle cx="5.3" cy="7.2" r=".6"/><circle cx="7.6" cy="5.2" r=".6"/><circle cx="10.4" cy="6" r=".6"/>
    </>
  ),
  papierkorb: <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>,
  parkplatz: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5"/><path d="M6.5 11V5h2.3a1.8 1.8 0 0 1 0 3.6H6.5"/>
    </>
  ),
  person: (
    <>
      <circle cx="8" cy="3.5" r="1.2"/><path d="M3.5 6h9M8 6v3.5l-2 4M8 9.5l2 4"/>
    </>
  ),
  personen: (
    <>
      <circle cx="6" cy="5.5" r="2.2"/><path d="M2 13c.5-2.3 2-3.5 4-3.5s3.5 1.2 4 3.5"/><path d="M10.5 3.5a2 2 0 0 1 0 4M12 9.8c1.1.5 1.8 1.6 2 3.2"/>
    </>
  ),
  pfeil: <path d="M3 8h10M9 4l4 4-4 4"/>,
  pinsel: <path d="M13.5 2.5 7.8 8.2M9.4 9.8 6.2 6.6M6.2 9.2c-1.6-.4-3 .6-3.2 2.2-.1 1-.6 1.6-1.5 2 2.6.6 5.2-.4 5.4-2.6"/>,
  plus: <path d="M8 3v10M3 8h10"/>,
  rahmen: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="1"/><rect x="5" y="5" width="6" height="6"/>
    </>
  ),
  regler: <path d="M2.5 5h5.8M12.2 5h1.3M2.5 11h1.3M7.7 11h5.8M10.25 3.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM5.75 9.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z"/>,
  raster: (
    <>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>
    </>
  ),
  runter: <path d="M4 6l4 4 4-4"/>,
  schild: (
    <>
      <path d="M8 2 3 4v4c0 3 2.2 5.2 5 6 2.8-.8 5-3 5-6V4z"/><path d="M6 8l1.5 1.5L10.5 6.5"/>
    </>
  ),
  schliessen: <path d="M4 4l8 8M12 4l-8 8"/>,
  sonne: (
    <>
      <circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"/>
    </>
  ),
  sonneGross: (
    <>
      <circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/>
    </>
  ),
  sortieren: <path d="M4 3v10M2 11l2 2 2-2M12 13V3M10 5l2-2 2 2"/>,
  stern: <path d="M8 2.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8L8 11.1 4.6 12.9l.7-3.8L2.5 6.5l3.8-.5z"/>,
  stift: <path d="M10.5 3.5l2 2L6 12l-2.6.6L4 10z"/>,
  stuhl: (
    <>
      <rect x="4" y="2.5" width="8" height="9" rx="2"/><path d="M4 7.5h8M5.5 11.5 4.5 14M10.5 11.5l1 2.5"/>
    </>
  ),
  suche: (
    <>
      <circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>
    </>
  ),
  tasse: <path d="M3 5h8v4a4 4 0 0 1-8 0zM11 6h1.5a1.5 1.5 0 0 1 0 3H11"/>,
  tauschen: <path d="M3 6h9l-2-2M13 10H4l2 2"/>,
  telefon: <path d="M5.2 2.5 3.4 3.1c-.6.2-1 .9-.8 1.6.9 4 4 7.1 8 8.1.7.2 1.4-.2 1.6-.8l.6-1.8-2.6-1.3-1.2 1.2c-1.4-.6-2.6-1.8-3.3-3.3l1.2-1.2z"/>,
  text: <path d="M3 4h10M3 7h10M3 10h7M3 13h5"/>,
  tropfen: <path d="M8 2.5S4.5 6.5 4.5 9.2a3.5 3.5 0 0 0 7 0C11.5 6.5 8 2.5 8 2.5z"/>,
  tuer: (
    <>
      <path d="M3.5 14V3.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1V14M2 14h12"/><circle cx="10" cy="8.5" r=".6"/>
    </>
  ),
  uhr: (
    <>
      <circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>
    </>
  ),
  vergroessern: <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9"/>,
  warnung: (
    <>
      <path d="M8 2.5 14 13H2z"/><path d="M8 7v2.5M8 11.2v.1"/>
    </>
  ),
  whatsapp: <path fill="currentColor" stroke="none" transform="translate(.4 .4) scale(.6334)" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>,
  wiederholen: <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3"/>,
} satisfies Record<string, ReactNode>;

export type IcoName = keyof typeof ICONS;

export function Ico({ n, s = 16, className }: { n: IcoName; s?: number; className?: string }) {
  return (
    <svg
      className={className ? `ico ${className}` : "ico"}
      width={s}
      height={s}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[n]}
    </svg>
  );
}
