"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface ResilierState {
  success: boolean;
  error?: string;
  autresLotsGroupe?: number;
}

export async function resilierLocation(
  _prev: ResilierState,
  formData: FormData,
): Promise<ResilierState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locationId = Number(formData.get("locationId"));
  if (!Number.isInteger(locationId) || locationId <= 0) {
    return { success: false, error: "Bail invalide." };
  }

  const location = await prisma.location.findFirst({
    where: { id: locationId, statut: "actif", box: { bien: { utilisateurId: userId } } },
    select: { id: true, boxId: true, groupeBailId: true },
  });
  if (!location) return { success: false, error: "Bail introuvable ou non autorisé." };

  const dateFin = new Date();

  await prisma.$transaction([
    prisma.location.update({
      where: { id: locationId },
      data: { statut: "terminé", dateFin },
    }),
    prisma.box.update({
      where: { id: location.boxId },
      data: { statut: "vacant" },
    }),
  ]);

  // Compte les autres lots actifs liés au même groupeBailId (info seulement)
  let autresLotsGroupe = 0;
  if (location.groupeBailId) {
    autresLotsGroupe = await prisma.location.count({
      where: {
        groupeBailId: location.groupeBailId,
        statut: "actif",
        id: { not: locationId },
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/locataires");
  revalidatePath("/biens");
  revalidatePath("/loyers");

  return { success: true, autresLotsGroupe };
}
