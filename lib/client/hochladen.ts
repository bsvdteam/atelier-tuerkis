const KANTE = 2400;

/** Handyfotos sind oft 10 MB gross. Vor dem Senden auf eine sinnvolle Grösse bringen. */
async function verkleinern(datei: File): Promise<Blob> {
  const bild = await createImageBitmap(datei, { imageOrientation: "from-image" });
  const f = Math.min(1, KANTE / Math.max(bild.width, bild.height));
  const leinwand = document.createElement("canvas");
  leinwand.width = Math.round(bild.width * f);
  leinwand.height = Math.round(bild.height * f);
  const c = leinwand.getContext("2d")!;
  c.fillStyle = "white";
  c.fillRect(0, 0, leinwand.width, leinwand.height);
  c.drawImage(bild, 0, 0, leinwand.width, leinwand.height);
  bild.close();
  return new Promise((ok, fehler) => leinwand.toBlob((b) => (b ? ok(b) : fehler(new Error("toBlob"))), "image/jpeg", 0.88));
}

/** Lädt ein Bild hoch und gibt seine Adresse zurück. Wirft, wenn das Format nicht lesbar ist. */
export async function bildHochladen(datei: File): Promise<string> {
  const antwort = await fetch("/medien", { method: "POST", body: await verkleinern(datei) });
  if (!antwort.ok) throw new Error(String(antwort.status));
  return ((await antwort.json()) as { src: string }).src;
}
