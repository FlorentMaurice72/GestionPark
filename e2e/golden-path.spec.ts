/**
 * Parcours golden path GestionPark
 *
 * Prérequis :
 *   1. Instance accessible : PLAYWRIGHT_BASE_URL=https://...
 *   2. Compte test : PLAYWRIGHT_EMAIL + PLAYWRIGHT_PASSWORD
 *   3. Exécuter le setup d'abord : npx playwright test auth.setup.ts
 *
 * Lancement complet :
 *   PLAYWRIGHT_BASE_URL=https://gestionpark.vercel.app \
 *   PLAYWRIGHT_EMAIL=test@example.com \
 *   PLAYWRIGHT_PASSWORD=secret \
 *   npx playwright test
 */
import { test, expect } from "@playwright/test";
import { AUTH_FILE } from "./auth.setup";

test.use({ storageState: AUTH_FILE });

// ─── 1. Dashboard accessible ─────────────────────────────────────────────────

test("le dashboard se charge sans erreur", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /tableau de bord|bienvenue/i })).toBeVisible({ timeout: 8_000 });
  await expect(page.locator("text=500 Internal Server Error")).not.toBeVisible();
});

// ─── 2. Navigation — pages clés ──────────────────────────────────────────────

test("la page locataires se charge", async ({ page }) => {
  await page.goto("/locataires");
  await expect(page).toHaveURL(/locataires/);
  await expect(page.getByRole("heading", { name: /locataires/i })).toBeVisible();
});

test("la page loyers se charge", async ({ page }) => {
  await page.goto("/loyers");
  await expect(page).toHaveURL(/loyers/);
  await expect(page.getByRole("heading", { name: /loyers/i })).toBeVisible();
});

test("la page finances se charge", async ({ page }) => {
  await page.goto("/finances");
  await expect(page).toHaveURL(/finances/);
  // Pas d'erreur serveur
  await expect(page.locator("text=500")).not.toBeVisible();
});

// ─── 3. Enregistrer un paiement ──────────────────────────────────────────────

test("enregistrement d'un paiement sur un locataire actif", async ({ page }) => {
  await page.goto("/locataires");

  // Trouver le premier locataire actif dans la liste
  const premierLienLocataire = page.locator("a[href^='/locataires/']").first();
  await expect(premierLienLocataire).toBeVisible({ timeout: 6_000 });
  await premierLienLocataire.click();

  await expect(page).toHaveURL(/\/locataires\/\d+/);

  // Chercher le formulaire de paiement (mois en cours)
  const boutonAjouter = page.getByRole("button", { name: /ajouter.*paiement|enregistrer.*paiement/i });
  if (!(await boutonAjouter.isVisible())) {
    // Certains mois peuvent être déjà payés — test conditionnel
    test.info().annotations.push({ type: "skip_reason", description: "Pas de bouton ajout paiement visible (mois déjà payé ?)" });
    return;
  }

  await boutonAjouter.click();

  // Remplir le montant
  const champMontant = page.getByLabel(/montant/i).first();
  await champMontant.fill("500");

  // Remplir la date
  const champDate = page.getByLabel(/date/i).first();
  const today = new Date().toISOString().split("T")[0];
  await champDate.fill(today);

  await page.getByRole("button", { name: /enregistrer|confirmer/i }).click();

  // La page doit se rafraîchir sans erreur
  await expect(page.locator("text=Erreur")).not.toBeVisible({ timeout: 5_000 });
});

// ─── 4. Accès à une quittance ─────────────────────────────────────────────────

test("génération d'une quittance PDF via l'API", async ({ page }) => {
  // Naviguer vers un locataire et trouver un lien quittance
  await page.goto("/locataires");
  const premierLienLocataire = page.locator("a[href^='/locataires/']").first();
  await expect(premierLienLocataire).toBeVisible({ timeout: 6_000 });

  const href = await premierLienLocataire.getAttribute("href");
  const locataireId = href?.split("/").pop();
  if (!locataireId) return;

  await page.goto(`/locataires/${locataireId}`);

  // Chercher un lien quittance ou bouton téléchargement
  const lienQuittance = page
    .getByRole("link", { name: /quittance/i })
    .or(page.getByRole("button", { name: /quittance/i }))
    .first();

  if (!(await lienQuittance.isVisible())) {
    test.info().annotations.push({ type: "skip_reason", description: "Aucune quittance disponible pour ce locataire" });
    return;
  }

  // Vérifier que le lien pointe vers /api/quittance (pas d'erreur 500)
  const quittanceHref = await lienQuittance.getAttribute("href");
  if (quittanceHref) {
    const response = await page.request.get(quittanceHref);
    expect(response.status()).toBeLessThan(500);
  }
});

// ─── 5. Protection des routes — déconnexion ───────────────────────────────────

test("les routes protégées redirigent vers /login après déconnexion", async ({ browser }) => {
  // Nouveau contexte SANS cookie d'auth
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  await page.goto("/locataires");
  await expect(page).toHaveURL(/\/login/, { timeout: 8_000 });

  await ctx.close();
});
