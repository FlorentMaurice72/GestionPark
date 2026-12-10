import Link from "next/link";
import { formaterMontant } from "@/lib/format";
import type { LigneImpaye } from "@/lib/dashboard/data";

interface Props {
  lignes: LigneImpaye[];
  mois: number;
  annee: number;
}

const MOIS_FR = [
  "", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export function ImpayesDuMois({ lignes, mois, annee }: Props) {
  if (lignes.length === 0) return null;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3 dark:border-neutral-800">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          En attente de paiement · {MOIS_FR[mois]} {annee}
        </h2>
        <Link
          href={`/loyers?statut=impaye&mois=${mois}&annee=${annee}`}
          className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
        >
          Voir tout →
        </Link>
      </div>

      <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
        {lignes.map((ligne) => {
          const manquant = ligne.loyerActuel - ligne.montantRecu;
          const estPartiel = ligne.statut === "impaye_partiel";
          return (
            <li key={ligne.locationId}>
              <Link
                href={`/loyers?statut=impaye&mois=${mois}&annee=${annee}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      estPartiel
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                    aria-hidden="true"
                  >
                    {estPartiel ? "~" : "!"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {ligne.locataireNom} {ligne.locatairePrenom}
                    </p>
                    <p className="text-xs text-neutral-500">Box {ligne.boxNumero}</p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {estPartiel ? (
                    <>
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                        −{formaterMontant(manquant)}
                      </p>
                      <p className="text-xs text-neutral-400">
                        {formaterMontant(ligne.montantRecu)} / {formaterMontant(ligne.loyerActuel)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-red-700 dark:text-red-400">
                        −{formaterMontant(manquant)}
                      </p>
                      <p className="text-xs text-neutral-400">0 / {formaterMontant(ligne.loyerActuel)}</p>
                    </>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
        <p className="text-xs text-neutral-500">
          {lignes.length} locataire{lignes.length > 1 ? "s" : ""} ·{" "}
          <span className="font-medium text-red-700 dark:text-red-400">
            −{formaterMontant(lignes.reduce((acc, l) => acc + l.loyerActuel - l.montantRecu, 0))} à encaisser
          </span>
        </p>
      </div>
    </div>
  );
}
