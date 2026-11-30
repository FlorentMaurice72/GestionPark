"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface PaiementRapideState {
  success: boolean;
  error?: string;
}

export async function enregistrerPaiementRapide(
  _prev: PaiementRapideState,
  formData: FormData,
): Promise<PaiementRapideState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locationId = Number(formData.get("locationId"));
  const montant = Number(formData.get("montant"));
  const mois = Number(formData.get("mois"));
  const annee = Number(formData.get("annee"));
  const mode = String(formData.get("mode") || "virement");

  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Bail invalide." };
  if (!Number.isFinite(montant) || montant <= 0) return { success: false, error: "Montant invalide." };
  if (!mois || !annee) return { success: false, error: "Mois/année invalide." };

  const location = await prisma.location.findFirst({
    where: { id: locationId, statut: "actif", box: { bien: { utilisateurId: userId } } },
    select: { id: true },
  });
  if (!location) return { success: false, error: "Bail introuvable ou non autorisé." };

  await prisma.paiement.create({
    data: {
      locationId,
      mois,
      annee,
      montant,
      datePaiement: new Date(),
      mode,
      source: "manuel",
    },
  });

  revalidatePath("/");
  revalidatePath("/loyers");

  return { success: true };
}
