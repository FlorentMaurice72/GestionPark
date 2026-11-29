import { vi, describe, it, expect, beforeEach } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    location: { findFirst: vi.fn() },
    paiement: { create: vi.fn() },
  },
}));

import { creerPaiement } from "@/lib/loyers/actions";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const mockAuth = vi.mocked(auth);
const mockFindFirst = vi.mocked(prisma.location.findFirst);
const mockCreate = vi.mocked(prisma.paiement.create);

function fd(entries: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.append(k, v);
  return f;
}

const VALID_FORM = {
  locationId: "1",
  mois: "11",
  annee: "2026",
  montant: "500",
  datePaiement: "2026-11-15",
  mode: "virement",
};

beforeEach(() => {
  vi.clearAllMocks();
  mockAuth.mockResolvedValue({ user: { id: "42" } } as never);
  mockFindFirst.mockResolvedValue({ id: 1 } as never);
  mockCreate.mockResolvedValue({} as never);
});

describe("creerPaiement — validation des entrées", () => {
  it("rejette un locationId invalide", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, locationId: "0" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/location invalide/i);
  });

  it("rejette un mois hors plage", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, mois: "13" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/mois invalide/i);
  });

  it("rejette une année avant 2000", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, annee: "1999" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/année invalide/i);
  });

  it("rejette un montant négatif", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, montant: "-1" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/montant invalide/i);
  });

  it("rejette un montant zéro", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, montant: "0" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/montant invalide/i);
  });

  it("rejette une date invalide", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, datePaiement: "pas-une-date" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/date invalide/i);
  });

  it("rejette un mode vide", async () => {
    const r = await creerPaiement({} as never, fd({ ...VALID_FORM, mode: "   " }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/mode de paiement requis/i);
  });
});

describe("creerPaiement — auth et ownership", () => {
  it("rejette si non authentifié", async () => {
    mockAuth.mockResolvedValue(null as never);
    const r = await creerPaiement({} as never, fd(VALID_FORM));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/non authentifié/i);
  });

  it("rejette si location appartient à un autre utilisateur", async () => {
    mockFindFirst.mockResolvedValue(null as never);
    const r = await creerPaiement({} as never, fd(VALID_FORM));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/location introuvable/i);
  });
});

describe("creerPaiement — happy path", () => {
  it("crée le paiement et retourne success:true", async () => {
    const r = await creerPaiement({} as never, fd(VALID_FORM));
    expect(r.success).toBe(true);
    expect(r.error).toBeUndefined();
    expect(mockCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ locationId: 1, mois: 11, annee: 2026, montant: 500, mode: "virement" }),
    });
  });

  it("appelle revalidatePath('/loyers')", async () => {
    await creerPaiement({} as never, fd(VALID_FORM));
    expect(revalidatePath).toHaveBeenCalledWith("/loyers");
  });

  it("requête prisma.location.findFirst avec l'userId de la session", async () => {
    await creerPaiement({} as never, fd(VALID_FORM));
    expect(mockFindFirst).toHaveBeenCalledWith({
      where: { id: 1, box: { bien: { utilisateurId: 42 } } },
    });
  });
});
