import { Link } from "@/i18n/navigation";
import { Ico } from "./Ico";

/** Hinweisbox "Kein passender Termin?" mit Aquarelltupfer. */
export function AnfrageHinweis({ titel, text, knopf, href = "/anfrage" }: { titel: string; text: string; knopf: string; href?: string }) {
  return (
    <div className="ask rv">
      <svg className="ask-blob" viewBox="0 0 56 56" aria-hidden="true">
        <path d="M28 5c11 0 22 8 23 20s-7 24-20 26S6 45 5 32 16 5 28 5z" fill="#D3E8E5" />
        <path d="M26 16c6-1 12 3 13 9s-3 12-10 13-12-3-12-9 3-12 9-13z" fill="#2E9EA4" opacity=".6" />
      </svg>
      <div>
        <h3 className="serif">{titel}</h3>
        <p>{text}</p>
      </div>
      <Link className="btn btn-ghost" href={href}>
        <span>{knopf}</span>
        <Ico n="pfeil" s={14} />
      </Link>
    </div>
  );
}
