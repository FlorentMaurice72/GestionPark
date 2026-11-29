import type { Session } from "next-auth";

export class NonAuthentifie extends Error {
  constructor() {
    super("Non authentifié.");
  }
}

export function getUserIdOrThrow(session: Session | null): number {
  const id = parseInt(session?.user?.id ?? "");
  if (!session?.user?.id || isNaN(id)) throw new NonAuthentifie();
  return id;
}
