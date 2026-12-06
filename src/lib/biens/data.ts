import { prisma } from "@/lib/prisma";
import { calculerMoisImpayesCumules, cleMois } from "@/lib/paiements";

export interface BienListItem {
  id: number;
  nom: string;
  typeBien: string;
  adresseComplete: string;
  nombreBoxesLoues: number;
  nombreBoxesVacants: number;
  nombreBoxesTotal: number;
}

export async function getBiensPageData(userId: number): Promise<BienListItem[]> {
  const biens = await prisma.bien.findMany({
    where: { statut: "actif", utilisateurId: userId },
    include: { boxes: { select: { statut: true } } },
    orderBy: { nom: "asc" },
  });

  return biens.map((bien) => {
    const nombreBoxesLoues = bien.boxes.filter((b) => b.statut === "loué").length;
    return {
      id: bien.id,
      nom: bien.nom,
      typeBien: bien.typeBien,
      adresseComplete: bien.adresseComplete,
      nombreBoxesLoues,
      nombreBoxesVacants: bien.boxes.length - nombreBoxesLoues,
      nombreBoxesTotal: bien.boxes.length,
    };
  });
}

export interface BoxDetail {
  id: number;
  numero: string;
  superficie: number;
  statut: string;
  locataireActuel: string | null;
  locataireId: number | null;
  moisImpayesCumules: number;
}

export interface BienDetail {
  id: number;
  nom: string;
  typeBien: string;
  adresseComplete: string;
  taxeFonciere: number;
  assurance: number;
  montantEmprunt: number | null;
  mensualiteEmprunt: number | null;
  tauxEmprunt: number | null;
  dateDebutEmprunt: Date | null;
  dureeEmprunt: number | null;
  valeurEstimee: number | null;
  boxes: BoxDetail[];
}

export async function getBienDetail(id: number, userId: number): Promise<BienDetail | null> {
  const bien = await prisma.bien.findUnique({
    where: { id, utilisateurId: userId },
    include: {
      boxes: {
        include: {
          locations: {
            where: { statut: "actif" },
            include: {
              locataire: true,
              paiements: { select: { mois: true, annee: true, montant: true } },
            },
            take: 1,
          },
        },
        orderBy: { numero: "asc" },
      },
    },
  });

  if (!bien) return null;

  return {
    id: bien.id,
    nom: bien.nom,
    typeBien: bien.typeBien,
    adresseComplete: bien.adresseComplete,
    taxeFonciere: bien.taxeFonciere.toNumber(),
    assurance: bien.assurance.toNumber(),
    montantEmprunt: bien.montantEmprunt?.toNumber() ?? null,
    mensualiteEmprunt: bien.mensualiteEmprunt?.toNumber() ?? null,
    tauxEmprunt: bien.tauxEmprunt?.toNumber() ?? null,
    dateDebutEmprunt: bien.dateDebutEmprunt ?? null,
    dureeEmprunt: bien.dureeEmprunt ?? null,
    valeurEstimee: bien.valeurEstimee?.toNumber() ?? null,
    boxes: bien.boxes
      .map((box) => {
        const loc = box.locations[0];
        let moisImpayesCumules = 0;
        if (loc) {
          const sommesParMois = new Map<string, number>();
          for (const p of loc.paiements) {
            const cle = cleMois(p.annee, p.mois);
            sommesParMois.set(cle, (sommesParMois.get(cle) ?? 0) + p.montant.toNumber());
          }
          moisImpayesCumules = calculerMoisImpayesCumules(loc.dateEntree, loc.loyerActuel.toNumber(), sommesParMois);
        }
        return {
          id: box.id,
          numero: box.numero,
          superficie: box.superficie.toNumber(),
          statut: box.statut,
          locataireActuel: loc ? `${loc.locataire.nom} ${loc.locataire.prenom}` : null,
          locataireId: loc ? loc.locataire.id : null,
          moisImpayesCumules,
        };
      })
      .sort((a, b) => a.numero.localeCompare(b.numero, "fr", { numeric: true })),
  };
}
