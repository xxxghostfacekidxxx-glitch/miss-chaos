export function buildConversationListQuery({ deleted = false, query = "" } = {}) {
  const visibility = deleted ? "deleted_at IS NOT NULL" : "deleted_at IS NULL";
  const term = typeof query === "string" ? query.trim().slice(0, 80) : "";
  const base = "SELECT id,title,mood,created_at,updated_at,deleted_at FROM conversations WHERE " + visibility;
  if (!term) {
    return { sql: base + " ORDER BY updated_at DESC LIMIT 100", params: [] };
  }
  const pattern = "%" + term + "%";
  return {
    sql: base + " AND (title LIKE ? OR EXISTS (SELECT 1 FROM messages WHERE messages.conversation_id=conversations.id AND messages.content LIKE ?)) ORDER BY updated_at DESC LIMIT 100",
    params: [pattern, pattern],
  };
}

export function normalizeConversationHistory(rows, { limit = 12, maxChars = 2400 } = {}) {
  const safeLimit = Number.isInteger(limit) ? Math.max(1, Math.min(24, limit)) : 12;
  const safeMaxChars = Number.isInteger(maxChars) ? Math.max(1, Math.min(4000, maxChars)) : 2400;
  const newestFirst = (Array.isArray(rows) ? rows : [])
    .filter((row) => row && (row.role === "user" || row.role === "assistant") && typeof row.content === "string" && row.content.trim())
    .slice(0, safeLimit);
  return newestFirst.reverse().map((row) => ({
    role: row.role,
    content: row.content.trim().slice(-safeMaxChars),
  }));
}
