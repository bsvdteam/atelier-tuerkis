import type { MetadataRoute } from "next";
import { kurse, produkte } from "@/lib/data/repo";
import { hatDetailseite } from "@/lib/kurse";
import { SITE_URL } from "@/lib/site";
import { TECHNIKEN } from "@/lib/techniken";

export const revalidate = 3600;

const SEITEN = ["", "/kurse", "/techniken", "/kreativwerkstatt", "/anfrage", "/shop", "/atelier", "/auszeit", "/raeume", "/firmen", "/gutscheine", "/impressum", "/datenschutz", "/agb"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [k, p] = await Promise.all([kurse(), produkte()]);
  return [
    ...SEITEN,
    ...TECHNIKEN.map((x) => `/techniken/${x.slug}`),
    ...k.filter(hatDetailseite).map((x) => `/kurse/${x.slug}`),
    ...p.map((x) => `/shop/${x.slug}`),
  ].map((pfad) => ({ url: SITE_URL + pfad }));
}
