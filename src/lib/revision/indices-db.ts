import { prisma } from "@/lib/prisma";
import { INDICES_IRL, INDICES_ICC, type IndiceType, type PointIndice } from "./indices";

export async function getIndicesFromDB(type: IndiceType): Promise<PointIndice[]> {
  try {
    const rows = await prisma.indiceRevision.findMany({
      where: { type },
      orderBy: [{ annee: "asc" }, { trimestre: "asc" }],
    });
    if (rows.length > 0) {
      return rows.map((r) => ({
        annee: r.annee,
        trimestre: r.trimestre as 1 | 2 | 3 | 4,
        valeur: Number(r.valeur),
      }));
    }
  } catch {
    // DB unavailable → hardcoded fallback
  }
  return type === "IRL" ? INDICES_IRL : INDICES_ICC;
}

export async function getAllIndicesFromDB(): Promise<{ IRL: PointIndice[]; ICC: PointIndice[] }> {
  const [irl, icc] = await Promise.all([getIndicesFromDB("IRL"), getIndicesFromDB("ICC")]);
  return { IRL: irl, ICC: icc };
}
