"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Bild } from "@/components/ui/Bild";
import type { Bildausschnitt } from "@/lib/bilder";

export function KursGalerie({ bilder, farbe }: { bilder: Bildausschnitt[]; farbe: string }) {
  const t = useTranslations("kurs");
  const [wahl, setWahl] = useState(0);
  const aktiv = Math.min(wahl, Math.max(0, bilder.length - 1));
  return (
    <div className="gal enter">
      <div className="g-main">
        {bilder.map((b, i) => (
          <span className={clsx("g-slide", i === aktiv && "is-on")} key={i}>
            <figure className="crop">
              <Bild bild={b} sofort={i === 0} sizes="(max-width: 1080px) 92vw, 820px" />
            </figure>
          </span>
        ))}
        {!bilder.length && <span className="g-slide is-on g-empty" style={{ "--c": farbe }} />}
      </div>
      {bilder.length > 1 && (
        <div className="g-ths">
          {bilder.map((b, i) => (
            <button type="button" className={clsx("g-th", i === aktiv && "is-on")} onClick={() => setWahl(i)} aria-label={t("bildZeigen", { n: i + 1 })} key={i}>
              <figure className="crop">
                <Bild bild={b} alt="" sizes="110px" />
              </figure>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
