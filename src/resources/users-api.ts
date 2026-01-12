import { GitHubHttpClient } from "../client/github-http-client";
import { User } from "../models/user.model";

/**
 * Cliente para recursos de usuários da API do GitHub
 */
export class UsersApi {
  constructor(private client: GitHubHttpClient) {}

  /**
   * Obtém o usuário autenticado
   * GET /user
   */
  async getAuthenticatedUser(): Promise<User> {
    return this.client.get<User>("/user");
  }
}
