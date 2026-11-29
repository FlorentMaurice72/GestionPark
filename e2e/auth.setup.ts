/**
 * Setup : authentification préalable, cookie sauvegardé dans storageState.json
 * pour être réutilisé par tous les tests sans re-login.
 *
 * Usage :
 *   PLAYWRIGHT_EMAIL=demo@example.com PLAYWRIGHT_PASSWORD=motdepasse \
 *   npx playwright test --project=setup
 */
import { test as setup, expect } from "@playwright/test";
import path from "path";

export const AUTH_FILE = path.join(__dirname, ".auth/session.json");

setup("authentification", async ({ page }) => {
  const email = process.env.PLAYWRIGHT_EMAIL;
  const password = process.env.PLAYWRIGHT_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Variables PLAYWRIGHT_EMAIL et PLAYWRIGHT_PASSWORD requises.\n" +
      "Exemple : PLAYWRIGHT_EMAIL=demo@test.com PLAYWRIGHT_PASSWORD=secret npx playwright test",
    );
  }

  await page.goto("/login");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/mot de passe/i).fill(password);
  await page.getByRole("button", { name: /connexion/i }).click();

  // Attendre la redirection vers le tableau de bord
  await expect(page).toHaveURL(/\/(dashboard|$)/, { timeout: 10_000 });

  await page.context().storageState({ path: AUTH_FILE });
});
