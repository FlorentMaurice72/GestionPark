import { defineConfig, devices } from "@playwright/test";

// URL de l'instance à tester.
// - En CI / staging : PLAYWRIGHT_BASE_URL=https://gestionpark-staging.vercel.app
// - En local : npm run dev, puis PLAYWRIGHT_BASE_URL=http://localhost:3000
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "off",
    screenshot: "only-on-failure",
    // Credentials de test injectés via variables d'environnement
    // (ne jamais mettre de vrais identifiants dans le dépôt)
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          executablePath: process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium",
          args: ["--headless", "--no-sandbox"],
        },
      },
      dependencies: ["setup"],
    },
  ],
});
