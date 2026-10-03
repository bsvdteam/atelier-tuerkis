"use client";

import { cn } from "@/lib/utils";

export type Step = { key: string; label: string; title: string; optional?: boolean };

/** Schritt-Leiste links (mobil oben), jeder Schritt anklickbar. */
export function Steps({ steps, step, onStep }: { steps: readonly Step[]; step: number; onStep: (i: number) => void }) {
  return (
    <ol className="wz__steps" aria-label="Schritte">
      {steps.map((s, i) => (
        <li key={s.key}>
          <button type="button" className={cn("wz__step", i === step && "is-current", i < step && "is-done")}
            aria-current={i === step ? "step" : undefined} onClick={() => onStep(i)}>
            <span className="wz__num">{i < step ? "✓" : i + 1}</span>
            <span className="wz__steplabel">{s.label}{s.optional && <small> optional</small>}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function Field({ label, hint, optional, children }: { label: string; hint?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="wz-field">
      <span className="wz-field__label">{label}{optional && <em>optional</em>}</span>
      {hint && <span className="wz-field__hint">{hint}</span>}
      {children}
    </div>
  );
}

export function Quick({ options, value, onPick }: { options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div className="wz-quick">
      {options.map((o) => (
        <button type="button" key={o} className={cn("wz-pill", value === o && "is-on")} onClick={() => onPick(value === o ? "" : o)}>{o}</button>
      ))}
    </div>
  );
}

export function Check({ ok, soft, label, value, go }: { ok: boolean; soft?: boolean; label: string; value: string; go: () => void }) {
  return (
    <li className={cn("wz-check", ok ? "is-ok" : soft ? "is-soft" : "is-missing")}>
      <span className="wz-check__icon">{ok ? "✓" : soft ? "–" : "!"}</span>
      <span className="wz-check__label">{label}</span>
      <span className="wz-check__value">{value || "fehlt"}</span>
      <button type="button" className="wz-check__edit" onClick={go}>ändern</button>
    </li>
  );
}

/** Betrag mit fest davorstehendem "CHF". Gespeichert wird "CHF 90". */
export function PriceInput({
  value, onChange, placeholder = "90", large, inline,
}: { value: string; onChange: (v: string) => void; placeholder?: string; large?: boolean; inline?: boolean }) {
  return (
    <span className={cn("price-input", large && "price-input--lg", inline && "price-input--inline")}>
      <span className="price-input__chf">CHF</span>
      <input inputMode="decimal" value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/^\s*chf\s*/i, ""))} />
    </span>
  );
}

/** Warnung + Ein-Klick-Korrektur, wenn im Titel ein Datum steht. */
export function TitleDateHint({ show, onFix }: { show: boolean; onFix: () => void }) {
  if (!show) return null;
  return (
    <p className="wz-note wz-note--warn">
      Das Datum bitte nicht in den Titel schreiben: Die Website zeigt es automatisch bei jedem Kurs an.{" "}
      <button type="button" className="wz-linkbtn" onClick={onFix}>Datum aus dem Titel entfernen</button>
    </p>
  );
}
