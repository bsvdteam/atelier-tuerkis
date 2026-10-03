import { ArtworkDetailView } from "@/components/detail/ArtworkDetailView";
import { getProducts, getTeamMember } from "@/lib/db";
import type { Artwork, Locale } from "@/types";

/** Lädt Urheber:in + weitere Werke und rendert die Detailseite. */
export async function ArtworkDetail({
  artwork,
  locale,
}: {
  artwork: Artwork;
  locale: Locale;
}) {
  const [artist, all] = await Promise.all([
    getTeamMember(artwork.instructor),
    getProducts(),
  ]);
  const related = all.filter((a) => a.slug !== artwork.slug).slice(0, 3);
  return (
    <ArtworkDetailView
      artwork={artwork}
      locale={locale}
      artist={artist}
      related={related}
    />
  );
}
