import { GitHubHttpClient } from "../client/github-http-client";
import {
  Issue,
  CreateIssuePayload,
  UpdateIssuePayload,
} from "../models/issue.model";
import { IssueComment, CreateIssueCommentPayload } from "../models/issue-comment.model";

/**
 * Cliente para recursos de issues da API do GitHub
 */
export class IssuesApi {
  constructor(private client: GitHubHttpClient) {}

  /**
   * Cria uma nova issue
   * POST /repos/{owner}/{repo}/issues
   */
  async createIssue(
    owner: string,
    repo: string,
    payload: CreateIssuePayload
  ): Promise<Issue> {
    return this.client.post<Issue>(`/repos/${owner}/${repo}/issues`, payload);
  }

  /**
   * Obtém uma issue específica
   * GET /repos/{owner}/{repo}/issues/{issue_number}
   */
  async getIssue(owner: string, repo: string, issueNumber: number): Promise<Issue> {
    return this.client.get<Issue>(`/repos/${owner}/${repo}/issues/${issueNumber}`);
  }

  /**
   * Atualiza uma issue
   * PATCH /repos/{owner}/{repo}/issues/{issue_number}
   */
  async updateIssue(
    owner: string,
    repo: string,
    issueNumber: number,
    payload: UpdateIssuePayload
  ): Promise<Issue> {
    return this.client.patch<Issue>(
      `/repos/${owner}/${repo}/issues/${issueNumber}`,
      payload
    );
  }

  /**
   * Fecha uma issue
   * PATCH /repos/{owner}/{repo}/issues/{issue_number} com state: "closed"
   */
  async closeIssue(owner: string, repo: string, issueNumber: number): Promise<Issue> {
    return this.updateIssue(owner, repo, issueNumber, { state: "closed" });
  }

  /**
   * Cria um comentário em uma issue
   * POST /repos/{owner}/{repo}/issues/{issue_number}/comments
   */
  async commentIssue(
    owner: string,
    repo: string,
    issueNumber: number,
    payload: CreateIssueCommentPayload
  ): Promise<IssueComment> {
    return this.client.post<IssueComment>(
      `/repos/${owner}/${repo}/issues/${issueNumber}/comments`,
      payload
    );
  }

  /**
   * Lista comentários de uma issue
   * GET /repos/{owner}/{repo}/issues/{issue_number}/comments
   */
  async listIssueComments(
    owner: string,
    repo: string,
    issueNumber: number
  ): Promise<IssueComment[]> {
    return this.client.get<IssueComment[]>(
      `/repos/${owner}/${repo}/issues/${issueNumber}/comments`
    );
  }

  /**
   * Lista issues com label específico
   * GET /repos/{owner}/{repo}/issues?labels=...&state=...
   */
  async listIssuesWithLabel(
    owner: string,
    repo: string,
    label: string,
    state: "open" | "closed" | "all" = "all"
  ): Promise<Issue[]> {
    const encodedLabel = encodeURIComponent(label);
    return this.client.get<Issue[]>(
      `/repos/${owner}/${repo}/issues?labels=${encodedLabel}&state=${state}`
    );
  }
}
