"use client";

import { useActionState } from "react";
import { modifierBien, type ActionState } from "@/lib/biens/actions";
import type { BienDetail } from "@/lib/biens/data";
import { TYPES_BIEN } from "@/lib/biens/unit-label";

const ETAT_INITIAL: ActionState = { success: false };

const champClasses =
  "w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800";

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function ModifierBienForm({ bien }: { bien: BienDetail }) {
  const [etat, formAction, enCours] = useActionState(modifierBien, ETAT_INITIAL);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="id" value={bien.id} />

      <fieldset className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <legend className="px-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Informations générales
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Champ label="Nom du bien">
            <input name="nom" defaultValue={bien.nom} required className={champClasses} />
          </Champ>
          <Champ label="Type de bien">
            <select name="typeBien" defaultValue={bien.typeBien} required className={champClasses}>
              {TYPES_BIEN.map((t) => (
                <option key={t.value} value={t.value}>{t.value}</option>
              ))}
              {/* Valeur héritée non standard : on l'ajoute pour ne pas perdre la donnée */}
              {!TYPES_BIEN.some((t) => t.value === bien.typeBien) && (
                <option value={bien.typeBien}>{bien.typeBien}</option>
              )}
            </select>
          </Champ>
          <Champ label="Adresse complète" pleineLargeur>
            <input name="adresseComplete" defaultValue={bien.adresseComplete} required className={champClasses} />
          </Champ>
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <legend className="px-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">Finances</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Champ label="Taxe foncière (€)">
            <input
              name="taxeFonciere"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0"
              defaultValue={bien.taxeFonciere}
              required
              className={champClasses}
            />
          </Champ>
          <Champ label="Assurance (€)">
            <input
              name="assurance"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0"
              defaultValue={bien.assurance}
              required
              className={champClasses}
            />
          </Champ>
          <Champ label="Montant emprunt (€, optionnel)">
            <input
              name="montantEmprunt"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0"
              defaultValue={bien.montantEmprunt ?? ""}
              className={champClasses}
            />
          </Champ>
          <Champ label="Mensualité emprunt (€, optionnel)">
            <input
              name="mensualiteEmprunt"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0"
              defaultValue={bien.mensualiteEmprunt ?? ""}
              className={champClasses}
            />
          </Champ>
          <Champ label="Taux emprunt (%, optionnel)">
            <input
              name="tauxEmprunt"
              type="number"
              step="0.001"
              min="0"
              defaultValue={bien.tauxEmprunt ?? ""}
              className={champClasses}
            />
          </Champ>
          <Champ label="Durée emprunt (optionnel)">
            <div className="flex gap-1">
              <input
                name="dureeEmprunt"
                type="number"
                step="1"
                min="1"
                defaultValue={bien.dureeEmprunt ?? ""}
                className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
              <select name="dureeEmpruntUnite" className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800">
                <option value="mois">mois</option>
                <option value="annees">ans</option>
              </select>
            </div>
          </Champ>
          <Champ label="Date de début d'emprunt (optionnel)">
            <input
              name="dateDebutEmprunt"
              type="date"
              defaultValue={bien.dateDebutEmprunt ? toISODate(bien.dateDebutEmprunt) : ""}
              className={champClasses}
            />
          </Champ>
          <Champ label="Valeur estimée (€, optionnel)">
            <input
              name="valeurEstimee"
              type="number"
              step="0.01"
              inputMode="decimal"
              min="0.01"
              defaultValue={bien.valeurEstimee ?? ""}
              className={champClasses}
            />
          </Champ>
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          La valeur estimée sert uniquement au calcul de rentabilité (onglet Finances) — laissez vide si inconnue.
        </p>
      </fieldset>

      {etat.error && <p className="text-sm text-red-600 dark:text-red-400">{etat.error}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="submit"
          disabled={enCours}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dk disabled:opacity-50"
        >
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}

function Champ({
  label,
  children,
  pleineLargeur,
}: {
  label: string;
  children: React.ReactNode;
  pleineLargeur?: boolean;
}) {
  return (
    <div className={pleineLargeur ? "sm:col-span-2" : undefined}>
      <label className="mb-1 block text-xs font-medium text-neutral-500">{label}</label>
      {children}
    </div>
  );
}
