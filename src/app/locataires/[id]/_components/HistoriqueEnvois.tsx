"use client";
import { useActionState } from "react";
import { envoyerAvisLoyer } from "@/lib/loyers/avis-actions";
import { envoyerQuittanceManuellement } from "@/lib/loyers/quittance-actions";
import { declencherRelanceManuellement, type RelanceManuellleState } from "@/lib/relances/actions";
import type { EnvoyerAvisState } from "@/lib/loyers/avis-actions";
import type { EnvoyerQuittanceState } from "@/lib/loyers/quittance-actions";
import type { RelanceItem, PaiementMois } from "@/lib/locataires/data";

const MOIS_FR = [
  "Janvier","Février","Mars","Avril","Mai","Juin",
  "Juillet","Août","Septembre","Octobre","Novembre","Décembre",
];

function moisLabel(mois: number, annee: number) {
  return `${MOIS_FR[mois - 1]} ${annee}`;
}

function NiveauBadge({ niveau }: { niveau: number }) {
  const styles: Record<number, string> = {
    1: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
    2: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
    3: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  };
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${styles[niveau] ?? styles[1]}`}>
      N{niveau}
    </span>
  );
}

function EnvoiLigne({ dateEnvoi, texte, icone }: { dateEnvoi: Date; texte: string; icone?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2">
      {icone ?? <span className="shrink-0 text-xs text-green-600">✓</span>}
      <span className="shrink-0 text-xs text-neutral-400">{new Date(dateEnvoi).toLocaleDateString("fr-FR")}</span>
      <span className="min-w-0 truncate text-xs text-neutral-700 dark:text-neutral-300">{texte}</span>
    </li>
  );
}

function SectionHeader({ titre, count, action }: { titre: string; count: number; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{titre}</p>
        <span className="rounded-full bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-500 dark:bg-neutral-800">
          {count}
        </span>
      </div>
      {action}
    </div>
  );
}

function EnvoiButton({ pending, label, disabled }: { pending: boolean; label: string; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="shrink-0 rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs font-medium transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700"
    >
      {pending ? "Envoi en cours…" : label}
    </button>
  );
}

interface Props {
  locationId: number;
  relances: RelanceItem[];
  paiementsParMois: PaiementMois[];
}

export function HistoriqueEnvois({ locationId, relances, paiementsParMois }: Props) {
  const relancesImpaye = relances.filter((r) => r.canal === "email");
  const avisLoyerEnvois = relances.filter((r) => r.canal === "avis_loyer");
  const quittancesEnvois = relances.filter((r) => r.canal === "quittance");

  const now = new Date();
  const moisActuel = now.getMonth() + 1;
  const anneeActuelle = now.getFullYear();

  // Dernier mois payé pour la quittance
  const dernierMoisPaye = [...paiementsParMois]
    .reverse()
    .find((p) => p.statut === "paye" || p.statut === "partiel");

  const [avisState, avisAction, avisPending] = useActionState<EnvoyerAvisState, FormData>(
    envoyerAvisLoyer,
    { success: false },
  );
  const [quittanceState, quittanceAction, quittancePending] = useActionState<EnvoyerQuittanceState, FormData>(
    envoyerQuittanceManuellement,
    { success: false },
  );
  const [relanceState, relanceAction, relancePending] = useActionState<RelanceManuellleState, FormData>(
    declencherRelanceManuellement,
    { success: false },
  );

  // Prochain niveau à envoyer (basé sur les relances du mois en cours)
  const relancesCeMois = relancesImpaye.filter((r) => {
    const d = new Date(r.dateEnvoi);
    return d.getMonth() + 1 === moisActuel && d.getFullYear() === anneeActuelle;
  });
  const maxNiveauCeMois = relancesCeMois.length > 0
    ? Math.max(...relancesCeMois.map((r) => r.niveau))
    : 0;
  const prochainNiveau = maxNiveauCeMois < 3 ? maxNiveauCeMois + 1 : null;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="mb-4 text-sm font-semibold text-neutral-900 dark:text-neutral-100">Courriers envoyés</h2>

      <div className="flex flex-col gap-5">
        {/* ── Relances impayés ── */}
        <section>
          <SectionHeader
            titre="Relances impayés"
            count={relancesImpaye.length}
            action={
              prochainNiveau !== null ? (
                <form action={relanceAction}>
                  <input type="hidden" name="locationId" value={locationId} />
                  <EnvoiButton
                    pending={relancePending}
                    label={`Envoyer relance N${prochainNiveau}`}
                  />
                </form>
              ) : undefined
            }
          />
          {relanceState.error && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{relanceState.error}</p>
          )}
          {relanceState.success && (
            <p className="mt-1 text-xs text-green-600 dark:text-green-400">
              {relanceState.emailEnvoye
                ? `Relance N${relanceState.niveau} envoyée par email.`
                : `Relance N${relanceState.niveau} tracée (email non configuré ou indisponible).`}
            </p>
          )}
          <div className="mt-2">
            {relancesImpaye.length === 0 ? (
              <p className="text-xs text-neutral-400">Aucune relance envoyée.</p>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {relancesImpaye.map((r) => (
                  <EnvoiLigne
                    key={r.id}
                    dateEnvoi={r.dateEnvoi}
                    texte={r.contenuTexte.split("\n")[0]}
                    icone={<NiveauBadge niveau={r.niveau} />}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="border-t border-neutral-100 dark:border-neutral-800" />

        {/* ── Avis de loyer (feature 2) ── */}
        <section>
          <SectionHeader
            titre="Avis de loyer"
            count={avisLoyerEnvois.length}
            action={
              <form action={avisAction}>
                <input type="hidden" name="locationId" value={locationId} />
                <input type="hidden" name="mois" value={moisActuel} />
                <input type="hidden" name="annee" value={anneeActuelle} />
                <EnvoiButton pending={avisPending} label={`Envoyer pour ${moisLabel(moisActuel, anneeActuelle)}`} />
              </form>
            }
          />
          {avisState.error && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{avisState.error}</p>
          )}
          {avisState.success && (
            <p className="mt-1 text-xs text-green-600 dark:text-green-400">
              {avisState.emailEnvoye ? "Avis de loyer envoyé par email." : "Email non configuré — envoi ignoré."}
            </p>
          )}
          <div className="mt-2">
            {avisLoyerEnvois.length === 0 ? (
              <p className="text-xs text-neutral-400">Aucun avis de loyer envoyé.</p>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {avisLoyerEnvois.map((r) => (
                  <EnvoiLigne key={r.id} dateEnvoi={r.dateEnvoi} texte={r.contenuTexte} />
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="border-t border-neutral-100 dark:border-neutral-800" />

        {/* ── Quittances (feature 2) ── */}
        <section>
          <SectionHeader
            titre="Quittances"
            count={quittancesEnvois.length}
            action={
              dernierMoisPaye ? (
                <form action={quittanceAction}>
                  <input type="hidden" name="locationId" value={locationId} />
                  <input type="hidden" name="mois" value={dernierMoisPaye.mois} />
                  <input type="hidden" name="annee" value={dernierMoisPaye.annee} />
                  <EnvoiButton
                    pending={quittancePending}
                    label={`Envoyer pour ${moisLabel(dernierMoisPaye.mois, dernierMoisPaye.annee)}`}
                  />
                </form>
              ) : undefined
            }
          />
          {quittanceState.error && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{quittanceState.error}</p>
          )}
          {quittanceState.success && (
            <p className="mt-1 text-xs text-green-600 dark:text-green-400">
              {quittanceState.emailEnvoye ? "Quittance envoyée par email." : "Email non configuré — envoi ignoré."}
            </p>
          )}
          <div className="mt-2">
            {quittancesEnvois.length === 0 ? (
              <p className="text-xs text-neutral-400">Aucune quittance envoyée.</p>
            ) : (
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {quittancesEnvois.map((r) => (
                  <EnvoiLigne key={r.id} dateEnvoi={r.dateEnvoi} texte={r.contenuTexte} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
