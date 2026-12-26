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
export function appendSecurityEvent(db: any, input: Record<string, unknown>): Promise<{ digest: string; createdAt: string }>;
export function securityRequestMetadata(request: Request, actorSubject?: string): Record<string, unknown>;
