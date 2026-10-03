"use client";

import { useEffect } from "react";

/**
 * Rahmen um die echte Seitenansicht mit ungespeicherten Daten.
 * Links sind gesperrt, damit man die Bearbeitung nicht versehentlich verlässt.
 */
export function PreviewFrame({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="admin-preview">
      <div className="admin-preview__bar" role="status">
        <strong>Vorschau</strong>
        <span>So sieht die Seite für Besucher:innen aus. Noch nicht gespeichert, noch nicht live.</span>
      </div>
      <div
        className="admin-preview__page"
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) e.preventDefault();
        }}
      >
        {children}
      </div>
    </div>
  );
}
