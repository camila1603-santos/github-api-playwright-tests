import { APIRequestContext, APIResponse } from "@playwright/test";
import { loadEnvConfig } from "../config/env.config";

/**
 * Erro customizado para erros de API
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public message: string,
    public requestId?: string,
    public body?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Cliente HTTP wrapper para requisições à API do GitHub
 * Gerencia headers, autenticação e tratamento de erros centralizado
 */
export class GitHubHttpClient {
  private requestContext: APIRequestContext;
  private baseUrl: string;

  constructor(requestContext: APIRequestContext, baseUrl: string) {
    this.requestContext = requestContext;
    this.baseUrl = baseUrl;
  }

  /**
   * Faz uma requisição GET
   */
  async get<T = unknown>(path: string): Promise<T> {
    const response = await this.requestContext.get(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição POST
   */
  async post<T = unknown>(path: string, data?: unknown): Promise<T> {
    const response = await this.requestContext.post(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(true),
      data,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição PATCH
   */
  async patch<T = unknown>(path: string, data?: unknown): Promise<T> {
    const response = await this.requestContext.patch(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(true),
      data,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição DELETE
   */
  async delete<T = unknown>(path: string): Promise<T> {
    const response = await this.requestContext.delete(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Retorna os headers padrão para requisições
   */
  private getHeaders(includeContentType = false): Record<string, string> {
    const { githubToken } = loadEnvConfig();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    if (includeContentType) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  }

  /**
   * Trata a resposta da API, fazendo parse do JSON e lançando erros quando necessário
   */
  private async handleResponse<T>(response: APIResponse): Promise<T> {
    const status = response.status();
    const statusText = response.statusText();

    if (status >= 400) {
      let body: unknown = undefined;
      let message = `${status} ${statusText}`;

      try {
        body = await this.safeJsonParse(response);
        if (body && typeof body === "object" && "message" in body) {
          message = String(body.message);
        }
      } catch {
        // Se não conseguir fazer parse, usa a mensagem padrão
      }

      const requestId = response.headers()["x-github-request-id"];

      throw new ApiError(status, statusText, message, requestId, body);
    }

    return this.safeJsonParse<T>(response);
  }

  /**
   * Faz parse seguro do JSON da resposta
   * Valida o content-type antes de tentar fazer parse
   */
  private async safeJsonParse<T>(response: APIResponse): Promise<T> {
    const contentType = response.headers()["content-type"] || "";
    const body = await response.text();

    if (!contentType.includes("application/json") && !contentType.includes("text/json")) {
      return body as unknown as T;
    }

    if (!body) {
      return undefined as unknown as T;
    }

    try {
      return JSON.parse(body) as T;
    } catch (error) {
      throw new Error(`Erro ao fazer parse do JSON: ${error}. Body: ${body}`);
    }
  }
}
