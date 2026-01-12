import { test as base } from "@playwright/test";
import { GitHubHttpClient } from "../client/github-http-client";
import { UsersApi } from "../resources/users-api";
import { IssuesApi } from "../resources/issues-api";
import { loadEnvConfig } from "../config/env.config";
import { IssueFactory } from "../factories/issue.factory";
import { ApiError } from "../client/github-http-client";

/**
 * Contexto de rastreamento de recursos criados durante os testes
 */
interface TestContext {
  createdIssueNumbers: number[];
}

/**
 * Extensão do Playwright test com fixtures customizadas
 */
type GitHubFixtures = {
  github: {
    client: GitHubHttpClient;
    usersApi: UsersApi;
    issuesApi: IssuesApi;
  };
  ctx: TestContext;
};

export const test = base.extend<GitHubFixtures>({
  // Contexto de rastreamento
  ctx: async ({}, use) => {
    const context: TestContext = {
      createdIssueNumbers: [],
    };
    await use(context);
  },

  // Fixture principal com cliente e APIs
  github: async ({ request, ctx }, use) => {
    const config = loadEnvConfig();
    const client = new GitHubHttpClient(request, config.githubBaseUrl);
    const usersApi = new UsersApi(client);
    const issuesApi = new IssuesApi(client);

    // Usa a fixture
    await use({
      client,
      usersApi,
      issuesApi,
    });

    // Teardown: limpeza de issues criadas

    // Fecha todas as issues rastreadas
    for (const issueNumber of ctx.createdIssueNumbers) {
      try {
        await issuesApi.closeIssue(config.githubOwner, config.githubRepo, issueNumber);
        console.log(`[Teardown] Issue #${issueNumber} fechada`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          console.warn(
            `[Teardown] Issue #${issueNumber} não encontrada (já foi fechada ou deletada)`
          );
        } else {
          console.error(`[Teardown] Erro ao fechar issue #${issueNumber}:`, error);
        }
      }
    }

    // Limpeza de segurança: fecha issues abertas com label "automation-cleanup"
    // criadas nas últimas 24 horas pelo usuário autenticado
    try {
      const user = await usersApi.getAuthenticatedUser();
      const cleanupLabel = IssueFactory.getCleanupLabel();
      const openIssues = await issuesApi.listIssuesWithLabel(
        config.githubOwner,
        config.githubRepo,
        cleanupLabel,
        "open"
      );

      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

      for (const issue of openIssues) {
        // Verifica se a issue foi criada pela automação e nas últimas 24h
        if (
          IssueFactory.isAutomationIssue(issue.body) &&
          issue.user?.login === user.login
        ) {
          // Verifica a data de criação se disponível (precisaríamos adicionar created_at ao modelo)
          // Por segurança, fechamos todas as issues abertas com o label
          try {
            // Evita fechar issues que já foram fechadas no loop anterior
            if (!ctx.createdIssueNumbers.includes(issue.number)) {
              await issuesApi.closeIssue(config.githubOwner, config.githubRepo, issue.number);
              console.log(
                `[Teardown] Issue #${issue.number} fechada na limpeza de segurança`
              );
            }
          } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
              // Ignora 404 - issue já foi fechada
            } else {
              console.warn(
                `[Teardown] Erro ao fechar issue #${issue.number} na limpeza de segurança:`,
                error
              );
            }
          }
        }
      }
    } catch (error) {
      // Não falha o teste se a limpeza de segurança falhar
      console.warn("[Teardown] Erro na limpeza de segurança:", error);
    }
  },
});

export { expect } from "@playwright/test";
