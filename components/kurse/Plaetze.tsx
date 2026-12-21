import clsx from "clsx";
import type { KursKarte } from "@/lib/kurse";

/** Plätze als Punkte (belegt/frei) mit Text. */
export function Punkte({ seats }: { seats: boolean[] }) {
  return (
    <span className="seats" aria-hidden="true">
      {seats.map((belegt, i) => (
        <i className={belegt ? "b" : undefined} key={i} />
      ))}
    </span>
  );
}

export function Plaetze({ c, immerPunkte }: { c: KursKarte; immerPunkte?: boolean }) {
  return (
    <span className="c-seat">
      {(c.hasSeats || immerPunkte) && <Punkte seats={c.seats} />}
      <span className={clsx("seat-txt", c.seatCls)}>{c.free}</span>
    </span>
  );
}
