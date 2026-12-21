import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Werkstatt } from "@/components/verwaltung/Werkstatt";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("werkstatt.titel") };
}

export default function KreativwerkstattPage() {
  return <Werkstatt />;
}
