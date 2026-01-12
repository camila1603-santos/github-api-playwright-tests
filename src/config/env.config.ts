import * as dotenv from "dotenv";

// Carrega variáveis de ambiente do arquivo .env
dotenv.config();

/**
 * Valida e retorna as variáveis de ambiente necessárias
 * @throws Error se alguma variável obrigatória estiver faltando
 */
export function loadEnvConfig(): {
  githubToken: string;
  githubBaseUrl: string;
  githubOwner: string;
  githubRepo: string;
} {
  const githubToken = process.env.GITHUB_TOKEN;
  const githubBaseUrl = process.env.GITHUB_BASE_URL || "https://api.github.com";
  const githubOwner = process.env.GITHUB_OWNER || "camila1603-santos";
  const githubRepo = process.env.GITHUB_REPO || "qa_sandbox";

  if (!githubToken) {
    throw new Error(
      "GITHUB_TOKEN é obrigatório. Defina no arquivo .env ou variável de ambiente."
    );
  }

  if (!githubBaseUrl) {
    throw new Error(
      "GITHUB_BASE_URL é obrigatório. Defina no arquivo .env ou variável de ambiente."
    );
  }

  return {
    githubToken,
    githubBaseUrl,
    githubOwner,
    githubRepo,
  };
}
