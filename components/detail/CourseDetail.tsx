import { CourseDetailView } from "@/components/detail/CourseDetailView";
import { getCourses, getTeamMembers } from "@/lib/db";
import type { Course, Locale } from "@/types";

/** Lädt Kursleitung + ähnliche Kurse und rendert die Detailseite. */
export async function CourseDetail({
  course,
  locale,
}: {
  course: Course;
  locale: Locale;
}) {
  const [instructors, all] = await Promise.all([
    getTeamMembers(
      course.instructors?.length
        ? course.instructors
        : course.instructor
          ? [course.instructor]
          : [],
    ),
    getCourses(course.audience),
  ]);
  const related = all.filter((c) => c.slug !== course.slug).slice(0, 3);
  return (
    <CourseDetailView
      course={course}
      locale={locale}
      instructors={instructors}
      related={related}
    />
  );
}
