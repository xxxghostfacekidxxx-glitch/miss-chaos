export type ResearchFleetRole = { key: string; name: string; division: string; divisionName: string; topics: string[]; sources: string[] };
export const RESEARCH_FLEET: ResearchFleetRole[];
export const RESEARCH_FLEET_COUNT: number;
export function listResearchFleetRoles(): ResearchFleetRole[];
export function researchFleetByDivision(): Array<{ division: string; divisionName: string; members: ResearchFleetRole[] }>;
