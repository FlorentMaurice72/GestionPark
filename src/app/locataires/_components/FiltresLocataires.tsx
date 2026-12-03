"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { OptionSimple } from "@/lib/locataires/data";

interface Props {
  biens: OptionSimple[];
  statut: string;
  bienId: number | null;
  recherche: string;
}

export function FiltresLocataires({ biens, statut, bienId, recherche }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [rechercheLocale, setRechercheLocale] = useState(recherche);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function navigate(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleRecherche(valeur: string) {
    setRechercheLocale(valeur);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      navigate({ q: valeur });
    }, 400);
  }

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-500">Statut</label>
        <select
          value={statut}
          onChange={(e) => navigate({ statut: e.target.value })}
          className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
        >
          <option value="actif">Actifs</option>
          <option value="archivé">Archivés</option>
          <option value="tous">Tous</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-500">Bien</label>
        <select
          value={bienId ?? "all"}
          onChange={(e) => navigate({ bien: e.target.value === "all" ? null : e.target.value })}
          className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
        >
          <option value="all">Tous</option>
          {biens.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-500">Recherche (nom)</label>
        <div className="relative">
          <input
            type="search"
            value={rechercheLocale}
            onChange={(e) => handleRecherche(e.target.value)}
            placeholder="Nom ou prénom…"
            className="rounded-md border border-neutral-300 px-2 py-1.5 pr-7 text-sm dark:border-neutral-700 dark:bg-neutral-800"
          />
          {rechercheLocale && (
            <button
              type="button"
              onClick={() => handleRecherche("")}
              aria-label="Effacer la recherche"
              className="absolute inset-y-0 right-1.5 flex items-center text-neutral-400 hover:text-neutral-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
