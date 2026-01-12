import { expect, APIResponse } from "@playwright/test";
import { Issue } from "../models/issue.model";

/**
 * Helpers para asserções de API
 */
export class ApiAssertions {
  /**
   * Verifica se o status da resposta é o esperado
   */
  static expectStatus(response: APIResponse, expectedStatus: number): void {
    expect(response.status()).toBe(expectedStatus);
  }

  /**
   * Verifica se a resposta contém JSON e retorna o body parseado.
   * Se o parse falhar, lança um erro com um trecho do body para facilitar o debug.
   */
  static async expectJson<T>(response: APIResponse): Promise<T> {
    const contentType = response.headers()["content-type"] ?? "";
    expect(contentType).toContain("application/json");

    try {
      return (await response.json()) as T;
    } catch {
      const raw = await response.text();
      throw new Error(
        `Resposta não era um JSON válido (Content-Type: "${contentType}"). ` +
          `Body (primeiros 300 chars): ${raw.slice(0, 300)}`
      );
    }
  }

  /**
   * Verifica se o valor é uma string não vazia (não nula, não undefined e não só espaços).
   */
  static expectNonEmptyString(value: unknown, fieldName: string): asserts value is string {
    expect(value, `${fieldName} deve estar definido`).toBeDefined();
    expect(typeof value, `${fieldName} deve ser do tipo string`).toBe("string");

    const strValue = value as string;
    expect(strValue, `${fieldName} não pode ser vazio`).not.toBe("");
    expect(strValue.trim().length, `${fieldName} não pode conter apenas espaços`).toBeGreaterThan(0);
  }

  /**
   * Valida a estrutura básica de uma Issue
   * (campos mínimos necessários para os testes).
   */
  static expectIssueShape(issue: unknown): asserts issue is Issue {
    expect(issue, "Issue deve estar definida").toBeDefined();
    expect(issue, "Issue não pode ser null").not.toBeNull();
    expect(typeof issue, "Issue deve ser um objeto").toBe("object");

    const issueObj = issue as Record<string, unknown>;

    // id
    expect(issueObj.id, "id deve estar definido").toBeDefined();
    expect(typeof issueObj.id, "id deve ser number").toBe("number");

    // number
    expect(issueObj.number, "number deve estar definido").toBeDefined();
    expect(typeof issueObj.number, "number deve ser number").toBe("number");

    // title
    this.expectNonEmptyString(issueObj.title, "title");

    // state
    this.expectNonEmptyString(issueObj.state, "state");
    expect(issueObj.state, "state deve ser 'open' ou 'closed'").toMatch(/^(open|closed)$/);
  }
}
