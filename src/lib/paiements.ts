// Calcul de l'état de paiement — fonctions pures, sans dépendance à Prisma.
//
// Rappel (audit réel) : il n'existe pas de champ etat_paiement stocké en
// base. L'état est toujours recalculé à la volée à partir de la somme des
// Paiement d'un mois donné, comparée à Location.loyer_actuel.

export type StatutPaiement = "impaye" | "impaye_partiel" | "paye" | "trop_percu" | "en_cours";

export interface MoisAnnee {
  mois: number; // 1-12
  annee: number;
}

// Tolérance de comparaison : les montants transitent par Prisma.Decimal
// (Postgres NUMERIC, arithmétique exacte) puis sont convertis en `number`
// pour l'affichage/la comparaison. Cette tolérance absorbe l'imprécision de
// cette conversion flottante, pas une approximation métier.
const EPSILON = 0.005;

export function calculerStatutPaiement(sommeRecue: number, loyerActuel: number): StatutPaiement {
  if (sommeRecue <= EPSILON) return "impaye";
  if (sommeRecue < loyerActuel - EPSILON) return "impaye_partiel";
  if (sommeRecue <= loyerActuel + EPSILON) return "paye";
  return "trop_percu";
}

export function cleMois(annee: number, mois: number): string {
  return `${annee}-${mois}`;
}

// Liste les mois de [debut, finExclusive[, dans l'ordre chronologique.
export function genererMoisEntre(debut: MoisAnnee, finExclusive: MoisAnnee): MoisAnnee[] {
  const resultat: MoisAnnee[] = [];
  let mois = debut.mois;
  let annee = debut.annee;

  while (annee < finExclusive.annee || (annee === finExclusive.annee && mois < finExclusive.mois)) {
    resultat.push({ mois, annee });
    mois += 1;
    if (mois > 12) {
      mois = 1;
      annee += 1;
    }
  }

  return resultat;
}

// Mois courant en heure de Paris — source de vérité pour toutes les règles
// d'impayé de l'application.
export function getTodayParis(): MoisAnnee {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  return {
    mois: Number(parts.find((p) => p.type === "month")!.value),
    annee: Number(parts.find((p) => p.type === "year")!.value),
  };
}

// Vrai si le mois est entièrement écoulé (strictement antérieur au mois courant Paris).
export function estMoisEcoule(mois: number, annee: number): boolean {
  const today = getTodayParis();
  return annee < today.annee || (annee === today.annee && mois < today.mois);
}

// Statut tenant compte du cycle : le mois en cours n'est jamais "impayé".
export function calculerStatutPaiementContextuel(
  sommeRecue: number,
  loyerActuel: number,
  mois: number,
  annee: number,
): StatutPaiement {
  if (!estMoisEcoule(mois, annee)) return "en_cours";
  return calculerStatutPaiement(sommeRecue, loyerActuel);
}

// Nombre de mois passés (entre la date d'entrée de la Location active et le
// mois réel courant Paris, exclu) où la somme reçue est strictement inférieure
// au loyer. Toujours relatif à "aujourd'hui", jamais à la période consultée à
// l'écran — décision actée le 28/07/2026 : c'est un indicateur de fiabilité
// du locataire, pas une vue liée à la navigation temporelle de la page.
// Ne considère que la Location active (pas l'historique d'éventuelles
// Location antérieures terminées du même locataire).
export function calculerMoisImpayesCumules(
  dateEntree: Date,
  loyerActuel: number,
  sommesParMois: Map<string, number>,
  todayParis?: MoisAnnee,
): number {
  const debut: MoisAnnee = { mois: dateEntree.getUTCMonth() + 1, annee: dateEntree.getUTCFullYear() };
  const finExclusive: MoisAnnee = todayParis ?? getTodayParis();

  return genererMoisEntre(debut, finExclusive).filter(({ mois, annee }) => {
    const somme = sommesParMois.get(cleMois(annee, mois)) ?? 0;
    return somme < loyerActuel - EPSILON;
  }).length;
}
