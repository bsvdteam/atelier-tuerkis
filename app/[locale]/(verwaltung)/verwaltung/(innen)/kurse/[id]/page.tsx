import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KursEditor } from "@/components/verwaltung/KursEditor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("kurs.bearbeiten") };
}

export default async function KurseIdPage({ params }: PageProps<"/[locale]/verwaltung/kurse/[id]">) {
  return <KursEditor id={(await params).id} />;
}
