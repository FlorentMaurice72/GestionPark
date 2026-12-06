"use client";

import { useMemo, useState } from "react";
import type { LocationOption } from "@/lib/import/data";
import { suggererLocations, extraireMotCleLibelle } from "@/lib/import/matching";
import { formaterMontant } from "@/lib/format";
import type { ErreurFormatLigne, LigneImport } from "./types";

interface Props {
  lignes: LigneImport[];
  erreursFormat: ErreurFormatLigne[];
  locations: LocationOption[];
  erreurImport: string | null;
  enCours: boolean;
  onChangeAffectation: (ligneIndex: number, locationId: number | null) => void;
  onAccepterSuggestion: (ligneIndex: number, locationId: number, motCle: string) => void;
  onRetour: () => void;
  onConfirmer: () => void;
}

function labelLocation(location: LocationOption): string {
  return `${location.bienNom} · Box ${location.boxNumero} · ${location.locataireNom} ${location.locatairePrenom}`;
}

function labelLocationCourt(location: LocationOption): string {
  return `${location.locataireNom} ${location.locatairePrenom} · Box ${location.boxNumero}`;
}

function formaterDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(date);
}

export function EtapeVerification({
  lignes,
  erreursFormat,
  locations,
  erreurImport,
  enCours,
  onChangeAffectation,
  onAccepterSuggestion,
  onRetour,
  onConfirmer,
}: Props) {
  const [lignesAvecMemo, setLignesAvecMemo] = useState<Set<number>>(new Set());

  const locationsParId = new Map(locations.map((l) => [l.id, l]));

  const groupesAffectes = new Map<number, number[]>();
  const indicesNonAffectes: number[] = [];

  lignes.forEach((ligne, index) => {
    if (ligne.locationId !== null) {
      const liste = groupesAffectes.get(ligne.locationId) ?? [];
      liste.push(index);
      groupesAffectes.set(ligne.locationId, liste);
    } else {
      indicesNonAffectes.push(index);
    }
  });

  const nombreAffectes = lignes.filter((l) => l.locationId !== null).length;

  // Calcul des suggestions fuzzy pour chaque transaction non identifiée
  const suggestionsParIndex = useMemo(() => {
    const map = new Map<number, { locationId: number; motCle: string; label: string } | null>();
    for (const i of indicesNonAffectes) {
      const suggestions = suggererLocations(lignes[i].libelle, locations);
      if (suggestions.length > 0) {
        const loc = locationsParId.get(suggestions[0].locationId);
        map.set(i, {
          locationId: suggestions[0].locationId,
          motCle: suggestions[0].motCle,
          label: loc ? labelLocationCourt(loc) : `Location #${suggestions[0].locationId}`,
        });
      } else {
        map.set(i, null);
      }
    }
    return map;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lignes, locations]);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="mb-4 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Paiements qui seront créés ({nombreAffectes})
        </h2>

        {groupesAffectes.size === 0 && (
          <p className="text-sm text-neutral-500">Aucune transaction affectée pour l&apos;instant.</p>
        )}

        <div className="space-y-4">
          {Array.from(groupesAffectes.entries()).map(([locationId, indices]) => {
            const location = locationsParId.get(locationId);
            const sousTotal = indices.reduce((acc, i) => acc + lignes[i].montant, 0);
            return (
              <div key={locationId} className="rounded-md border border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50 px-3 py-2 text-sm font-medium dark:border-neutral-800 dark:bg-neutral-800/50">
                  <span>{location ? labelLocation(location) : `Location #${locationId}`}</span>
                  <span>{formaterMontant(sousTotal)}</span>
                </div>
                <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {indices.map((i) => (
                    <li key={i} className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="text-neutral-500">
                        {formaterDate(lignes[i].date)} · {lignes[i].libelle}
                      </span>
                      <span className="flex items-center gap-2">
                        {formaterMontant(lignes[i].montant)}
                        <button
                          type="button"
                          onClick={() => onChangeAffectation(i, null)}
                          className="text-xs text-neutral-400 hover:text-red-600"
                          title="Retirer de l'import"
                        >
                          ✕
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-orange-200 bg-orange-50 p-6 dark:border-orange-900 dark:bg-orange-950/40">
        <h2 className="mb-4 text-sm font-semibold text-orange-900 dark:text-orange-200">
          Transactions non identifiées ({indicesNonAffectes.length})
        </h2>

        {indicesNonAffectes.length === 0 && (
          <p className="text-sm text-orange-800 dark:text-orange-300">Toutes les transactions ont été identifiées.</p>
        )}

        <ul className="space-y-3">
          {indicesNonAffectes.map((i) => {
            const suggestion = suggestionsParIndex.get(i) ?? null;
            return (
              <li key={i} className="rounded-md bg-white px-3 py-3 text-sm dark:bg-neutral-900">
                {/* Libellé + montant */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {formaterDate(lignes[i].date)} · {lignes[i].libelle} ·{" "}
                    <span className="font-medium">{formaterMontant(lignes[i].montant)}</span>
                    {lignes[i].raisonNonAffecte === "correspondances_multiples" && (
                      <span className="ml-2 text-xs text-orange-700 dark:text-orange-400">(plusieurs locations possibles)</span>
                    )}
                  </span>
                </div>

                {/* Suggestion fuzzy + dropdown + mémorisation */}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {suggestion && (
                    <button
                      type="button"
                      onClick={() => onAccepterSuggestion(i, suggestion.locationId, suggestion.motCle)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-green-300 bg-green-50 px-3 py-1 text-xs font-medium text-green-800 hover:bg-green-100 dark:border-green-700 dark:bg-green-900/20 dark:text-green-300 dark:hover:bg-green-900/40"
                      title={`Affecter et enregistrer le mot-clé "${suggestion.motCle}"`}
                    >
                      <span>✓</span>
                      <span>{suggestion.label}</span>
                      <span className="rounded bg-green-200 px-1 font-mono text-green-900 dark:bg-green-800 dark:text-green-100">
                        {suggestion.motCle}
                      </span>
                    </button>
                  )}
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const locationId = Number(e.target.value);
                      if (lignesAvecMemo.has(i)) {
                        const motCle = extraireMotCleLibelle(lignes[i].libelle);
                        if (motCle) {
                          onAccepterSuggestion(i, locationId, motCle);
                        } else {
                          onChangeAffectation(i, locationId);
                        }
                      } else {
                        onChangeAffectation(i, locationId);
                      }
                    }}
                    className="rounded-md border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700 dark:bg-neutral-800"
                  >
                    <option value="">Affecter à…</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {labelLocation(location)}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-neutral-500 select-none">
                    <input
                      type="checkbox"
                      checked={lignesAvecMemo.has(i)}
                      onChange={(e) => {
                        setLignesAvecMemo((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(i);
                          else next.delete(i);
                          return next;
                        });
                      }}
                      className="h-3.5 w-3.5 accent-brand"
                    />
                    mémoriser
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {erreursFormat.length > 0 && (
        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
          {erreursFormat.length} ligne(s) ignorée(s) pour cause de date illisible : ligne(s){" "}
          {erreursFormat.map((e) => e.ligne).join(", ")}.
        </div>
      )}

      {erreurImport && <p className="text-sm text-red-600 dark:text-red-400">{erreurImport}</p>}

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onRetour}
          className="rounded-md px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          Retour
        </button>
        <button
          type="button"
          disabled={nombreAffectes === 0 || enCours}
          onClick={onConfirmer}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {enCours ? "Import en cours…" : `Confirmer l'import (${nombreAffectes})`}
        </button>
      </div>
    </div>
  );
}
