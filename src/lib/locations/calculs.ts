import { joursDansMois } from "@/lib/prorata";

export type ModeProrata = "calcule" | "mois_complet" | "offert";

export function calculerProrataAvecMode(
  loyerMensuel: number,
  dateEntree: Date,
  mode: ModeProrata,
): number {
  if (mode === "offert") return 0;
  if (mode === "mois_complet") return loyerMensuel;
  const jour = dateEntree.getUTCDate();
  if (jour === 1) return loyerMensuel;
  const totalJours = joursDansMois(dateEntree.getUTCFullYear(), dateEntree.getUTCMonth() + 1);
  const joursRestants = totalJours - jour + 1;
  return Math.round((loyerMensuel * joursRestants) / totalJours * 100) / 100;
}

export function prorataNullable(
  loyerMensuel: number,
  dateEntree: Date,
  mode: ModeProrata,
): number | null {
  if (mode === "mois_complet") return null;
  if (mode === "offert") return 0;
  const jour = dateEntree.getUTCDate();
  if (jour === 1) return null;
  const totalJours = joursDansMois(dateEntree.getUTCFullYear(), dateEntree.getUTCMonth() + 1);
  const joursRestants = totalJours - jour + 1;
  return Math.round((loyerMensuel * joursRestants) / totalJours * 100) / 100;
}

export function calculerDepotGarantieDefaut(loyers: number[]): number {
  return Math.round(loyers.reduce((s, l) => s + l, 0) * 100) / 100;
}
