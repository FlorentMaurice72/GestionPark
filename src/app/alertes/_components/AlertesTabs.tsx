"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { AlerteItem } from "@/lib/alertes/data";
import { traiterRappel, supprimerRappel, marquerLoyerPaye, envoyerRelanceRapide } from "@/lib/alertes/actions";

type Onglet = "dues" | "a_venir" | "traitees";

function icone(type: AlerteItem["type"]) {
  if (type === "impaye") return "⚠️";
  if (type === "fin_bail") return "📅";
  return "🔔";
}

function LigneAlerte({
  item,
  onDismiss,
}: {
  item: AlerteItem;
  onDismiss?: (id: string) => void;
}) {
  const [, startTransition] = useTransition();
  const [relanceFeedback, setRelanceFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState<"paye" | "relance" | null>(null);

  function handlePaye() {
    if (!item.locationId) return;
    setLoading("paye");
    startTransition(async () => {
      const res = await marquerLoyerPaye(item.locationId!);
      setLoading(null);
      if (res.success) {
        onDismiss?.(item.id);
      }
    });
  }

  function handleRelance() {
    if (!item.locationId) return;
    setLoading("relance");
    startTransition(async () => {
      const res = await envoyerRelanceRapide(item.locationId!);
      setLoading(null);
      if (res.success) {
        setRelanceFeedback(res.emailEnvoye ? "Email envoyé" : "Relance enregistrée");
        setTimeout(() => onDismiss?.(item.id), 1200);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="flex gap-3">
        <span className="mt-0.5 text-base">{icone(item.type)}</span>
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{item.titre}</p>
          {item.description && (
            <p className="mt-0.5 text-xs text-neutral-500">{item.description}</p>
          )}
          <p className="mt-1 text-xs text-neutral-400">
            {item.dateEcheance.toLocaleDateString("fr-FR")}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {relanceFeedback && (
          <span className="text-xs font-medium text-green-600 dark:text-green-400">{relanceFeedback}</span>
        )}
        {item.locationId && item.type === "impaye" && !relanceFeedback && (
          <>
            <button
              type="button"
              disabled={loading !== null}
              onClick={handleRelance}
              className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300 dark:hover:bg-amber-900"
            >
              {loading === "relance" ? "Envoi…" : "Envoyer relance"}
            </button>
            <button
              type="button"
              disabled={loading !== null}
              onClick={handlePaye}
              className="rounded-md border border-green-300 bg-green-50 px-3 py-2 text-sm font-medium text-green-800 hover:bg-green-100 disabled:opacity-50 dark:border-green-700 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
            >
              {loading === "paye" ? "Enregistrement…" : "Marquer payé"}
            </button>
          </>
        )}
        {item.lien && (
          <Link
            href={item.lien}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Accéder
          </Link>
        )}
        {item.rappelId !== undefined && item.statut !== "traitee" && (
          <button
            type="button"
            onClick={() =>
              startTransition(() => traiterRappel(item.rappelId!))
            }
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Traiter
          </button>
        )}
        {item.rappelId !== undefined && (
          <button
            type="button"
            onClick={() =>
              startTransition(() => supprimerRappel(item.rappelId!))
            }
            className="rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
}

export function AlertesTabs({
  dues,
  aVenir,
  traitees,
}: {
  dues: AlerteItem[];
  aVenir: AlerteItem[];
  traitees: AlerteItem[];
}) {
  const [onglet, setOnglet] = useState<Onglet>("dues");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  function dismiss(id: string) {
    setDismissed((prev) => new Set([...prev, id]));
  }

  function filter(items: AlerteItem[]) {
    return items.filter((i) => !dismissed.has(i.id));
  }

  const tabs: { key: Onglet; label: string; items: AlerteItem[] }[] = [
    { key: "dues", label: "Dues", items: filter(dues) },
    { key: "a_venir", label: "À venir", items: filter(aVenir) },
    { key: "traitees", label: "Traitées", items: filter(traitees) },
  ];

  const current = tabs.find((t) => t.key === onglet)!;

  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1 dark:border-neutral-800 dark:bg-neutral-900">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setOnglet(t.key)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              onglet === t.key
                ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-neutral-100"
                : "text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            }`}
          >
            {t.label}
            {t.items.length > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  t.key === "dues"
                    ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                    : "bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300"
                }`}
              >
                {t.items.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {current.items.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
          Aucune alerte pour le moment.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {current.items.map((item) => (
            <LigneAlerte key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </div>
      )}
    </div>
  );
}
