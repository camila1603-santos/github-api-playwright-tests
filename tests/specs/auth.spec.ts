import { test, expect } from "../../src/fixtures/github.fixtures";
import { ApiAssertions } from "../../src/assertions/api.assertions";
import { getEnvConfig } from "../../src/config/env.config";

test.describe("GitHub API | Autenticação", () => {
  test("retorna usuário autenticado com login e id", async ({ github }) => {
    const user = await github.usersApi.getAuthenticatedUser();

    ApiAssertions.expectNonEmptyString(user.login, "login");
    expect(typeof user.id).toBe("number");
    expect(user.id).toBeGreaterThan(0);

    console.log(`Usuário autenticado: ${user.login} (ID: ${user.id})`);
  });

  test("retorna 401 com token inválido", async ({ request }) => {
    const config = getEnvConfig();

    // Se você definiu baseURL no playwright.config.ts, pode usar só "/user".
    // Aqui mantive explícito com baseUrl do .env para ficar independente do config.
    const response = await request.get(`${config.githubBaseUrl}/user`, {
      headers: {
        Authorization: "Bearer token_invalido_12345",
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    expect(response.status()).toBe(401);
  });
});
