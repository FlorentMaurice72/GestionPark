"use client";

import { useActionState } from "react";
import { changerStatutBox } from "@/lib/biens/actions";

const STATUTS = [
  { value: "vacant", label: "Vacant" },
  { value: "réservé", label: "Réservé" },
  { value: "indisponible", label: "Indisponible" },
] as const;

export function ChangerStatutBoxButton({
  boxId,
  statutActuel,
}: {
  boxId: number;
  statutActuel: string;
}) {
  const [etat, formAction, enCours] = useActionState(changerStatutBox, { success: false });

  return (
    <form action={formAction} className="inline-flex items-center gap-1.5">
      <input type="hidden" name="boxId" value={boxId} />
      <select
        name="statut"
        defaultValue={statutActuel}
        onChange={(e) => {
          const form = e.target.closest("form") as HTMLFormElement | null;
          form?.requestSubmit();
        }}
        disabled={enCours}
        className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-700 hover:border-neutral-400 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
      >
        {STATUTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {etat.error && (
        <span className="text-xs text-red-500">{etat.error}</span>
      )}
    </form>
  );
}
