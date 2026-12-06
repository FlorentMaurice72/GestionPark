"use client";

import { useActionState, useState, useEffect } from "react";
import { changerBoxLocation, type ActionState } from "@/lib/locataires/actions";
import type { BoxVacantOption } from "@/lib/locataires/data";

const ETAT_INITIAL: ActionState = { success: false };

const selectClasses =
  "w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-800";

interface Props {
  locationId: number;
  boxActuel: string;
  boxesVacants: BoxVacantOption[];
}

export function ChangerBoxForm({ locationId, boxActuel, boxesVacants }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, formAction, enCours] = useActionState(changerBoxLocation, ETAT_INITIAL);
  useEffect(() => { if (etat.success) setOuvert(false); }, [etat.success]);

  if (!ouvert) {
    return (
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="text-xs text-neutral-500 underline hover:text-neutral-700 dark:hover:text-neutral-300"
      >
        Changer de box
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <input type="hidden" name="locationId" value={locationId} />

      <p className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">Changer de box</p>
      <p className="mb-3 text-xs text-neutral-500">Box actuel : {boxActuel}</p>

      {boxesVacants.length === 0 ? (
        <p className="text-sm text-amber-600 dark:text-amber-400">Aucun box vacant disponible.</p>
      ) : (
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Nouveau box</label>
          <select name="boxId" required className={selectClasses}>
            <option value="">— Sélectionner un box —</option>
            {boxesVacants.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </div>
      )}

      {etat.error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{etat.error}</p>}

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOuvert(false)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={enCours || boxesVacants.length === 0}
          className="rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dk disabled:opacity-50"
        >
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
