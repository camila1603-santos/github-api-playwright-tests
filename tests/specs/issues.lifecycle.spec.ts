import { test, expect } from "../../src/fixtures/github.fixtures";
import { ApiAssertions } from "../../src/assertions/api.assertions";
import { IssueFactory } from "../../src/factories/issue.factory";
import { getEnvConfig } from "../../src/config/env.config";
import { Issue } from "../../src/models/issue.model";


test.describe("Issues | Fluxo Completo", () => {
  test("Fluxo completo de Issue: criar → consultar → atualizar → comentar → fechar", async ({
    github,
    ctx,
  }) => {
    const config = getEnvConfig();

    let createdIssue!: Issue;

    // 1. Criar issue
    await test.step("1. Criar issue com label automation-cleanup", async () => {
      const payload = IssueFactory.create();
      createdIssue = await github.issuesApi.createIssue(config.githubOwner, config.githubRepo, payload);

      ApiAssertions.expectIssueShape(createdIssue);
      expect(createdIssue.title).toBe(payload.title);
      expect(createdIssue.body ?? "").toContain("[automation]");
      expect(createdIssue.state).toBe("open");

      // Labels podem vir como string[] ou objects dependendo do model;
      // assumindo model com { name: string }.
      expect(createdIssue.labels?.some((label) => label.name === IssueFactory.getCleanupLabel())).toBe(true);

      // Rastreia para cleanup
      ctx.createdIssueNumbers.push(createdIssue.number);

      // Anexa request/response para o relatório
      await test.info().attach("create-issue-request", {
        body: JSON.stringify(payload, null, 2),
        contentType: "application/json",
      });
      await test.info().attach("create-issue-response", {
        body: JSON.stringify(createdIssue, null, 2),
        contentType: "application/json",
      });

      console.log(`Issue criada: #${createdIssue.number} - ${createdIssue.title}`);
    });

    // 2. Consultar issue
    await test.step("2. Consultar issue e validar campos", async () => {
      const retrievedIssue = await github.issuesApi.getIssue(
        config.githubOwner,
        config.githubRepo,
        createdIssue.number
      );

      ApiAssertions.expectIssueShape(retrievedIssue);
      expect(retrievedIssue.id).toBe(createdIssue.id);
      expect(retrievedIssue.number).toBe(createdIssue.number);
      expect(retrievedIssue.title).toBe(createdIssue.title);
      expect(retrievedIssue.state).toBe("open");
    });

    // 3. Atualizar issue
    await test.step("3. Atualizar título e body da issue", async () => {
      const updatePayload = IssueFactory.createUpdate({
        title: `Issue Atualizada - ${new Date().toISOString()}`,
        body: "[automation] Issue atualizada durante teste automatizado",
      });

      const updatedIssue = await github.issuesApi.updateIssue(
        config.githubOwner,
        config.githubRepo,
        createdIssue.number,
        updatePayload
      );

      ApiAssertions.expectIssueShape(updatedIssue);
      expect(updatedIssue.number).toBe(createdIssue.number);
      expect(updatedIssue.title).toBe(updatePayload.title);
      expect(updatedIssue.body ?? "").toBe(updatePayload.body);
      expect(updatedIssue.state).toBe("open");

      // Anexa request/response para o relatório
      await test.info().attach("update-issue-request", {
        body: JSON.stringify(updatePayload, null, 2),
        contentType: "application/json",
      });
      await test.info().attach("update-issue-response", {
        body: JSON.stringify(updatedIssue, null, 2),
        contentType: "application/json",
      });

      // Atualiza a referência local
      createdIssue = updatedIssue;
    });

    // 4. Comentar issue
    await test.step("4. Criar comentário na issue e validar", async () => {
      const commentBody = `[automation] Comentário de teste criado em ${new Date().toISOString()}`;

      const comment = await github.issuesApi.commentIssue(
        config.githubOwner,
        config.githubRepo,
        createdIssue.number,
        { body: commentBody }
      );

      expect(comment.id).toBeDefined();
      expect(typeof comment.id).toBe("number");
      expect(comment.body).toBe(commentBody);

      // Valida que o comentário existe na listagem
      const comments = await github.issuesApi.listIssueComments(
        config.githubOwner,
        config.githubRepo,
        createdIssue.number
      );

      expect(comments.length).toBeGreaterThan(0);
      const foundComment = comments.find((c) => c.id === comment.id);
      expect(foundComment, "Comentário criado não foi encontrado na listagem").toBeDefined();
      expect(foundComment?.body).toBe(commentBody);
    });

    // 5. Fechar issue
    await test.step("5. Fechar issue e validar estado", async () => {
      const closedIssue = await github.issuesApi.closeIssue(
        config.githubOwner,
        config.githubRepo,
        createdIssue.number
      );

      ApiAssertions.expectIssueShape(closedIssue);
      expect(closedIssue.number).toBe(createdIssue.number);
      expect(closedIssue.state).toBe("closed");
    });
  });
});
