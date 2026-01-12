import { expect } from "@playwright/test";
import { APIResponse } from "@playwright/test";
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
   * Verifica se a resposta contém JSON válido
   */
  static async expectJson<T>(response: APIResponse): Promise<T> {
    const contentType = response.headers()["content-type"] || "";
    expect(contentType).toMatch(/application\/json/);
    return response.json() as Promise<T>;
  }

  /**
   * Verifica se o valor é uma string não vazia
   */
  static expectNonEmptyString(value: unknown, fieldName: string): asserts value is string {
    expect(value).toBeDefined();
    expect(typeof value).toBe("string");
    const strValue = value as string;
    expect(strValue).not.toBe("");
    expect(strValue.trim().length).toBeGreaterThan(0);
  }

  /**
   * Valida a estrutura básica de uma Issue
   */
  static expectIssueShape(issue: unknown): asserts issue is Issue {
    expect(issue).toBeDefined();
    expect(typeof issue).toBe("object");

    const issueObj = issue as Record<string, unknown>;

    // Valida campos obrigatórios
    expect(issueObj.id).toBeDefined();
    expect(typeof issueObj.id).toBe("number");

    expect(issueObj.number).toBeDefined();
    expect(typeof issueObj.number).toBe("number");

    this.expectNonEmptyString(issueObj.title, "title");
    expect(issueObj.state).toMatch(/^(open|closed)$/);
  }
}
