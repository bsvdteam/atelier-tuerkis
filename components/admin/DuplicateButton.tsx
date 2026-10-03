"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { duplicateCourse } from "@/app/[locale]/admin/actions";

/** Kurs kopieren und direkt die Kopie öffnen (nur Termine neu wählen). */
export function DuplicateButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn--ghost btn--sm"
      disabled={pending}
      title="Kopie anlegen, z.B. für einen neuen Termin"
      onClick={() =>
        start(async () => {
          const res = await duplicateCourse(id);
          if (res.error || !res.id) toast.error(res.error ?? "Kopieren fehlgeschlagen.");
          else router.push(`/admin/courses/${res.id}`);
        })
      }
    >
      {pending ? "…" : "Kopieren"}
    </button>
  );
}
