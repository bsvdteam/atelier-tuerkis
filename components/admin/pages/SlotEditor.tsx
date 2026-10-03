"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { resetContent, saveContent } from "@/app/[locale]/admin/actions";
import { GalleryField, ImageField } from "@/components/admin/inline/primitives";
import { isTextSlot, type Slot } from "@/lib/site-content";

/** Ein Bild- oder Text-Platz. Bilder werden sofort gespeichert, Texte per Knopf. */
export function SlotEditor({ slot, initial }: { slot: Slot; initial: string[] }) {
  return isTextSlot(slot) ? <TextSlot slot={slot} initial={initial} /> : <ImageSlot slot={slot} initial={initial} />;
}

function ImageSlot({ slot, initial }: { slot: Slot; initial: string[] }) {
  const [urls, setUrls] = useState(initial);
  const [pending, start] = useTransition();
  const max = slot.max ?? 1;

  const save = (next: string[]) => {
    const prev = urls;
    setUrls(next);
    start(async () => {
      const res = await saveContent(slot.key, next);
      if (res?.error) { setUrls(prev); toast.error(res.error); }
      else toast.success("Gespeichert, ist jetzt auf der Website.");
    });
  };

  return (
    <div className="slot">
      <div className="slot__head">
        <strong>{slot.label}</strong>
        {max > 1 && <span className="slot__count">{urls.length} / {max}</span>}
        {pending && <span className="slot__saving">speichert …</span>}
      </div>
      {slot.hint && <p className="slot__hint">{slot.hint}</p>}
      {max === 1 ? (
        <div className="slot__single">
          <ImageField value={urls[0] ?? ""} onChange={(u) => save(u ? [u] : [])} folder="pages" color="teal" />
        </div>
      ) : (
        <GalleryField value={urls} onChange={(next) => save(next.slice(0, max))} folder="pages" />
      )}
    </div>
  );
}

function TextSlot({ slot, initial }: { slot: Slot; initial: string[] }) {
  const def = slot.default ?? "";
  const [saved, setSaved] = useState<string | null>(initial.length ? initial[0] : null);
  const current = saved ?? def;
  const [value, setValue] = useState(current);
  const [pending, start] = useTransition();
  const dirty = value !== current;
  const custom = saved !== null && saved !== def;

  const save = () =>
    start(async () => {
      const res = await saveContent(slot.key, [value]);
      if (res?.error) toast.error(res.error);
      else { setSaved(value); toast.success("Gespeichert, ist jetzt auf der Website."); }
    });
  const reset = () =>
    start(async () => {
      const res = await resetContent(slot.key);
      if (res?.error) toast.error(res.error);
      else { setSaved(null); setValue(def); toast.success("Standardtext wiederhergestellt."); }
    });

  const rows = slot.kind === "longtext" ? Math.min(8, Math.max(3, Math.ceil(value.length / 70))) : Math.max(1, value.split("\n").length);

  return (
    <div className="slot slot--text">
      <div className="slot__head">
        <strong>{slot.label}</strong>
        {custom && <span className="slot__badge">angepasst</span>}
        {value === "" && <span className="slot__badge slot__badge--off">ausgeblendet</span>}
        {pending && <span className="slot__saving">speichert …</span>}
      </div>
      {slot.hint && <p className="slot__hint">{slot.hint}</p>}
      <textarea className="wz-input" rows={rows} value={value} onChange={(e) => setValue(e.target.value)} />
      <div className="slot__actions">
        <button type="button" className="btn btn--admin btn--sm" disabled={!dirty || pending} onClick={save}>Speichern</button>
        {dirty && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setValue(current)}>Verwerfen</button>}
        {custom && !dirty && <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={pending}>Ursprünglichen Text wiederherstellen</button>}
      </div>
    </div>
  );
}
