import { defineConfig } from "@playwright/test";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Configuração do Playwright para testes de API
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests/specs",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 30_000,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL: process.env.GITHUB_BASE_URL, // vem do .env
    trace: "on-first-retry",
  },
});

