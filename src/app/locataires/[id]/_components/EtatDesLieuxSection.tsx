"use client";

import { useState, useActionState, useEffect } from "react";
import { creerEtatDesLieux } from "@/lib/locataires/actions";
import type { EtatDesLieuxItem } from "@/lib/locataires/data";

const ETAT_GENERAL_LABELS: Record<string, string> = {
  bon: "Bon état",
  moyen: "État moyen",
  mauvais: "Mauvais état",
};

const ETAT_GENERAL_COLORS: Record<string, string> = {
  bon: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  moyen: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  mauvais: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

function formaterDate(date: Date): string {
  return new Date(date).toLocaleDateString("fr-FR");
}

function parseContenu(contenu: string): { etatGeneral?: string; cles?: string; notes?: string } {
  try {
    return JSON.parse(contenu) as { etatGeneral?: string; cles?: string; notes?: string };
  } catch {
    return {};
  }
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function EtatDesLieuxSection({
  locationId,
  etatsDesLieux,
}: {
  locationId: number;
  etatsDesLieux: EtatDesLieuxItem[];
}) {
  const [ouvert, setOuvert] = useState(false);
  const [etat, formAction, enCours] = useActionState(creerEtatDesLieux, { success: false });

  useEffect(() => {
    if (etat.success) setOuvert(false);
  }, [etat.success]);

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          États des lieux ({etatsDesLieux.length})
        </h3>
        <button
          onClick={() => setOuvert((v) => !v)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          + Nouvel état des lieux
        </button>
      </div>

      {/* Formulaire inline */}
      {ouvert && (
        <form
          action={formAction}
          className="mb-4 flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50"
        >
          <input type="hidden" name="locationId" value={locationId} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">Type</label>
              <select
                name="type"
                required
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              >
                <option value="entree">Entrée</option>
                <option value="sortie">Sortie</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">Date</label>
              <input
                name="date"
                type="date"
                required
                defaultValue={todayISO()}
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">État général</label>
              <select
                name="etatGeneral"
                required
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              >
                <option value="bon">Bon état</option>
                <option value="moyen">État moyen</option>
                <option value="mauvais">Mauvais état</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">Clés remises</label>
              <input
                name="cles"
                type="text"
                placeholder="ex. 2 clés + 1 télécommande"
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-neutral-500">Notes / observations</label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Marques, dégradations, relevés de compteurs..."
                className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
              />
            </div>
          </div>

          {etat.error && (
            <p className="text-xs text-red-500">{etat.error}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOuvert(false)}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={enCours}
              className="rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "#0047AB" }}
            >
              {enCours ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      )}

      {/* Liste des états des lieux */}
      {etatsDesLieux.length === 0 ? (
        <p className="text-xs text-neutral-400">Aucun état des lieux enregistré.</p>
      ) : (
        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {etatsDesLieux.map((edl) => {
            const data = parseContenu(edl.contenu);
            return (
              <div key={edl.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                      edl.type === "entree"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                        : "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
                    }`}
                  >
                    {edl.type === "entree" ? "Entrée" : "Sortie"}
                  </span>
                  <span className="text-xs text-neutral-500">{formaterDate(edl.date)}</span>
                  {data.etatGeneral && (
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        ETAT_GENERAL_COLORS[data.etatGeneral] ?? "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {ETAT_GENERAL_LABELS[data.etatGeneral] ?? data.etatGeneral}
                    </span>
                  )}
                </div>
                {data.cles && (
                  <p className="text-xs text-neutral-500">
                    <span className="font-medium">Clés :</span> {data.cles}
                  </p>
                )}
                {data.notes && (
                  <p className="text-xs text-neutral-500 whitespace-pre-line">{data.notes}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
