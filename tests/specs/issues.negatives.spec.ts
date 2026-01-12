import { test, expect } from "../../src/fixtures/github.fixtures";
import { ApiError } from "../../src/client/github-http-client";
import { loadEnvConfig } from "../../src/config/env.config";

test.describe("Issues | Testes Negativos", () => {
  test("deve retornar 404 ao consultar issue com número inválido", async ({ github }) => {
    const config = loadEnvConfig();
    const invalidIssueNumber = 99999999;

    try {
      await github.issuesApi.getIssue(
        config.githubOwner,
        config.githubRepo,
        invalidIssueNumber
      );
      // Se chegou aqui, a issue existe (improvável), então falha o teste
      expect(true).toBe(false);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(404);
      expect(apiError.message).toContain("Not Found");
    }
  });

  test("deve retornar 422 ao tentar criar issue sem título", async ({ github }) => {
    const config = loadEnvConfig();

    try {
      // Intencionalmente omite o campo 'title' para testar validação
      await github.issuesApi.createIssue(config.githubOwner, config.githubRepo, {
        body: "Issue sem título - deve falhar",
      } as unknown as { title: string; body: string });
      // Se chegou aqui, a validação não funcionou
      expect(true).toBe(false);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(422);
      expect(apiError.message.toLowerCase()).toMatch(/invalid|required|title/i);
    }
  });
});
