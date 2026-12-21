import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Startbild } from "@/components/verwaltung/Startbild";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("verwaltung"))("startbild.titel") };
}

export default function StartbildPage() {
  return <Startbild />;
}
