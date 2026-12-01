/**
 * Labels dynamiques des unités locatives selon le type de bien.
 * La règle : on lit le typeBien stocké et on renvoie le bon terme.
 * Les colonnes DB restent inchangées (Box, nombreBoxes…).
 */

export const TYPES_BIEN = [
  { value: "Boxs de stockage", singulier: "box", pluriel: "boxs" },
  { value: "Places de parking", singulier: "place", pluriel: "places" },
  { value: "Garages", singulier: "garage", pluriel: "garages" },
  { value: "Autre", singulier: "unité", pluriel: "unités" },
] as const;

export function getUnitLabel(typeBien: string): { singulier: string; pluriel: string } {
  const t = typeBien.toLowerCase();
  if (t.includes("parking") || t.includes("place")) return { singulier: "place", pluriel: "places" };
  if (t.includes("garage")) return { singulier: "garage", pluriel: "garages" };
  if (t.includes("autre") || t.includes("unité")) return { singulier: "unité", pluriel: "unités" };
  return { singulier: "box", pluriel: "boxs" };
}
