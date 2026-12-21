import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { WerkAnsicht } from "@/components/shop/WerkAnsicht";
import { JsonLd } from "@/components/ui/JsonLd";
import { Texte } from "@/components/ui/Texte";
import { permanentRedirect } from "@/i18n/navigation";
import { kontakt, kursKarten, produkte, produktVonSlug } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { weitereWerke, werkDetail, werkKarte } from "@/lib/werke";

type Props = PageProps<"/[locale]/shop/[slug]">;

export async function generateStaticParams() {
  return (await produkte()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const x = await produktVonSlug(slug);
  if (!x) return {};
  const p = werkDetail(x, await getTranslations("daten"));
  return seo({
    titel: p.title,
    beschreibung: p.akkordeon[0]?.a || `${p.title}. ${p.kurzbeschrieb}`,
    pfad: `/shop/${x.slug}`,
    bild: p.bilder[0]?.src,
  });
}

export default async function WerkPage({ params }: Props) {
  const { locale, slug } = await params;
  const x = await produktVonSlug(slug);
  if (!x) notFound();
  if (x.slug !== slug) permanentRedirect({ href: `/shop/${x.slug}`, locale });
  const [t, alle, karten, { wa }] = await Promise.all([getTranslations("daten"), produkte(), kursKarten(), kontakt()]);
  const p = werkDetail(x, t);
  const preis = parseFloat(x.price);
  return (
    <>
      <JsonLd
        daten={{
          "@type": "Product",
          name: p.title,
          description: p.akkordeon[0]?.a ?? p.kurzbeschrieb,
          category: p.catName,
          image: p.bilder.map((b) => SITE_URL + b.src),
          ...(preis > 0 && {
            offers: {
              "@type": "Offer",
              price: preis,
              priceCurrency: "CHF",
              url: `${SITE_URL}/shop/${x.slug}`,
              availability: p.avail === "frei" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
            },
          }),
        }}
      />
      <Texte ns={["werk"]}>
        <WerkAnsicht p={p} weitere={weitereWerke(x, alle).map((w) => werkKarte(w, t))} kurs={karten.find((c) => c.dated && c.tech === p.technik) ?? null} wa={wa} />
      </Texte>
    </>
  );
}
