"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface ActionState {
  success: boolean;
  error?: string;
}

async function verifierOwnerLocation(locationId: number, userId: number) {
  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { box: { include: { bien: { select: { utilisateurId: true } } } } },
  });
  if (!location || location.box.bien.utilisateurId !== userId) return null;
  return location;
}

export async function marquerDepotVerse(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const locataireId = Number(formData.get("locataireId"));
  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await verifierOwnerLocation(locationId, userId);
  if (!location) return { success: false, error: "Location introuvable." };
  if (location.depotGarantieVerse) return { success: false, error: "Dépôt déjà marqué comme versé." };

  await prisma.location.update({
    where: { id: locationId },
    data: { depotGarantieVerse: true, depotGarantieVerseDate: new Date() },
  });

  revalidatePath(`/locataires/${locataireId}`);
  return { success: true };
}

export async function enregistrerRestitution(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const locataireId = Number(formData.get("locataireId"));
  const montantRestitue = Number(formData.get("montantRestitue"));
  const montantRetenu = Number(formData.get("montantRetenu") ?? 0);
  const motifRetenu = String(formData.get("motifRetenu") ?? "").trim() || null;

  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };
  if (!Number.isFinite(montantRestitue) || montantRestitue < 0) return { success: false, error: "Montant restitué invalide." };
  if (!Number.isFinite(montantRetenu) || montantRetenu < 0) return { success: false, error: "Montant retenu invalide." };
  if (montantRetenu > 0 && !motifRetenu) return { success: false, error: "Motif de retenue requis." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await verifierOwnerLocation(locationId, userId);
  if (!location) return { success: false, error: "Location introuvable." };
  if (location.depotGarantieRestitue) return { success: false, error: "Dépôt déjà restitué." };

  await prisma.location.update({
    where: { id: locationId },
    data: {
      depotGarantieRestitue: true,
      depotGarantieRestitueDate: new Date(),
      depotGarantieRestitueMontant: montantRestitue,
      depotGarantieRetenuMontant: montantRetenu > 0 ? montantRetenu : null,
      depotGarantieRetenuMotif: motifRetenu,
    },
  });

  revalidatePath(`/locataires/${locataireId}`);
  return { success: true };
}
