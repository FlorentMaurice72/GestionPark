"use client";

import { useState, useTransition } from "react";
import { modifierMatchingInputs } from "@/lib/locataires/actions";

interface Props {
  locationId: number;
  matchingInputs: string[];
  suggestions: string[];
}

export function MatchingInputsForm({ locationId, matchingInputs: initial, suggestions }: Props) {
  const [mots, setMots] = useState<string[]>(initial);
  const [saisie, setSaisie] = useState("");
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function ajouter(mot: string) {
    const normalise = mot.trim();
    if (!normalise || mots.includes(normalise)) return;
    setMots((prev) => [...prev, normalise]);
    setSaisie("");
    setSaved(false);
  }

  function supprimer(mot: string) {
    setMots((prev) => prev.filter((m) => m !== mot));
    setSaved(false);
  }

  function sauvegarder() {
    setError(null);
    startTransition(async () => {
      const result = await modifierMatchingInputs(locationId, mots);
      if (result.success) {
        setSaved(true);
      } else {
        setError(result.error ?? "Erreur lors de la sauvegarde.");
      }
    });
  }

  const suggestionsDisponibles = suggestions.filter((s) => !mots.includes(s));

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <h3 className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Mots-clés de rapprochement bancaire
      </h3>
      <p className="mb-3 text-xs text-neutral-500">
        Recherchés dans les libellés de virements lors de l&apos;import CSV pour identifier automatiquement ce locataire.
      </p>

      {/* Mots-clés actifs */}
      <div className="mb-3 flex min-h-[2rem] flex-wrap gap-2">
        {mots.length === 0 && (
          <span className="text-xs text-neutral-400">Aucun mot-clé configuré</span>
        )}
        {mots.map((mot) => (
          <span
            key={mot}
            className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand dark:border-brand/40 dark:bg-brand/15"
          >
            {mot}
            <button
              type="button"
              onClick={() => supprimer(mot)}
              className="ml-0.5 text-brand/60 hover:text-red-600 dark:hover:text-red-400"
              aria-label={`Supprimer le mot-clé ${mot}`}
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      {/* Suggestions */}
      {suggestionsDisponibles.length > 0 && (
        <div className="mb-3">
          <p className="mb-1.5 text-xs text-neutral-500">Suggestions :</p>
          <div className="flex flex-wrap gap-2">
            {suggestionsDisponibles.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ajouter(s)}
                className="rounded-full border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs hover:border-brand hover:bg-brand/5 hover:text-brand dark:border-neutral-700 dark:bg-neutral-800 dark:hover:border-brand dark:hover:text-brand"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saisie libre */}
      <div className="mb-3 flex gap-2">
        <input
          type="text"
          value={saisie}
          onChange={(e) => { setSaisie(e.target.value); setSaved(false); }}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); ajouter(saisie); }
          }}
          placeholder="Mot-clé personnalisé (Entrée pour ajouter)…"
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand dark:border-neutral-700 dark:bg-neutral-800"
        />
        <button
          type="button"
          onClick={() => ajouter(saisie)}
          disabled={!saisie.trim()}
          className="shrink-0 rounded-md border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Ajouter
        </button>
      </div>

      {/* Sauvegarde */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={sauvegarder}
          disabled={isPending}
          className="rounded-md bg-brand px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-dk disabled:opacity-60"
        >
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {saved && (
          <span className="text-xs text-green-600 dark:text-green-400">Enregistré</span>
        )}
        {error && (
          <span className="text-xs text-red-600 dark:text-red-400">{error}</span>
        )}
      </div>
    </div>
  );
}
