import { Ico } from "@/components/ui/Ico";
import type { KontaktPerson } from "@/lib/kontakt";
import { buildTelUrl } from "@/lib/whatsapp";

/** Elena und Marianne mit Nummer und E-Mail. Leere Angaben fallen weg. */
export function KontaktLeute({ personen, nameKlasse = "kp-n" }: { personen: KontaktPerson[]; nameKlasse?: string }) {
  return personen.map((p) => (
    <div className="kp" key={p.key}>
      <span className={nameKlasse}>{p.name}</span>
      {p.tel && (
        <a href={buildTelUrl(p.tel)}>
          <Ico n="telefon" s={14} />
          <span>{p.tel}</span>
        </a>
      )}
      {p.mail && (
        <a href={`mailto:${p.mail}`}>
          <Ico n="mail" s={14} />
          <span>{p.mail}</span>
        </a>
      )}
    </div>
  ));
}

/** Kontakt einer einzelnen Person (Porträt, Kursleitung). */
export function PersonKontaktLinks({ tel, mail, klasse }: { tel: string; mail: string; klasse: string }) {
  if (!tel && !mail) return null;
  return (
    <div className={klasse}>
      {tel && (
        <a href={buildTelUrl(tel)}>
          <Ico n="telefon" s={14} />
          <span>{tel}</span>
        </a>
      )}
      {mail && (
        <a href={`mailto:${mail}`}>
          <Ico n="mail" s={14} />
          <span>{mail}</span>
        </a>
      )}
    </div>
  );
}
