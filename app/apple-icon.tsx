import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Symbol für den iPhone-Homescreen: die Bildmarke auf Papier. Farben wie in components/shell/Marke.tsx. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#F6F4EF" }}>
        <svg width="118" height="118" viewBox="0 0 24 24">
          <path d="M12 2.6c4.9-.3 9.1 3.3 9.3 8.2.3 5-3.5 9.5-8.7 9.8-5 .3-9.4-3.2-9.7-8.2C2.6 7.4 6.9 2.9 12 2.6z" fill="#1A6B6F" />
          <path d="M10.4 6.2c2.6-.4 5 1.2 5.4 3.6.3 2-1 3.4-3 3.6-2.5.3-4.6-1.1-4.9-3.3-.2-1.9.7-3.6 2.5-3.9z" fill="#2E9EA4" opacity=".75" />
          <circle cx="15.6" cy="15.4" r="1.4" fill="#F6F4EF" opacity=".55" />
        </svg>
      </div>
    ),
    size,
  );
}
