import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KontaktFormular } from "@/components/verwaltung/KontaktFormular";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("kontakt.titel") };
}

export default function KontaktPage() {
  return <KontaktFormular />;
}
