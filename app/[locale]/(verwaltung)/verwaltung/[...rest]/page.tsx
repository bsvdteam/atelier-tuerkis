import { notFound } from "next/navigation";

/** Unbekannte Adressen unter /verwaltung bleiben in der Verwaltung (mit Seitenleiste). */
export default function Unbekannt() {
  notFound();
}
