/**
 * Label de uma issue
 */
export interface IssueLabel {
  id?: number;
  name?: string;
  color?: string;
}

/**
 * Modelo para Issue do GitHub
 */
export interface Issue {
  id: number;
  number: number;
  title: string;
  body?: string | null;
  state: "open" | "closed";
  labels?: IssueLabel[];
  user?: {
    login: string;
    id: number;
  };
}

/**
 * Payload para criar uma issue
 */
export interface CreateIssuePayload {
  title: string;
  body?: string;
  labels?: string[];
}

/**
 * Payload para atualizar uma issue
 */
export interface UpdateIssuePayload {
  title?: string;
  body?: string;
  state?: "open" | "closed";
  labels?: string[];
}
