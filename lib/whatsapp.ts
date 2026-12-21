/** Baut einen wa.me-Deeplink mit vorformuliertem, URL-kodiertem Text. */
export const buildWhatsAppUrl = (phone: string, text: string) => `https://wa.me/${toWaNumber(phone)}?text=${encodeURIComponent(text)}`;

/** "+41 79 …", "079 …" oder "0041 …" → wa.me-Format (nur Ziffern, mit Ländervorwahl). */
export function toWaNumber(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "41" + d.slice(1);
  return d;
}

/** Telefonlink aus derselben Nummer. */
export const buildTelUrl = (phone: string) => `tel:+${toWaNumber(phone)}`;
