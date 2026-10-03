import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/db";
import { PAGES } from "@/lib/site-content";

export default async function PagesOverview() {
  const content = await getContent();
  return (
    <>
      <div className="admin__head">
        <h1 className="admin__title">Seiten &amp; Bilder</h1>
      </div>
      <p className="admin-lead">
        Jede Seite der Website mit ihren Abschnitten. Wähle eine Seite, um Bilder direkt auszutauschen.
        Kurse, Shop, Galerie und Team haben eigene Bereiche, die Seite verlinkt dorthin.
      </p>
      <div className="page-cards">
        {PAGES.map((p) => {
          const slots = p.sections.flatMap((s) => s.slots ?? []);
          const filled = slots.filter((s) => content[s.key]?.length).length;
          const thumb = slots.map((s) => content[s.key]?.[0]).find(Boolean);
          return (
            <Link key={p.key} href={`/admin/seiten/${p.key}`} className="page-card">
              <span className="page-card__thumb">
                {thumb
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={thumb} alt="" />
                  : <span aria-hidden="true">{p.emoji}</span>}
              </span>
              <span className="page-card__body">
                <strong>{p.label}</strong>
                <span className="page-card__path">atelier-tuerkis.ch{p.path === "/" ? "" : p.path}</span>
                <span className="page-card__meta">
                  {p.sections.length} Abschnitte
                  {slots.length > 0 && ` · ${filled}/${slots.length} Bildplätze gefüllt`}
                </span>
              </span>
              <span className="page-card__go" aria-hidden="true">→</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
