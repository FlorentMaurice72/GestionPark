import { describe, it, expect } from "vitest";
import { joursDansMois, calculerProrataEntree, calculerProrataSortie, aProrataEntree } from "@/lib/prorata";

describe("joursDansMois", () => {
  it("retourne 31 pour janvier", () => expect(joursDansMois(2024, 1)).toBe(31));
  it("retourne 28 pour février 2023 (non bissextile)", () => expect(joursDansMois(2023, 2)).toBe(28));
  it("retourne 29 pour février 2024 (bissextile)", () => expect(joursDansMois(2024, 2)).toBe(29));
  it("retourne 30 pour avril", () => expect(joursDansMois(2024, 4)).toBe(30));
  it("retourne 31 pour décembre", () => expect(joursDansMois(2024, 12)).toBe(31));
});

describe("calculerProrataEntree", () => {
  it("retourne le loyer complet si entrée le 1er", () => {
    const date = new Date("2024-03-01T00:00:00Z");
    expect(calculerProrataEntree(date, 500)).toBe(500);
  });

  it("calcule correctement pour une entrée le 15 mars (31j)", () => {
    // 31 - 15 + 1 = 17 jours restants sur 31
    const date = new Date("2024-03-15T00:00:00Z");
    expect(calculerProrataEntree(date, 620)).toBe(Math.round(620 * 17 / 31 * 100) / 100);
  });

  it("calcule correctement pour une entrée le 16 en mois de 30j", () => {
    // 30 - 16 + 1 = 15 jours restants sur 30
    const date = new Date("2024-04-16T00:00:00Z");
    expect(calculerProrataEntree(date, 600)).toBe(Math.round(600 * 15 / 30 * 100) / 100);
  });

  it("retourne le loyer d'un jour pour entrée le dernier jour", () => {
    // 31 - 31 + 1 = 1 jour restant sur 31
    const date = new Date("2024-01-31T00:00:00Z");
    expect(calculerProrataEntree(date, 310)).toBe(Math.round(310 * 1 / 31 * 100) / 100);
  });

  it("arrondit à 2 décimales", () => {
    const date = new Date("2024-03-10T00:00:00Z");
    const result = calculerProrataEntree(date, 500);
    expect(result).toBe(Math.round(result * 100) / 100);
    // 31 - 10 + 1 = 22 jours / 31 : 500 * 22/31 ≈ 354.84
    expect(result).toBeCloseTo(354.84, 1);
  });

  it("calcule correctement en février bissextile (29j)", () => {
    // Entrée le 15 février 2024 : 29 - 15 + 1 = 15 jours / 29
    const date = new Date("2024-02-15T00:00:00Z");
    expect(calculerProrataEntree(date, 580)).toBe(Math.round(580 * 15 / 29 * 100) / 100);
  });
});

describe("calculerProrataSortie", () => {
  it("calcule pour le 15 mars (31j)", () => {
    // 15 jours / 31
    const date = new Date("2024-03-15T00:00:00Z");
    expect(calculerProrataSortie(date, 620)).toBe(Math.round(620 * 15 / 31 * 100) / 100);
  });

  it("retourne le loyer complet pour sortie le dernier jour", () => {
    // 31/31 = 1 → loyer complet
    const date = new Date("2024-01-31T00:00:00Z");
    expect(calculerProrataSortie(date, 500)).toBe(500);
  });

  it("retourne le loyer d'un jour pour sortie le 1er", () => {
    const date = new Date("2024-04-01T00:00:00Z");
    expect(calculerProrataSortie(date, 300)).toBe(Math.round(300 * 1 / 30 * 100) / 100);
  });
});

describe("aProrataEntree", () => {
  it("retourne false si entrée le 1er", () => {
    expect(aProrataEntree(new Date("2024-03-01T00:00:00Z"))).toBe(false);
  });

  it("retourne true si entrée après le 1er", () => {
    expect(aProrataEntree(new Date("2024-03-15T00:00:00Z"))).toBe(true);
    expect(aProrataEntree(new Date("2024-03-31T00:00:00Z"))).toBe(true);
  });
});
