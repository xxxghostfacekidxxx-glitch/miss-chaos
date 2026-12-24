export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export function buildConversationListQuery(options?: {
  deleted?: boolean;
  query?: string;
}): {
  sql: string;
  params: string[];
};

export function normalizeConversationHistory(
  rows: unknown,
  options?: { limit?: number; maxChars?: number }
): ConversationMessage[];
