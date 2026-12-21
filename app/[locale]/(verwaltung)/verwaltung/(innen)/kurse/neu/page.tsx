import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KursEditor } from "@/components/verwaltung/KursEditor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("kurs.neu") };
}

export default async function KurseNeuPage({ searchParams }: PageProps<"/[locale]/verwaltung/kurse/neu">) {
  const { kopie } = await searchParams;
  return <KursEditor kopie={typeof kopie === "string" ? kopie : undefined} />;
}
