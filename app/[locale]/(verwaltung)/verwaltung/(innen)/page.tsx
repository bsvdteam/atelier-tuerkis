import { Uebersicht } from "@/components/verwaltung/Uebersicht";
import { stundeJetzt } from "@/lib/zeit";

export default function UebersichtPage() {
  return <Uebersicht stunde={stundeJetzt()} />;
}
