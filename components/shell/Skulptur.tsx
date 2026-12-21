"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";

const FORMEN = ["pinsel", "palette", "herz"] as const;

export function Skulptur() {
  const t = useTranslations("huelle.skulptur");
  const [form, setForm] = useState(0);
  const index = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const waehlen = (i: number) => {
    index.current = i;
    setForm(i);
  };

  // Der Code wird erst geladen, wenn man sich der Fusszeile nähert.
  useEffect(() => {
    const b = box.current;
    const c = canvas.current;
    if (!b || !c) return;
    let stop: (() => void) | undefined;
    let weg = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const { starteSkulptur } = await import("@/lib/client/skulptur");
        if (weg) return;
        stop = starteSkulptur(
          b,
          c,
          () => index.current,
          () => waehlen((index.current + 1) % FORMEN.length),
        );
      },
      { rootMargin: "900px" },
    );
    io.observe(b);
    return () => {
      weg = true;
      io.disconnect();
      stop?.();
    };
  }, []);

  return (
    <div className="sculpt" data-cursor="1" ref={box}>
      <canvas aria-hidden="true" ref={canvas} />
      <div className="sc-ui">
        <div className="sc-cap">
          <span className="label">{t("label")}</span>
          <span className="serif sc-n">{t.rich("titel", rich)}</span>
          <span className="sc-hint">
            <Ico n="funkeln" s={14} />
            <span className="pointer-coarse:hidden">{t("hinweis")}</span>
            <span className="hidden pointer-coarse:inline">{t("hinweisTouch")}</span>
          </span>
        </div>
        <div className="sc-shapes" role="group" aria-label={t("waehlen")}>
          <span className="sc-pill" style={{ "--i": form }} />
          {FORMEN.map((f, i) => (
            <button type="button" className={form === i ? "is-on" : undefined} onClick={() => waehlen(i)} aria-pressed={form === i} data-snd="pop" key={f}>
              {t(f)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
