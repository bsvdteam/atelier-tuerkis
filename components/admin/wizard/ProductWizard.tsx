"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { saveRecord } from "@/app/[locale]/admin/actions";
import { GalleryField, ImageField, RowsField, SelectField } from "@/components/admin/inline/primitives";
import { PreviewFrame } from "@/components/admin/inline/PreviewFrame";
import { ArtworkDetailView } from "@/components/detail/ArtworkDetailView";
import type { Lookups } from "@/components/admin/ResourceForm";
import {
  AVAILABILITY, draftArtist, draftProduct, GROUPS, initProduct, PRODUCT_COLORS, productRow, SPEC_SUGGEST, type PV,
} from "@/components/admin/inline/product-form";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import { Check, Field, PriceInput, Quick, Steps, type Step } from "./ui";

const STEPS: readonly Step[] = [
  { key: "basics", label: "Werk", title: "Was möchtest du anbieten?" },
  { key: "images", label: "Bilder", title: "Bilder vom Werk" },
  { key: "text", label: "Beschreibung", title: "Erzähl etwas darüber" },
  { key: "price", label: "Preis & Versand", title: "Was kostet es, und kann man es schicken?" },
  { key: "details", label: "Details", title: "Details", optional: true },
  { key: "publish", label: "Fertig", title: "Alles bereit?" },
];

/** Neues Werk/Produkt Schritt für Schritt anlegen – mit Vorschau. */
export function ProductWizard({ lookups }: { lookups: Lookups }) {
  const router = useRouter();
  const [v, setV] = useState<PV>(() => initProduct(null));
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof PV>(k: K, val: PV[K]) => setV((s) => ({ ...s, [k]: val }));
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const save = () => {
    setError(null);
    if (!v.title.trim()) { setStep(0); setError("Bitte zuerst einen Titel eingeben."); return; }
    start(async () => {
      const res = await saveRecord("products", null, productRow(v));
      if (res?.error) setError(res.error);
      else router.push("/admin/products");
    });
  };

  const cur = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="wz">
      <Steps steps={STEPS} step={step} onStep={setStep} />

      <div className="wz__card">
        <p className="wz__kicker">Schritt {step + 1} von {STEPS.length}{cur.optional && " · optional"}</p>
        <h2 className="wz__title">{cur.title}</h2>

        {cur.key === "basics" && (
          <div className="wz__fields">
            <Field label="Titel">
              <input className="wz-input wz-input--lg" value={v.title} autoFocus onChange={(e) => set("title", e.target.value)}
                placeholder="z.B. Schachtel mit Fächli" />
            </Field>
            <Field label="Was ist es?">
              <div className="wz-choices">
                {GROUPS.map((g) => (
                  <button type="button" key={g.value} className={cn("wz-choice", v.group_name === g.value && "is-on")} onClick={() => set("group_name", g.value)}>
                    <span className="wz-choice__emoji">{g.emoji}</span><strong>{g.label}</strong>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Kategorie" optional hint="z.B. Buchbinden, Kartonage, Aquarell.">
              <input className="wz-input" value={v.category} onChange={(e) => set("category", e.target.value)} />
              <Quick options={lookups.productCategories.slice(0, 12)} value={v.category} onPick={(x) => set("category", x)} />
            </Field>
          </div>
        )}

        {cur.key === "images" && (
          <div className="wz__fields">
            <Field label="Hauptbild" hint="Erscheint im Shop und gross auf der Produktseite – genau so, wie du es hier siehst.">
              <div className="wz-image"><ImageField value={v.image_url} onChange={(x) => set("image_url", x)} folder="products" color={v.color} /></div>
            </Field>
            <Field label="Weitere Ansichten" optional hint="Details, Rückseite, Innenleben …">
              <GalleryField value={v.images} onChange={(x) => set("images", x)} folder="products" />
            </Field>
          </div>
        )}

        {cur.key === "text" && (
          <div className="wz__fields">
            <Field label="Kurzbeschreibung" hint="Ein bis zwei Sätze, stehen neben dem Bild.">
              <textarea className="wz-input" rows={2} value={v.teaser} onChange={(e) => set("teaser", e.target.value)} />
            </Field>
            <Field label="Über das Werk" optional>
              <textarea className="wz-input" rows={5} value={v.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Die Geschichte dahinter" optional>
              <textarea className="wz-input" rows={4} value={v.story} onChange={(e) => set("story", e.target.value)} />
            </Field>
          </div>
        )}

        {cur.key === "price" && (
          <div className="wz__fields">
            <Field label="Preis"><PriceInput large value={v.price} onChange={(x) => set("price", x)} placeholder="45" /></Field>
            <label className="wz-switch wz-switch--big">
              <input type="checkbox" checked={v.shipping_on} onChange={(e) => set("shipping_on", e.target.checked)} />
              <span><strong>📦 Versand möglich</strong><small>Aus = nur Abholung im Atelier.</small></span>
            </label>
            {v.shipping_on && (
              <Field label="Portokosten" hint="Wird auf der Produktseite unter dem Preis angezeigt.">
                <PriceInput value={v.shipping} onChange={(x) => set("shipping", x)} placeholder="9" />
              </Field>
            )}
            <Field label="Verfügbarkeit" optional>
              <input className="wz-input" value={v.availability} onChange={(e) => set("availability", e.target.value)} />
              <Quick options={AVAILABILITY} value={v.availability} onPick={(x) => set("availability", x)} />
            </Field>
          </div>
        )}

        {cur.key === "details" && (
          <div className="wz__fields">
            <Field label="Details" optional hint="Kurze Angaben wie Masse oder Material.">
              <div className="wz-quick">
                {SPEC_SUGGEST.filter((l) => !v.specs.some((s) => s.label === l)).map((l) => (
                  <button type="button" key={l} className="wz-pill" onClick={() => set("specs", [...v.specs, { label: l, value: "" }])}>＋ {l}</button>
                ))}
              </div>
              <RowsField rows={v.specs} onChange={(x) => set("specs", x)} addLabel="Eigene Zeile" />
            </Field>
            <Field label="Gemacht von" optional>
              <SelectField options={lookups.team} value={v.instructor_slug} onChange={(x) => set("instructor_slug", x)} />
            </Field>
          </div>
        )}

        {cur.key === "publish" && (
          <div className="wz__fields">
            <ul className="wz-summary">
              <Check ok={!!v.title.trim()} label="Titel" value={v.title} go={() => setStep(0)} />
              <Check ok label="Art" value={GROUPS.find((g) => g.value === v.group_name)?.label ?? ""} go={() => setStep(0)} />
              <Check ok={!!v.image_url} soft label="Hauptbild" value={v.image_url ? "vorhanden" : "farbiger Platzhalter"} go={() => setStep(1)} />
              <Check ok={!!v.teaser.trim()} soft label="Beschreibung" value={v.teaser} go={() => setStep(2)} />
              <Check ok={!!v.price.trim()} label="Preis" value={v.price && `CHF ${v.price}`} go={() => setStep(3)} />
              <Check ok soft={!v.shipping_on} label="Versand" value={v.shipping_on ? `Porto CHF ${v.shipping || "?"}` : "nur Abholung"} go={() => setStep(3)} />
            </ul>
            <label className="wz-switch wz-switch--big">
              <input type="checkbox" checked={v.is_published} onChange={(e) => set("is_published", e.target.checked)} />
              <span><strong>Im Shop zeigen</strong><small>Aus = gespeichert, aber noch nicht sichtbar (Entwurf).</small></span>
            </label>
            <Field label="Farbe" optional hint="Für Platzhalter, solange kein Bild da ist.">
              <div className="wz-colors">
                {PRODUCT_COLORS.map((c) => (
                  <button type="button" key={c} aria-label={c} className={cn("wz-color", `ph ph--${c}`, v.color === c && "is-on")} onClick={() => set("color", c)} />
                ))}
              </div>
            </Field>
            <p className="wz-url">Web-Adresse: <code>atelier-tuerkis.ch/shop/{slugify(v.title) || "…"}</code> (entsteht automatisch)</p>
          </div>
        )}

        {error && <div className="admin-error" style={{ marginTop: 18 }}>{error}</div>}
      </div>

      <div className="wz__bar">
        <button type="button" className="btn btn--ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>← Zurück</button>
        <button type="button" className="btn btn--ghost" onClick={() => setPreview(true)}>👁 Vorschau</button>
        <span className="wz__spacer" />
        {last ? (
          <button type="button" className="btn btn--admin" onClick={save} disabled={pending}>
            {pending ? "Speichert …" : v.is_published ? "Speichern & veröffentlichen" : "Als Entwurf speichern"}
          </button>
        ) : (
          <button type="button" className="btn btn--admin" onClick={() => setStep((s) => s + 1)}>
            {STEPS[step + 1]?.optional ? "Weiter (optional) →" : "Weiter →"}
          </button>
        )}
      </div>

      {preview && (
        <div className="wz-preview" role="dialog" aria-modal="true" aria-label="Vorschau">
          <div className="wz-preview__top">
            <button type="button" className="btn btn--admin btn--sm" onClick={() => setPreview(false)}>← Zurück zum Assistenten</button>
          </div>
          <PreviewFrame>
            <ArtworkDetailView artwork={draftProduct(v)} locale="de" artist={draftArtist(v, lookups)} related={[]} />
          </PreviewFrame>
        </div>
      )}
    </div>
  );
}
