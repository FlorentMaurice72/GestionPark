"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface ActionState {
  success: boolean;
  error?: string;
}

// Convention "-" pour un champ optionnel laissé vide, cohérente avec le
// reste de l'app (cf. GestionPark_Schema_Reel.md, Locataire).
function valeurOuTiret(formData: FormData, champ: string): string {
  const valeur = String(formData.get(champ) ?? "").trim();
  return valeur || "-";
}

export async function creerLocataire(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const boxIds = formData.getAll("boxId").map(Number).filter((id) => Number.isInteger(id) && id > 0);
  const nom = String(formData.get("nom") ?? "").trim();
  const prenom = String(formData.get("prenom") ?? "").trim();
  const societe = String(formData.get("societe") ?? "").trim() || null;
  const association = String(formData.get("association") ?? "").trim() || null;
  const dateEntree = formData.get("dateEntree");
  const loyerActuel = Number(formData.get("loyerActuel"));
  const depotGarantie = Number(formData.get("depotGarantie"));

  if (boxIds.length === 0) return { success: false, error: "Sélectionnez au moins un box." };
  if (!nom) return { success: false, error: "Nom requis." };
  if (!prenom) return { success: false, error: "Prénom requis." };
  if (typeof dateEntree !== "string" || !dateEntree) return { success: false, error: "Date d'entrée invalide." };
  if (!Number.isFinite(loyerActuel) || loyerActuel <= 0) return { success: false, error: "Loyer invalide." };
  if (!Number.isFinite(depotGarantie) || depotGarantie < 0) {
    return { success: false, error: "Dépôt de garantie invalide." };
  }

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const boxes = await prisma.box.findMany({
    where: { id: { in: boxIds } },
    include: { bien: { select: { utilisateurId: true } } },
  });
  if (boxes.length !== boxIds.length) return { success: false, error: "Un ou plusieurs boxes introuvables." };
  if (boxes.some((b) => b.bien.utilisateurId !== userId)) return { success: false, error: "Box non autorisé." };
  const boxOccupe = boxes.find((b) => b.statut !== "vacant");
  if (boxOccupe) return { success: false, error: `Le box ${boxOccupe.numero} n'est plus vacant.` };

  const bool = (key: string, def: boolean) => {
    const v = formData.get(key);
    if (v === null) return def;
    return v === "true" || v === "1";
  };
  const dateRevisionIRL = (() => {
    const v = formData.get("dateRevisionIRL");
    return typeof v === "string" && v ? new Date(v) : null;
  })();
  const indiceRevisionRaw = String(formData.get("indiceRevision") ?? "ICC").trim();
  const indiceRevision = ["IRL", "ICC", "fixe"].includes(indiceRevisionRaw) ? indiceRevisionRaw : "ICC";
  const locationData = {
    dateEntree: new Date(dateEntree),
    loyerActuel,
    depotGarantie,
    renouvellementAuto: bool("renouvellementAuto", true),
    typeBail: String(formData.get("typeBail") ?? "bail_box") || "bail_box",
    termeLoyerType: String(formData.get("termeLoyerType") ?? "a_echoir") || "a_echoir",
    moyenPaiement: String(formData.get("moyenPaiement") ?? "virement") || "virement",
    relanceActive: bool("relanceActive", true),
    avisLoyerAuto: bool("avisLoyerAuto", true),
    quittanceAuto: bool("quittanceAuto", true),
    dateRevisionIRL,
    indiceRevision,
  };

  const locataire = await prisma.$transaction(async (tx) => {
    const nouveauLocataire = await tx.locataire.create({
      data: {
        nom,
        prenom,
        societe,
        association,
        email: valeurOuTiret(formData, "email"),
        telephone: valeurOuTiret(formData, "telephone"),
        adresse: valeurOuTiret(formData, "adresse"),
        ville: valeurOuTiret(formData, "ville"),
        codePostal: valeurOuTiret(formData, "codePostal"),
        utilisateurId: userId,
      },
    });

    const motsClesDefaut = [nom, prenom]
      .map((m) => m.trim().toUpperCase())
      .filter((m) => m.length >= 3);

    for (const boxId of boxIds) {
      await tx.location.create({
        data: { boxId, locataireId: nouveauLocataire.id, ...locationData, matchingInputs: motsClesDefaut },
      });
      await tx.box.update({ where: { id: boxId }, data: { statut: "loué" } });
    }

    return nouveauLocataire;
  });

  revalidatePath("/locataires");
  revalidatePath("/loyers");
  revalidatePath("/biens");
  redirect(`/locataires/${locataire.id}`);
}

export async function ajouterBoxAuLocataire(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const locataireId = Number(formData.get("locataireId"));
  const boxId = Number(formData.get("boxId"));
  const dateEntreeStr = String(formData.get("dateEntree") ?? "").trim();
  const loyerActuel = Number(formData.get("loyerActuel"));
  const depotGarantie = Number(formData.get("depotGarantie"));
  const dateRevisionIRLStr = String(formData.get("dateRevisionIRL") ?? "").trim();
  const indiceRevisionRaw = String(formData.get("indiceRevision") ?? "ICC").trim();
  const indiceRevision = ["IRL", "ICC", "fixe"].includes(indiceRevisionRaw) ? indiceRevisionRaw : "ICC";

  if (!Number.isInteger(locataireId) || locataireId <= 0) return { success: false, error: "Locataire invalide." };
  if (!Number.isInteger(boxId) || boxId <= 0) return { success: false, error: "Box invalide." };
  if (!dateEntreeStr) return { success: false, error: "Date d'entrée requise." };
  if (!Number.isFinite(loyerActuel) || loyerActuel <= 0) return { success: false, error: "Loyer invalide." };
  if (!Number.isFinite(depotGarantie) || depotGarantie < 0) return { success: false, error: "Dépôt de garantie invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const [locataire, box] = await Promise.all([
    prisma.locataire.findUnique({ where: { id: locataireId, utilisateurId: userId } }),
    prisma.box.findFirst({ where: { id: boxId, bien: { utilisateurId: userId } } }),
  ]);
  if (!locataire) return { success: false, error: "Locataire introuvable." };
  if (!box) return { success: false, error: "Box introuvable." };
  if (box.statut !== "vacant") return { success: false, error: `Le box ${box.numero} n'est pas vacant.` };

  const motsClesDefaut = [locataire.nom, locataire.prenom]
    .map((m) => m.trim().toUpperCase())
    .filter((m) => m.length >= 3);

  try {
    await prisma.$transaction(async (tx) => {
      await tx.location.create({
        data: {
          boxId,
          locataireId,
          dateEntree: new Date(dateEntreeStr),
          loyerActuel,
          depotGarantie,
          indiceRevision,
          dateRevisionIRL: dateRevisionIRLStr ? new Date(dateRevisionIRLStr) : null,
          matchingInputs: motsClesDefaut,
        },
      });
      await tx.box.update({ where: { id: boxId }, data: { statut: "loué" } });
    });
  } catch {
    return { success: false, error: "Erreur lors de l'enregistrement. Vérifiez les données et réessayez." };
  }

  revalidatePath(`/locataires/${locataireId}`);
  revalidatePath("/locataires");
  revalidatePath("/biens");
  revalidatePath("/loyers");
  return { success: true };
}

export async function changerBoxLocation(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const nouveauBoxId = Number(formData.get("boxId"));

  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };
  if (!Number.isInteger(nouveauBoxId) || nouveauBoxId <= 0) return { success: false, error: "Box invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { locataire: { select: { id: true, utilisateurId: true } }, box: { select: { id: true } } },
  });
  if (!location || location.locataire.utilisateurId !== userId) return { success: false, error: "Location introuvable." };
  if (location.boxId === nouveauBoxId) return { success: false, error: "C'est déjà le box assigné." };

  const nouveauBox = await prisma.box.findFirst({
    where: { id: nouveauBoxId, bien: { utilisateurId: userId } },
  });
  if (!nouveauBox) return { success: false, error: "Box introuvable." };
  if (nouveauBox.statut !== "vacant") return { success: false, error: `Le box ${nouveauBox.numero} n'est pas vacant.` };

  try {
    await prisma.$transaction(async (tx) => {
      await tx.location.update({ where: { id: locationId }, data: { boxId: nouveauBoxId } });
      await tx.box.update({ where: { id: location.boxId }, data: { statut: "vacant" } });
      await tx.box.update({ where: { id: nouveauBoxId }, data: { statut: "loué" } });
    });
  } catch {
    return { success: false, error: "Erreur lors du changement de box. Réessayez." };
  }

  revalidatePath(`/locataires/${location.locataire.id}`);
  revalidatePath("/locataires");
  revalidatePath("/biens");
  revalidatePath("/loyers");
  return { success: true };
}

export async function modifierLocation(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const dateEntreeStr = String(formData.get("dateEntree") ?? "").trim();
  const loyerActuel = Number(formData.get("loyerActuel"));
  const depotGarantie = Number(formData.get("depotGarantie"));
  const dateRevisionIRLStr = String(formData.get("dateRevisionIRL") ?? "").trim();
  const indiceRevision = String(formData.get("indiceRevision") ?? "ICC").trim();

  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };
  if (!dateEntreeStr) return { success: false, error: "Date d'entrée requise." };
  if (!Number.isFinite(loyerActuel) || loyerActuel <= 0) return { success: false, error: "Loyer invalide." };
  if (!Number.isFinite(depotGarantie) || depotGarantie < 0) return { success: false, error: "Dépôt de garantie invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { locataire: { select: { id: true, utilisateurId: true } } },
  });
  if (!location || location.locataire.utilisateurId !== userId) return { success: false, error: "Location introuvable." };

  try {
    await prisma.location.update({
      where: { id: locationId },
      data: {
        dateEntree: new Date(dateEntreeStr),
        loyerActuel,
        depotGarantie,
        indiceRevision,
        dateRevisionIRL: dateRevisionIRLStr ? new Date(dateRevisionIRLStr) : null,
      },
    });
  } catch {
    return { success: false, error: "Erreur lors de la modification. Réessayez." };
  }

  revalidatePath(`/locataires/${location.locataire.id}`);
  revalidatePath("/locataires");
  revalidatePath("/loyers");
  return { success: true };
}

export async function modifierLocataire(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const nom = String(formData.get("nom") ?? "").trim();
  const prenom = String(formData.get("prenom") ?? "").trim();
  const societe = String(formData.get("societe") ?? "").trim() || null;
  const association = String(formData.get("association") ?? "").trim() || null;

  if (!Number.isInteger(id) || id <= 0) return { success: false, error: "Locataire invalide." };
  if (!nom) return { success: false, error: "Nom requis." };
  if (!prenom) return { success: false, error: "Prénom requis." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locataire = await prisma.locataire.findUnique({ where: { id, utilisateurId: userId } });
  if (!locataire) return { success: false, error: "Locataire introuvable." };

  await prisma.locataire.update({
    where: { id },
    data: {
      nom,
      prenom,
      societe,
      association,
      email: valeurOuTiret(formData, "email"),
      telephone: valeurOuTiret(formData, "telephone"),
      adresse: valeurOuTiret(formData, "adresse"),
      ville: valeurOuTiret(formData, "ville"),
      codePostal: valeurOuTiret(formData, "codePostal"),
    },
  });

  revalidatePath(`/locataires/${id}`);
  revalidatePath("/locataires");
  redirect(`/locataires/${id}`);
}

export async function archiverLocataire(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { success: false, error: "Locataire invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locataire = await prisma.locataire.findUnique({
    where: { id, utilisateurId: userId },
    include: { locations: { where: { statut: "actif" } } },
  });
  if (!locataire) return { success: false, error: "Locataire introuvable." };
  if (locataire.statut === "archivé") return { success: false, error: "Ce locataire est déjà archivé." };

  await prisma.$transaction(async (tx) => {
    await tx.locataire.update({
      where: { id },
      data: { statut: "archivé", dateArchivage: new Date() },
    });

    for (const locationActive of locataire.locations) {
      await tx.location.update({
        where: { id: locationActive.id },
        data: { statut: "terminé", dateFin: new Date() },
      });
      await tx.box.update({ where: { id: locationActive.boxId }, data: { statut: "vacant" } });
    }
  });

  revalidatePath(`/locataires/${id}`);
  revalidatePath("/locataires");
  revalidatePath("/loyers");
  revalidatePath("/biens");

  return { success: true };
}

// RGPD (Phase 8) : anonymisation manuelle d'un locataire archivé, à la
// demande de l'admin. N'efface jamais la ligne (Location.locataire est en
// Restrict) : Location/Paiement restent intacts pour l'historique comptable.
export async function anonymiserLocataire(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const confirmation = String(formData.get("confirmation") ?? "");

  if (!Number.isInteger(id) || id <= 0) return { success: false, error: "Locataire invalide." };
  if (confirmation.trim() !== "ANONYMISER") {
    return { success: false, error: 'Veuillez saisir exactement "ANONYMISER" pour confirmer.' };
  }

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const locataire = await prisma.locataire.findUnique({ where: { id, utilisateurId: userId } });
  if (!locataire) return { success: false, error: "Locataire introuvable." };
  if (locataire.statut !== "archivé") {
    return { success: false, error: "Seul un locataire archivé peut être anonymisé." };
  }
  if (locataire.anonymise) return { success: false, error: "Ce locataire est déjà anonymisé." };

  await prisma.locataire.update({
    where: { id },
    data: {
      nom: "Anonymisé",
      prenom: "-",
      societe: null,
      association: null,
      email: "-",
      telephone: "-",
      adresse: "-",
      ville: "-",
      codePostal: "-",
      anonymise: true,
      anonymiseLe: new Date(),
    },
  });

  revalidatePath(`/locataires/${id}`);
  revalidatePath("/locataires");

  return { success: true };
}

export async function modifierAutomatisationsLocation(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const locataireId = Number(formData.get("locataireId"));
  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { box: { include: { bien: { select: { utilisateurId: true } } } } },
  });
  if (!location || location.box.bien.utilisateurId !== userId) {
    return { success: false, error: "Location introuvable." };
  }

  const bool = (key: string) => formData.get(key) === "true";

  await prisma.location.update({
    where: { id: locationId },
    data: {
      renouvellementAuto: bool("renouvellementAuto"),
      relanceActive: bool("relanceActive"),
      avisLoyerAuto: bool("avisLoyerAuto"),
      quittanceAuto: bool("quittanceAuto"),
    },
  });

  revalidatePath(`/locataires/${locataireId}`);
  return { success: true };
}

export async function creerEtatDesLieux(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const locationId = Number(formData.get("locationId"));
  const type = String(formData.get("type") ?? "").trim();
  const dateRaw = String(formData.get("date") ?? "").trim();
  const etatGeneral = String(formData.get("etatGeneral") ?? "").trim();
  const cles = String(formData.get("cles") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!Number.isInteger(locationId) || locationId <= 0) return { success: false, error: "Location invalide." };
  if (!["entree", "sortie"].includes(type)) return { success: false, error: "Type invalide." };
  if (!dateRaw) return { success: false, error: "Date requise." };

  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { box: { include: { bien: { select: { utilisateurId: true } } } } },
  });
  if (!location || location.box.bien.utilisateurId !== userId) {
    return { success: false, error: "Location introuvable." };
  }

  const contenu = JSON.stringify({ etatGeneral, cles, notes });

  await prisma.etatDesLieux.create({
    data: { locationId, type, date: new Date(dateRaw), contenu },
  });

  revalidatePath(`/locataires/${location.locataireId}`);
  return { success: true };
}

export async function modifierMatchingInputs(
  locationId: number,
  matchingInputs: string[],
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Non authentifié." };
  const userId = parseInt(session.user.id);

  const location = await prisma.location.findUnique({
    where: { id: locationId },
    include: { box: { include: { bien: { select: { utilisateurId: true } } } } },
  });
  if (!location || location.box.bien.utilisateurId !== userId) {
    return { success: false, error: "Location introuvable." };
  }

  const motsCles = [...new Set(matchingInputs.map((m) => m.trim()).filter(Boolean))];

  await prisma.location.update({
    where: { id: locationId },
    data: { matchingInputs: motsCles },
  });

  revalidatePath(`/locataires/${location.locataireId}`);
  return { success: true };
}
