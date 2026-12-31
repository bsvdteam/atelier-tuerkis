import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Posts } from "@/components/verwaltung/Posts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("posts.titel") };
}

/** ?kurs=<id> beginnt mit Text und Bild eines Kurses, ?werkstatt mit der Kreativwerkstatt. */
export default async function PostsPage({ searchParams }: PageProps<"/[locale]/verwaltung/posts">) {
  const { kurs, werkstatt } = await searchParams;
  const start = werkstatt !== undefined ? "werkstatt" : typeof kurs === "string" ? kurs : undefined;
  return <Posts start={start} key={start ?? "frei"} />;
}
