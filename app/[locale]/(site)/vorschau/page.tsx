import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Texte } from "@/components/ui/Texte";
import { VorschauFenster } from "@/components/vorschau/VorschauFenster";
import { verwaltungOffen } from "@/lib/verwaltung/zugang";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Nur für die Verwaltung: zeigt ungespeicherte Kurse und Produkte wie auf der Website. */
export default async function VorschauPage() {
  if (!verwaltungOffen()) notFound();
  return (
    <Texte ns={["huelle", "daten", "kurs", "werk", "karte", "shop"]}>
      <VorschauFenster />
    </Texte>
  );
}
