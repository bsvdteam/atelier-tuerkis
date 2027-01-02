const KANTE = 2400;

type Quelle = { bild: CanvasImageSource; breite: number; hoehe: number; fertig: () => void };

/** Über ein <img> dekodieren: geht in jedem Browser, auch in älteren iPhones. Die Drehung aus dem Foto übernimmt der Browser. */
async function alsImg(datei: Blob): Promise<Quelle> {
  const url = URL.createObjectURL(datei);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
  return { bild: img, breite: img.naturalWidth, hoehe: img.naturalHeight, fertig: () => URL.revokeObjectURL(url) };
}

/**
 * Foto lesen. createImageBitmap mit Drehung aus dem Foto kennt Safari erst ab iOS 16,
 * und manche Fotos kann es nicht lesen. Dann über ein <img>.
 */
async function lesen(datei: Blob): Promise<Quelle> {
  if (typeof createImageBitmap === "function") {
    try {
      const b = await createImageBitmap(datei, { imageOrientation: "from-image" });
      return { bild: b, breite: b.width, hoehe: b.height, fertig: () => b.close() };
    } catch {
      /* weiter mit <img> */
    }
  }
  return alsImg(datei);
}

/** Handyfotos sind oft 10 MB gross. Vor dem Senden auf eine sinnvolle Grösse bringen. */
async function verkleinern(datei: File): Promise<Blob> {
  const q = await lesen(datei);
  try {
    const f = Math.min(1, KANTE / Math.max(q.breite, q.hoehe));
    const leinwand = document.createElement("canvas");
    leinwand.width = Math.max(1, Math.round(q.breite * f));
    leinwand.height = Math.max(1, Math.round(q.hoehe * f));
    const c = leinwand.getContext("2d");
    if (!c) throw new Error("canvas");
    c.fillStyle = "white";
    c.fillRect(0, 0, leinwand.width, leinwand.height);
    c.drawImage(q.bild, 0, 0, leinwand.width, leinwand.height);
    const blob = await new Promise<Blob | null>((ok) => leinwand.toBlob(ok, "image/jpeg", 0.88));
    leinwand.width = leinwand.height = 0;
    if (!blob) throw new Error("toBlob");
    return blob;
  } finally {
    q.fertig();
  }
}

/** Lädt ein Bild hoch und gibt seine Adresse zurück. Wirft, wenn das Format nicht lesbar ist. */
export async function bildHochladen(datei: File): Promise<string> {
  const antwort = await fetch("/medien", { method: "POST", body: await verkleinern(datei) });
  if (!antwort.ok) throw new Error(String(antwort.status));
  return ((await antwort.json()) as { src: string }).src;
}
