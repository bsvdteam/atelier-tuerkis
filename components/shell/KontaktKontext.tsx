"use client";

import { createContext, useContext, type ReactNode } from "react";

const Ctx = createContext("");

/** WhatsApp-Nummer für Client-Teile, die keine Daten laden können (z. B. die Fehlerseite). */
export function KontaktKontext({ wa, children }: { wa: string; children: ReactNode }) {
  return <Ctx value={wa}>{children}</Ctx>;
}

export const useWhatsAppNummer = () => useContext(Ctx);
