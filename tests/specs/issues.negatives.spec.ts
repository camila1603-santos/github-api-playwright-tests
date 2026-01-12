import { test, expect } from "../../src/fixtures/github.fixtures";
import { ApiError } from "../../src/client/github-http-client";
import { getEnvConfig } from "../../src/config/env.config";

test.describe("Issues | Testes Negativos", () => {
  test("retorna 404 ao consultar issue com número inválido", async ({ github }) => {
    const config = getEnvConfig();
    const invalidIssueNumber = 99999999;

    await expect(async () => {
      await github.issuesApi.getIssue(config.githubOwner, config.githubRepo, invalidIssueNumber);
    }).rejects.toMatchObject({ status: 404 });

    // Se quiser validar a mensagem também:
    try {
      await github.issuesApi.getIssue(config.githubOwner, config.githubRepo, invalidIssueNumber);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(404);

      // GitHub costuma retornar "Not Found", mas pode variar.
      expect(apiError.message.toLowerCase()).toContain("not found");
    }
  });

  test("retorna 422 ao tentar criar issue sem título", async ({ github }) => {
    const config = getEnvConfig();

    await expect(async () => {
      // Intencionalmente omite 'title' para testar validação
      await github.issuesApi.createIssue(config.githubOwner, config.githubRepo, {
        body: "Issue sem título - deve falhar",
      } as unknown as { title: string; body: string });
    }).rejects.toMatchObject({ status: 422 });

    // Valida mensagem (pode variar dependendo do payload)
    try {
      await github.issuesApi.createIssue(config.githubOwner, config.githubRepo, {
        body: "Issue sem título - deve falhar",
      } as unknown as { title: string; body: string });
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.status).toBe(422);
      expect(apiError.message.toLowerCase()).toMatch(/invalid|required|title/);
    }
  });
});
