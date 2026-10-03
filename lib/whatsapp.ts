import { SITE } from "./site";

/** Baut einen wa.me-Deeplink mit vorformuliertem, URL-kodiertem Text. */
export function buildWhatsAppUrl(text: string, phone: string = SITE.whatsapp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Baut einen mailto-Link mit optionalem Betreff. */
export function buildMailtoUrl(subject?: string, email: string = SITE.email) {
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : "";
  return `mailto:${email}${query}`;
}

/**
 * Macht aus einer frei eingetippten Nummer ("079 123 45 67", "+41 79 …", "0041 …")
 * das wa.me-Format (nur Ziffern, mit Ländervorwahl). Schweizer Nummern ohne
 * Vorwahl bekommen 41. Gibt "" zurück, wenn nichts Brauchbares drinsteht.
 */
export function toWaNumber(input: string | null | undefined): string {
  let d = (input ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "41" + d.slice(1);
  return d.length >= 9 ? d : "";
}

/** Eine Person, der man per WhatsApp schreiben kann (aus dem Team im Admin). */
export type WhatsAppContact = {
  name: string;
  role: string;
  phone: string; // wa.me-Format
  color: string;
  image?: string;
};

/** Vollständiger Nachrichtentext: "Hallo Elena, ich möchte …" */
export function greetingText(contact: Pick<WhatsAppContact, "name"> | null, message: string) {
  const first = contact?.name.trim().split(/\s+/)[0];
  return first ? `Hallo ${first}, ${message}` : `Hallo, ${message}`;
}
