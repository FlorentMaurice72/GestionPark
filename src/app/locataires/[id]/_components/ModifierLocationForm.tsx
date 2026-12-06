"use client";

import { useActionState, useState, useEffect } from "react";
import { modifierLocation, type ActionState } from "@/lib/locataires/actions";

const ETAT_INITIAL: ActionState = { success: false };

const champClasses =
  "w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-800";

function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

interface Props {
  locationId: number;
  dateEntree: Date;
  loyerActuel: number;
  depotGarantie: number;
  dateRevisionIRL: Date | null;
  indiceRevision: string;
}

export function ModifierLocationForm({
  locationId,
  dateEntree,
  loyerActuel,
  depotGarantie,
  dateRevisionIRL,
  indiceRevision,
}: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, formAction, enCours] = useActionState(modifierLocation, ETAT_INITIAL);
  useEffect(() => { if (etat.success) setOuvert(false); }, [etat.success]);

  if (!ouvert) {
    return (
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="text-xs text-neutral-500 underline hover:text-neutral-700 dark:hover:text-neutral-300"
      >
        Modifier les conditions
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <input type="hidden" name="locationId" value={locationId} />

      <p className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Modifier les conditions de location
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Date d&apos;entrée</label>
          <input name="dateEntree" type="date" defaultValue={toISO(dateEntree)} required className={champClasses} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Loyer mensuel (€)</label>
          <input
            name="loyerActuel"
            type="number"
            step="0.01"
            inputMode="decimal"
            min="0.01"
            defaultValue={loyerActuel}
            required
            className={champClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Dépôt de garantie (€)</label>
          <input
            name="depotGarantie"
            type="number"
            step="0.01"
            inputMode="decimal"
            min="0"
            defaultValue={depotGarantie}
            required
            className={champClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Date de révision (optionnel)</label>
          <input
            name="dateRevisionIRL"
            type="date"
            defaultValue={dateRevisionIRL ? toISO(dateRevisionIRL) : ""}
            className={champClasses}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral-500">Indice de révision</label>
          <select name="indiceRevision" defaultValue={indiceRevision} className={champClasses}>
            <option value="ICC">ICC — Boxs / commercial</option>
            <option value="IRL">IRL — Logement</option>
            <option value="fixe">Fixe — Sans révision</option>
          </select>
        </div>
      </div>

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
          disabled={enCours}
          className="rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dk disabled:opacity-50"
        >
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
