import * as dotenv from "dotenv";

// Carrega variáveis de ambiente do arquivo .env
dotenv.config();

export type EnvConfig = {
  githubToken: string;
  githubBaseUrl: string;
  githubOwner: string;
  githubRepo: string;
};

/**
 * Valida e retorna as variáveis de ambiente necessárias.
 * Falha caso qualquer variável obrigatória esteja ausente.
 */
export function getEnvConfig(): EnvConfig {
  const githubToken = process.env.GITHUB_TOKEN;
  const githubBaseUrl = process.env.GITHUB_BASE_URL;
  const githubOwner = process.env.GITHUB_OWNER;
  const githubRepo = process.env.GITHUB_REPO;

  if (!githubToken) {
    throw new Error("GITHUB_TOKEN é obrigatório");
  }
  if (!githubBaseUrl) {
    throw new Error("GITHUB_BASE_URL é obrigatório");
  }
  if (!githubOwner) {
    throw new Error("GITHUB_OWNER é obrigatório");
  }
  if (!githubRepo) {
    throw new Error("GITHUB_REPO é obrigatório");
  }

  return {
    githubToken,
    githubBaseUrl: githubBaseUrl.replace(/\/+$/, ""), // remove barra final, se houver
    githubOwner,
    githubRepo,
  };
}
