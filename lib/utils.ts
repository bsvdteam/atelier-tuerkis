import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind-Klassen konfliktfrei zusammenführen. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
