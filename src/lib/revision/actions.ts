"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { calculerRevision } from "./calculs";
import type { IndiceType } from "./indices";
import { getAllIndicesFromDB } from "./indices-db";

export interface RevisionState {
  success: boolean;
  error?: string;
  applied?: number;
}

export async function appliquerRevision(locationId: number): Promise<RevisionState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findFirst({
    where: { id: locationId, statut: "actif", box: { bien: { utilisateurId: userId } } },
    select: { id: true, loyerActuel: true, indiceRevision: true, dateRevisionIRL: true },
  });

  if (!location) return { success: false, error: "Location introuvable." };
  if (!location.dateRevisionIRL) return { success: false, error: "Date de révision manquante." };
  if (!["IRL", "ICC"].includes(location.indiceRevision ?? "")) {
    return { success: false, error: "Loyer à taux fixe — pas de révision indiciaire." };
  }

  const allIndices = await getAllIndicesFromDB();
  const typeIndice = location.indiceRevision as IndiceType;
  const calcul = calculerRevision(
    Number(location.loyerActuel),
    typeIndice,
    new Date(location.dateRevisionIRL),
    allIndices[typeIndice],
  );

  if (!calcul) return { success: false, error: "Indices non disponibles pour cette période." };

  const nouvelleDate = new Date(location.dateRevisionIRL);
  nouvelleDate.setFullYear(nouvelleDate.getFullYear() + 1);

  await prisma.location.update({
    where: { id: locationId },
    data: { loyerActuel: calcul.loyerRevise, dateRevisionIRL: nouvelleDate },
  });

  revalidatePath("/loyers/revision");
  revalidatePath("/loyers");
  revalidatePath("/alertes");
  revalidatePath("/");

  return { success: true };
}

export async function appliquerToutesRevisions(locationIds: number[]): Promise<RevisionState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const allIndices = await getAllIndicesFromDB();

  const toutesLesLocations = await prisma.location.findMany({
    where: { id: { in: locationIds }, statut: "actif", box: { bien: { utilisateurId: userId } } },
    select: { id: true, loyerActuel: true, indiceRevision: true, dateRevisionIRL: true },
  });

  // Collecter tous les calculs avant d'écrire en base
  const updates: Array<{ id: number; loyerActuel: number; dateRevisionIRL: Date }> = [];

  for (const location of toutesLesLocations) {
    if (!location?.dateRevisionIRL) continue;
    if (!["IRL", "ICC"].includes(location.indiceRevision ?? "")) continue;

    const typeIndice = location.indiceRevision as IndiceType;
    const calcul = calculerRevision(
      Number(location.loyerActuel),
      typeIndice,
      new Date(location.dateRevisionIRL),
      allIndices[typeIndice],
    );
    if (!calcul) continue;

    const nouvelleDate = new Date(location.dateRevisionIRL);
    nouvelleDate.setFullYear(nouvelleDate.getFullYear() + 1);
    updates.push({ id: location.id, loyerActuel: calcul.loyerRevise, dateRevisionIRL: nouvelleDate });
  }

  if (updates.length === 0) return { success: true, applied: 0 };

  // Appliquer toutes les mises à jour atomiquement
  await prisma.$transaction(
    updates.map((u) =>
      prisma.location.update({
        where: { id: u.id },
        data: { loyerActuel: u.loyerActuel, dateRevisionIRL: u.dateRevisionIRL },
      }),
    ),
  );

  revalidatePath("/loyers/revision");
  revalidatePath("/loyers");
  revalidatePath("/alertes");
  revalidatePath("/");

  return { success: true, applied: updates.length };
}
