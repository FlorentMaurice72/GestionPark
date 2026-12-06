"use client";

import { useActionState, useState, useEffect } from "react";
import { ajouterBoxAuLocataire, type ActionState } from "@/lib/locataires/actions";
import type { BoxVacantOption } from "@/lib/locataires/data";

const ETAT_INITIAL: ActionState = { success: false };

const champClasses =
  "w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-800";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

interface Props {
  locataireId: number;
  boxesVacants: BoxVacantOption[];
  loyerDefaut?: number;
}

export function AjouterBoxForm({ locataireId, boxesVacants, loyerDefaut }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, formAction, enCours] = useActionState(ajouterBoxAuLocataire, ETAT_INITIAL);
  useEffect(() => { if (etat.success) setOuvert(false); }, [etat.success]);

  if (!ouvert) {
    return (
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
      >
        + Ajouter un box
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <input type="hidden" name="locataireId" value={locataireId} />

      <p className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Ajouter un box à ce locataire
      </p>

      {boxesVacants.length === 0 ? (
        <p className="text-sm text-amber-600 dark:text-amber-400">Aucun box vacant disponible.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-neutral-500">Box</label>
            <select name="boxId" required className={champClasses}>
              <option value="">— Sélectionner un box —</option>
              {boxesVacants.map((b) => (
                <option key={b.id} value={b.id}>{b.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">Date d&apos;entrée</label>
            <input name="dateEntree" type="date" defaultValue={todayISO()} required className={champClasses} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">Loyer mensuel (€)</label>
            <input
              name="loyerActuel"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0.01"
              defaultValue={loyerDefaut}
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
              defaultValue={0}
              required
              className={champClasses}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-500">Indice de révision</label>
            <select name="indiceRevision" defaultValue="ICC" className={champClasses}>
              <option value="ICC">ICC — Boxs / commercial</option>
              <option value="IRL">IRL — Logement</option>
              <option value="fixe">Fixe — Sans révision</option>
            </select>
          </div>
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
