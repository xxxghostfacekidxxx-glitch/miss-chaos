export type AstrologyLocation = { latitude: number; longitude: number };
export function calculateAstrology(utc: string, location?: AstrologyLocation | null, houseSystem?: string): Record<string, unknown>;
export function calculateTransits(natalUtc: string, transitUtc: string): Record<string, unknown>;
