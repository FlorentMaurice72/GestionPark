"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { envoyerEmailRelance, EmailNonConfigure } from "@/lib/email";
import { genererTexteRelance } from "@/lib/relances/template";

export interface AlerteState {
  success: boolean;
  error?: string;
}

export async function creerRappel(
  _prev: AlerteState,
  formData: FormData,
): Promise<AlerteState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const adminId = parseInt(session.user.id);
  const titre = formData.get("titre");
  const description = formData.get("description");
  const dateRappel = formData.get("dateRappel");
  if (typeof titre !== "string" || !titre.trim()) return { success: false, error: "Titre requis." };
  if (typeof dateRappel !== "string" || !dateRappel) return { success: false, error: "Date requise." };
  await prisma.rappel.create({
    data: {
      adminId,
      titre: titre.trim(),
      description:
        typeof description === "string" && description.trim() ? description.trim() : null,
      dateRappel: new Date(dateRappel),
    },
  });
  revalidatePath("/alertes");
  return { success: true };
}

export async function traiterRappel(id: number): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) return;
  const adminId = parseInt(session.user.id);
  await prisma.rappel.updateMany({ where: { id, adminId }, data: { traitee: true } });
  revalidatePath("/alertes");
}

export async function supprimerRappel(id: number): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) return;
  const adminId = parseInt(session.user.id);
  await prisma.rappel.deleteMany({ where: { id, adminId } });
  revalidatePath("/alertes");
}

export interface ActionImpajeState {
  success: boolean;
  emailEnvoye?: boolean;
  error?: string;
}

export async function marquerLoyerPaye(locationId: number): Promise<ActionImpajeState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findFirst({
    where: { id: locationId, box: { bien: { utilisateurId: userId } } },
  });
  if (!location) return { success: false, error: "Location introuvable." };

  const now = new Date();
  const mois = now.getMonth() + 1;
  const annee = now.getFullYear();

  const deja = await prisma.paiement.findFirst({ where: { locationId, mois, annee } });
  if (deja) return { success: false, error: "Loyer déjà enregistré pour ce mois." };

  await prisma.paiement.create({
    data: {
      locationId,
      mois,
      annee,
      montant: location.loyerActuel,
      datePaiement: now,
      mode: "manuel",
    },
  });

  revalidatePath("/alertes");
  revalidatePath("/loyers");
  return { success: true };
}

export async function envoyerRelanceRapide(locationId: number): Promise<ActionImpajeState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findFirst({
    where: { id: locationId, box: { bien: { utilisateurId: userId } } },
    include: {
      locataire: { select: { nom: true, prenom: true, email: true } },
      box: { select: { numero: true } },
    },
  });
  if (!location) return { success: false, error: "Location introuvable." };

  const now = new Date();
  const mois = now.getMonth() + 1;
  const annee = now.getFullYear();

  const contenu = genererTexteRelance({
    nom: location.locataire.nom,
    prenom: location.locataire.prenom,
    numeroBox: location.box.numero,
    montant: location.loyerActuel.toNumber(),
    mois,
    annee,
  });

  let emailEnvoye = false;
  if (location.locataire.email) {
    try {
      await envoyerEmailRelance(location.locataire.email, contenu);
      emailEnvoye = true;
    } catch (err) {
      if (!(err instanceof EmailNonConfigure)) {
        return { success: false, error: "Erreur lors de l'envoi de l'email." };
      }
    }
  }

  await prisma.relance.create({
    data: { locationId, dateEnvoi: now, canal: "email", contenuTexte: contenu },
  });

  revalidatePath("/alertes");
  revalidatePath("/loyers");
  return { success: true, emailEnvoye };
}
