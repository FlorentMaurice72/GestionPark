import { vi, describe, it, expect, beforeEach } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    location: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

import { marquerDepotVerse, enregistrerRestitution } from "@/lib/locations/depot-garantie";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const mockAuth = vi.mocked(auth);
const mockFindUnique = vi.mocked(prisma.location.findUnique);
const mockUpdate = vi.mocked(prisma.location.update);

function fd(entries: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.append(k, v);
  return f;
}

const locationOwned = {
  id: 1,
  depotGarantieVerse: false,
  depotGarantieRestitue: false,
  box: { bien: { utilisateurId: 42 } },
};

beforeEach(() => {
  vi.clearAllMocks();
  mockAuth.mockResolvedValue({ user: { id: "42" } } as never);
  mockFindUnique.mockResolvedValue(locationOwned as never);
  mockUpdate.mockResolvedValue({} as never);
});

// ─── marquerDepotVerse ─────────────────────────────────────────────────────────

describe("marquerDepotVerse — auth et ownership", () => {
  it("rejette si non authentifié", async () => {
    mockAuth.mockResolvedValue(null as never);
    const r = await marquerDepotVerse({} as never, fd({ locationId: "1", locataireId: "10" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/non authentifié/i);
  });

  it("rejette si location introuvable ou appartient à un autre", async () => {
    mockFindUnique.mockResolvedValue(null as never);
    const r = await marquerDepotVerse({} as never, fd({ locationId: "1", locataireId: "10" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/location introuvable/i);
  });

  it("rejette si locationId invalide", async () => {
    const r = await marquerDepotVerse({} as never, fd({ locationId: "0", locataireId: "10" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/location invalide/i);
  });
});

describe("marquerDepotVerse — idempotence", () => {
  it("rejette si dépôt déjà marqué comme versé", async () => {
    mockFindUnique.mockResolvedValue({ ...locationOwned, depotGarantieVerse: true } as never);
    const r = await marquerDepotVerse({} as never, fd({ locationId: "1", locataireId: "10" }));
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/déjà marqué/i);
  });
});

describe("marquerDepotVerse — happy path", () => {
  it("met à jour la location et retourne success:true", async () => {
    const r = await marquerDepotVerse({} as never, fd({ locationId: "1", locataireId: "10" }));
    expect(r.success).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 1 },
      data: expect.objectContaining({ depotGarantieVerse: true }),
    });
  });

  it("appelle revalidatePath pour le locataire", async () => {
    await marquerDepotVerse({} as never, fd({ locationId: "1", locataireId: "10" }));
    expect(revalidatePath).toHaveBeenCalledWith("/locataires/10");
  });
});

// ─── enregistrerRestitution ───────────────────────────────────────────────────

describe("enregistrerRestitution — validation", () => {
  it("rejette si montant restitué négatif", async () => {
    const r = await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "-1", montantRetenu: "0" }),
    );
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/montant restitué invalide/i);
  });

  it("rejette si retenu > 0 sans motif", async () => {
    const r = await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "400", montantRetenu: "100" }),
    );
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/motif de retenue requis/i);
  });
});

describe("enregistrerRestitution — auth et ownership", () => {
  it("rejette si non authentifié", async () => {
    mockAuth.mockResolvedValue(null as never);
    const r = await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "500", montantRetenu: "0" }),
    );
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/non authentifié/i);
  });

  it("rejette si dépôt déjà restitué (idempotence)", async () => {
    mockFindUnique.mockResolvedValue({ ...locationOwned, depotGarantieRestitue: true } as never);
    const r = await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "500", montantRetenu: "0" }),
    );
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/déjà restitué/i);
  });
});

describe("enregistrerRestitution — happy path", () => {
  it("restitution totale sans retenue", async () => {
    const r = await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "500", montantRetenu: "0" }),
    );
    expect(r.success).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 1 },
      data: expect.objectContaining({
        depotGarantieRestitue: true,
        depotGarantieRestitueMontant: 500,
        depotGarantieRetenuMontant: null,
        depotGarantieRetenuMotif: null,
      }),
    });
  });

  it("restitution partielle avec retenue et motif", async () => {
    const r = await enregistrerRestitution(
      {} as never,
      fd({
        locationId: "1",
        locataireId: "10",
        montantRestitue: "400",
        montantRetenu: "100",
        motifRetenu: "Dégradations box",
      }),
    );
    expect(r.success).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: 1 },
      data: expect.objectContaining({
        depotGarantieRestitue: true,
        depotGarantieRestitueMontant: 400,
        depotGarantieRetenuMontant: 100,
        depotGarantieRetenuMotif: "Dégradations box",
      }),
    });
  });

  it("appelle revalidatePath pour le locataire", async () => {
    await enregistrerRestitution(
      {} as never,
      fd({ locationId: "1", locataireId: "10", montantRestitue: "500", montantRetenu: "0" }),
    );
    expect(revalidatePath).toHaveBeenCalledWith("/locataires/10");
  });
});
