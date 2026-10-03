import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getContent } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Rich } from "@/components/ui/Rich";
import { txt } from "@/lib/site-content";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { getGalleryImages } from "@/lib/db";

export const metadata: Metadata = { title: "Galerie" };

export default async function GaleriePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const content = await getContent();
  const images = await getGalleryImages();

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Atelier", href: "/atelier" }, { label: "Galerie" }]}
        eyebrow="Galerie · Impressionen"
        title={<Rich text={txt(content, "galerie.titel")} />}
        lead={txt(content, "galerie.einleitung")}
      />

      <section className="section section--tight">
        <div className="container">
          {images.length > 0 ? (
            <GalleryGrid images={images} />
          ) : (
            <p className="lead center maxw muted">Bald findest du hier Eindrücke aus dem Atelier.</p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner reveal">
            <h2 className="h2">Lust bekommen?</h2>
            <p className="lead mt-s center maxw">Genau diese Atmosphäre erlebst du in unseren Kursen. Komm vorbei und gestalte mit.</p>
            <div className="btn-row"><Link href="/angebot" className="btn btn--coral btn--lg">Kurse entdecken <span className="arr">→</span></Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
