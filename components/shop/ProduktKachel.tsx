import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { Link } from "@/i18n/navigation";
import type { WerkKarte } from "@/lib/werke";

/** Produkt im Shop: als Papier, Objekt oder Bild auf der Wand dargestellt. */
export function ProduktKachel({ w, sofort }: { w: WerkKarte; sofort?: boolean }) {
  return (
    <Link className="pc" href={w.href}>
      <ProduktInhalt w={w} sofort={sofort} />
    </Link>
  );
}

/** Nur der Inhalt der Kachel, auch für die Vorschau in der Verwaltung. */
export function ProduktInhalt({ w, sofort }: { w: WerkKarte; sofort?: boolean }) {
  const t = useTranslations("shop");
  return (
    <>
      <span className="pc-media">
        <span className={clsx("pc-art", w.shape)} style={{ width: `${w.bw}%`, aspectRatio: w.ar }}>
          {w.bild ? (
            <span className="crop">
              <Bild bild={w.bild} sofort={sofort} sizes="(max-width: 720px) 60vw, 290px" />
            </span>
          ) : (
            <span className="pc-ph" style={{ "--blob": w.blob }}>
              <span className="pc-ph-t">
                <Ico n="kamera" s={15} />
                <span>{t("fotoFolgt")}</span>
              </span>
            </span>
          )}
        </span>
        <span className="pc-tags">
          {w.unikat && <span className="pc-tag">{t("unikat")}</span>}
          {w.isRes && <span className="pc-tag pc-res">{w.availLabel}</span>}
        </span>
        <span className="pc-q">
          <span>{t("ansehen")}</span>
          <Ico n="pfeil" s={14} />
        </span>
      </span>
      <span className="pc-b">
        <span className="pc-cat">{w.catName}</span>
        <span className="pc-t serif">{w.title}</span>
        <span className="pc-m">{w.meta}</span>
        <span className="pc-f">
          <span>{w.preis}</span>
          <span className="pc-av">
            <i className="dot" style={{ background: w.dotc }} />
            {w.availLabel}
          </span>
        </span>
      </span>
    </>
  );
}
