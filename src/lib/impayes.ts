import { prisma } from "@/lib/prisma";

export async function getLocationIdsPayees(
  mois: number,
  annee: number,
  locationIds: number[],
): Promise<Set<number>> {
  if (locationIds.length === 0) return new Set();
  const paiements = await prisma.paiement.findMany({
    where: { mois, annee, locationId: { in: locationIds } },
    select: { locationId: true },
  });
  return new Set(paiements.map((p) => p.locationId));
}
