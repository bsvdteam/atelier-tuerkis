import type { ReactNode } from "react";
import { Ico } from "./Ico";

/** Zahl mit Minus und Plus. */
export function Stepper({ wert, min, max, weniger, mehr, onWert, children }: { wert: number; min: number; max: number; weniger: string; mehr: string; onWert: (n: number) => void; children?: ReactNode }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={weniger} onClick={() => onWert(Math.max(min, wert - 1))} disabled={wert <= min}>
        <Ico n="minus" s={14} />
      </button>
      <output className="serif">{children ?? wert}</output>
      <button type="button" aria-label={mehr} onClick={() => onWert(Math.min(max, wert + 1))} disabled={wert >= max}>
        <Ico n="plus" s={14} />
      </button>
    </div>
  );
}
