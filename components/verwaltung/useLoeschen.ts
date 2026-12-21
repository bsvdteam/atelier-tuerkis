"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Course, Product, Workshop } from "@/lib/data/types";
import type { Befehl } from "@/lib/verwaltung/befehle";
import { useVerwaltung } from "./Verwaltung";

type Was = { typ: "kurs"; kurs: Course } | { typ: "produkt"; produkt: Product } | { typ: "mittwoch"; termin: Workshop; name: string };

/** Löschen mit Rückfrage und "Rückgängig". zurueck = Seite, auf die es danach geht. */
export function useLoeschen() {
  const t = useTranslations("verwaltung.loeschen");
  const { store, tun, melden, fragen, setUngespeichert } = useVerwaltung();
  const router = useRouter();
  return (w: Was, zurueck?: string) => {
    const titel = w.typ === "kurs" ? w.kurs.title : w.typ === "produkt" ? w.produkt.title : w.name;
    const [weg, wieder]: [Befehl, Befehl] =
      w.typ === "kurs"
        ? [
            { art: "kurs.loeschen", id: w.kurs.id },
            { art: "kurs.speichern", kurs: w.kurs },
          ]
        : w.typ === "produkt"
          ? [
              { art: "produkt.loeschen", id: w.produkt.id },
              { art: "produkt.speichern", produkt: w.produkt, stelle: Math.max(0, store.products.findIndex((p) => p.id === w.produkt.id)) },
            ]
          : [
              { art: "mittwoch.loeschen", id: w.termin.id },
              { art: "mittwoch.speichern", termin: w.termin },
            ];
    fragen({
      titel: t("titel", { titel }),
      text: t(w.typ),
      nein: t("abbrechen"),
      ja: t("loeschen"),
      ico: "papierkorb",
      ok: async () => {
        setUngespeichert(false);
        if (zurueck) router.push(zurueck);
        if (await tun(weg)) melden(t("geloescht", { titel }), async () => (await tun(wieder)) && melden(t("wieder")));
      },
    });
  };
}
