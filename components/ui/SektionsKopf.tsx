import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Ico } from "./Ico";
import { Scrib } from "./Scrib";

/** Kopf eines Abschnitts: Nummer/Label, grosser Titel, optionaler Link. */
export function SektionsKopf({ nr, label, titel, link }: { nr: string; label: string; titel: ReactNode; link?: { href: string; text: string } }) {
  return (
    <div className="sec-top">
      <span className="label sec-label">
        <b>{nr}</b>
        <i />
        {label}
      </span>
      <h2 className="serif h2 rv">{titel}</h2>
      {link && (
        <div className="rv">
          <Link className="tl" href={link.href}>
            <span>{link.text}</span>
            <Ico n="pfeil" s={14} />
            <Scrib />
          </Link>
        </div>
      )}
    </div>
  );
}
