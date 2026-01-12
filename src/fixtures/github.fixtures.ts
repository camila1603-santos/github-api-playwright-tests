import { test as base, expect } from "@playwright/test";
import { GitHubHttpClient, ApiError } from "../client/github-http-client";
import { UsersApi } from "../resources/users-api";
import { IssuesApi } from "../resources/issues-api";
import { getEnvConfig } from "../config/env.config";


interface TestContext {
  createdIssueNumbers: number[];
}

type GitHubFixtures = {
  github: {
    client: GitHubHttpClient;
    usersApi: UsersApi;
    issuesApi: IssuesApi;
  };
  ctx: TestContext;
};

export const test = base.extend<GitHubFixtures>({
  ctx: async ({}, use) => {
    await use({ createdIssueNumbers: [] });
  },

  github: async ({ request, ctx }, use) => {
    const config = getEnvConfig();

    const client = new GitHubHttpClient(request, {
      baseUrl: config.githubBaseUrl,
      token: config.githubToken,
    });

    const usersApi = new UsersApi(client);
    const issuesApi = new IssuesApi(client);

    await use({ client, usersApi, issuesApi });

    // Teardown: fecha issues rastreadas
    for (const issueNumber of ctx.createdIssueNumbers) {
      try {
        await issuesApi.closeIssue(config.githubOwner, config.githubRepo, issueNumber);
        console.log(`[Teardown] Issue #${issueNumber} fechada`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          console.warn(`[Teardown] Issue #${issueNumber} não encontrada`);
        } else {
          console.error(`[Teardown] Erro ao fechar issue #${issueNumber}:`, error);
        }
      }
    }

    // Limpeza de segurança (opcional)...
  },
});

export { expect };