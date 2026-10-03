"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { saveRecord } from "@/app/[locale]/admin/actions";
import { DatePicker } from "@/components/admin/DatePicker";
import { PreviewFrame } from "./PreviewFrame";
import { AreaField, ChipSelect, GalleryField, ImageField, QaField, RowsField, TextField } from "./primitives";
import { CourseDetailView } from "@/components/detail/CourseDetailView";
import { PriceInput, Quick, TitleDateHint } from "@/components/admin/wizard/ui";
import {
  categoryOptions, COLORS, draftCourse, draftTeam, initCourse, META_SUGGEST, PRICE_NOTES, SPOTS, toRow, type V,
} from "@/components/admin/wizard/course-form";
import type { Lookups } from "@/components/admin/ResourceForm";
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/audiences";
import { stripTitleDate, titleHasDate, todayIso } from "@/lib/course-dates";
import { cn } from "@/lib/utils";

/**
 * Bestehenden Kurs bearbeiten: sieht aus wie die echte Kursseite,
 * Texte und Bilder direkt anklicken. Gleiche Felder wie der Kurs-Assistent.
 */
export function CourseEditor({ record, lookups }: { record: Record<string, unknown>; lookups: Lookups }) {
  const router = useRouter();
  const [v, setV] = useState<V>(() => initCourse(record));
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof V>(k: K, val: V[K]) => setV((s) => ({ ...s, [k]: val }));
  const today = useMemo(() => todayIso(), []);
  const isKids = v.audience === "kinder";
  const aud = AUDIENCES[v.audience];

  const save = () => {
    setError(null);
    if (!v.title.trim()) { setError("Bitte einen Titel eingeben."); return; }
    start(async () => {
      const res = await saveRecord("courses", record.id as string, toRow(v));
      if (res?.error) setError(res.error);
      else router.push("/admin/courses");
    });
  };

  const bar = (
    <div className="ie-savebar">
      {preview
        ? <button type="button" className="btn btn--ghost" onClick={() => setPreview(false)}>← Weiter bearbeiten</button>
        : <button type="button" className="btn btn--ghost" onClick={() => setPreview(true)}>👁 Vorschau</button>}
      <span className="ie-savebar__spacer" />
      {!preview && <button type="button" className="btn btn--ghost" onClick={() => router.push("/admin/courses")}>Abbrechen</button>}
      <button type="button" className="btn btn--admin" onClick={save} disabled={pending}>
        {pending ? "Speichert …" : v.is_published ? "Speichern & veröffentlichen" : "Speichern (Entwurf)"}
      </button>
    </div>
  );

  if (preview) {
    return (
      <>
        <PreviewFrame>
          <CourseDetailView course={draftCourse(v)} locale="de" instructors={draftTeam(v, lookups)} related={[]} today={today} />
        </PreviewFrame>
        {error && <div className="admin-error ce-error">{error}</div>}
        {bar}
      </>
    );
  }

  return (
    <div className={cn("ie-page ce", isKids && "theme-kids")}>
      {/* Einstellungen – sichtbar statt versteckt */}
      <div className="ce-settings">
        <div className="ce-settings__group">
          <span className="ce-settings__label">Für wen</span>
          <div className="wz-quick">
            {AUDIENCE_KEYS.map((a) => (
              <button type="button" key={a} className={cn("wz-pill", v.audience === a && "is-on")} onClick={() => set("audience", a)}>
                {AUDIENCES[a].emoji} {AUDIENCES[a].label}
              </button>
            ))}
          </div>
        </div>
        <label className="wz-switch">
          <input type="checkbox" checked={v.is_published} onChange={(e) => set("is_published", e.target.checked)} />
          <span>Auf der Website sichtbar</span>
        </label>
        <label className="wz-switch">
          <input type="checkbox" checked={v.is_new} onChange={(e) => set("is_new", e.target.checked)} />
          <span>«Neu»</span>
        </label>
        <div className="ce-settings__group">
          <span className="ce-settings__label">Farbe</span>
          <div className="wz-colors">
            {COLORS.map((c) => (
              <button type="button" key={c} aria-label={c} className={cn("wz-color wz-color--sm", `ph ph--${c}`, v.color === c && "is-on")} onClick={() => set("color", c)} />
            ))}
          </div>
        </div>
      </div>
      <p className="ie-hint">So sieht die Kursseite aus. Klicke direkt in Texte und Bilder, um sie zu ändern.</p>

      <section className="pagehead" style={{ paddingBottom: 16 }}>
        <div className="container">
          <p className="crumbs">Home · Angebot · {aud.label}</p>
          <div className="ie-tagline">
            <span className={`tag tag--${aud.color}`}>{aud.label} ·</span>
            <input className="ie-input ie-input--tag" list="ce-cats" value={v.category} placeholder="Kategorie"
              onChange={(e) => set("category", e.target.value)} />
            <datalist id="ce-cats">{categoryOptions(lookups).map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <h1 className={`h1 ${isKids ? "kurs-title--kids" : "kurs-title"}`}>
            <TextField value={v.title} onChange={(x) => set("title", x)} className="ie-input--h1 ce-title" placeholder="Kurstitel" ariaLabel="Titel" />
          </h1>
          <TitleDateHint show={titleHasDate(v.title)} onFix={() => set("title", stripTitleDate(v.title))} />
          <div className="ce-teaser">
            <span className="ce-settings__label">Kurzbeschreibung für die Kurs-Liste</span>
            <AreaField value={v.teaser} onChange={(x) => set("teaser", x)} placeholder="Ein bis zwei Sätze …" />
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <div className="container">
          <div className="kurs-layout">
            {/* LINKS */}
            <div>
              <div className="kurs-hero-img">
                <ImageField value={v.image_url} onChange={(x) => set("image_url", x)} folder="courses" color={v.color} />
              </div>

              <div className="kurs-text">
                <h2 className="h3">{isKids ? "Was wir machen 🎨" : "Worum es geht"}</h2>
                <AreaField value={v.description} onChange={(x) => set("description", x)} className="lead" placeholder="Beschreibe den Kurs …" />
              </div>

              <div className="takeaway" style={{ marginTop: 26 }}>
                <span className="takeaway__icon">🎁</span>
                <div style={{ width: "100%" }}>
                  <strong>Das nimmst du mit nach Hause</strong> <em className="ce-opt">optional</em>
                  <AreaField value={v.takeaway} onChange={(x) => set("takeaway", x)} placeholder="Was man mitnimmt …" />
                </div>
              </div>

              <div style={{ marginTop: 34 }}>
                <h2 className="h3 mb-m">Eindrücke aus dem Kurs <em className="ce-opt">optional</em></h2>
                <GalleryField value={v.images} onChange={(x) => set("images", x)} folder="courses" />
              </div>

              <div style={{ marginTop: 34 }}>
                <h2 className="h3 mb-m">Häufige Fragen <em className="ce-opt">optional</em></h2>
                <QaField items={v.faq} onChange={(x) => set("faq", x)} />
              </div>
            </div>

            {/* RECHTS */}
            <aside className="kurs-aside">
              <div className="frost kurs-box">
                <div className="kurs-dates">
                  <span className="kurs-dates__label">Termine – Tage anklicken</span>
                  <DatePicker value={v.dates} onChange={(x) => set("dates", x)} />
                  <div className="wz-row" style={{ marginTop: 12 }}>
                    <label className="wz-time">von <input type="time" className="wz-input" value={v.time_start} onChange={(e) => set("time_start", e.target.value)} /></label>
                    <label className="wz-time">bis <input type="time" className="wz-input" value={v.time_end} onChange={(e) => set("time_end", e.target.value)} /></label>
                  </div>
                </div>

                <span className="kurs-dates__label">Eckdaten <em className="ce-opt">optional</em></span>
                <div className="wz-quick" style={{ marginBottom: 8 }}>
                  {META_SUGGEST.filter((l) => !v.meta.some((m) => m.label === l)).map((l) => (
                    <button type="button" key={l} className="wz-pill" onClick={() => set("meta", [...v.meta, { label: l, value: "" }])}>＋ {l}</button>
                  ))}
                </div>
                <RowsField rows={v.meta} onChange={(x) => set("meta", x)} addLabel="Eigene Zeile" />

                <div className="kurs-price">
                  <input className="ie-input ce-pricenote" value={v.price_note} placeholder="Kurskosten"
                    onChange={(e) => set("price_note", e.target.value)} list="ce-notes" />
                  <datalist id="ce-notes">{PRICE_NOTES.map((n) => <option key={n} value={n} />)}</datalist>
                  <PriceInput inline value={v.price} onChange={(x) => set("price", x)} />
                </div>
                <div className="ce-spots">
                  <TextField value={v.availability} onChange={(x) => set("availability", x)} placeholder="Hinweis zu Plätzen (optional)" />
                  <Quick options={SPOTS} value={v.availability} onPick={(x) => set("availability", x)} />
                </div>
                <div className="btn btn--coral btn--block ie-cta-preview">{isKids ? "Jetzt anmelden 🎉" : "Jetzt per WhatsApp anmelden"}</div>
              </div>

              <div className="frost ce-people">
                <span className="kurs-dates__label">Kursleitung</span>
                <ChipSelect options={lookups.team} value={v.instructor_slugs} onChange={(x) => set("instructor_slugs", x)}
                  empty="Noch keine Team-Mitglieder angelegt." />
                <label className="wz-switch" style={{ marginTop: 12 }}>
                  <input type="checkbox" checked={v.external_on} onChange={(e) => set("external_on", e.target.checked)} />
                  <span>Externe Kursleitung</span>
                </label>
                {v.external_on && (
                  <div className="ce-external">
                    <div className="ce-external__img">
                      <ImageField value={v.external.image} onChange={(x) => set("external", { ...v.external, image: x })} folder="courses" color="sky" />
                    </div>
                    <div>
                      <TextField value={v.external.name} onChange={(x) => set("external", { ...v.external, name: x })} placeholder="Name" className="ce-external__name" />
                      <TextField value={v.external.role} onChange={(x) => set("external", { ...v.external, role: x })} placeholder="Kurz zur Person (optional)" />
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {error && <div className="admin-error ce-error">{error}</div>}
      {bar}
    </div>
  );
}
