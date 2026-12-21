import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Texte } from "@/components/ui/Texte";
import { Verwaltung } from "@/components/verwaltung/Verwaltung";
import { readStore } from "@/lib/data/store";
import { verwaltungOffen } from "@/lib/verwaltung/zugang";
import { heute } from "@/lib/zeit";
import "./verwaltung.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("verwaltung.seo");
  return { title: { absolute: t("titel"), template: t("vorlage") }, robots: { index: false, follow: false } };
}

export default async function VerwaltungLayout({ children }: LayoutProps<"/[locale]/verwaltung">) {
  if (!verwaltungOffen()) notFound();
  return (
    <Texte ns={["verwaltung", "daten", "shop"]}>
      <Verwaltung stand={await readStore()} heute={heute()}>
        {children}
      </Verwaltung>
    </Texte>
  );
}
