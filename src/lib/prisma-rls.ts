import { prisma } from "@/lib/prisma";
import type { PrismaClient } from "@/generated/prisma/client";

// Client transaction Prisma sans méthodes de niveau top (transaction, connect…)
type TransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

/**
 * Exécute fn() dans une transaction Prisma avec le paramètre de session
 * "app.current_user_id" positionné, ce qui active les policies RLS.
 *
 * Usage :
 *   const biens = await withRLS(userId, (db) => db.bien.findMany());
 *
 * Les Server Actions existantes n'utilisent pas withRLS et continuent
 * de fonctionner via le bypass (setting vide → toutes les lignes accessibles).
 * La migration progressive consiste à adopter withRLS dans toutes les actions.
 */
export async function withRLS<T>(
  userId: number,
  fn: (db: TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_user_id', ${userId.toString()}, true)`;
    return fn(tx);
  });
}
