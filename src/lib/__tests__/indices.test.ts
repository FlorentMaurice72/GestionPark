import { describe, it, expect } from "vitest";
import { getIndiceAvantDate, getDernierIndice, dernierIndicePerime } from "@/lib/revision/indices";

describe("getIndiceAvantDate — IRL", () => {
  it("retourne le T3 2026 pour une date en novembre 2026", () => {
    const p = getIndiceAvantDate("IRL", new Date("2026-11-01"));
    expect(p).not.toBeNull();
    expect(p!.annee).toBe(2026);
    expect(p!.trimestre).toBe(3);
  });

  it("retourne T2 2026 pour une date exactement au T2 2026 (1er juillet = début T3)", () => {
    // 1er juillet = T3, donc le T3 est <= T3 → retourne T3 2026
    // 30 juin = T2 → retourne T2 2026
    const p = getIndiceAvantDate("IRL", new Date("2026-06-30"));
    expect(p!.annee).toBe(2026);
    expect(p!.trimestre).toBe(2);
  });

  it("retourne null si la date est avant le premier indice connu", () => {
    const p = getIndiceAvantDate("IRL", new Date("2020-01-01"));
    expect(p).toBeNull();
  });

  it("retourne T1 2022 pour une date au T1 2022", () => {
    const p = getIndiceAvantDate("IRL", new Date("2022-03-15"));
    expect(p!.annee).toBe(2022);
    expect(p!.trimestre).toBe(1);
    expect(p!.valeur).toBe(133.93);
  });
});

describe("getIndiceAvantDate — ICC", () => {
  it("retourne le dernier indice ICC connu pour une date future", () => {
    const p = getIndiceAvantDate("ICC", new Date("2026-11-29"));
    expect(p).not.toBeNull();
    expect(p!.annee).toBe(2026);
    expect(p!.trimestre).toBe(2);
    expect(p!.valeur).toBe(2103);
  });

  it("retourne T1 2024 pour une date en mars 2024", () => {
    const p = getIndiceAvantDate("ICC", new Date("2024-03-01"));
    expect(p!.annee).toBe(2024);
    expect(p!.trimestre).toBe(1);
    expect(p!.valeur).toBe(2227);
  });
});

describe("getDernierIndice", () => {
  it("retourne le dernier point IRL", () => {
    const p = getDernierIndice("IRL");
    expect(p).not.toBeNull();
    expect(p!.annee).toBe(2026);
    expect(p!.trimestre).toBe(3);
  });

  it("retourne le dernier point ICC", () => {
    const p = getDernierIndice("ICC");
    expect(p).not.toBeNull();
    expect(p!.annee).toBe(2026);
    expect(p!.trimestre).toBe(2);
  });
});

describe("calcul de révision loyer (formule loyer_ref × indice_nouveau / indice_base)", () => {
  it("révision IRL correcte entre T1 2022 et T1 2023", () => {
    const base = getIndiceAvantDate("IRL", new Date("2022-01-01"))!;
    const nouveau = getIndiceAvantDate("IRL", new Date("2023-01-01"))!;
    const loyer = 500;
    const loyerRevise = Math.round(loyer * nouveau.valeur / base.valeur * 100) / 100;
    // 500 × 138.61 / 133.93 ≈ 517.47
    expect(loyerRevise).toBeCloseTo(517.47, 1);
  });

  it("révision ICC correcte entre T1 2022 et T1 2023", () => {
    const base = getIndiceAvantDate("ICC", new Date("2022-01-01"))!;
    const nouveau = getIndiceAvantDate("ICC", new Date("2023-01-01"))!;
    const loyer = 300;
    const loyerRevise = Math.round(loyer * nouveau.valeur / base.valeur * 100) / 100;
    // 300 × 2077 / 1948 ≈ 319.87
    expect(loyerRevise).toBeCloseTo(319.87, 1);
  });
});
