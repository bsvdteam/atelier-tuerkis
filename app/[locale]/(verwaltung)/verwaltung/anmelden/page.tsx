import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Texte } from "@/components/ui/Texte";
import { Anmeldung } from "@/components/verwaltung/Anmeldung";
import { supabaseDa } from "@/lib/supabase/server";
import { angemeldetOhneRecht, zugang } from "@/lib/verwaltung/zugang";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("verwaltung.anmeldung");
  return { title: t("seitentitel") };
}

export default async function AnmeldenSeite() {
  if (await zugang()) redirect("/verwaltung");
  if (!supabaseDa()) notFound();
  return (
    <Texte ns={["verwaltung"]}>
      <Anmeldung keinRecht={await angemeldetOhneRecht()} />
    </Texte>
  );
}
