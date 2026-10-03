import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/db";
import { PAGES } from "@/lib/site-content";
import { SlotEditor } from "@/components/admin/pages/SlotEditor";

export default async function PageEditor({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const def = PAGES.find((p) => p.key === page);
  if (!def) notFound();
  const content = await getContent();

  return (
    <>
      <p className="admin-crumbs"><Link href="/admin/seiten">← Alle Seiten</Link></p>
      <div className="admin__head">
        <h1 className="admin__title">{def.emoji} {def.label}</h1>
        <a href={def.path} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">Seite ansehen ↗</a>
      </div>
      <p className="admin-lead">Die Abschnitte stehen in derselben Reihenfolge wie auf der Website. Bilder sind sofort live, Texte nach Klick auf «Speichern».</p>

      <div className="page-sections">
        {def.sections.map((s, i) => (
          <section key={s.label} className="page-section">
            <div className="page-section__head">
              <span className="page-section__num">{i + 1}</span>
              <div>
                <h2>{s.label}</h2>
                {s.description && <p>{s.description}</p>}
              </div>
              {s.manage && <Link href={s.manage.href} className="btn btn--admin btn--sm">{s.manage.label} →</Link>}
            </div>
            {s.slots && (
              <div className="page-section__slots">
                {s.slots.map((slot) => <SlotEditor key={slot.key} slot={slot} initial={content[slot.key] ?? []} />)}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
