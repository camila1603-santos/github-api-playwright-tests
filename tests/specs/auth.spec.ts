import { test, expect } from "../../src/fixtures/github.fixtures";
import { ApiAssertions } from "../../src/assertions/api.assertions";
import { loadEnvConfig } from "../../src/config/env.config";

test.describe("GitHub API | Autenticação", () => {
  test("deve retornar usuário autenticado com login e id", async ({ github }) => {
    const user = await github.usersApi.getAuthenticatedUser();

    ApiAssertions.expectNonEmptyString(user.login, "login");
    expect(typeof user.id).toBe("number");
    expect(user.id).toBeGreaterThan(0);

    console.log(`Usuário autenticado: ${user.login} (ID: ${user.id})`);
  });

  test("deve retornar 401 para token inválido", async ({ request }) => {
    const config = loadEnvConfig();

    // Faz requisição diretamente com token inválido (sem usar o cliente que usa token válido)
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
