import clsx from "clsx";
import type { ReactNode } from "react";

/** Leerer Zustand auf der Website (Gestaltung .emp aus dem Design). Ohne Hooks: in Server- und Client-Teilen nutzbar. */
export function Leer({ bild, titel, text, klein, children }: { bild: keyof typeof BILDER; titel: string; text: string; klein?: boolean; children?: ReactNode }) {
  return (
    <div className={clsx("emp", klein && "emp-sm")}>
      <span className="emp-art" aria-hidden="true">
        <span className="emp-halo" />
        <svg viewBox="0 0 160 120">{BILDER[bild]}</svg>
      </span>
      <p className="serif emp-title">{titel}</p>
      <p className="emp-text">{text}</p>
      {children && <div className="emp-act">{children}</div>}
    </div>
  );
}

const BILDER = {
  kalender: (
    <>
      <g className="emp-d">
        <path pathLength="1" d="M34 30h92v74H34z" />
        <path pathLength="1" d="M34 46h92" />
        <path pathLength="1" d="M58 22v14M102 22v14" />
        <path className="emp-dot" pathLength="1" d="M50 62h8M76 62h8M102 62h8M50 78h8M76 78h8M102 78h8M50 94h8M76 94h8" />
      </g>
      <rect className="emp-scan emp-ac2" pathLength="1" x="44" y="56" width="20" height="14" rx="4" />
    </>
  ),
  etikett: (
    <>
      <g className="emp-sway [transform-origin:80px_14px]">
        <g className="emp-d">
          <path pathLength="1" d="M80 16L50 46M80 16l30 30" />
          <path pathLength="1" d="M44 46h72v56H44z" />
          <path className="emp-dot" pathLength="1" d="M54 56h52v36H54z" />
        </g>
      </g>
      <circle className="emp-pin" pathLength="1" cx="80" cy="14" r="2.6" />
    </>
  ),
};
