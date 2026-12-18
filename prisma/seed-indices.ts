/**
 * Seed : insère les indices IRL / ICC initiaux dans la table indices_revision.
 * À exécuter une seule fois après la migration (ou via upsert pour idempotence).
 *
 * Usage : npx tsx prisma/seed-indices.ts
 */
// @ts-ignore — ce fichier est exécuté depuis la racine du projet
import "dotenv/config";
// @ts-ignore
import { PrismaClient } from "../src/generated/prisma";
// @ts-ignore
import { INDICES_IRL, INDICES_ICC } from "../src/lib/revision/indices";

const prisma = new PrismaClient();

async function main() {
  const toUpsert = [
    ...INDICES_IRL.map((p) => ({ type: "IRL" as const, ...p })),
    ...INDICES_ICC.map((p) => ({ type: "ICC" as const, ...p })),
  ];

  for (const entry of toUpsert) {
    await prisma.indiceRevision.upsert({
      where: { type_annee_trimestre: { type: entry.type, annee: entry.annee, trimestre: entry.trimestre } },
      create: { type: entry.type, annee: entry.annee, trimestre: entry.trimestre, valeur: entry.valeur },
      update: { valeur: entry.valeur },
    });
  }

  console.log(`✅ ${toUpsert.length} indices seedés (IRL + ICC)`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
