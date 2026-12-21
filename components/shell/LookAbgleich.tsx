"use client";

import { useLayoutEffect } from "react";
import { lookAbgleichen } from "@/lib/client/look";

/** Siehe lookAbgleichen: nur auf Seiten nötig, die ohne Kopf-Skript aufgebaut werden. */
export function LookAbgleich() {
  useLayoutEffect(lookAbgleichen, []);
  return null;
}
