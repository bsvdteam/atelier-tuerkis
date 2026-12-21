import { useTranslations } from "next-intl";
import { Ico } from "@/components/ui/Ico";

/** Ein Tropfen fällt, das Aquarell breitet sich aus und gibt die Seite frei. Reine CSS-Animation. */
export function Intro({ onWeiter }: { onWeiter: () => void }) {
  const t = useTranslations("start");
  return (
    <div className="intro" aria-hidden="true">
      <svg className="intro-svg" width="100%" height="100%">
        <defs>
          <filter id="bleed" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="4" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <filter id="bloomf" x="-60%" y="-60%" width="220%" height="220%">
            <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="3" seed="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation=".7" />
          </filter>
          <pattern id="iaq" patternUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="#C4EEE6" />
            <image href="/bilder/tuerkis-klein.webp" x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMin slice" />
          </pattern>
          <mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="#fff" />
            <g filter="url(#bleed)">
              <circle className="i-hole" cx="50%" cy="42%" r="100" fill="#000" />
            </g>
          </mask>
        </defs>
        <g mask="url(#hole)">
          <rect className="i-paper" width="100%" height="100%" fill="#F6F4EF" />
          <g filter="url(#bloomf)">
            <circle className="i-b i-b1" cx="51%" cy="42.8%" r="156" fill="#A6D6D1" opacity=".55" />
            <circle className="i-b i-b2" cx="50%" cy="42%" r="112" fill="#2E9EA4" opacity=".5" />
            <circle className="i-b i-b3" cx="49.3%" cy="41.5%" r="66" fill="#1A6B6F" opacity=".42" />
            <circle className="i-b i-b4" cx="52.2%" cy="40.6%" r="38" fill="#C9878F" opacity=".3" />
          </g>
          <circle className="i-ring i-r1" cx="50%" cy="42%" r="96" fill="none" stroke="#1A6B6F" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <circle className="i-ring i-r2" cx="50%" cy="42%" r="170" fill="none" stroke="#1A6B6F" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
          <circle className="i-drop" cx="50%" cy="42%" r="4.5" fill="#1A6B6F" />
        </g>
        <g filter="url(#bleed)">
          <circle className="i-rim" cx="50%" cy="42%" r="100" fill="none" stroke="#2E9EA4" strokeWidth="16" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <div className="intro-word">
        <span className="iw-a">{t("atelier")}</span>
        <span className="iw-b serif">
          {[..."Türkis"].map((b, i) => (
            <span style={{ "--i": i }} key={b}>
              {b}
            </span>
          ))}
        </span>
        <span className="iw-c">{t("kunstUndKreativAtelier")}</span>
        <svg className="iw-line" viewBox="0 0 220 14" aria-hidden="true">
          <path d="M4 9C40 3 80 12 116 7S190 3 216 8" pathLength="1" />
        </svg>
      </div>
      <button className="intro-skip" type="button" tabIndex={-1} onClick={onWeiter}>
        {t("ueberspringen")}{" "}
        <Ico n="pfeil" s={12} />
      </button>
    </div>
  );
}
