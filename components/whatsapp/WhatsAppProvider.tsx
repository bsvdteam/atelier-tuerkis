"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { buildWhatsAppUrl, greetingText, type WhatsAppContact } from "@/lib/whatsapp";

type Ctx = { open: (message: string) => void; contacts: WhatsAppContact[] };
const WhatsAppContext = createContext<Ctx | null>(null);

export function useWhatsApp() {
  const ctx = useContext(WhatsAppContext);
  if (!ctx) throw new Error("useWhatsApp ausserhalb von <WhatsAppProvider>");
  return ctx;
}

/**
 * Hält die WhatsApp-Kontakte (Team mit Nummer) und zeigt das Personen-Modal.
 * Ohne hinterlegte Nummern fällt es auf die Atelier-Nummer zurück.
 */
export function WhatsAppProvider({
  contacts,
  children,
}: {
  contacts: WhatsAppContact[];
  children: React.ReactNode;
}) {
  const t = useTranslations("whatsapp");
  const [message, setMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback(
    (msg: string) => {
      if (contacts.length === 0) {
        window.open(buildWhatsAppUrl(greetingText(null, msg)), "_blank", "noopener,noreferrer");
        return;
      }
      lastFocus.current = document.activeElement as HTMLElement | null;
      setMessage(msg);
    },
    [contacts.length],
  );

  const close = useCallback(() => {
    setMessage(null);
    lastFocus.current?.focus();
  }, []);

  // Escape schliesst, Scroll sperren, Fokus ins Modal
  useEffect(() => {
    if (message === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new Event("lenis-stop"));
    dialogRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("lenis-start"));
    };
  }, [message, close]);

  return (
    <WhatsAppContext.Provider value={{ open, contacts }}>
      {children}
      {message !== null && (
        <div className="wa-modal" onClick={close}>
          <div
            ref={dialogRef}
            className="wa-modal__card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wa-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="wa-modal__close" aria-label={t("close")} onClick={close}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <span className="wa-modal__icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 11.5a8.4 8.4 0 01-12 7.6L3 21l1.9-6a8.5 8.5 0 1116.1-3.5z" />
              </svg>
            </span>
            <h2 id="wa-modal-title" className="wa-modal__title">{t("title")}</h2>
            <p className="wa-modal__lead">{t("lead")}</p>
            <ul className="wa-modal__list">
              {contacts.map((c) => (
                <li key={c.phone + c.name}>
                  <a
                    className="wa-person"
                    href={buildWhatsAppUrl(greetingText(c, message), c.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={close}
                  >
                    <span className={`wa-person__avatar ph ph--${c.color}`}>
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image} alt="" />
                      ) : (
                        c.name.trim().charAt(0)
                      )}
                    </span>
                    <span className="wa-person__text">
                      <strong>{c.name}</strong>
                      {c.role && <span>{c.role}</span>}
                    </span>
                    <span className="wa-person__go" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </WhatsAppContext.Provider>
  );
}
