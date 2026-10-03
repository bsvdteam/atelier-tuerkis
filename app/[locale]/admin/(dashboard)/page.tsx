import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { RESOURCES, RESOURCE_KEYS } from "@/lib/admin/resources";
import { toCourse } from "@/lib/mappers";
import { fmtShort, nextDate, sortByDate, timeLabel, todayIso } from "@/lib/course-dates";

export default async function AdminHome() {
  const supabase = await createClient();
  const [counts, { data: courseRows }] = await Promise.all([
    Promise.all(RESOURCE_KEYS.map(async (key) => {
      const { count } = await supabase.from(RESOURCES[key].table).select("*", { count: "exact", head: true });
      return [key, count ?? 0] as const;
    })),
    supabase.from("courses").select("*"),
  ]);
  const today = todayIso();
  const upcoming = sortByDate((courseRows ?? []).map((r) => ({ ...toCourse(r), id: r.id as string, published: r.is_published as boolean })), today)
    .filter((c) => nextDate(c, today))
    .slice(0, 4);

  return (
    <>
      <div className="admin__head">
        <h1 className="admin__title">Willkommen im Atelier-Admin 🎨</h1>
      </div>

      <div className="admin-actions">
        <Link href="/admin/courses/new" className="admin-action admin-action--main">
          <span>＋</span><strong>Neuen Kurs anlegen</strong><small>Schritt für Schritt, mit Vorschau</small>
        </Link>
        <Link href="/admin/seiten" className="admin-action">
          <span>🖼️</span><strong>Texte &amp; Bilder der Seiten</strong><small>Startseite, Über uns, Kontakt …</small>
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="admin-action">
          <span>↗</span><strong>Website ansehen</strong><small>in neuem Tab</small>
        </a>
      </div>

      <h2 className="acourses__h" style={{ marginTop: 30 }}>Die nächsten Kurse</h2>
      {upcoming.length ? (
        <ul className="admin-next">
          {upcoming.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/courses/${c.id}`}>
                <strong>{fmtShort(nextDate(c, today)!)}</strong>
                <span>{c.title.de}</span>
                <small>{timeLabel(c)}{!c.published && " · versteckt"}</small>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="admin-card">Keine kommenden Termine.</p>
      )}

      <h2 className="acourses__h" style={{ marginTop: 30 }}>Bereiche</h2>
      <div className="admin-stats">
        {counts.map(([key, n]) => (
          <Link key={key} href={`/admin/${key}`} className="admin-stat">
            <div className="admin-stat__num">{n}</div>
            <div className="admin-stat__label">{RESOURCES[key].plural}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
