"use client";

import { useActionState, useState } from "react";
import { marquerDepotVerse, enregistrerRestitution } from "@/lib/locations/depot-garantie";
import { formaterMontant } from "@/lib/format";

interface Props {
  locationId: number;
  locataireId: number;
  depotGarantie: number;
  statutLocation: string;
  depotGarantieVerse: boolean;
  depotGarantieVerseDate: Date | null;
  depotGarantieRestitue: boolean;
  depotGarantieRestitueDate: Date | null;
  depotGarantieRestitueMontant: number | null;
  depotGarantieRetenuMontant: number | null;
  depotGarantieRetenuMotif: string | null;
}

function formaterDate(date: Date): string {
  return date.toLocaleDateString("fr-FR");
}

export function DepotGarantieSection({
  locationId,
  locataireId,
  depotGarantie,
  statutLocation,
  depotGarantieVerse,
  depotGarantieVerseDate,
  depotGarantieRestitue,
  depotGarantieRestitueDate,
  depotGarantieRestitueMontant,
  depotGarantieRetenuMontant,
  depotGarantieRetenuMotif,
}: Props) {
  const [verseState, verseAction, versePending] = useActionState(marquerDepotVerse, { success: false });
  const [restitutionState, restitutionAction, restitutionPending] = useActionState(enregistrerRestitution, { success: false });
  const [showRestitutionForm, setShowRestitutionForm] = useState(false);
  const [montantRetenu, setMontantRetenu] = useState("0");

  if (depotGarantie === 0) return null;

  const badgeClass = depotGarantieRestitue
    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
    : depotGarantieVerse
    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
    : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";

  const badgeLabel = depotGarantieRestitue
    ? "Restitué"
    : depotGarantieVerse
    ? "Versé"
    : "Non versé";

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-neutral-500">Dépôt de garantie</p>
          <p className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
            {formaterMontant(depotGarantie)}
          </p>
        </div>
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}>
          {badgeLabel}
        </span>
      </div>

      {/* Détails versement */}
      {depotGarantieVerse && depotGarantieVerseDate && (
        <p className="mt-2 text-xs text-neutral-500">
          Reçu le {formaterDate(depotGarantieVerseDate)}
        </p>
      )}

      {/* Détails restitution */}
      {depotGarantieRestitue && (
        <div className="mt-2 space-y-0.5 text-xs text-neutral-500">
          {depotGarantieRestitueDate && <p>Restitué le {formaterDate(depotGarantieRestitueDate)}</p>}
          {depotGarantieRestitueMontant !== null && (
            <p>Montant restitué : <span className="font-medium text-neutral-700 dark:text-neutral-300">{formaterMontant(depotGarantieRestitueMontant)}</span></p>
          )}
          {depotGarantieRetenuMontant !== null && depotGarantieRetenuMontant > 0 && (
            <p>
              Retenu : <span className="font-medium text-amber-700 dark:text-amber-400">{formaterMontant(depotGarantieRetenuMontant)}</span>
              {depotGarantieRetenuMotif && <> — {depotGarantieRetenuMotif}</>}
            </p>
          )}
        </div>
      )}

      {/* Action : marquer comme versé */}
      {!depotGarantieVerse && !depotGarantieRestitue && statutLocation === "actif" && (
        <form action={verseAction} className="mt-3">
          <input type="hidden" name="locationId" value={locationId} />
          <input type="hidden" name="locataireId" value={locataireId} />
          <button
            type="submit"
            disabled={versePending}
            className="w-full rounded-lg border border-blue-200 bg-blue-50 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100 disabled:opacity-50 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/40"
          >
            {versePending ? "Enregistrement…" : "Marquer comme versé"}
          </button>
          {verseState.error && (
            <p className="mt-1 text-xs text-red-600">{verseState.error}</p>
          )}
        </form>
      )}

      {/* Action : enregistrer la restitution */}
      {depotGarantieVerse && !depotGarantieRestitue && statutLocation === "terminé" && (
        <div className="mt-3">
          {!showRestitutionForm ? (
            <button
              onClick={() => setShowRestitutionForm(true)}
              className="w-full rounded-lg border border-green-200 bg-green-50 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100 dark:border-green-800 dark:bg-green-950/40 dark:text-green-300 dark:hover:bg-green-900/40"
            >
              Enregistrer la restitution
            </button>
          ) : (
            <form action={restitutionAction} className="space-y-2">
              <input type="hidden" name="locationId" value={locationId} />
              <input type="hidden" name="locataireId" value={locataireId} />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-neutral-500">Retenu (€)</label>
                  <input
                    type="number"
                    name="montantRetenu"
                    min="0"
                    max={depotGarantie}
                    step="0.01"
                    inputMode="decimal"
                    value={montantRetenu}
                    onChange={(e) => setMontantRetenu(e.target.value)}
                    className="mt-0.5 w-full rounded-md border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500">Restitué (€)</label>
                  <input
                    type="number"
                    name="montantRestitue"
                    min="0"
                    max={depotGarantie}
                    step="0.01"
                    inputMode="decimal"
                    defaultValue={depotGarantie - parseFloat(montantRetenu || "0")}
                    className="mt-0.5 w-full rounded-md border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                  />
                </div>
              </div>
              {parseFloat(montantRetenu) > 0 && (
                <div>
                  <label className="text-xs text-neutral-500">Motif de la retenue *</label>
                  <input
                    type="text"
                    name="motifRetenu"
                    required
                    placeholder="Ex : dégradations, impayés…"
                    className="mt-0.5 w-full rounded-md border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                  />
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={restitutionPending}
                  className="flex-1 rounded-md bg-neutral-900 py-1.5 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
                >
                  {restitutionPending ? "Enregistrement…" : "Confirmer"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRestitutionForm(false)}
                  className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-400"
                >
                  Annuler
                </button>
              </div>
              {restitutionState.error && (
                <p className="text-xs text-red-600">{restitutionState.error}</p>
              )}
            </form>
          )}
        </div>
      )}

      {/* Rappel : versement non reçu à l'entrée */}
      {!depotGarantieVerse && !depotGarantieRestitue && statutLocation === "actif" && (
        <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
          Dépôt non encore reçu — pensez à l'encaisser à la remise des clés.
        </p>
      )}

      {/* Alerte : bail terminé, dépôt versé mais non restitué */}
      {depotGarantieVerse && !depotGarantieRestitue && statutLocation === "terminé" && (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">
          Bail terminé — restituez le dépôt dans les meilleurs délais.
        </p>
      )}
    </div>
  );
}
