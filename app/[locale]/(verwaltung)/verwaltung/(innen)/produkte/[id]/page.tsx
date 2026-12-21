import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProduktEditor } from "@/components/verwaltung/ProduktEditor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("produkt.bearbeiten") };
}

export default async function ProdukteIdPage({ params }: PageProps<"/[locale]/verwaltung/produkte/[id]">) {
  return <ProduktEditor id={(await params).id} />;
}
