type SecurityStatement = {
  bind(...values: unknown[]): SecurityStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
};
type SecurityDatabase = { prepare(sql: string): SecurityStatement };
export function normalizeSecurityEvent(input?: Record<string, unknown>): {
  eventType: string;
  outcome: string;
  actorSubject: string;
  requestId: string | null;
  method: string;
  path: string;
  sourceIp: string | null;
  userAgent: string | null;
  countryHint: string | null;
  detailsJson: string;
  createdAt: string;
};
export function digestSecurityEvent(event: Record<string, unknown>, previousDigest?: string | null): Promise<string>;
export function appendSecurityEvent(db: SecurityDatabase, input: Record<string, unknown>): Promise<{ digest: string; createdAt: string }>;
export function securityRequestMetadata(request: Request, actorSubject?: string): Record<string, unknown>;

export function parseSecurityExportPagination(afterRaw?: string, limitRaw?: string): { after: number; limit: number } | null;
