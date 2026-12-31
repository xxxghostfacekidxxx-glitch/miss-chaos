export type ChaosToolCatalogEntry = {
  name: string;
  category: string;
  description: string;
  access: "owner";
  mutates: false;
};
export type ChaosToolResult =
  | { ok: true; tool: string; result: unknown }
  | { ok: false; tool?: string; error: string };
export function listChaosTools(): ChaosToolCatalogEntry[];
export function executeChaosTool(name: string, input?: Record<string, unknown>): Promise<ChaosToolResult>;
export function detectChaosToolIntent(message: string): Promise<ChaosToolResult | null>;
