export type ResearchCorps66Role = { id: string; name: string; division: string; divisionName: string; topics: string[] };
export const RESEARCH_CORPS_66: ResearchCorps66Role[];
export const RESEARCH_CORPS_66_COUNT: number;
export function researchCorps66ByDivision(): Array<{ division: string; divisionName: string; members: ResearchCorps66Role[] }>;
