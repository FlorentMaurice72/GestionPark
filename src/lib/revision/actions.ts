"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { calculerRevision } from "./calculs";
import type { IndiceType } from "./indices";
import { envoyerEmailConfirmationRevision } from "@/lib/email";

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
    select: {
      id: true,
      loyerActuel: true,
      indiceRevision: true,
      dateRevisionIRL: true,
      locataire: { select: { nom: true, prenom: true, email: true } },
      box: {
        select: {
          numero: true,
          bien: { select: { nom: true, admin: { select: { email: true, nomBailleur: true } } } },
        },
      },
    },
  });

  if (!location) return { success: false, error: "Location introuvable." };
  if (!location.dateRevisionIRL) return { success: false, error: "Date de révision manquante." };
  if (!["IRL", "ICC"].includes(location.indiceRevision ?? "")) {
    return { success: false, error: "Loyer à taux fixe — pas de révision indiciaire." };
  }

  const calcul = calculerRevision(
    Number(location.loyerActuel),
    location.indiceRevision as IndiceType,
    new Date(location.dateRevisionIRL),
  );

  if (!calcul) return { success: false, error: "Indices non disponibles pour cette période." };

  const nouvelleDate = new Date(location.dateRevisionIRL);
  nouvelleDate.setFullYear(nouvelleDate.getFullYear() + 1);
  const dateApplication = new Date();

  await prisma.location.update({
    where: { id: locationId },
    data: { loyerActuel: calcul.loyerRevise, dateRevisionIRL: nouvelleDate },
  });

  void envoyerEmailConfirmationRevision(location.locataire.email, {
    locataireNom: location.locataire.nom,
    locatairePrenom: location.locataire.prenom,
    bienNom: location.box.bien.nom,
    boxNumero: location.box.numero,
    ancienLoyer: Number(location.loyerActuel),
    nouveauLoyer: calcul.loyerRevise,
    dateApplication,
    bailleurNom: location.box.bien.admin?.nomBailleur ?? location.box.bien.admin?.email,
    indiceRevision: location.indiceRevision ?? undefined,
  }).catch(() => {/* email non bloquant */});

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

  // Collecter tous les calculs avant d'écrire en base
  const updates: Array<{ id: number; loyerActuel: number; dateRevisionIRL: Date }> = [];
  type EmailParams = Parameters<typeof envoyerEmailConfirmationRevision>;
  const emailQueue: Array<[EmailParams[0], EmailParams[1]]> = [];
  const dateApplication = new Date();

  for (const id of locationIds) {
    const location = await prisma.location.findFirst({
      where: { id, statut: "actif", box: { bien: { utilisateurId: userId } } },
      select: {
        id: true,
        loyerActuel: true,
        indiceRevision: true,
        dateRevisionIRL: true,
        locataire: { select: { nom: true, prenom: true, email: true } },
        box: {
          select: {
            numero: true,
            bien: { select: { nom: true, admin: { select: { email: true, nomBailleur: true } } } },
          },
        },
      },
    });
    if (!location?.dateRevisionIRL) continue;
    if (!["IRL", "ICC"].includes(location.indiceRevision ?? "")) continue;

    const calcul = calculerRevision(
      Number(location.loyerActuel),
      location.indiceRevision as IndiceType,
      new Date(location.dateRevisionIRL),
    );
    if (!calcul) continue;

    const nouvelleDate = new Date(location.dateRevisionIRL);
    nouvelleDate.setFullYear(nouvelleDate.getFullYear() + 1);
    updates.push({ id, loyerActuel: calcul.loyerRevise, dateRevisionIRL: nouvelleDate });
    emailQueue.push([location.locataire.email, {
      locataireNom: location.locataire.nom,
      locatairePrenom: location.locataire.prenom,
      bienNom: location.box.bien.nom,
      boxNumero: location.box.numero,
      ancienLoyer: Number(location.loyerActuel),
      nouveauLoyer: calcul.loyerRevise,
      dateApplication,
      bailleurNom: location.box.bien.admin?.nomBailleur ?? location.box.bien.admin?.email,
      indiceRevision: location.indiceRevision ?? undefined,
    }]);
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

  // Envoyer les emails de confirmation (non bloquant)
  void Promise.allSettled(emailQueue.map(([dest, opts]) => envoyerEmailConfirmationRevision(dest, opts)));

  revalidatePath("/loyers/revision");
  revalidatePath("/loyers");
  revalidatePath("/alertes");
  revalidatePath("/");

  return { success: true, applied: updates.length };
}
