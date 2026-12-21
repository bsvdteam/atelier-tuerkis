import type { ReactNode } from "react";
import type { TechId } from "@/lib/data/types";

/** Strichzeichnungen der fünf Techniken (Feld 300 × 300), sie zeichnen sich per CSS selbst. */
export const STRICHE: Record<TechId, ReactNode> = {
  buchbinden: (
    <>
      <path d="M62 96l88 18v134l-88-18z" pathLength="1" />
      <path d="M238 96l-88 18v134l88-18z" pathLength="1" />
      <path d="M150 134v12M150 166v12M150 198v12" pathLength="1" />
      <path d="M150 118c14-30 40-48 70-56" pathLength="1" />
      <path d="M214 58l34-20" pathLength="1" />
    </>
  ),
  papier: (
    <>
      <path d="M74 92h152v112H74z" pathLength="1" />
      <path d="M92 110h116v76H92z" pathLength="1" />
      <path d="M92 136h116M92 160h116" pathLength="1" />
      <path d="M150 214v12M126 220v8M174 220v8" pathLength="1" />
      <path d="M44 252c36-10 70 10 106 0s70-10 106 0" pathLength="1" />
    </>
  ),
  cyanotypie: (
    <>
      <path d="M64 116h172v136H64z" pathLength="1" />
      <path d="M104 234c0-54 44-82 92-92-4 52-38 88-92 92z" pathLength="1" />
      <path d="M104 234l88-88M136 200l-12-26M160 176l-8-24M164 196l26 4" pathLength="1" />
      <path d="M150 42a20 20 0 1 0 .1 0" pathLength="1" />
      <path d="M150 8v10M186 30l-8 6M114 30l8 6" pathLength="1" />
    </>
  ),
  kartonage: (
    <>
      <path d="M76 162h148v84H76z" pathLength="1" />
      <path d="M150 162v84M76 204h74" pathLength="1" />
      <path d="M68 132l156-22 4 26-156 22z" pathLength="1" />
      <path d="M98 134l10-26h90l10 22" pathLength="1" />
    </>
  ),
  stempeln: (
    <>
      <path d="M150 52a24 24 0 1 0 .1 0" pathLength="1" />
      <path d="M138 100h24v32h-24z" pathLength="1" />
      <path d="M98 132h104v42H98z" pathLength="1" />
      <path d="M104 174h92v12h-92z" pathLength="1" />
      <path d="M110 226h80v44h-80z" pathLength="1" />
      <path d="M128 258l22-22 22 22M150 236v-6" pathLength="1" />
    </>
  ),
};

/** Zeichnung auf Aquarellfleck. Die Farbe kommt über --c vom umgebenden Element. */
export function TechnikZeichnung({ id, fleck = "tile-blob" }: { id: TechId; fleck?: string }) {
  return (
    <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g filter="url(#wc)">
        <path className={fleck} d="M300 40c96 2 192 46 216 124 24 80-22 166-104 210-84 44-206 42-282-6C58 322 34 238 60 162 88 84 196 38 300 40z" />
      </g>
      <g className="art" transform="translate(150 60)">
        {STRICHE[id]}
      </g>
    </svg>
  );
}
