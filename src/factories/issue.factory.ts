import { CreateIssuePayload, UpdateIssuePayload } from "../models/issue.model";

/**
 * Factory para criar payloads de issues para testes
 */
export class IssueFactory {
  private static readonly AUTOMATION_MARKER = "[automation]";
  private static readonly CLEANUP_LABEL = "automation-cleanup";

  /**
   * Cria um payload para criar uma issue
   * Inclui título único com timestamp e label de cleanup
   */
  static create(overrides?: Partial<CreateIssuePayload>): CreateIssuePayload {
    const timestamp = new Date().toISOString();
    const randomSuffix = Math.random().toString(36).substring(2, 8);

    return {
      title: `Issue de Teste Automatizado ${timestamp} [${randomSuffix}]`,
      body: `${this.AUTOMATION_MARKER} Issue criada automaticamente em ${timestamp}`,
      labels: [this.CLEANUP_LABEL],
      ...overrides,
    };
  }

  /**
   * Cria um payload para atualizar uma issue
   */
  static createUpdate(overrides?: Partial<UpdateIssuePayload>): UpdateIssuePayload {
    const timestamp = new Date().toISOString();

    return {
      title: `Issue Atualizada ${timestamp}`,
      body: `${this.AUTOMATION_MARKER} Issue atualizada automaticamente em ${timestamp}`,
      ...overrides,
    };
  }

  /**
   * Retorna o label usado para identificar issues de automação
   */
  static getCleanupLabel(): string {
    return this.CLEANUP_LABEL;
  }

  /**
   * Verifica se uma issue foi criada pela automação
   */
  static isAutomationIssue(body: string | null | undefined): boolean {
    return body?.includes(this.AUTOMATION_MARKER) ?? false;
  }
}
