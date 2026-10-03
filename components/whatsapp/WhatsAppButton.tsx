"use client";

import { useWhatsApp } from "./WhatsAppProvider";

/**
 * Öffnet das Personen-Modal. `message` ist der Text nach der Begrüssung,
 * z.B. "ich möchte mich gern für den Kurs «Aquarell» anmelden."
 */
export function WhatsAppButton({
  message,
  className,
  children,
}: {
  message: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = useWhatsApp();
  return (
    <button type="button" className={className} onClick={() => open(message)}>
      {children}
    </button>
  );
}
