import clsx from "clsx";
import { Ico } from "./Ico";

/** Platzhalter für ein Foto, das noch gemacht wird. */
export function FotoFolgt({ label, idee, className }: { label: string; idee: string; className?: string }) {
  return (
    <figure className={clsx("shot", className)}>
      <span className="cm cm1" />
      <span className="cm cm2" />
      <span className="cm cm3" />
      <span className="cm cm4" />
      <span className="shot-in">
        <Ico n="kamera" s={16} />
        <span className="label">{label}</span>
        <span className="shot-d">{idee}</span>
      </span>
    </figure>
  );
}
