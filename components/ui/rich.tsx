import type { ReactNode } from "react";

/** Standard-Tags für formatierte Texte: t.rich("titel", rich) mit <em>, <b>, <br></br> … */
export const rich = {
  em: (c: ReactNode) => <em>{c}</em>,
  strong: (c: ReactNode) => <strong>{c}</strong>,
  b: (c: ReactNode) => <b>{c}</b>,
  i: (c: ReactNode) => <i>{c}</i>,
  span: (c: ReactNode) => <span>{c}</span>,
  small: (c: ReactNode) => <small>{c}</small>,
  sup: (c: ReactNode) => <sup>{c}</sup>,
  br: () => <br />,
};
