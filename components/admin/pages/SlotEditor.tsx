"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveContent } from "@/app/[locale]/admin/actions";
import { GalleryField, ImageField } from "@/components/admin/inline/primitives";
import type { Slot } from "@/lib/site-content";

/** Ein Bild-Platz: Änderungen werden sofort gespeichert und sind live. */
export function SlotEditor({ slot, initial }: { slot: Slot; initial: string[] }) {
  const [urls, setUrls] = useState(initial);
  const [pending, start] = useTransition();

  const save = (next: string[]) => {
    const prev = urls;
    setUrls(next);
    start(async () => {
      const res = await saveContent(slot.key, next);
      if (res?.error) {
        setUrls(prev);
        toast.error(res.error);
      } else toast.success("Gespeichert, ist jetzt auf der Website.");
    });
  };

  return (
    <div className="slot">
      <div className="slot__head">
        <strong>{slot.label}</strong>
        {slot.max > 1 && <span className="slot__count">{urls.length} / {slot.max}</span>}
        {pending && <span className="slot__saving">speichert …</span>}
      </div>
      {slot.hint && <p className="slot__hint">{slot.hint}</p>}
      {slot.max === 1 ? (
        <div className="slot__single">
          <ImageField value={urls[0] ?? ""} onChange={(u) => save(u ? [u] : [])} folder="pages" color="teal" />
        </div>
      ) : (
        <GalleryField value={urls} onChange={(next) => save(next.slice(0, slot.max))} folder="pages" />
      )}
    </div>
  );
}
