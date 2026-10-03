import { MessageCircle, Mail } from "lucide-react";
import { buildMailtoUrl } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/whatsapp/WhatsAppButton";

export function ContactCta({
  whatsappText,
  emailSubject,
  whatsappLabel = "Per WhatsApp schreiben",
  emailLabel = "Per E-Mail schreiben",
}: {
  /** Text nach der Begrüssung ("Hallo Elena, …" wird automatisch ergänzt). */
  whatsappText: string;
  emailSubject?: string;
  whatsappLabel?: string;
  emailLabel?: string;
}) {
  return (
    <div className="btn-row" style={{ justifyContent: "center", flexWrap: "wrap" }}>
      <WhatsAppButton message={whatsappText} className="btn btn--primary">
        <MessageCircle size={18} /> {whatsappLabel}
      </WhatsAppButton>
      <a href={buildMailtoUrl(emailSubject)} className="btn btn--ghost">
        <Mail size={18} /> {emailLabel}
      </a>
    </div>
  );
}
