import { User } from "./user.model";

/**
 * Modelo para comentário de Issue do GitHub
 */
export interface IssueComment {
  id: number;
  body: string;
  user?: User;
  created_at?: string;
  updated_at?: string;
}

/**
 * Payload para criar um comentário
 */
export interface CreateIssueCommentPayload {
  body: string;
}
