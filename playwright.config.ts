import { defineConfig, devices } from "@playwright/test";
import { loadEnvConfig } from "./src/config/env.config";

// Carrega e valida variáveis de ambiente
try {
  loadEnvConfig();
} catch (error) {
  console.error("Erro ao carregar configuração de ambiente:", error);
  process.exit(1);
}

/**
 * Configuração do Playwright para testes de API
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests/specs",
  fullyParallel: false, // API tests devem rodar sequencialmente para evitar rate limits
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1, // Usa 1 worker para evitar rate limits do GitHub
  timeout: 30000, // 30 segundos
  reporter: [
    ["list"],
    [
      "html",
      {
        open: "never",
        outputFolder: "playwright-report",
      },
    ],
  ],
  use: {
    baseURL: "https://api.github.com",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "api-tests",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
