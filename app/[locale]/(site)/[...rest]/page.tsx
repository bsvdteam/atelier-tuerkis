import { notFound } from "next/navigation";

/** Jede unbekannte Adresse landet auf der gestalteten 404-Seite (mit Kopf- und Fusszeile). */
export default function Unbekannt() {
  notFound();
}
