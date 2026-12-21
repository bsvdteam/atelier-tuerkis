import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KursListe } from "@/components/verwaltung/KursListe";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("kurse.titel") };
}

export default function KursePage() {
  return <KursListe />;
}
