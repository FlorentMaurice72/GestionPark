"use client";

import { useState, useTransition, useActionState } from "react";
import type { GrilleBien, StatutTuile, TuileBox } from "@/lib/grille/data";
import { BoutonTelechargerBail } from "@/app/locataires/[id]/_components/BoutonTelechargerBail";
import { enregistrerPaiementRapide, type PaiementRapideState } from "@/lib/paiements/actions";
import { resilierLocation, type ResilierState } from "@/lib/locations/resilier-actions";

const fmtDate = (d: Date) =>
  new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });

const fmtEuro = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

const STATUT_CONFIG: Record<
  StatutTuile,
  { label: string; tuile: string; badge: string; badgeDark: string }
> = {
  vacant: {
    label: "Vacant",
    tuile: "bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-700",
    badge: "bg-neutral-200 text-neutral-700",
    badgeDark: "dark:bg-neutral-700 dark:text-neutral-200",
  },
  loue_ok: {
    label: "À jour",
    tuile: "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900",
    badge: "bg-green-100 text-green-800",
    badgeDark: "dark:bg-green-900 dark:text-green-200",
  },
  loue_impaye: {
    label: "Impayé",
    tuile: "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900",
    badge: "bg-red-100 text-red-800",
    badgeDark: "dark:bg-red-900 dark:text-red-200",
  },
  loue_preavis: {
    label: "Préavis",
    tuile: "bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900",
    badge: "bg-orange-100 text-orange-800",
    badgeDark: "dark:bg-orange-900 dark:text-orange-200",
  },
};

type FiltreStatut = "tous" | StatutTuile;

interface Props {
  biens: GrilleBien[];
  importFaitCeMois: boolean;
  mois: number;
  annee: number;
}

export function GrilleParc({ biens, importFaitCeMois, mois, annee }: Props) {
  const [bienId, setBienId] = useState<number | null>(null);
  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>("tous");
  const [recherche, setRecherche] = useState("");
  const [drawer, setDrawer] = useState<TuileBox | null>(null);
  const [copie, setCopie] = useState<"code" | "badge" | null>(null);

  // Paiement rapide
  const [showPaiementForm, setShowPaiementForm] = useState(false);
  const [montantPaiement, setMontantPaiement] = useState("");
  const [modePaiement, setModePaiement] = useState("virement");
  const [paiementState, paiementAction] = useActionState<PaiementRapideState, FormData>(
    enregistrerPaiementRapide,
    { success: false },
  );
  const [isPaiementPending, startPaiementTransition] = useTransition();

  // Résiliation
  const [confirmResilier, setConfirmResilier] = useState(false);
  const [resilierState, resilierAction] = useActionState<ResilierState, FormData>(
    resilierLocation,
    { success: false },
  );
  const [isResilierPending, startResilierTransition] = useTransition();

  function ouvrirDrawer(tuile: TuileBox) {
    setDrawer(tuile);
    setShowPaiementForm(false);
    setMontantPaiement(
      tuile.loyerActuel !== null && tuile.montantRecu !== null
        ? String(Math.max(0, tuile.loyerActuel - tuile.montantRecu))
        : String(tuile.loyerActuel ?? ""),
    );
    setModePaiement("virement");
    setConfirmResilier(false);
  }

  function fermerDrawer() {
    setDrawer(null);
    setShowPaiementForm(false);
    setConfirmResilier(false);
  }

  function soumettreRapide(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startPaiementTransition(async () => {
      const result = await enregistrerPaiementRapide({ success: false }, fd);
      if (result.success) {
        setShowPaiementForm(false);
        setDrawer(null);
      }
    });
  }

  function soumettreResilier(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startResilierTransition(async () => {
      const result = await resilierLocation({ success: false }, fd);
      if (result.success) {
        fermerDrawer();
      }
    });
  }

  const toutesLesTuiles: TuileBox[] = biens.flatMap((b) => b.boxes);

  const tuilesFiltrees = toutesLesTuiles
    .filter((t) => bienId === null || t.bienId === bienId)
    .filter((t) => filtreStatut === "tous" || t.statutTuile === filtreStatut)
    .filter((t) => {
      if (!recherche.trim()) return true;
      const q = recherche.toLowerCase();
      if (t.boxNumero.toLowerCase().includes(q)) return true;
      if (t.locataireNom?.toLowerCase().includes(q)) return true;
      if (t.locatairePrenom?.toLowerCase().includes(q)) return true;
      return false;
    })
    .sort((a, b) => a.boxNumero.localeCompare(b.boxNumero, "fr", { numeric: true }));

  const compteurs: Record<FiltreStatut, number> = {
    tous: toutesLesTuiles.filter((t) => bienId === null || t.bienId === bienId).length,
    vacant: 0,
    loue_ok: 0,
    loue_impaye: 0,
    loue_preavis: 0,
  };
  for (const t of toutesLesTuiles.filter((t) => bienId === null || t.bienId === bienId)) {
    compteurs[t.statutTuile]++;
  }

  function handleClickTuile(tuile: TuileBox) {
    if (tuile.statutTuile === "vacant") {
      window.location.href = `/locations/nouvelle?boxId=${tuile.boxId}`;
    } else {
      ouvrirDrawer(tuile);
    }
  }

  async function copierTexte(texte: string, type: "code" | "badge") {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(type);
      setTimeout(() => setCopie(null), 2000);
    } catch {
      // fallback : select text
    }
  }

  if (biens.length === 0) {
    return (
      <div>
        <h2 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Grille du Parc
        </h2>
        <p className="rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-neutral-400 dark:border-neutral-700 dark:bg-neutral-900">
          Aucun bien actif. Ajoutez d&apos;abord un bien.
        </p>
      </div>
    );
  }

  const FILTRES: { statut: FiltreStatut; label: string }[] = [
    { statut: "tous", label: "Tous" },
    { statut: "vacant", label: "Vacants" },
    { statut: "loue_ok", label: "À jour" },
    ...(importFaitCeMois ? [{ statut: "loue_impaye" as FiltreStatut, label: "Impayés" }] : []),
    { statut: "loue_preavis", label: "Préavis" },
  ];

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Grille du Parc
      </h2>

      {/* Barre de contrôle */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {/* Sélecteur bien */}
        <select
          value={bienId ?? ""}
          onChange={(e) => setBienId(e.target.value ? Number(e.target.value) : null)}
          className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        >
          <option value="">Tous les biens</option>
          {biens.map((b) => (
            <option key={b.bienId} value={b.bienId}>
              {b.bienNom}
            </option>
          ))}
        </select>

        {/* Recherche */}
        <input
          type="search"
          placeholder="Rechercher un lot ou un locataire…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm placeholder-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-600"
        />
      </div>

      {/* Filtres statut */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {FILTRES.map(({ statut, label }) => (
          <button
            key={statut}
            type="button"
            onClick={() => setFiltreStatut(statut)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              filtreStatut === statut
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400"
            }`}
          >
            {label}
            {compteurs[statut] > 0 && (
              <span className="ml-1 opacity-70">{compteurs[statut]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Grille */}
      {tuilesFiltrees.length === 0 ? (
        <p className="rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-neutral-400 dark:border-neutral-700 dark:bg-neutral-900">
          Aucun lot ne correspond aux filtres.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {tuilesFiltrees.map((tuile) => {
            const cfg = STATUT_CONFIG[tuile.statutTuile];
            return (
              <button
                key={tuile.boxId}
                type="button"
                onClick={() => handleClickTuile(tuile)}
                title={
                  tuile.statutTuile === "vacant"
                    ? "Cliquer pour créer un bail"
                    : `${tuile.locatairePrenom ?? ""} ${tuile.locataireNom ?? ""}`
                }
                className={`flex flex-col rounded-lg border-2 p-2 text-left transition-all ${cfg.tuile}`}
              >
                <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                  {tuile.boxNumero}
                </span>
                {tuile.superficie > 0 && (
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    {tuile.superficie.toFixed(0)} m²
                  </span>
                )}
                {tuile.locataireNom && (
                  <span className="mt-0.5 truncate text-[10px] font-medium text-neutral-700 dark:text-neutral-300">
                    {tuile.locatairePrenom} {tuile.locataireNom}
                  </span>
                )}
                {tuile.loyerActuel !== null && (
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    {fmtEuro(tuile.loyerActuel)}
                  </span>
                )}
                {tuile.statutTuile === "vacant" && (
                  <span className="mt-0.5 text-[10px] text-neutral-400 dark:text-neutral-500">
                    + Louer
                  </span>
                )}
                {tuile.statutTuile === "loue_impaye" && tuile.niveauRelance !== null && (
                  <span className="mt-1 inline-flex self-start rounded-full bg-red-200 px-1.5 py-0.5 text-[9px] font-bold text-red-800 dark:bg-red-900/60 dark:text-red-300">
                    N{tuile.niveauRelance}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Drawer */}
      {drawer && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40 bg-black/40 dark:bg-black/60"
            onClick={fermerDrawer}
            aria-hidden
          />

          {/* Panneau */}
          <div
            role="dialog"
            aria-label={`Détail lot ${drawer.boxNumero}`}
            className="fixed inset-y-0 right-0 z-50 flex w-80 flex-col overflow-y-auto bg-white shadow-2xl dark:bg-neutral-900 sm:w-96"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-neutral-200 p-4 dark:border-neutral-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                  {drawer.bienNom}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-neutral-900 dark:text-neutral-100">
                  Lot {drawer.boxNumero}
                </h3>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUT_CONFIG[drawer.statutTuile].badge} ${STATUT_CONFIG[drawer.statutTuile].badgeDark}`}
                >
                  {STATUT_CONFIG[drawer.statutTuile].label}
                </span>
              </div>
              <button
                type="button"
                onClick={fermerDrawer}
                className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-4">
              {/* Locataire */}
              {drawer.locataireId && (
                <section>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Locataire
                  </p>
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {drawer.locatairePrenom} {drawer.locataireNom}
                  </p>
                  {drawer.locataireEmail && drawer.locataireEmail !== "-" && (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {drawer.locataireEmail}
                    </p>
                  )}
                  <a
                    href={`/locataires/${drawer.locataireId}`}
                    className="mt-1 inline-block text-xs text-neutral-600 underline hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  >
                    Voir la fiche complète →
                  </a>
                </section>
              )}

              {/* Bail */}
              {drawer.locationId && (
                <section>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Bail
                  </p>
                  <dl className="space-y-1 text-sm">
                    {drawer.dateEntree && (
                      <div className="flex justify-between">
                        <dt className="text-neutral-500 dark:text-neutral-400">Entrée</dt>
                        <dd className="font-medium text-neutral-900 dark:text-neutral-100">
                          {fmtDate(drawer.dateEntree)}
                        </dd>
                      </div>
                    )}
                    {drawer.dateFin && (
                      <div className="flex justify-between">
                        <dt className="text-neutral-500 dark:text-neutral-400">Fin</dt>
                        <dd className="font-medium text-orange-700 dark:text-orange-400">
                          {fmtDate(drawer.dateFin)}
                        </dd>
                      </div>
                    )}
                    {drawer.loyerActuel !== null && (
                      <div className="flex justify-between">
                        <dt className="text-neutral-500 dark:text-neutral-400">Loyer</dt>
                        <dd className="font-medium text-neutral-900 dark:text-neutral-100">
                          {fmtEuro(drawer.loyerActuel)} / mois
                        </dd>
                      </div>
                    )}
                    {drawer.typeBail && (
                      <div className="flex justify-between">
                        <dt className="text-neutral-500 dark:text-neutral-400">Type</dt>
                        <dd className="font-medium capitalize text-neutral-900 dark:text-neutral-100">
                          {drawer.typeBail.replace(/_/g, " ")}
                        </dd>
                      </div>
                    )}
                    {drawer.moyenPaiement && (
                      <div className="flex justify-between">
                        <dt className="text-neutral-500 dark:text-neutral-400">Paiement</dt>
                        <dd className="font-medium capitalize text-neutral-900 dark:text-neutral-100">
                          {drawer.moyenPaiement.replace(/_/g, " ")}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>
              )}

              {/* Accès */}
              {(drawer.codeAcces || drawer.numeroBadge) && (
                <section>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Accès
                  </p>
                  <div className="space-y-2">
                    {drawer.codeAcces && (
                      <div className="flex items-center justify-between gap-2 rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-700">
                        <div>
                          <p className="text-[10px] text-neutral-400 dark:text-neutral-500">Code</p>
                          <p className="font-mono font-medium text-neutral-900 dark:text-neutral-100">
                            {drawer.codeAcces}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copierTexte(drawer.codeAcces!, "code")}
                          className="rounded px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                        >
                          {copie === "code" ? "✓ Copié" : "Copier"}
                        </button>
                      </div>
                    )}
                    {drawer.numeroBadge && (
                      <div className="flex items-center justify-between gap-2 rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-700">
                        <div>
                          <p className="text-[10px] text-neutral-400 dark:text-neutral-500">Badge</p>
                          <p className="font-mono font-medium text-neutral-900 dark:text-neutral-100">
                            {drawer.numeroBadge}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copierTexte(drawer.numeroBadge!, "badge")}
                          className="rounded px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                        >
                          {copie === "badge" ? "✓ Copié" : "Copier"}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Loyer du mois */}
              {drawer.locationId && importFaitCeMois && (
                <section>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Loyer du mois
                  </p>
                  <div className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-700">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-500 dark:text-neutral-400">Reçu</span>
                      <span
                        className={`font-semibold ${
                          drawer.statutTuile === "loue_impaye"
                            ? "text-red-700 dark:text-red-400"
                            : "text-green-700 dark:text-green-400"
                        }`}
                      >
                        {fmtEuro(drawer.montantRecu ?? 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-500 dark:text-neutral-400">Attendu</span>
                      <span className="font-medium text-neutral-700 dark:text-neutral-300">
                        {fmtEuro(drawer.loyerActuel ?? 0)}
                      </span>
                    </div>
                    {drawer.statutTuile === "loue_impaye" && (
                      <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                        Impayé — {fmtEuro((drawer.loyerActuel ?? 0) - (drawer.montantRecu ?? 0))} manquant
                      </p>
                    )}
                  </div>
                </section>
              )}

              {!importFaitCeMois && drawer.locationId && (
                <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
                  Importez le relevé CSV pour voir l&apos;état du loyer ce mois.
                </p>
              )}

              {/* Actions */}
              {drawer.locationId && (
                <section className="border-t border-neutral-200 pt-3 dark:border-neutral-700">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    Actions
                  </p>
                  <div className="flex flex-col gap-2">
                    <BoutonTelechargerBail
                      locationId={drawer.locationId}
                      locataireNom={drawer.locataireNom ?? undefined}
                      label="↓ Télécharger le contrat"
                    />
                    <a
                      href={`/locataires/${drawer.locataireId}`}
                      className="inline-flex items-center justify-center rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      Fiche locataire →
                    </a>

                    {/* Enregistrer un paiement */}
                    {!showPaiementForm ? (
                      <button
                        type="button"
                        onClick={() => setShowPaiementForm(true)}
                        className="inline-flex items-center justify-center rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
                      >
                        + Enregistrer un paiement
                      </button>
                    ) : (
                      <form onSubmit={soumettreRapide} className="rounded-md border border-neutral-200 p-3 dark:border-neutral-700">
                        <p className="mb-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                          Paiement manuel — {new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
                        </p>
                        <input type="hidden" name="locationId" value={drawer.locationId} />
                        <input type="hidden" name="mois" value={mois} />
                        <input type="hidden" name="annee" value={annee} />
                        <div className="mb-2 flex gap-2">
                          <div className="flex-1">
                            <label className="mb-1 block text-[10px] font-medium uppercase text-neutral-500 dark:text-neutral-400">
                              Montant (€)
                            </label>
                            <input
                              type="number"
                              name="montant"
                              min="0.01"
                              step="0.01"
                              value={montantPaiement}
                              onChange={(e) => setMontantPaiement(e.target.value)}
                              className="w-full rounded border border-neutral-300 px-2 py-1 text-sm dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100"
                              required
                            />
                          </div>
                          <div className="flex-1">
                            <label className="mb-1 block text-[10px] font-medium uppercase text-neutral-500 dark:text-neutral-400">
                              Mode
                            </label>
                            <select
                              name="mode"
                              value={modePaiement}
                              onChange={(e) => setModePaiement(e.target.value)}
                              className="w-full rounded border border-neutral-300 px-2 py-1 text-sm dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100"
                            >
                              <option value="virement">Virement</option>
                              <option value="prelevement">Prélèvement</option>
                              <option value="cheque">Chèque</option>
                              <option value="especes">Espèces</option>
                            </select>
                          </div>
                        </div>
                        {paiementState.error && (
                          <p className="mb-2 text-xs text-red-600 dark:text-red-400">{paiementState.error}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={isPaiementPending}
                            className="flex-1 rounded bg-neutral-900 px-2 py-1.5 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
                          >
                            {isPaiementPending ? "Enregistrement…" : "Confirmer"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPaiementForm(false)}
                            className="rounded border border-neutral-300 px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-400"
                          >
                            Annuler
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Résilier / Libérer le lot */}
                    {!confirmResilier ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResilier(true)}
                        className="inline-flex items-center justify-center rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        Résilier / Libérer le lot
                      </button>
                    ) : (
                      <form onSubmit={soumettreResilier} className="rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/30">
                        <p className="mb-1 text-xs font-semibold text-red-700 dark:text-red-400">
                          Confirmer la résiliation ?
                        </p>
                        <p className="mb-2 text-[10px] text-red-600 dark:text-red-500">
                          Le bail sera terminé et le lot repassera en vacant.
                          {drawer.groupeBailId && " Ce lot fait partie d'un bail multi-lots — les autres lots ne seront pas affectés."}
                        </p>
                        <input type="hidden" name="locationId" value={drawer.locationId} />
                        {resilierState.error && (
                          <p className="mb-2 text-xs text-red-700 dark:text-red-400">{resilierState.error}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={isResilierPending}
                            className="flex-1 rounded bg-red-700 px-2 py-1.5 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-50"
                          >
                            {isResilierPending ? "En cours…" : "Confirmer la résiliation"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResilier(false)}
                            className="rounded border border-red-200 px-2 py-1.5 text-xs text-red-700 hover:bg-white dark:border-red-700 dark:text-red-400"
                          >
                            Annuler
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
