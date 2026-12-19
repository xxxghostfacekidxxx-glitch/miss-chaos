export type ChaosAI = { run(model: string, options: unknown): Promise<{ response?: string }> };
export function createChaosInference(options: {
  ai: ChaosAI;
  mode?: "economy" | "adaptive" | "standalone";
  message?: string;
  mood?: string;
}): {
  ai: ChaosAI;
  model: string;
  metadata: () => Record<string, unknown>;
};
export function chooseChaosEngine(options?: { message?: string; mode?: string; mood?: string }): string;
