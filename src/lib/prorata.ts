export function joursDansMois(annee: number, mois: number): number {
  // new Date(annee, mois, 0) = dernier jour du mois `mois` (1-based)
  return new Date(annee, mois, 0).getDate();
}

// Montant proraté pour le premier mois d'une entrée en cours de mois.
// Si dateEntree est le 1er, retourne le loyer complet.
export function calculerProrataEntree(dateEntree: Date, loyer: number): number {
  const jour = dateEntree.getUTCDate();
  if (jour === 1) return loyer;
  const totalJours = joursDansMois(dateEntree.getUTCFullYear(), dateEntree.getUTCMonth() + 1);
  const joursRestants = totalJours - jour + 1;
  return Math.round((loyer * joursRestants / totalJours) * 100) / 100;
}

// Montant proraté pour le dernier mois d'une sortie en cours de mois.
export function calculerProrataSortie(dateSortie: Date, loyer: number): number {
  const jour = dateSortie.getUTCDate();
  const totalJours = joursDansMois(dateSortie.getUTCFullYear(), dateSortie.getUTCMonth() + 1);
  return Math.round((loyer * jour / totalJours) * 100) / 100;
}

export function aProrataEntree(dateEntree: Date): boolean {
  return dateEntree.getUTCDate() !== 1;
}
