import { notFound, redirect } from "next/navigation";
import { Texte } from "@/components/ui/Texte";
import { Verwaltung } from "@/components/verwaltung/Verwaltung";
import { readStore } from "@/lib/data/store";
import { supabaseDa } from "@/lib/supabase/server";
import { ohneLogin, zugang } from "@/lib/verwaltung/zugang";
import { heute } from "@/lib/zeit";

/** Alles hinter der Anmeldung. Ohne Datenbank gibt es die Verwaltung nur lokal. */
export default async function VerwaltungInnen({ children }: LayoutProps<"/[locale]/verwaltung">) {
  const z = await zugang();
  if (!z) {
    if (!supabaseDa() && !ohneLogin()) notFound();
    redirect("/verwaltung/anmelden");
  }
  return (
    <Texte ns={["verwaltung", "daten", "shop"]}>
      <Verwaltung stand={await readStore()} heute={heute()} email={z.email}>
        {children}
      </Verwaltung>
    </Texte>
  );
}
