"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { saveRecord } from "@/app/[locale]/admin/actions";
import type { Lookups } from "@/components/admin/ResourceForm";
import { PreviewFrame } from "./PreviewFrame";
import { ArtworkDetailView } from "@/components/detail/ArtworkDetailView";
import { PriceInput, Quick } from "@/components/admin/wizard/ui";
import { AreaField, GalleryField, ImageField, RowsField, SelectField, TextField } from "./primitives";
import {
  AVAILABILITY, draftArtist, draftProduct, GROUPS, initProduct, PRODUCT_COLORS, productRow, SPEC_SUGGEST, type PV,
} from "./product-form";
import { cn } from "@/lib/utils";

/** Bestehendes Werk bearbeiten: sieht aus wie die echte Produktseite, alles direkt anklickbar. */
export function InlineProductEditor({ record, lookups }: { record: Record<string, unknown>; lookups: Lookups }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [v, setV] = useState<PV>(() => initProduct(record));
  const [preview, setPreview] = useState(false);
  const set = <K extends keyof PV>(k: K, val: PV[K]) => setV((s) => ({ ...s, [k]: val }));

  const save = () => {
    setError(null);
    if (!v.title.trim()) { setError("Bitte einen Titel eingeben."); return; }
    start(async () => {
      const res = await saveRecord("products", record.id as string, productRow(v));
      if (res?.error) setError(res.error);
      else router.push("/admin/products");
    });
  };

  const bar = (
    <div className="ie-savebar">
      {preview
        ? <button type="button" className="btn btn--ghost" onClick={() => setPreview(false)}>← Weiter bearbeiten</button>
        : <button type="button" className="btn btn--ghost" onClick={() => setPreview(true)}>👁 Vorschau</button>}
      <span className="ie-savebar__spacer" />
      {!preview && <button type="button" className="btn btn--ghost" onClick={() => router.push("/admin/products")}>Abbrechen</button>}
      <button type="button" className="btn btn--admin" onClick={save} disabled={pending}>
        {pending ? "Speichert …" : v.is_published ? "Speichern & veröffentlichen" : "Speichern (Entwurf)"}
      </button>
    </div>
  );

  if (preview) {
    return (
      <>
        <PreviewFrame>
          <ArtworkDetailView artwork={draftProduct(v)} locale="de" artist={draftArtist(v, lookups)} related={[]} />
        </PreviewFrame>
        {error && <div className="admin-error ce-error">{error}</div>}
        {bar}
      </>
    );
  }

  return (
    <div className="ie-page ce">
      <div className="ce-settings">
        <div className="ce-settings__group">
          <span className="ce-settings__label">Art</span>
          <div className="wz-quick">
            {GROUPS.map((g) => (
              <button type="button" key={g.value} className={cn("wz-pill", v.group_name === g.value && "is-on")} onClick={() => set("group_name", g.value)}>
                {g.emoji} {g.label}
              </button>
            ))}
          </div>
        </div>
        <label className="wz-switch">
          <input type="checkbox" checked={v.is_published} onChange={(e) => set("is_published", e.target.checked)} />
          <span>Im Shop sichtbar</span>
        </label>
        <div className="ce-settings__group">
          <span className="ce-settings__label">Farbe</span>
          <div className="wz-colors">
            {PRODUCT_COLORS.map((c) => (
              <button type="button" key={c} aria-label={c} className={cn("wz-color wz-color--sm", `ph ph--${c}`, v.color === c && "is-on")} onClick={() => set("color", c)} />
            ))}
          </div>
        </div>
      </div>
      <p className="ie-hint">So sieht die Produktseite aus. Klicke direkt in Texte und Bilder, um sie zu ändern.</p>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <p className="crumbs" style={{ marginBottom: 26 }}>Home · Shop · {v.title || "Neues Werk"}</p>
          <div className="kunst-layout">
            <div>
              <div className="ie-artmain">
                <ImageField value={v.image_url} onChange={(x) => set("image_url", x)} folder="products" color={v.color} />
              </div>
              <div style={{ marginTop: 12 }}>
                <div className="ie-block-label">Weitere Ansichten <em className="ce-opt">optional</em></div>
                <GalleryField value={v.images} onChange={(x) => set("images", x)} folder="products" />
              </div>
            </div>

            <aside className="artinfo">
              <div className="ie-tagline">
                <input className="ie-input ie-input--tag" list="pe-cats" value={v.category} placeholder="Kategorie, z.B. Buchbinden"
                  onChange={(e) => set("category", e.target.value)} />
                <datalist id="pe-cats">{lookups.productCategories.map((c) => <option key={c} value={c} />)}</datalist>
              </div>
              <h1 className="artinfo__title">
                <AreaField value={v.title} onChange={(x) => set("title", x.replace(/\n/g, " "))} className="ie-input--h1" placeholder="Titel" />
              </h1>
              <div className="ie-badge-edit">
                <span className="spots"><span className="spots__dot" /></span>
                <TextField value={v.availability} onChange={(x) => set("availability", x)} placeholder="Verfügbarkeit (z.B. Unikat)" />
              </div>
              <Quick options={AVAILABILITY} value={v.availability} onPick={(x) => set("availability", x)} />
              <AreaField value={v.teaser} onChange={(x) => set("teaser", x)} className="lead" placeholder="Kurzbeschreibung …" />

              <div className="artinfo__buy">
                <div className="ie-price-row">
                  <span className="muted" style={{ fontWeight: 700 }}>Preis</span>
                  <PriceInput inline value={v.price} onChange={(x) => set("price", x)} />
                </div>
                <div className="pe-ship">
                  <label className="wz-switch">
                    <input type="checkbox" checked={v.shipping_on} onChange={(e) => set("shipping_on", e.target.checked)} />
                    <span>📦 Versand möglich</span>
                  </label>
                  {v.shipping_on && (
                    <span className="pe-ship__price">Porto <PriceInput value={v.shipping} onChange={(x) => set("shipping", x)} placeholder="9" /></span>
                  )}
                </div>
                <div className="btn btn--coral btn--block ie-cta-preview">Interesse? Auf WhatsApp schreiben</div>
              </div>

              <div className="ie-block-label" style={{ marginTop: 20 }}>Details <em className="ce-opt">optional</em></div>
              <div className="wz-quick" style={{ marginBottom: 8 }}>
                {SPEC_SUGGEST.filter((l) => !v.specs.some((s) => s.label === l)).map((l) => (
                  <button type="button" key={l} className="wz-pill" onClick={() => set("specs", [...v.specs, { label: l, value: "" }])}>＋ {l}</button>
                ))}
              </div>
              <RowsField rows={v.specs} onChange={(x) => set("specs", x)} addLabel="Eigene Zeile" />

              <div className="ie-block-label" style={{ marginTop: 16 }}>Gemacht von <em className="ce-opt">optional</em></div>
              <SelectField options={lookups.team} value={v.instructor_slug} onChange={(x) => set("instructor_slug", x)} />
            </aside>
          </div>

          <div className="frost pe-story">
            <div>
              <span className="eyebrow">Über das Werk <em className="ce-opt">optional</em></span>
              <AreaField value={v.description} onChange={(x) => set("description", x)} placeholder="Material, Technik, Grösse …" />
            </div>
            <div>
              <span className="eyebrow">Die Geschichte dahinter <em className="ce-opt">optional</em></span>
              <AreaField value={v.story} onChange={(x) => set("story", x)} placeholder="Wie ist es entstanden?" />
            </div>
          </div>
        </div>
      </section>

      {error && <div className="admin-error ce-error">{error}</div>}
      {bar}
    </div>
  );
}
