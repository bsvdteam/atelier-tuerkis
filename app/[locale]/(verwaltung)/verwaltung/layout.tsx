import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import "./verwaltung.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("verwaltung.seo");
  return { title: { absolute: t("titel"), template: t("vorlage") }, robots: { index: false, follow: false } };
}

export default function VerwaltungLayout({ children }: LayoutProps<"/[locale]/verwaltung">) {
  return children;
}
