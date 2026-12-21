import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProduktEditor } from "@/components/verwaltung/ProduktEditor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("produkt.neu") };
}

export default function ProdukteNeuPage() {
  return <ProduktEditor />;
}
