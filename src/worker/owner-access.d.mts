export function requireOwner(request: Request, env: object, options?: { fetcher?: typeof fetch; now?: number }): Promise<Response | null>;
export function verifyOwnerAccess(request: Request, env: object, options?: { fetcher?: typeof fetch; now?: number }): Promise<{ ok: boolean; reason?: string; subject?: string }>;
