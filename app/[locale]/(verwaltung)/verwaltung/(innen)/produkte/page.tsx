import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProduktListe } from "@/components/verwaltung/ProduktListe";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("produkte.titel") };
}

export default function ProduktePage() {
  return <ProduktListe />;
}
