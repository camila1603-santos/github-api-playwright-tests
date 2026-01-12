import { APIRequestContext, APIResponse } from "@playwright/test";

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

type GitHubHttpClientOptions = {
  /** Token do GitHub (PAT). */
  token: string;
  /** Base URL da API do GitHub (ex.: https://api.github.com). Obrigatório (vem do .env). */
  baseUrl: string;
  /** Esquema de autorização: "Bearer" (default) ou "token" (compatibilidade). */
  authScheme?: "Bearer" | "token";
};

/**
 * Cliente HTTP wrapper para requisições à API do GitHub
 * Gerencia headers, autenticação e tratamento de erros centralizado
 */
export class GitHubHttpClient {
  private requestContext: APIRequestContext;
  private baseUrl: string;
  private token: string;
  private authScheme: "Bearer" | "token";

  constructor(requestContext: APIRequestContext, options: GitHubHttpClientOptions) {
    this.requestContext = requestContext;

    if (!options.baseUrl) {
      throw new Error("baseUrl é obrigatório (passe via options.baseUrl vindo do .env)");
    }
    if (!options.token) {
      throw new Error("token é obrigatório (passe via options.token vindo do .env)");
    }

    this.baseUrl = options.baseUrl.replace(/\/+$/, ""); // evita // ao concatenar path
    this.token = options.token;
    this.authScheme = options.authScheme ?? "Bearer";
  }

  /**
   * Faz uma requisição GET
   */
  async get<T = unknown>(path: string): Promise<T> {
    const response = await this.requestContext.get(this.buildUrl(path), {
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição POST
   */
  async post<T = unknown>(path: string, data?: unknown): Promise<T> {
    const response = await this.requestContext.post(this.buildUrl(path), {
      headers: this.getHeaders(true),
      data,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição PATCH
   */
  async patch<T = unknown>(path: string, data?: unknown): Promise<T> {
    const response = await this.requestContext.patch(this.buildUrl(path), {
      headers: this.getHeaders(true),
      data,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Faz uma requisição DELETE
   */
  async delete<T = unknown>(path: string): Promise<T> {
    const response = await this.requestContext.delete(this.buildUrl(path), {
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Monta URL garantindo que o path comece com "/"
   */
  private buildUrl(path: string): string {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${this.baseUrl}${normalizedPath}`;
  }

  /**
   * Retorna os headers padrão para requisições
   */
  private getHeaders(includeContentType = false): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `${this.authScheme} ${this.token}`,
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

        // GitHub normalmente retorna { message: "...", ... }
        if (body && typeof body === "object" && "message" in body) {
          message = String((body as any).message);
        }
      } catch {
        // Se não conseguir fazer parse, mantém mensagem padrão
      }

      const requestId =
        response.headers()["x-github-request-id"] ?? response.headers()["x-request-id"];

      throw new ApiError(status, statusText, message, requestId, body);
    }

    return this.safeJsonParse<T>(response);
  }

  /**
   * Faz parse seguro do JSON da resposta
   * - Valida o content-type antes de tentar fazer parse
   * - Se não for JSON, retorna o texto puro
   * - Se body vazio, retorna undefined
   */
  private async safeJsonParse<T>(response: APIResponse): Promise<T> {
    const contentType = response.headers()["content-type"] ?? "";
    const bodyText = await response.text();

    const isJson =
      contentType.includes("application/json") || contentType.includes("text/json");

    if (!isJson) {
      return bodyText as unknown as T;
    }

    if (!bodyText) {
      return undefined as unknown as T;
    }

    try {
      return JSON.parse(bodyText) as T;
    } catch (error) {
      const snippet = bodyText.slice(0, 500);
      throw new Error(
        `Erro ao fazer parse do JSON: ${String(error)}. Body (até 500 chars): ${snippet}`
      );
    }
  }
}
