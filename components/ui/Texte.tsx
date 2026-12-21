import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";

/** Gibt Client-Komponenten nur die Texte mit, die sie brauchen (hält die Seiten klein). */
export async function Texte({ ns, children }: { ns: string[]; children: ReactNode }) {
  const alle = (await getMessages()) as Record<string, unknown>;
  const teil = Object.fromEntries(ns.map((n) => [n, alle[n]]));
  return <NextIntlClientProvider messages={teil}>{children}</NextIntlClientProvider>;
}
