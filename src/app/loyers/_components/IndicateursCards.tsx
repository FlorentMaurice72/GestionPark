import type { Indicateurs } from "@/lib/loyers/data";
import { formaterMontant, formaterPourcentage } from "@/lib/format";

export function IndicateursCards({ indicateurs }: { indicateurs: Indicateurs }) {
  const cartes: { label: string; valeur: string; accent?: "rouge" | "ambre" }[] = [
    { label: "Encaissé", valeur: formaterMontant(indicateurs.encaisse) },
    { label: "Attendu", valeur: formaterMontant(indicateurs.attendu) },
    { label: "Taux de recouvrement", valeur: formaterPourcentage(indicateurs.tauxRecouvrement) },
    {
      label: "Impayés",
      valeur: String(indicateurs.nombreImpayes),
      accent: indicateurs.nombreImpayes > 0 ? "rouge" : undefined,
    },
  ];

  if (indicateurs.sansPaiementCeMois > 0) {
    cartes.push({
      label: "Sans paiement ce mois",
      valeur: String(indicateurs.sansPaiementCeMois),
      accent: "ambre",
    });
  }

  return (
    <div className={`grid grid-cols-2 gap-4 ${cartes.length >= 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}>
      {cartes.map((carte) => (
        <div
          key={carte.label}
          className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <p className="text-xs font-medium text-neutral-500">{carte.label}</p>
          <p
            className={`mt-1 text-2xl font-semibold ${
              carte.accent === "rouge"
                ? "text-red-600 dark:text-red-400"
                : carte.accent === "ambre"
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-neutral-900 dark:text-neutral-100"
            }`}
          >
            {carte.valeur}
          </p>
        </div>
      ))}
    </div>
  );
}
