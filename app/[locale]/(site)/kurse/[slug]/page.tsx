import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { KursAnsicht } from "@/components/kurse/KursAnsicht";
import { JsonLd } from "@/components/ui/JsonLd";
import { Texte } from "@/components/ui/Texte";
import { permanentRedirect } from "@/i18n/navigation";
import { kontakt, kurse, kursVonSlug } from "@/lib/data/repo";
import { aehnlicheKurse, hatDetailseite, kursDetail, kursKarte } from "@/lib/kurse";
import { seo } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { zurichNachUtc } from "@/lib/zeit";

type Props = PageProps<"/[locale]/kurse/[slug]">;

export async function generateStaticParams() {
  return (await kurse()).filter(hatDetailseite).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await kursVonSlug(slug);
  if (!c) return {};
  const k = kursDetail(c, await getTranslations("daten"));
  return seo({
    titel: k.dated ? `${k.title}, ${k.datumLang}` : k.title,
    beschreibung: k.desc,
    pfad: `/kurse/${c.slug}`,
    bild: k.bilder[0]?.src,
  });
}

export default async function KursPage({ params }: Props) {
  const { locale, slug } = await params;
  const c = await kursVonSlug(slug);
  if (!c) notFound();
  if (c.slug !== slug) permanentRedirect({ href: `/kurse/${c.slug}`, locale });
  const [t, alle, { wa, addr, personen }] = await Promise.all([getTranslations("daten"), kurse(), kontakt()]);
  const k = kursDetail(c, t);
  const preis = (parseFloat(c.pK) || 0) + (parseFloat(c.pM) || 0);
  return (
    <>
      {k.dated && k.t0 && k.t1 && !k.vorbei && (
        <JsonLd
          daten={{
            "@type": "Event",
            name: k.title,
            description: k.desc,
            startDate: zurichNachUtc(k.date, k.t0).toISOString(),
            endDate: zurichNachUtc(k.date, k.t1).toISOString(),
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            image: k.bilder.map((b) => SITE_URL + b.src),
            location: { "@type": "Place", name: "Atelier Türkis", address: addr },
            organizer: { "@type": "Organization", name: "Atelier Türkis", url: SITE_URL },
            ...((preis > 0 || c.kind === "event") && {
              offers: {
                "@type": "Offer",
                price: preis,
                priceCurrency: "CHF",
                url: `${SITE_URL}/kurse/${c.slug}`,
                availability: k.total > 0 && k.frei === 0 ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
              },
            }),
          }}
        />
      )}
      <Texte ns={["kurs"]}>
        <KursAnsicht k={k} aehnliche={c.similar ? aehnlicheKurse(c, alle).map((x) => kursKarte(x, t)) : []} wa={wa} leitung={personen.find((p) => p.key === k.person.key)} />
      </Texte>
    </>
  );
}
