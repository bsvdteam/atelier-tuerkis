import { getCourseBySlug } from "@/lib/db";
import { buildIcs, coursePath } from "@/lib/course-dates";
import { absoluteUrl } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** Kalendereintrag (.ics) mit allen kommenden Terminen eines Kurses. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return new Response("Kurs nicht gefunden", { status: 404 });

  const title = `${course.title.de} · ${SITE.name}`;
  const ics = buildIcs(course, {
    title,
    description: course.teaser.de || course.description.de.slice(0, 300),
    location: `${SITE.name}, ${SITE.address.street}, ${SITE.address.city}`,
    url: absoluteUrl(coursePath(course)),
  });
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
