import { prisma } from "@/lib/prisma";

export type StatutTuile = "vacant" | "loue_ok" | "loue_impaye" | "loue_preavis";

export interface TuileBox {
  boxId: number;
  bienId: number;
  bienNom: string;
  boxNumero: string;
  superficie: number;
  statutTuile: StatutTuile;
  statutTuileSansImport: StatutTuile;
  locationId: number | null;
  locataireId: number | null;
  locataireNom: string | null;
  locatairePrenom: string | null;
  locataireEmail: string | null;
  loyerActuel: number | null;
  montantRecu: number | null;
  dateEntree: Date | null;
  dateFin: Date | null;
  codeAcces: string | null;
  numeroBadge: string | null;
  typeBail: string | null;
  moyenPaiement: string | null;
  groupeBailId: string | null;
  niveauRelance: number | null;
}

export interface GrilleBien {
  bienId: number;
  bienNom: string;
  boxes: TuileBox[];
}

const EPSILON = 0.005;

function calcStatut(
  location: { dateFin: Date | null; loyerActuel: number; montantRecu: number } | null,
  importFaitCeMois: boolean,
  today: Date,
): StatutTuile {
  if (!location) return "vacant";
  const limite30j = new Date(today);
  limite30j.setDate(limite30j.getDate() + 30);
  if (location.dateFin && location.dateFin <= limite30j) return "loue_preavis";
  if (importFaitCeMois && location.montantRecu < location.loyerActuel - EPSILON) return "loue_impaye";
  return "loue_ok";
}

export async function getGrilleParcData(
  userId: number,
  mois: number,
  annee: number,
  importFaitCeMois: boolean,
): Promise<GrilleBien[]> {
  const today = new Date();
  const debutMois = new Date(annee, mois - 1, 1);

  const biens = await prisma.bien.findMany({
    where: { statut: "actif", utilisateurId: userId },
    orderBy: { nom: "asc" },
    include: {
      boxes: {
        orderBy: { numero: "asc" },
        include: {
          locations: {
            where: { statut: "actif" },
            take: 1,
            include: {
              locataire: {
                select: { id: true, nom: true, prenom: true, email: true, telephone: true, anonymise: true },
              },
              paiements: {
                where: { mois, annee },
                select: { montant: true },
              },
              relances: {
                where: { canal: "email", dateEnvoi: { gte: debutMois } },
                orderBy: { niveau: "desc" },
                take: 1,
                select: { niveau: true },
              },
            },
          },
        },
      },
    },
  });

  return biens.map((bien) => ({
    bienId: bien.id,
    bienNom: bien.nom,
    boxes: bien.boxes.map((box) => {
      const loc = box.locations[0] ?? null;
      const loyerActuel = loc ? loc.loyerActuel.toNumber() : null;
      const montantRecu = loc
        ? loc.paiements.reduce((s, p) => s + p.montant.toNumber(), 0)
        : null;

      const locData =
        loc && loyerActuel !== null && montantRecu !== null
          ? { dateFin: loc.dateFin, loyerActuel, montantRecu }
          : null;

      return {
        boxId: box.id,
        bienId: bien.id,
        bienNom: bien.nom,
        boxNumero: box.numero,
        superficie: box.superficie.toNumber(),
        statutTuile: calcStatut(locData, importFaitCeMois, today),
        statutTuileSansImport: calcStatut(locData, false, today),
        locationId: loc?.id ?? null,
        locataireId: loc?.locataire.id ?? null,
        locataireNom: loc && !loc.locataire.anonymise ? loc.locataire.nom : null,
        locatairePrenom: loc && !loc.locataire.anonymise ? loc.locataire.prenom : null,
        locataireEmail: loc && !loc.locataire.anonymise ? loc.locataire.email : null,
        loyerActuel,
        montantRecu,
        dateEntree: loc?.dateEntree ?? null,
        dateFin: loc?.dateFin ?? null,
        codeAcces: loc?.codeAcces ?? null,
        numeroBadge: loc?.numeroBadge ?? null,
        typeBail: loc?.typeBail ?? null,
        moyenPaiement: loc?.moyenPaiement ?? null,
        groupeBailId: loc?.groupeBailId ?? null,
        niveauRelance: loc?.relances[0]?.niveau ?? null,
      };
    }),
  }));
}
