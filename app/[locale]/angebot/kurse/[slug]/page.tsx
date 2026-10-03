import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CourseDetail } from "@/components/detail/CourseDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCourseBySlug } from "@/lib/db";
import { getLocalised } from "@/lib/localise";
import { AUDIENCES } from "@/lib/audiences";
import { coursePath } from "@/lib/course-dates";
import { alternatesFor, absoluteUrl, ogImageUrl, courseLd, breadcrumbLd } from "@/lib/seo";
import type { Locale } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Kurs" };
  const title = getLocalised(course.title, locale as Locale);
  const description = getLocalised(course.teaser, locale as Locale);
  const path = coursePath(course);
  return {
    title,
    description,
    alternates: alternatesFor(path),
    openGraph: {
      title, description, url: absoluteUrl(path, locale), type: "website",
      images: [course.image ?? ogImageUrl(locale)],
    },
  };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const loc = locale as Locale;
  const path = coursePath(course);
  const aud = AUDIENCES[course.audience];
  return (
    <>
      <JsonLd data={[
        courseLd(course, loc, path),
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Angebot", path: "/angebot" },
          ...(course.audience !== "alle" ? [{ name: aud.label, path: aud.path }] : []),
          { name: getLocalised(course.title, loc), path },
        ], loc),
      ]} />
      <CourseDetail course={course} locale={loc} />
    </>
  );
}
