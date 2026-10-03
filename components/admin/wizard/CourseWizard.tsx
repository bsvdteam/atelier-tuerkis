"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { saveRecord } from "@/app/[locale]/admin/actions";
import { DatePicker } from "@/components/admin/DatePicker";
import { ChipSelect, GalleryField, ImageField, QaField, RowsField } from "@/components/admin/inline/primitives";
import { PreviewFrame } from "@/components/admin/inline/PreviewFrame";
import { CourseDetailView } from "@/components/detail/CourseDetailView";
import type { Lookups } from "@/components/admin/ResourceForm";
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/audiences";
import { stripTitleDate, timeLabel, titleHasDate, todayIso } from "@/lib/course-dates";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import { Check, Field, PriceInput, Quick, Steps, TitleDateHint, type Step } from "./ui";
import {
  categoryOptions, COLORS, draftCourse, draftTeam, initCourse, META_SUGGEST, PRICE_NOTES, SPOTS, toRow, type V,
} from "./course-form";

const STEPS: readonly Step[] = [
  { key: "basics", label: "Kurs", title: "Wie heisst der Kurs, und für wen ist er?" },
  { key: "dates", label: "Termine", title: "Wann findet der Kurs statt?" },
  { key: "text", label: "Beschreibung", title: "Worum geht es?" },
  { key: "images", label: "Bilder", title: "Bilder zum Kurs" },
  { key: "price", label: "Preis & Plätze", title: "Was kostet der Kurs?" },
  { key: "people", label: "Kursleitung", title: "Wer leitet den Kurs?" },
  { key: "extras", label: "Extras", title: "Eckdaten & Fragen", optional: true },
  { key: "publish", label: "Fertig", title: "Alles bereit?" },
];

export function CourseWizard({ record, lookups }: { record: Record<string, unknown> | null; lookups: Lookups }) {
  const router = useRouter();
  const isNew = !record;
  const [v, setV] = useState<V>(() => initCourse(record));
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof V>(k: K, val: V[K]) => setV((s) => ({ ...s, [k]: val }));
  const today = useMemo(() => todayIso(), []);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const missing = [
    !v.title.trim() && "Titel",
    !v.description.trim() && !v.teaser.trim() && "Beschreibung",
    !v.price.trim() && "Preis",
  ].filter(Boolean) as string[];

  const save = () => {
    setError(null);
    if (!v.title.trim()) { setStep(0); setError("Bitte zuerst einen Titel eingeben."); return; }
    start(async () => {
      const res = await saveRecord("courses", (record?.id as string) ?? null, toRow(v));
      if (res?.error) setError(res.error);
      else router.push("/admin/courses");
    });
  };

  const draft = draftCourse(v);
  const team = draftTeam(v, lookups);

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
            <Field label="Titel" hint="So steht der Kurs auf der Website. Das Datum musst du nicht in den Titel schreiben, das zeigt der Kalender.">
              <input className="wz-input wz-input--lg" value={v.title} autoFocus
                onChange={(e) => set("title", e.target.value)} placeholder="z.B. Bauchtasche nähen" />
              <TitleDateHint show={titleHasDate(v.title)} onFix={() => set("title", stripTitleDate(v.title))} />
            </Field>
            <Field label="Für wen ist der Kurs?">
              <div className="wz-choices">
                {AUDIENCE_KEYS.map((a) => (
                  <button type="button" key={a} className={cn("wz-choice", v.audience === a && "is-on")}
                    onClick={() => setV((s) => ({ ...s, audience: a, color: isNew ? AUDIENCES[a].color : s.color }))}>
                    <span className="wz-choice__emoji">{AUDIENCES[a].emoji}</span>
                    <strong>{AUDIENCES[a].label}</strong>
                    <small>{AUDIENCES[a].hint}</small>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Kategorie" optional hint="Hilft beim Filtern, z.B. Nähen oder Buchbinden.">
              <input className="wz-input" value={v.category} onChange={(e) => set("category", e.target.value)} placeholder="Tippen oder unten wählen" />
              <div className="wz-quick">
                {categoryOptions(lookups).map((c) => (
                  <button type="button" key={c} className={cn("wz-pill", v.category === c && "is-on")} onClick={() => set("category", c)}>{c}</button>
                ))}
              </div>
            </Field>
          </div>
        )}

        {cur.key === "dates" && (
          <div className="wz__fields">
            <Field label="Kurstage" hint="Tippe die Tage im Kalender an. Mehrere Tage = mehrteiliger Kurs. Kein Tag gewählt = «nach Absprache» (z.B. Kindergeburtstage).">
              <DatePicker value={v.dates} onChange={(x) => set("dates", x)} />
            </Field>
            <Field label="Uhrzeit" hint="Gilt für alle gewählten Tage.">
              <div className="wz-row">
                <label className="wz-time">von <input type="time" className="wz-input" value={v.time_start} onChange={(e) => set("time_start", e.target.value)} /></label>
                <label className="wz-time">bis <input type="time" className="wz-input" value={v.time_end} onChange={(e) => set("time_end", e.target.value)} /></label>
              </div>
            </Field>
            {v.dates.some((d) => d < today) && (
              <p className="wz-note">Hinweis: Mindestens ein Tag liegt in der Vergangenheit. Vergangene Termine erscheinen nicht mehr auf der Website.</p>
            )}
          </div>
        )}

        {cur.key === "text" && (
          <div className="wz__fields">
            <Field label="Kurzbeschreibung" hint="Ein bis zwei Sätze für die Kurs-Liste und die Karten.">
              <textarea className="wz-input" rows={2} maxLength={180} value={v.teaser} onChange={(e) => set("teaser", e.target.value)}
                placeholder="z.B. Deine eigene Bauchtasche, Schritt für Schritt genäht." />
              <span className="wz-count">{v.teaser.length}/180</span>
            </Field>
            <Field label="Worum es geht" hint="Ausführlich für die Kursseite. Absätze mit Enter trennen.">
              <textarea className="wz-input" rows={7} value={v.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Das nimmst du mit nach Hause" optional>
              <input className="wz-input" value={v.takeaway} onChange={(e) => set("takeaway", e.target.value)} placeholder="z.B. Eine selbst genähte Bauchtasche" />
            </Field>
          </div>
        )}

        {cur.key === "images" && (
          <div className="wz__fields">
            <Field label="Titelbild" hint="Erscheint gross auf der Kursseite und in der Liste.">
              <div className="wz-image"><ImageField value={v.image_url} onChange={(x) => set("image_url", x)} folder="courses" color={v.color} /></div>
            </Field>
            <Field label="Eindrücke" optional hint="Weitere Bilder aus dem Kurs, erscheinen unter der Beschreibung.">
              <GalleryField value={v.images} onChange={(x) => set("images", x)} folder="courses" />
            </Field>
          </div>
        )}

        {cur.key === "price" && (
          <div className="wz__fields">
            <Field label="Preis">
              <PriceInput large value={v.price} onChange={(x) => set("price", x)} />
            </Field>
            <Field label="Zusatz zum Preis" optional>
              <input className="wz-input" value={v.price_note} onChange={(e) => set("price_note", e.target.value)} placeholder="z.B. pro Kind" />
              <Quick options={PRICE_NOTES} value={v.price_note} onPick={(x) => set("price_note", x)} />
            </Field>
            <Field label="Hinweis zu freien Plätzen" optional>
              <input className="wz-input" value={v.availability} onChange={(e) => set("availability", e.target.value)} placeholder="z.B. Noch 3 Plätze" />
              <Quick options={SPOTS} value={v.availability} onPick={(x) => set("availability", x)} />
            </Field>
          </div>
        )}

        {cur.key === "people" && (
          <div className="wz__fields">
            <Field label="Aus dem Team" optional hint="Mehrere möglich.">
              <ChipSelect options={lookups.team} value={v.instructor_slugs} onChange={(x) => set("instructor_slugs", x)}
                empty="Noch keine Team-Mitglieder angelegt." />
            </Field>
            <label className="wz-switch">
              <input type="checkbox" checked={v.external_on} onChange={(e) => set("external_on", e.target.checked)} />
              <span>Externe Kursleitung (Gast, nicht im Team)</span>
            </label>
            {v.external_on && (
              <div className="wz-sub">
                <Field label="Name"><input className="wz-input" value={v.external.name}
                  onChange={(e) => set("external", { ...v.external, name: e.target.value })} placeholder="z.B. Anna Muster" /></Field>
                <Field label="Kurz zur Person" optional><input className="wz-input" value={v.external.role}
                  onChange={(e) => set("external", { ...v.external, role: e.target.value })} placeholder="z.B. Keramikerin aus St. Gallen" /></Field>
                <Field label="Foto" optional>
                  <div className="wz-image wz-image--small"><ImageField value={v.external.image}
                    onChange={(x) => set("external", { ...v.external, image: x })} folder="courses" color="sky" /></div>
                </Field>
              </div>
            )}
          </div>
        )}

        {cur.key === "extras" && (
          <div className="wz__fields">
            <Field label="Eckdaten" optional hint="Kurze Infos in der Box rechts. Termine und Uhrzeit nicht hier eintragen, die kommen automatisch aus Schritt 2.">
              <div className="wz-quick">
                {META_SUGGEST.filter((l) => !v.meta.some((m) => m.label === l)).map((l) => (
                  <button type="button" key={l} className="wz-pill" onClick={() => set("meta", [...v.meta, { label: l, value: "" }])}>＋ {l}</button>
                ))}
              </div>
              <RowsField rows={v.meta} onChange={(x) => set("meta", x)} addLabel="Eigene Zeile" />
            </Field>
            <Field label="Häufige Fragen" optional>
              <QaField items={v.faq} onChange={(x) => set("faq", x)} />
            </Field>
          </div>
        )}

        {cur.key === "publish" && (
          <div className="wz__fields">
            <ul className="wz-summary">
              <Check ok={!!v.title.trim()} label="Titel" value={v.title} go={() => setStep(0)} />
              <Check ok label="Für wen" value={AUDIENCES[v.audience].label} go={() => setStep(0)} />
              <Check ok={v.dates.length > 0} soft label="Termine"
                value={v.dates.length ? `${v.dates.length} Tag(e)${timeLabel({ timeStart: v.time_start, timeEnd: v.time_end }) ? ", " + timeLabel({ timeStart: v.time_start, timeEnd: v.time_end }) : ""}` : "nach Absprache"} go={() => setStep(1)} />
              <Check ok={!!(v.description.trim() || v.teaser.trim())} label="Beschreibung" value={v.teaser || v.description.slice(0, 80)} go={() => setStep(2)} />
              <Check ok={!!v.image_url} soft label="Titelbild" value={v.image_url ? "vorhanden" : "farbiger Platzhalter"} go={() => setStep(3)} />
              <Check ok={!!v.price.trim()} label="Preis" value={[v.price && `CHF ${v.price}`, v.price_note].filter(Boolean).join(" ")} go={() => setStep(4)} />
              <Check ok={v.instructor_slugs.length > 0 || v.external_on} soft label="Kursleitung"
                value={[...lookups.team.filter((t) => v.instructor_slugs.includes(t.value)).map((t) => t.label), v.external_on ? v.external.name : ""].filter(Boolean).join(", ") || "keine angegeben"} go={() => setStep(5)} />
            </ul>

            <label className="wz-switch wz-switch--big">
              <input type="checkbox" checked={v.is_published} onChange={(e) => set("is_published", e.target.checked)} />
              <span><strong>Auf der Website zeigen</strong><small>Aus = gespeichert, aber noch nicht sichtbar (Entwurf).</small></span>
            </label>
            <label className="wz-switch">
              <input type="checkbox" checked={v.is_new} onChange={(e) => set("is_new", e.target.checked)} />
              <span>Als «Neu» markieren</span>
            </label>
            <Field label="Farbe" optional hint="Für Platzhalter und Kalender-Einträge.">
              <div className="wz-colors">
                {COLORS.map((c) => (
                  <button type="button" key={c} aria-label={c} className={cn("wz-color", `ph ph--${c}`, v.color === c && "is-on")} onClick={() => set("color", c)} />
                ))}
              </div>
            </Field>
            <p className="wz-url">Web-Adresse: <code>atelier-tuerkis.ch/angebot/kurse/{v.slug || slugify(v.title) || "…"}</code> (entsteht automatisch)</p>
          </div>
        )}

        {error && <div className="admin-error" style={{ marginTop: 18 }}>{error}</div>}
      </div>

      <div className="wz__bar">
        <button type="button" className="btn btn--ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>← Zurück</button>
        <button type="button" className="btn btn--ghost" onClick={() => setPreview(true)}>👁 Vorschau</button>
        <span className="wz__spacer" />
        {!isNew && !last && (
          <button type="button" className="btn btn--ghost" onClick={save} disabled={pending}>{pending ? "Speichert …" : "Speichern"}</button>
        )}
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
      {last && missing.length > 0 && <p className="wz-missing">Noch leer: {missing.join(", ")}. Speichern geht trotzdem.</p>}

      {preview && (
        <div className="wz-preview" role="dialog" aria-modal="true" aria-label="Vorschau">
          <div className="wz-preview__top">
            <button type="button" className="btn btn--admin btn--sm" onClick={() => setPreview(false)}>← Zurück zum Bearbeiten</button>
          </div>
          <PreviewFrame>
            <CourseDetailView course={draft} locale="de" instructors={team} related={[]} today={today} />
          </PreviewFrame>
        </div>
      )}
    </div>
  );
}

