import type { Course, Product } from "@/lib/data/types";

/** Was der Editor an das Vorschaufenster schickt. Die Vorschau zeigt damit die echte Seite. */
export type Entwurf =
  | { typ: "kurs"; kurs: Course; aehnliche: Course[]; wa: string }
  | { typ: "werk"; produkt: Product; weitere: Product[]; kurs: Course | null; wa: string };

export const VORSCHAU_PFAD = "/vorschau";
