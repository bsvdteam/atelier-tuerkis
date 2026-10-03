"use client";

import { useState } from "react";
import type { GalleryImage } from "@/types";

const FILTERS = [
  { key: "all", label: "Alle" },
  { key: "kinder", label: "Kinder" },
  { key: "erwachsene", label: "Erwachsene" },
  { key: "ferien", label: "Ferienkurse" },
  { key: "workshop", label: "Workshops" },
  { key: "atelier", label: "Atelier" },
];

/** Galerie aus dem Admin. Filter erscheinen nur für Kategorien, die Bilder haben. */
export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [filter, setFilter] = useState("all");
  const present = new Set(images.map((i) => i.category));
  const filters = FILTERS.filter((f) => f.key === "all" || present.has(f.key));
  const shown = filter === "all" ? images : images.filter((i) => i.category === filter);

  return (
    <>
      {filters.length > 2 && (
        <div className="filters reveal in">
          {filters.map((f) => (
            <button key={f.key} className={filter === f.key ? "active" : ""} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className="masonry">
        {shown.map((img) => (
          <figure key={img.id} className="masonry__item gallery-photo reveal in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt={img.alt} loading="lazy" />
            {img.alt && <figcaption>{img.alt}</figcaption>}
          </figure>
        ))}
      </div>
    </>
  );
}
